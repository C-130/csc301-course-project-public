import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

export async function DELETE(request) {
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
        const { documentId, collaboratorEmail } = body;
        if (!documentId || !collaboratorEmail) {
            return NextResponse.json({ error: "Document ID and collaborator email are required." }, { status: 400 });
        }

        const documents = database.collection('documents');
        const document = await documents.findOne({ _id: new ObjectId(documentId), uploader: decoded._id });
        if (!document) {
            return NextResponse.json({ error: "Document not found or access denied." }, { status: 404 });
        }

        const users = database.collection('users');
        const collaborator = await users.findOne({ email: collaboratorEmail });
        if (!collaborator) {
            return NextResponse.json({ error: "Collaborator not found." }, { status: 404 });
        }

        await documents.updateOne({ _id: new ObjectId(documentId) }, { $pull: { access: collaborator._id } });
        return NextResponse.json({ message: "Collaborator deleted successfully." }, { status: 200 });
    } catch (error) {
        console.error("Delete collaborator route error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}