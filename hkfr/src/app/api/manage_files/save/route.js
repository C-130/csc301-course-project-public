import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import fs from "fs";
import { database } from "@/utils/db";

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
        const { documentId, fileName, newContent } = body;
        if (!documentId || !fileName || newContent === undefined || newContent === null) {
            return NextResponse.json({ error: "Document ID, file name, and new content are required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: documentId, collaborators: decoded._id });
        if (!document) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }
        const userUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR, decoded._id);
        const filePath = path.join(userUploadDir, fileName);
        
        // Check if the file exists before writing
        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: "File does not exist." }, { status: 404 });
        }

        await fs.promises.writeFile(filePath, newContent, "utf-8");
        return NextResponse.json({ message: "File content updated successfully." }, { status: 200 });        
    } catch (error) {
        console.error("Edit report route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}