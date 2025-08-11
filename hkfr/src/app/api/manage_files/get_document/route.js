import { NextResponse } from "next/server";
import { storage } from "@/utils/gcs";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import mime from "mime";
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
        const fileId = searchParams.get('resource');
        const reportId = searchParams.get('report');
        const documents = database.collection('documents');
        const toDownload = await documents.findOne({_id: new ObjectId(fileId), dependentIds: reportId});
        if (!toDownload) {
            return NextResponse.json({ error: "Resource doesn't exist." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileToDownload = bucket.file(toDownload.filePath);
        const stream = fileToDownload.createReadStream();
        const mimeType = mime.getType(toDownload.filename) || "application/octet-stream";
        return new Response(stream, {
            status: 200,
            headers: {
                'Content-Type': mimeType,
                'Cache-Control': "no-store",
            }
        });
    } catch (error) {
        console.error("Error occurred", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}