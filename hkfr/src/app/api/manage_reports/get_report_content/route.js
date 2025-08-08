import { NextResponse } from "next/server";
import { storage } from "@/utils/gcs";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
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
        const reportId = searchParams.get("id");
        const reports = database.collection("reports");
        const report = await reports.findOne({
            _id: new ObjectId(reportId),
            $or: [
                { ownerEmail: decoded.email },
                { editorEmails: decoded.email },
                { viewerEmails: decoded.email }
            ]
        });
        if (!report) {
            return NextResponse.json({ error: "No report you can access matches your request." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const diffFiles = report.diffPaths.map(diffPath => bucket.file(`${report.contentPath}/${diffPath}`));
        const stream = new ReadableStream({
            async start(controller) {
                for (const diffFile of diffFiles) {
                    const [metadata] = await diffFile.getMetadata();
                    const size = Number(metadata.size);
                    const lengthBuffer = new Uint8Array(4);
                    new DataView(lengthBuffer.buffer).setUint32(0, size);
                    controller.enqueue(lengthBuffer);
                    const diffFileStream = diffFile.createReadStream();
                    const reader = diffFileStream.getReader ? diffFileStream.getReader() : diffFileStream;
                    for await (const chunk of reader) {
                        controller.enqueue(chunk);
                    }
                }
                controller.close();
            }
        });
        return new NextResponse(stream, {
            status: 200,
            headers: {
                "Content-Type": "application/octet-stream",
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error." }, { status: 500 });
    }
}
