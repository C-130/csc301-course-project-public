import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

export async function PATCH(request) {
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
        const { documentId, content } = body;
        if (!documentId || content === undefined || content === null) {
            return NextResponse.json({ error: "Document ID and new content are required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: new ObjectId(documentId) });
        if (!document || !document.access.includes(decoded._id)) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }

        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const file = bucket.file(`${decoded._id}/${document._id}.md`);
        if (!file) {
            return NextResponse.json({ error: "File not found in storage." }, { status: 404 });
        }

        const writeBuffer = Buffer.from(content, 'utf8');
        await file.save(writeBuffer, {
            contentType: document.fileType,
        });

        return NextResponse.json({ 
            message: "Document saved successfully",
        }, { status: 200 });
    } catch (error) {
        console.error("Edit report route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}