import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import path from "path";
import { writeFile } from "fs/promises";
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
        const fileExist = await documents.findOne({ filename: file.name, uploaderEmail: decoded.email });
        if (fileExist) {
            return NextResponse.json({ error: "Filename already exists" }, { status: 409 });
        }
        const filePath = path.join(process.cwd(), process.env.UPLOAD_DIR + file.name);
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(filePath, buffer);
        const newDoc = await documents.insertOne({
            filename: file.name,
            filePath: filePath,
            fileSize: file.size,
            uploaderEmail: decoded.email,
            usage: usage,
            createdAt: new Date(),
        });
        return NextResponse.json({ newDoc }, {status: 201});
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
