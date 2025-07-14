/* TO BE IMPLEMENTED */
import { NextResponse } from "next/server";
import { storage } from "@/utils/gcs";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";

/**
 * Handles GET requests to download a user-uploaded file.
 *
 * Authenticates the user via a token from cookies, verifies user role,
 * and retrieves the requested file from storage if the user is authorized.
 * Responds with the file as a stream if found, or returns appropriate error responses
 * for unauthorized access, invalid tokens, missing files, or server errors.
 *
 * @param {Request} request - The incoming HTTP request object.
 * @returns {Promise<Response>} The file stream response or a JSON error response.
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
        const filename = searchParams.get('filename');
        const documents = database.collection('documents');
        const toDownload = await documents.findOne({ filename: filename, uploaderEmail: decoded.email, usage: 'resource' });
        if (!toDownload) {
            return NextResponse.json({ error: "Filename doesn't exist." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const fileToDownload = bucket.file(toDownload.filePath);
        const stream = fileToDownload.createReadStream();
        return new Response(stream, {
            status: 200,
            headers: {
                'Content-Type': 'application/octet-stream', 
                'Content-Disposition': `attachment; filename="download"; filename*=${encodeURIComponent(filename)}`,
            }
        });
    } catch (error) {
        console.error("Error occurred", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}