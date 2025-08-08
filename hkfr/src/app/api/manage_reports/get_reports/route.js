import { NextResponse } from "next/server";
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
        const reports = database.collection('reports');
        const targetReports = await reports.find({ $or: [{ownerEmail: decoded.email}, {editorEmails: decoded.email}, {viewerEmails: decoded.email}] }).sort({ name: 1 }).toArray();
        const result = targetReports.map((obj) => {
            let permission = "viewer";
            if (obj.editorEmails.includes(decoded.email)) {
                permission = "editor";
            }
            else if (obj.ownerEmail === decoded.email) {
                permission = "owner";
            }
            return {
                id: obj._id,
                name: obj.name, 
                permission: permission, 
                createdAt: obj.createdAt,
                updatedAt: obj.updatedAt,
            }
        });
        return NextResponse.json({ reports: result }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}