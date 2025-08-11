//This file is built upon the repo https://github.com/yjs/y-websocket-server
import "./loadEnv.js"
import { WebSocketServer } from 'ws'
import http from 'http'
import * as number from 'lib0/number'
import { setupWSConnection } from './utils.js'
import { verifyToken } from './auth.js'
import { database } from './db.js'
import { ObjectId } from "mongodb"

const wss = new WebSocketServer({ noServer: true })
const host = process.env.HOST || 'localhost'
const port = number.parseInt(process.env.PORT || '3001')

const server = http.createServer((_request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' })
  response.end('okay')
})

function parseCookies(cookieHeader) {
  return Object.fromEntries(
    (cookieHeader || '').split(';').map(cookie => {
      const [key, ...rest] = cookie.trim().split('=');
      return [key, decodeURIComponent(rest.join('='))];
    })
  )
}

async function authenticate(request){
  const url = new URL(request.url, `http://${request.headers.host}`)
  const docId = url.pathname.slice(1)
  const cookies = parseCookies(request.headers.cookie || '')
  const token = cookies.token
  if (!token) {
    return [false, null]
  }
  const decoded = verifyToken(token, true)
  if (!decoded) {
    return [false, null]
  }
  const userEmail = decoded.email
  const reports = database.collection('reports')
  const report = await reports.findOne({ _id: new ObjectId(docId) })
  if (!report) {
    return [false, null]
  }
  return [(userEmail === report.ownerEmail) || (report.editorEmails.includes(userEmail)) || (report.viewerEmails.includes(userEmail)), decoded]
}

// wss.on('connection', setupWSConnection)
wss.on('connection', (conn, req, options) => {
  setupWSConnection(conn, req, options).catch(err => {
    console.error('Websocket connection failed: ', err)
    conn.close()
  })
})

server.on('upgrade', async (request, socket, head) => {
  // You may check auth of request here..
  // Call `wss.HandleUpgrade` *after* you checked whether the client has access
  // (e.g. by checking cookies, or url parameters).
  // See https://github.com/websockets/ws#client-authentication
  const [authorized, user] = await authenticate(request)
  if (!authorized) {
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n")
    socket.destroy()
    return
  }
  wss.handleUpgrade(request, socket, head, /** @param {any} ws */ ws => {
    ws.user = user
    wss.emit('connection', ws, request)
  })
})

server.listen(port, host, () => {
  console.log(`running at '${host}' on port ${port}`)
})