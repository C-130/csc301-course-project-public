// This file is copied from https://github.com/yjs/y-websocket-server/blob/main/src/utils.js
import * as Y from 'yjs'
import * as syncProtocol from 'y-protocols/sync'
import * as awarenessProtocol from 'y-protocols/awareness'

import * as encoding from 'lib0/encoding'
import * as decoding from 'lib0/decoding'
import * as map from 'lib0/map'

import * as eventloop from 'lib0/eventloop'

import { ObjectId } from 'mongodb'

import { callbackHandler, isCallbackSet } from "./callback.js"

import {markAndSweepImages, saveReportToBucket, saveAndVerifyReport, setInitialContent } from './report_utils.js'

import { database } from './db.js'

import { cmdRemoveCollaborator, cmdSave, cmdSaveAndVerify } from './constants.js'

const CALLBACK_DEBOUNCE_WAIT = parseInt(process.env.CALLBACK_DEBOUNCE_WAIT || '2000')
const CALLBACK_DEBOUNCE_MAXWAIT = parseInt(process.env.CALLBACK_DEBOUNCE_MAXWAIT || '10000')

const debouncer = eventloop.createDebouncer(CALLBACK_DEBOUNCE_WAIT, CALLBACK_DEBOUNCE_MAXWAIT)

const wsReadyStateConnecting = 0
const wsReadyStateOpen = 1
const wsReadyStateClosing = 2 // eslint-disable-line
const wsReadyStateClosed = 3 // eslint-disable-line

// disable gc when using snapshots!
const gcEnabled = process.env.GC !== 'false' && process.env.GC !== '0'
// const persistenceDir = process.env.YPERSISTENCE
/**
 * @type {{bindState: function(string,WSSharedDoc):void, writeState:function(string,WSSharedDoc):Promise<any>, provider: any}|null}
 */
let persistence = null

/**
 * @param {{bindState: function(string,WSSharedDoc):void,
 * writeState:function(string,WSSharedDoc):Promise<any>,provider:any}|null} persistence_
 */
export const setPersistence = persistence_ => {
  persistence = persistence_
}

/**
 * @return {null|{bindState: function(string,WSSharedDoc):void,
  * writeState:function(string,WSSharedDoc):Promise<any>}|null} used persistence layer
  */
export const getPersistence = () => persistence

/**
 * @type {Map<string,WSSharedDoc>}
 */
export const docs = new Map()

const messageSync = 0
const messageAwareness = 1
// const messageAuth = 2
const messageCmd = 100
const messageResponse = 120
const messageAlert = 150
const messageReady = 200

const sendMessage = (connection, messageType, content) => {
  const msgEncoder = encoding.createEncoder()
  encoding.writeVarUint(msgEncoder, messageType)
  const msgPayload = JSON.stringify(content)
  encoding.writeVarString(msgEncoder, msgPayload)
  connection.send(encoding.toUint8Array(msgEncoder))
}

/**
 * @param {Uint8Array} update
 * @param {any} _origin
 * @param {WSSharedDoc} doc
 * @param {any} _tr
 */
const updateHandler = (update, _origin, doc, _tr) => {
  // console.log("Update.")
  const encoder = encoding.createEncoder()
  encoding.writeVarUint(encoder, messageSync)
  syncProtocol.writeUpdate(encoder, update)
  const message = encoding.toUint8Array(encoder)
  // console.log(`update: ${update && update.constructor ? update.constructor.name : typeof update}`)
  // console.log(`_origin: ${_origin && _origin.constructor ? _origin.constructor.name : typeof _origin}`)
  // console.log(`doc: ${doc && doc.constructor ? doc.constructor.name : typeof doc}`)
  // console.log(`_tr: ${_tr && _tr.constructor ? _tr.constructor.name : typeof _tr}`)
  doc.conns.forEach((_, conn) => send(doc, conn, message))
}

/**
 * @type {(ydoc: Y.Doc) => Promise<void>}
 */
let contentInitializor = _ydoc => Promise.resolve()

/**
 * This function is called once every time a Yjs document is created. You can
 * use it to pull data from an external source or initialize content.
 *
 * @param {(ydoc: Y.Doc) => Promise<void>} f
 */
export const setContentInitializor = (f) => {
  contentInitializor = f
}

export class WSSharedDoc extends Y.Doc {
  /**
   * @param {string} name
   */
  constructor (name) {
    super({ gc: gcEnabled })
    this.name = name
    /**
     * Maps from conn to set of controlled user ids. Delete all user ids from awareness when this conn is closed
     * @type {Map<Object, Set<number>>}
     */
    this.conns = new Map()
    /**
     * @type {awarenessProtocol.Awareness}
     */
    this.awareness = new awarenessProtocol.Awareness(this)
    this.awareness.setLocalState(null)
    /**
     * @param {{ added: Array<number>, updated: Array<number>, removed: Array<number> }} changes
     * @param {Object | null} conn Origin is the connection that made the change
     */
    const awarenessChangeHandler = ({ added, updated, removed }, conn) => {
      const changedClients = added.concat(updated, removed)
      if (conn !== null) {
        const connControlledIDs = /** @type {Set<number>} */ (this.conns.get(conn))
        if (connControlledIDs !== undefined) {
          added.forEach(clientID => { connControlledIDs.add(clientID) })
          removed.forEach(clientID => { connControlledIDs.delete(clientID) })
        }
      }
      // broadcast awareness update
      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, messageAwareness)
      encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(this.awareness, changedClients))
      const buff = encoding.toUint8Array(encoder)
      this.conns.forEach((_, c) => {
        send(this, c, buff)
      })
    }
    this.awareness.on('update', awarenessChangeHandler)
    this.on('update', /** @type {any} */ (updateHandler))
    if (isCallbackSet) {
      this.on('update', (_update, _origin, doc) => {
        debouncer(() => callbackHandler(/** @type {WSSharedDoc} */ (doc)))
      })
    }
    this.existingState = null
    this.version = 0
    this.whenInitialized = contentInitializor(this)
  }
}

/**
 * Gets a Y.Doc by name, whether in memory or on disk
 *
 * @param {string} docname - the name of the Y.Doc to find or create
 * @param {boolean} gc - whether to allow gc on the doc (applies only when created)
 * @return {WSSharedDoc}
 */
export const getYDoc = (docname, gc = true) => map.setIfUndefined(docs, docname, () => {
  const doc = new WSSharedDoc(docname)
  doc.gc = gc
  if (persistence !== null) {
    persistence.bindState(docname, doc)
  }
  docs.set(docname, doc)
  return doc
})

/**
 * @param {any} conn
 * @param {WSSharedDoc} doc
 * @param {Uint8Array} message
 */
const messageListener = async (conn, doc, message) => {
  try {
    const encoder = encoding.createEncoder()
    const decoder = decoding.createDecoder(message)
    const messageType = decoding.readVarUint(decoder)
    switch (messageType) {
      case messageSync:
        encoding.writeVarUint(encoder, messageSync)
        syncProtocol.readSyncMessage(decoder, encoder, doc, conn)

        // If the `encoder` only contains the type of reply message and no
        // message, there is no need to send the message. When `encoder` only
        // contains the type of reply, its length is 1.
        if (encoding.length(encoder) > 1) {
          send(doc, conn, encoding.toUint8Array(encoder))
        }
        break
      case messageAwareness: {
        awarenessProtocol.applyAwarenessUpdate(doc.awareness, decoding.readVarUint8Array(decoder), conn)
        break
      }
      case messageCmd: {
        const jsonString = decoding.readVarString(decoder)
        const customMsg = JSON.parse(jsonString)
        if (customMsg.cmd === cmdSave) {
          if (!doc.existingState) {
            sendMessage(conn, messageResponse, {cmd: cmdSave, successful: false, message: "Uninitialized."})
            return
          }
          if (customMsg.version !== doc.version) {
            sendMessage(conn, messageResponse, {cmd: cmdSave, successful: false, message: `Version mismatch between frontend and shared doc. Frontend: ${customMsg.version}, backend: ${doc.version}`})
            return
          }
          const user = conn.user
          const result = await markAndSweepImages(doc, user);
          if (!result.successful) {
            result.cmd = cmdSave;
            sendMessage(conn, messageResponse, result);
            return
          }
          const reportId = doc.name
          const newState = Y.encodeStateVector(doc)
          const update = Y.encodeStateAsUpdate(doc, doc.existingState)
          const response = await saveReportToBucket(update, reportId, doc.version, user)
          if (response.successful) {
            doc.existingState = newState
          }
          sendMessage(conn, messageResponse, response)
        } else if (customMsg.cmd === cmdSaveAndVerify) {
          if (!doc.existingState) {
            sendMessage(conn, messageResponse, {cmd: cmdSaveAndVerify, successful: false, message: "Uninitialized."})
            return
          }
          if (customMsg.version !== doc.version) {
            sendMessage(conn, messageResponse, {cmd: cmdSaveAndVerify, successful: false, message: `Version mismatch between frontend and shared doc. Frontend: ${customMsg.version}, backend: ${doc.version}`})
            return
          }
          const user = conn.user
          const result = await markAndSweepImages(doc, user);
          if (!result.successful) {
            result.cmd = cmdSaveAndVerify;
            sendMessage(conn, messageResponse, result);
            return
          }
          const reportId = doc.name
          const newState = Y.encodeStateVector(doc)
          const update = Y.encodeStateAsUpdate(doc)
          const response = await saveAndVerifyReport(update, reportId, doc.version, user)
          sendMessage(conn, messageResponse, response)
          if (response.successful) {
            doc.existingState = newState
            const connArr = Array.from(doc.conns.keys())
            for (const curConn of connArr) {
              sendMessage(curConn, messageAlert, {message: "Connection will close to version change. Please refresh."})
              closeConn(doc, curConn)
            }
            doc.destroy()
            docs.delete(reportId)
          }
        } else if (customMsg.cmd === cmdRemoveCollaborator) {
          try {
            const reports = database.collection("reports")
            const report = await reports.findOne({
              _id: new ObjectId(doc.name),
              ownerEmail: conn.user.email
            })
            if (!report) {
              sendMessage(conn, messageResponse, {cmd: cmdRemoveCollaborator, successful: false, message: "No report under your ownership matches your request."})
              return
            }
            doc.conns.forEach((_, c) => {
              if (c.user.email === customMsg.email) {
                sendMessage(c, messageAlert, { message: "Your permission as a collaborator has been revoked by the owner. Connection will be closed." })
                closeConn(doc, c)
              }
            })
            sendMessage(conn, messageResponse, {cmd: cmdRemoveCollaborator, successful: true, message: `Connections of ${customMsg.email} were closed.`})
          } catch (err) {
            sendMessage(conn, messageResponse, {cmd: cmdRemoveCollaborator, successful: false, message: err.message})
          }
        }
        break
      }
    }
  } catch (err) {
    console.error(err)
    // @ts-ignore
    doc.emit('error', [err])
  }
}

/**
 * @param {WSSharedDoc} doc
 * @param {any} conn
 */
const closeConn = (doc, conn) => {
  if (doc.conns.has(conn)) {
    /**
     * @type {Set<number>}
     */
    // @ts-ignore
    const controlledIds = doc.conns.get(conn)
    doc.conns.delete(conn)
    awarenessProtocol.removeAwarenessStates(doc.awareness, Array.from(controlledIds), null)
    if (doc.conns.size === 0 && persistence !== null) {
      // if persisted, we store state and destroy ydocument
      persistence.writeState(doc.name, doc).then(() => {
        doc.destroy()
      })
      docs.delete(doc.name)
    }
  }
  conn.close()
}

/**
 * @param {WSSharedDoc} doc
 * @param {import('ws').WebSocket} conn
 * @param {Uint8Array} m
 */
const send = (doc, conn, m) => {
  if (conn.readyState !== wsReadyStateConnecting && conn.readyState !== wsReadyStateOpen) {
    closeConn(doc, conn)
  }
  try {
    conn.send(m, {}, err => { err != null && closeConn(doc, conn) })
  } catch (e) {
    closeConn(doc, conn)
  }
}

const pingTimeout = 30000

/**
 * @param {import('ws').WebSocket} conn
 * @param {import('http').IncomingMessage} req
 * @param {any} opts
 */
export const setupWSConnection = async (conn, req, { docName = (req.url || '').slice(1).split('?')[0], gc = true } = {}) => {
  conn.binaryType = 'arraybuffer'
  // get doc, initialize if it does not exist yet
  setContentInitializor(async (ydoc) => {
    await setInitialContent(ydoc, conn.user);
  })
  const doc = getYDoc(docName, gc)
  await doc.whenInitialized
  doc.conns.set(conn, new Set())
  // listen and reply to events
  conn.on('message', /** @param {ArrayBuffer} message */ message => messageListener(conn, doc, new Uint8Array(message)))

  // Check if connection is still alive
  let pongReceived = true
  const pingInterval = setInterval(() => {
    if (!pongReceived) {
      if (doc.conns.has(conn)) {
        closeConn(doc, conn)
      }
      clearInterval(pingInterval)
    } else if (doc.conns.has(conn)) {
      pongReceived = false
      try {
        conn.ping()
      } catch (e) {
        closeConn(doc, conn)
        clearInterval(pingInterval)
      }
    }
  }, pingTimeout)
  conn.on('close', () => {
    closeConn(doc, conn)
    clearInterval(pingInterval)
  })
  conn.on('pong', () => {
    pongReceived = true
  })
  // put the following in a variables in a block so the interval handlers don't keep in in
  // scope
  {
    // send sync step 1
    // const encoder = encoding.createEncoder()
    // encoding.writeVarUint(encoder, messageSync)
    // syncProtocol.writeSyncStep1(encoder, doc)
    // send(doc, conn, encoding.toUint8Array(encoder))
    sendMessage(conn, messageReady, { message: "server-ready" })
    const awarenessStates = doc.awareness.getStates()
    if (awarenessStates.size > 0) {
      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, messageAwareness)
      encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(doc.awareness, Array.from(awarenessStates.keys())))
      send(doc, conn, encoding.toUint8Array(encoder))
    }
  }
}