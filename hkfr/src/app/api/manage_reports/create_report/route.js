import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";

export async function POST(request) {
    try {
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
        const body = await request.json();
        const reportName = body.name;
        const reportId = new ObjectId();
        const creationDate = new Date();
        const reports = database.collection("reports");
        const newReport = await reports.insertOne({
            _id: reportId,
            name: reportName,
            version: 0,
            createdAt: creationDate,
            updatedAt: creationDate,
            ownerEmail: decoded.email, 
            editorEmails: [],
            viewerEmails: [],
            contentPath: `${decoded.id}/report/${reportId}`,
            diffPaths: [],
            resourceIds: [],
        });
        return NextResponse.json({ id: reportId }, {status: 201});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error." }, {status: 500});
    }
}