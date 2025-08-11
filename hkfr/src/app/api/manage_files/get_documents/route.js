import { NextResponse } from "next/server";
import { database } from "@/utils/db";
import { verifyToken } from "@/utils/auth";

/**
 * Handles GET requests to retrieve a list of resource documents uploaded by the authenticated user.
 *
 * Verifies the user's token from cookies, checks for proper authorization and role,
 * and returns a sorted list of document metadata if access is granted.
 * Responds with appropriate error messages and status codes for unauthorized, invalid, or forbidden access,
 * as well as for internal server errors.
 *
 * @param {Request} request - The incoming HTTP request object.
 * @returns {Promise<NextResponse>} JSON response containing the user's documents or an error message.
 */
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
        const fileType = searchParams.get('type');
        const documents = database.collection('documents');
        let targetDocs = null;
        if (fileType) {
            const prefix = new RegExp("^" + fileType, "i");
            targetDocs = await documents.find({ uploaderEmail: decoded.email, usage: "resource", fileType: { $regex: prefix }}).sort({ filename: 1 }).toArray();
        } else {
            targetDocs = await documents.find({ uploaderEmail: decoded.email, usage: "resource" }).sort({ filename: 1 }).toArray();
        }
        const result = targetDocs.map((obj) => {
            return {
                id: obj._id,
                filename: obj.filename, 
                fileSize: obj.fileSize, 
                createdAt: obj.createdAt
            }
        });
        return NextResponse.json({ documents: result }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}