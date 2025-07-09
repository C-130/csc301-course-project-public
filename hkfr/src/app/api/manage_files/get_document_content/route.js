import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import fs from "fs";
import path from "path";
import mammoth from "mammoth";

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
        const filename = searchParams.get('filename');
        
        if (!filename) {
            return NextResponse.json({ error: "Filename is required" }, { status: 400 });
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

        // Check if file exists
        if (!fs.existsSync(document.filePath)) {
            return NextResponse.json({ error: "File not found on server" }, { status: 404 });
        }

        const fileExtension = path.extname(filename).toLowerCase();
        let content = "";

        // Read file content based on file type
        if (fileExtension === '.docx') {
            try {
                const result = await mammoth.extractRawText({ path: document.filePath });
                content = result.value;
            } catch (error) {
                console.error("Error extracting DOCX content:", error);
                content = "[Error reading DOCX file. Please try downloading and re-uploading.]";
            }
        } else if (fileExtension === '.txt') {
            try {
                content = fs.readFileSync(document.filePath, 'utf8');
            } catch (error) {
                console.error("Error reading TXT file:", error);
                content = "[Error reading text file.]";
            }
        } else {
            return NextResponse.json({ error: "Unsupported file type. Only .txt and .docx files are supported for editing." }, { status: 400 });
        }

        return NextResponse.json({ 
            content: content,
            filename: filename,
            fileType: fileExtension
        }, { status: 200 });

    } catch (error) {
        console.error("Error extracting document content:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
} 