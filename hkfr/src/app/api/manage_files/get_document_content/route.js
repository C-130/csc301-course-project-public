import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { storage } from "@/utils/gcs";
import path from "path";
import mammoth from "mammoth";

/**
 * Handles GET requests to retrieve the content of a user-uploaded document.
 * 
 * Authenticates the user via token, verifies access permissions, and fetches the specified document
 * from the database and cloud storage. Supports extracting and returning the content of .txt and .docx files.
 * Responds with appropriate error messages for unauthorized access, missing files, or unsupported file types.
 *
 * @param {Request} request - The incoming HTTP request object.
 * @returns {Promise<NextResponse>} JSON response containing file content, filename, and file type, or an error message.
 */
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
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const file = bucket.file(document.filePath);
        const fileExists = await file.exists();
        // Check if file exists
        if (!fileExists) {
            return NextResponse.json({ error: "File not found on server" }, { status: 404 });
        }

        const fileExtension = path.extname(filename).toLowerCase();
        let content = "";

        // Read file content based on file type
        if (fileExtension === '.docx') {
            try {
                const [buffer] = await file.download();
                const result = await mammoth.extractRawText({ buffer: buffer });
                content = result.value;
            } catch (error) {
                console.error("Error extracting DOCX content:", error);
                content = "[Error reading DOCX file. Please try downloading and re-uploading.]";
            }
        } else if (fileExtension === '.txt') {
            try {
                const [buffer] = await file.download();
                content = buffer.toString('utf8');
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