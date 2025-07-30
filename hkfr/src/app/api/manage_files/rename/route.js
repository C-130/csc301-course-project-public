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
        const { fileId, newName } = body;

        // Validate input
        if (!fileId || !newName) {
            return NextResponse.json({ error: "Invalid input" }, { status: 400 });
        }

        const documents = database.collection('documents');

        // Check if file exists
        const file = await documents.findUnique({
            where: { _id: new ObjectId(fileId), uploader: decoded._id }
        });
        if (!file) {
            return NextResponse.json({ error: "File not found" }, { status: 404 });
        }
        // Check if new name already exists
        const existingFile = await documents.findOne({
            filename: newName,
            uploader: decoded._id
        });

        if (existingFile) {
            return NextResponse.json({ error: "File with this name already exists" }, { status: 409 });
        }

        const path = `${decoded._id}/${file.name}`;

        // Rename file in storage
        await storage.bucket(process.env.USER_UPLOADS_BUCKET).file(path).rename(newName);

        // Update file metadata in database
        await documents.update({
            where: { id: fileId },
            data: { name: newName }
        });

        return NextResponse.json({ message: "File renamed successfully" }, { status: 200 });
    } catch (error) {
        console.error("Rename route error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}