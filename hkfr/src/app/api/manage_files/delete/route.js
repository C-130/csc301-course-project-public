import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { storage } from "@/utils/gcs";

/**
 * Handles DELETE requests to remove a user-uploaded document.
 *
 * Authenticates the user via a token, verifies user role, deletes the document record
 * from the database, and removes the corresponding file from cloud storage.
 * Returns appropriate JSON responses for authorization errors, missing files,
 * and server errors.
 *
 * @param {Request} request - The incoming HTTP request object.
 * @returns {Promise<NextResponse>} JSON response indicating the result of the operation.
 */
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
        const documents = database.collection('documents');
        const { searchParams } = new URL(request.url);
        const filename = searchParams.get('filename');
        const toDelete = await documents.findOne({ filename: filename, uploaderEmail: decoded.email, usage: "resource" });
        if (!toDelete) {
            return NextResponse.json({ error: "Filename doesn't exist." }, { status: 404 });
        }
        if (toDelete.dependentIds.length > 0) {
            // console.log(toDelete.dependentIds);
            return NextResponse.json({ error: "This document is still in use in reports." }, { status: 409});
        } else {
            const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
            const fileToDelete = bucket.file(toDelete.filePath);
            await fileToDelete.delete();
            await documents.deleteOne({ filename: filename, uploaderEmail: decoded.email, usage: "resource" });
            return NextResponse.json({ toDelete }, { status: 200 });
        }
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}