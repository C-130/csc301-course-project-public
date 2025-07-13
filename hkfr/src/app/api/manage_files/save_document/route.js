import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { storage } from "@/utils/gcs";
import path from "path";
import { Document, Packer, Paragraph, TextRun } from "docx";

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
        const { filename, content } = body;

        if (!filename || content === undefined) {
            return NextResponse.json({ error: "Filename and content are required" }, { status: 400 });
        }

        const documents = database.collection('documents');
        const document = await documents.findOne({ 
            filename: filename, 
            uploaderEmail: decoded.email, 
            usage: "resource" 
        });

        if (!document) {
            return NextResponse.json({ error: "Document not found" }, { status: 404 });
        }

        const fileExtension = path.extname(filename).toLowerCase();
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const file = bucket.file(document.filePath);
        // Save content based on file type
        if (fileExtension === '.txt') {
            const writeBuffer = Buffer.from(content, 'utf8');
            await file.save(writeBuffer, {
                contentType: document.fileType,
            });
        } else if (fileExtension === '.docx') {
            // Create a simple DOCX document with the content
            const doc = new Document({
                sections: [{
                    properties: {},
                    children: [
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: content,
                                    size: 24,
                                }),
                            ],
                        }),
                    ],
                }],
            });

            const buffer = await Packer.toBuffer(doc);
            await file.save(buffer, {
                contentType: document.fileType,
            });
        } else {
            return NextResponse.json({ error: "Unsupported file type for saving. Only .txt and .docx files are supported." }, { status: 400 });
        }

        return NextResponse.json({ 
            message: "Document saved successfully",
            filename: filename
        }, { status: 200 });

    } catch (error) {
        console.error("Error saving document:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
} 