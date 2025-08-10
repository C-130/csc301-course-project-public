import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { Readable } from "stream";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";
import { storage } from "@/utils/gcs";

export async function POST(request) {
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
        const version = searchParams.get("version");
        const reports = database.collection("reports");
        const report = await reports.findOne({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: decoded.email},
                {editorEmails: decoded.email}
            ]
        });
        if (!report) {
            return NextResponse.json({ error: "No report you can edit matches your request." }, { status: 404 });
        }
        if (report.version != version) {
            return NextResponse.json({ error: "Outdated version. Please refresh." }, { status: 409 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const diffPath = `${report.contentPath}/version_${report.version}_diff_${report.diffPaths.length + 1}.bin`;
        const contentFile = bucket.file(diffPath);
        const gcsWriteStream = contentFile.createWriteStream({
            resumable: true, 
            contentType: "application/octet-stream",
        });
        const contentStream = Readable.from(request.body);
        await new Promise((resolve, reject) => {
            contentStream
            .pipe(gcsWriteStream)
            .on("finish", () => {
                console.log(`Saved to ${report.contentPath}`);
                resolve();
            })
            .on("error", (err) => {
                console.error("Saving failed:", err);
                reject(err);
            });
        });
        await reports.updateOne({
            _id: new ObjectId(reportId),
            $or: [
                {ownerEmail: decoded.email},
                {editorEmails: decoded.email}
            ]
        }, {
            $set: {updatedAt: new Date()},
            $push: {diffPaths: diffPath}
        });
        return NextResponse.json({ message: "Saving successful."}, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}