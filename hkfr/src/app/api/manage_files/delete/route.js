import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { Storage } from "@google-cloud/storage";
import { database } from "@/utils/db";
import { storage } from "@/utils/gcs";

export async function DELETE(request) {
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
        const documents = database.collection('documents');
        const { searchParams } = new URL(request.url);
        const filename = searchParams.get('filename');
        const toDelete = await documents.findOneAndDelete({ filename: filename, uploaderEmail: decoded.email, usage: "resource" });
        if (!toDelete) {
            return NextResponse.json({ error: "Filename doesn't exist." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileToDelete = bucket.file(toDelete.filePath);
        await fileToDelete.delete();
        return NextResponse.json({ toDelete }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}