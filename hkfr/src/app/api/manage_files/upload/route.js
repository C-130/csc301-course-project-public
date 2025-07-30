import { NextResponse } from "next/server";
import { Readable } from "stream";
import { verifyToken } from "@/utils/auth";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";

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
        const data = await request.formData();
        const file = data.get('file');
        const usage = data.get('usage');
        if (!file) {
            return NextResponse.json({ error: "No files received." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const fileExist = await documents.findOne({ filename: file.name, uploader: decoded._id });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }

        const newDoc = await documents.insertOne({
            filename: file.name,
            fileSize: file.size,
            fileType: 'resource',
            uploader: decoded._id,
            access: [decoded._id],
            usage: usage,
            createdAt: new Date(),
            changedAt: new Date(),
        });

        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileObjName = `${decoded._id}/${newDoc.insertedId}.md`
        const fileObj = bucket.file(fileObjName);
        const fileStream = Readable.from(file.stream());
        const gcsWriteStream = fileObj.createWriteStream({
            resumable: true, 
            contentType: 'text/markdown',
        });
        await new Promise((resolve, reject) => {
            fileStream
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
        console.error("Upload route error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
