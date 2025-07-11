/* TO BE IMPLEMENTED */
import { NextResponse } from "next/server";
import fs from "fs";
import { verifyToken } from "@/utils/auth";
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
        const { searchParams } = new URL(request.url);
        const filename = searchParams.get('filename');
        const documents = database.collection('documents');
        const toDownload = await documents.findOne({ filename: filename, uploaderEmail: decoded.email, usage: 'resource' });
        if (!toDownload) {
            return NextResponse.json({ error: "Filename doesn't exist." }, { status: 404 });
        }
        const stream = fs.createReadStream(toDownload.filePath);
        return new Response(stream, {
            status: 200,
            headers: {
                'Content-Type': 'application/octet-stream', 
                'Content-Disposition': `attachment; filename="download"; filename*=${encodeURIComponent(filename)}`,
            }
        });
    } catch (error) {
        console.error("Error occurred", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}