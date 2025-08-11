import { NextResponse } from "next/server";
import { Readable } from "stream";
import { verifyToken } from "@/utils/auth";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";

/**
 * Handles authenticated file uploads for users.
 *
 * Verifies the user's token and role, checks for duplicate filenames,
 * uploads the file to cloud storage, and records metadata in the database.
 * Returns appropriate JSON responses for authorization, validation, and server errors.
 *
 * @param {Request} request - The incoming HTTP request containing the file and metadata.
 * @returns {Promise<NextResponse>} JSON response indicating the result of the upload.
 */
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
        const reportId = data.get('id');
        if (!file) {
            return NextResponse.json({ error: "No files received." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const fileExist = await documents.findOne({ filename: file.name, uploaderEmail: decoded.email });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileObjName = `${decoded.id}/${usage}/${file.name}`
        const fileObj = bucket.file(fileObjName);
        const fileStream = Readable.from(file.stream());
        const gcsWriteStream = fileObj.createWriteStream({
            resumable: true, 
            contentType: file.type,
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
        let dependentIds = [];
        if (reportId) {
            dependentIds = [reportId];
        }
        await documents.insertOne({
            filename: file.name,
            filePath: fileObjName,
            fileSize: file.size,
            fileType: file.type,
            uploaderEmail: decoded.email,
            usage: usage,
            createdAt: new Date(),
            dependentIds: dependentIds,
        });
        return NextResponse.json({ filename: file.name }, {status: 201});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
