import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { database } from "@/utils/db";
import { verifyToken } from "@/utils/auth";

export async function PATCH(request) {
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
        const reportId = searchParams.get("report");
        const fileId = searchParams.get("resource");
        const documents = database.collection("documents");
        const reports = database.collection("reports");
        const report = await reports.findOneAndUpdate({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: decoded.email},
                {editorEmails: decoded.email}
            ]
        }, {
            $addToSet: {resourceIds: fileId},
        }, {
            returnDocument: "after",
        });
        if (!report) {
            return NextResponse.json({ error: "No report you can edit matches your request." }, { status: 404 });
        }
        const document = await documents.findOneAndUpdate({
            _id: new ObjectId(fileId),
        }, {
            $addToSet: {dependentIds: reportId},
        }, {
            returnDocument: "after",
        });
        if (!document) {
            return NextResponse.json({ error: "Resource not found." }, { status: 404 });
        }
        return NextResponse.json({ message: "Dependence updated." }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error"}, { status: 500 })
    }
}