import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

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
        const fileId = searchParams.get('fileId');
        const toDelete = await documents.findOneAndDelete({ _id: new ObjectId(fileId), uploader: decoded._id, usage: "resource" });
        if (!toDelete) {
            return NextResponse.json({ error: "File doesn't exist." }, { status: 404 });
        }
        await storage.bucket(process.env.USER_UPLOADS_BUCKET).file(`${decoded._id}/${toDelete._id}.md`).delete();
        return NextResponse.json({ toDelete }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}