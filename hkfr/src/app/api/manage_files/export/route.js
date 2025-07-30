import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { pandocPdf } from "@/utils/pandoc";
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
        const searchParams = new URL(request.url).searchParams;
        const documentId = searchParams.get("documentId");
        if (!documentId) {
            return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: new ObjectId(documentId) });
        if (!document || !document.access.includes(decoded._id)) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }

        const fileName = document.filename;
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileToDownload = bucket.file(`${decoded._id}/${document._id}.md`);
        const stream = fileToDownload.createReadStream();

        const args = ['-f', 'markdown', '-t', 'pdf'];

        // Convert the file to PDF using pandoc

        const outputStream = await pandocPdf(stream, args);

        const response = new NextResponse(outputStream, {
            headers: {
                'Content-Type': 'application/octet-stream', 
                'Content-Disposition': `attachment; filename="download"; filename*=${encodeURIComponent(path.parse(fileName).name)}.pdf`,
            },
            status: 200
        });

        return response;
    } catch (error) {
        console.error("Export route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}