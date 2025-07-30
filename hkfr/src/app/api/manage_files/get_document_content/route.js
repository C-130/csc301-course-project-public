import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

export async function GET(request) {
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
        const { searchParams } = new URL(request.url);
        const documentId = searchParams.get('fileId');
        if (!documentId) {
            return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: new ObjectId(documentId) });
        if (!document || !document.access.includes(decoded._id)) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const file = bucket.file(`${decoded._id}/${document._id}.md`);
        const fileExists = await file.exists();
        // Check if file exists
        if (!fileExists) {
            return NextResponse.json({ error: "File not found on server" }, { status: 404 });
        }

        
        const fileName = document.filename;
        const fileExtension = path.extname(fileName).toLowerCase();
        let content = "";

        try {
            const [buffer] = await file.download();
            content = buffer.toString('utf8');
        } catch (error) {
            console.error("Error reading MD file:", error);
            content = "[Error reading MD file.]";
        }

        return NextResponse.json({ 
            content: content,
            filename: fileName,
            fileType: fileExtension
        }, { status: 200 });
    } catch (error) {
        console.error("Get document content route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}