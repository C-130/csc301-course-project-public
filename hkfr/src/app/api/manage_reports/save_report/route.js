import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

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
        const body = await request.json();
        const reportId = body.id;
        const newContent = body.content;
        const reports = database.collection("reports");
        const updatedReport = await reports.findOneAndUpdate({
            _id: new ObjectId(reportId),
            $or: [
                { ownerEmail: decoded.email },
                { editorEmails: decoded.email }
            ]
        }, {
            $set: {content: newContent}
        }, {
            returnDocument: "after"
        });
        if (!updatedReport) {
            return NextResponse.json({ error: "Permission denied or document not found." }, {status: 403});
        }
        return NextResponse.json({ message: "Saving successful."}, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}