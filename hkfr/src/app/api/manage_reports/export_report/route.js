/* To be implemented */
import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import { storage } from "@/utils/gcs";
import { database } from "@/utils/db";
import { pandocPdf } from "@/utils/pandoc";
import { Readable } from "stream";
import { ObjectId } from "mongodb";
import { error } from "console";

export async function POST(request) {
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
        const {searchParams} = new URL(request.url);
        const reportId = searchParams.get("id");
        const reports = database.collection("reports");
        const report = reports.findOne({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: decoded.email},
                {editorEmails: decoded.email},
                {viewerEmails: decoded.email}
            ],
        });
        if (!report) {
            return NextResponse.json({ error: "No report you can access matches your request." }, { status: 404 });
        }
        const webStream = request.body;
        const stream = Readable.fromWeb(webStream);

        const args = ['-f', 'html', '-t', 'pdf'];

        // Convert the file to PDF using pandoc

        const outputStream = await pandocPdf(stream, args);

        const response = new NextResponse(outputStream, {
            headers: {
                'Content-Type': 'application/pdf', 
                'Content-Disposition': `attachment; filename=${encodeURIComponent(`${report.name}.pdf`)}`,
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