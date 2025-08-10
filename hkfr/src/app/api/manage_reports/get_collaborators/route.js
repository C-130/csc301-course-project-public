import { NextResponse } from "next/server";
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
        const reports = database.collection('reports');
        const report = await reports.findOne({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: decoded.email},
                {editorEmails: decoded.email},
                {viewerEmails: decoded.email}
            ],
        });
        if (!report) {
            return NextResponse.json({ error: "Permission denied or report doesn't exist."}, { status: 404 });
        }
        const ownerEmail = report.ownerEmail;
        const editorEmails = report.editorEmails;
        const viewerEmails = report.viewerEmails;
        editorEmails.sort();
        viewerEmails.sort();
        return NextResponse.json({ ownerEmail, editorEmails, viewerEmails}, {status: 200});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}