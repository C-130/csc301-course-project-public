import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { ObjectId } from "mongodb";

export async function PATCH(request) {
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
        const users = database.collection("users");
        const collaborator = await users.findOne({ email: body.email });
        if (!collaborator) {
            return NextResponse.json({ error: "Collaborator email doesn't exist."}, {status: 422});
        }
        const reports = database.collection("reports");
        const report = await reports.findOne({_id: new ObjectId(body.id), ownerEmail: decoded.email});
        if (!report) {
            return NextResponse.json({ error: "Permission denied or report doesn't exist."}, { status: 404 });
        }
        if (body.permission == "editor" && !report.editorEmails.includes(body.email)) {
            await reports.findOneAndUpdate({
                _id: new ObjectId(body.id),
            }, {
                $push: {editorEmails: body.email},
            });
            return NextResponse.json({ message: "New editor added." }, { status: 200 });
        }
        else if (body.permission == "viewer" && !report.viewerEmails.includes(body.email)) {
            await reports.findOneAndUpdate({
                _id: new ObjectId(body.id),
            }, {
                $push: {viewerEmails: body.email},
            });
            return NextResponse.json({ message: "New viewer added." }, { status: 200 });
        }
        return NextResponse.json({ error: "Invalid collaborator permission or collaborator already exists." }, { status: 422 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error." }, { status: 500 });
    }
}