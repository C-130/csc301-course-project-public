import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import fs from "fs";
import { database } from "@/utils/db";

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
        const body = await request.json();
        const fileName = body.filename;
        if (!fileName) {
            return NextResponse.json({ error: "Filename is required" }, { status: 400 });
        }

        const documents = database.collection('documents');
        const fileExist = await documents.findOne({ filename: fileName, uploader: decoded._id });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }
        const userUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR, decoded._id);
        try {
            await fs.promises.access(userUploadDir, fs.constants.F_OK);
        } catch {
            await fs.promises.mkdir(userUploadDir, { recursive: true });
        }
        const filePath = path.join(userUploadDir, fileName);
        await fs.promises.writeFile(filePath, "");
        const newDoc = await documents.insertOne({
            filename: fileName,
            filePath: filePath,
            fileSize: 0,
            uploader: decoded._id,
            access: [decoded._id],
            usage: 'resource',
            createdAt: new Date(),
            changedAt: new Date(),
        });
        return NextResponse.json({ newDoc }, {status: 201});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
