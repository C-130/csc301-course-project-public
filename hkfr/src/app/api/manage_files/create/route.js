import { NextResponse } from "next/server";
import { Readable } from "stream";
import { verifyToken } from "@/utils/auth";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { file } from "pdfkit";

export async function POST(request) {
    const token = request.cookies.get('token')?.value;
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const decoded = verifyToken(token, true);
    if (!decoded) {
        return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }
    if (decoded.role !== "USER") {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
    }
    try {
        const body = await request.json();
        const fileName = body.filename;
        if (!fileName) {
            return NextResponse.json({ error: "Filename is required" }, { status: 400 });
        }
        const fileType = body.fileType || 'resource'

        const documents = database.collection('documents');
        const fileExist = await documents.findOne({ filename: fileName, uploader: decoded._id });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }

        const newDoc = await documents.insertOne({
            filename: fileName,
            fileSize: 0,
            fileType: fileType,
            uploader: decoded._id,
            access: [decoded._id],
            usage: 'resource',
            createdAt: new Date(),
            changedAt: new Date(),
        });


        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileObjName = `${decoded._id}/${newDoc.insertedId}.md`
        const fileObj = bucket.file(fileObjName);
        const emptyStream = Readable.from([]);
        const gcsWriteStream = fileObj.createWriteStream({
            resumable: true, 
            contentType: 'text/markdown',
        });
        await new Promise((resolve, reject) => {
            emptyStream
            .pipe(gcsWriteStream)
            .on("finish", () => {
                console.log(`Uploaded to ${fileObjName}.`);
                resolve();
            })
            .on("error", (err) => {
                console.error("Upload failed:", err);
                reject(err);
            });
        });

        return NextResponse.json({ newDoc }, {status: 201});
    } catch (error) {
        console.error("Create route error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
