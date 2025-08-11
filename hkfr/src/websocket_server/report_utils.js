import { yDocToProsemirrorJSON } from "y-prosemirror";
import { database } from "./db.js";
import { storage } from "./gcs.js";
import { ObjectId } from "mongodb";
import { Readable } from "stream";
import { cmdSave, cmdSaveAndVerify } from "./constants.js";
import * as Y from "yjs";

export async function saveReportToBucket(update, reportId, version, user) {
    try {
        const reports = database.collection("reports");
        const report = await reports.findOne({
            _id: new ObjectId(reportId),
            $or: [
                { ownerEmail: user.email },
                { editorEmails: user.email }
            ]
        });
        if (!report) {
            return {cmd: cmdSave, successful: false, message: "No report you can edit matches the request."};
        }
        if (version != report.version) {
            return {cmd: cmdSave, successful: false, message: "Version mismatch. Please refresh."};
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const diffPath = `${report.contentPath}/version_${report.version}_diff_${report.diffPaths.length + 1}.bin`;
        const contentFile = bucket.file(diffPath);
        const gcsWriteStream = contentFile.createWriteStream({
            resumable: true, 
            contentType: "application/octet-stream",
        });
        const contentStream = Readable.from([Buffer.from(update)]);
        await new Promise((resolve, reject) => {
            contentStream
            .pipe(gcsWriteStream)
            .on("finish", () => {
                console.log(`Saved to ${diffPath}`);
                resolve();
            })
            .on("error", (err) => {
                console.error("Saving failed:", err);
                reject(err);
            });
        });
        await reports.updateOne({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: user.email},
                {editorEmails: user.email}
            ]
        }, {
            $set: {updatedAt: new Date()},
            $push: {diffPaths: diffPath}
        });
        return {cmd: cmdSave, successful: true, message: "Saving successful."};
    } catch (err) {
        return {cmd: cmdSave, successful: false, message: err.message};
    }
}

export async function saveAndVerifyReport(update, reportId, version, user) {
    try {
        const reports = database.collection("reports");
        const report = await reports.findOne({
            _id: new ObjectId(reportId),
            ownerEmail: user.email
        });
        if (!report) {
            return {cmd: cmdSaveAndVerify, successful: false, message: "No report under your ownership matches the request."};
        }
        if (version != report.version) {
            return {cmd: cmdSaveAndVerify, successful: false, message: "Version mismatch. Please refresh."};
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const diffPath = `${report.contentPath}/version_${report.version + 1}_diff_1.bin`;
        const contentFile = bucket.file(diffPath);
        const gcsWriteStream = contentFile.createWriteStream({
            resumable: true, 
            contentType: "application/octet-stream",
        });
        const contentStream = Readable.from([Buffer.from(update)]);
        await new Promise((resolve, reject) => {
            contentStream
            .pipe(gcsWriteStream)
            .on("finish", () => {
                console.log(`Saved to ${diffPath}`);
                resolve();
            })
            .on("error", (err) => {
                console.error("Saving failed:", err);
                reject(err);
            });
        });
        await reports.updateOne({
            _id: new ObjectId(reportId),
            ownerEmail: user.email
        }, {
            $set: {
                updatedAt: new Date(),
                diffPaths: [diffPath]
            },
            $inc: {version: 1}
        });
        return {cmd: cmdSaveAndVerify, successful: true, message: "Saving and verifying successful."};
    } catch (err) {
        return {cmd: cmdSaveAndVerify, successful: false, message: err.message};
    }
}

// function sleep(ms) {
//   return new Promise(resolve => setTimeout(resolve, ms));
// }

export async function setInitialContent(doc, user) {
    const reports = database.collection("reports");
    const report = await reports.findOne({
        _id: new ObjectId(doc.name),
        $or: [
            {ownerEmail: user.email},
            {editorEmails: user.email},
            {viewerEmails: user.email},
        ]
    });
    if (!report) {
        throw Error("No report you can edit matches this request.");
    }
    const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
    const diffFiles = report.diffPaths.map(diffPath => bucket.file(diffPath));
    for (const diffFile of diffFiles) {
        const stream = diffFile.createReadStream();
        const chunks = [];
        for await (const chunk of stream) {
            chunks.push(chunk);
        }
        const update = Buffer.concat(chunks);
        Y.applyUpdate(doc, update);
        // console.log(`update: ${update instanceof Uint8Array}`);
        // sleep(500);
        // doc.emit('update', [update, null, doc, null]);
    }
    doc.version = report.version;
    doc.existingState = Y.encodeStateVector(doc);
}

function collectImageUsageFromJSON(node) {
    let images = [];
    if (node && typeof node === "object") {
        if (node.type === "image" && node.attrs?.src) {
            try {
                const {searchParams} = new URL(node.attrs.src, "http://dummybase");
                const image = searchParams.get("resource");
                if (image) {
                    images.push(image);
                }
            } catch (err) {
                console.error(err.stack);
            }
        }
        if (Array.isArray(node.content)) {
            for (const child of node.content) {
                images = images.concat(collectImageUsageFromJSON(child));
            }
        }
    }
    return images;
}

export async function markAndSweepImages(doc, user) {
    try {
        const root = yDocToProsemirrorJSON(doc, "default");
        const images = collectImageUsageFromJSON(root);
        const reports = database.collection("reports");
        const documents = database.collection("documents");
        const report = await reports.findOne({
            _id: new ObjectId(doc.name),
            $or: [
                {ownerEmail: user.email},
                {editorEmails: user.email}
            ]
        });
        const newResourceIds = [];
        for (const resourceId of report.resourceIds) {
            if (images.includes(resourceId)) {
                newResourceIds.push(resourceId);
            } else {
                const modifiedDoc = await documents.findOneAndUpdate({
                    _id: new ObjectId(resourceId),
                    dependentIds: doc.name,
                }, {
                    $pull: {dependentIds: doc.name}
                }, {
                    returnDocument: "after",
                });
            }
        }
        const modifiedReport = await reports.findOneAndUpdate({
            _id: new ObjectId(doc.name),
            $or: [
                {ownerEmail: user.email},
                {editorEmails: user.email}
            ]
        }, {
            $set: {resourceIds: newResourceIds},
        });
        return {successful: true, message: "Unmarked unused images."};
    } catch (err) {
        return {successful: false, message: err.message};
    }
}