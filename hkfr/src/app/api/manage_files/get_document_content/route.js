import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import fs from "fs";
import { database } from "@/utils/db";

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
        const body = await request.json();
        const { documentId } = body;
        if (!documentId) {
            return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: documentId });
        if (!document || !document.access.includes(decoded._id)) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }
        
        const fileName = document.filename;
        const documentAuthor = document.uploader;
        const userUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR, documentAuthor._id);
        const content = await fs.promises.readFile(path.join(userUploadDir, fileName), "utf-8");
        if (!content) {
            return NextResponse.json({ error: "File content not found." }, { status: 404 });
        }
        return NextResponse.json({ content: content }, { status: 200 });
    } catch (error) {
        console.error("Get document content route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}