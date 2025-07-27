import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import fs from "fs";
import { database } from "@/utils/db";
import { nodePandoc } from "@/utils/pandoc";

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
        const body = await request.json();
        const { documentId } = body;
        if (!documentId) {
            return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: documentId });
        if (!document || !document.access.includes(decoded._id)) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }

        const documentAuthor = document.uploader;

        const fileName = document.filename;
        const userUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR, documentAuthor);
        const filePath = path.join(userUploadDir, fileName);

        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: "File not found." }, { status: 404 });
        }

        const pdfFilePath = path.join(userUploadDir, `${path.parse(fileName).name}.pdf`);
        const args = ['-f', 'markdown', '-t', 'pdf', '-o', pdfFilePath];

        // Convert the file to PDF using pandoc
        nodePandoc(filePath, args, 'pdf');

        const blob = await fs.promises.readFile(pdfFilePath);

        const response = new NextResponse(blob, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${path.parse(fileName).name}.pdf"`,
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