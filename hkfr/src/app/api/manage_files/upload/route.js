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
        const data = await request.formData();
        const file = data.get('file');
        const usage = data.get('usage');
        if (!file) {
            return NextResponse.json({ error: "No files received." }, { status: 400 });
        }
        const documents = database.collection('documents');
        const fileExist = await documents.findOne({ filename: file.name, uploader: decoded._id });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }
        const userUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR, decoded.id);
        try {
            await fs.promises.access(userUploadDir, fs.constants.F_OK);
        } catch {
            await fs.promises.mkdir(userUploadDir, { recursive: true });
        }
        const filePath = path.join(userUploadDir, file.name);
        const buffer = Buffer.from(await file.arrayBuffer());
        await fs.promises.writeFile(filePath, buffer);
        const newDoc = await documents.insertOne({
            filename: file.name,
            filePath: filePath,
            fileSize: file.size,
            uploader: decoded._id,
            access: [decoded._id],
            usage: usage,
            createdAt: new Date(),
            changedAt: new Date(),
        });
        return NextResponse.json({ newDoc }, {status: 201});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
