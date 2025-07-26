import { NextResponse } from "next/server";
import { database } from "@/utils/db";
import { verifyToken } from "@/utils/auth";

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
        const documents = database.collection('documents');
        const targetDocs = await documents.find({ uploaderEmail: decoded.email, usage: "resource" }).sort({ filename: 1 }).toArray();
        const result = targetDocs.map((obj) => {
            return {
                id: obj._id,
                filename: obj.filename, 
                fileSize: obj.fileSize, 
                createdAt: obj.createdAt,
                changedAt: obj.changedAt
            }
        });
        return NextResponse.json({ documents: result }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}