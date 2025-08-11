import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";
import { storage } from "@/utils/gcs";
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
        const reports = database.collection("reports");
        const { searchParams } = new URL(request.url);
        const reportId = searchParams.get("id");
        const toDelete = await reports.findOneAndDelete({_id: new ObjectId(reportId), ownerEmail: decoded.email});
        if (!toDelete) {
            return NextResponse.json({ error: "No report under your ownership matches your delete request." }, { status: 404 });
        }
        const bucket = storage.bucket(process.env.USER_UPLOADS_BUCKET);
        const [snapshotsToDelete] = await bucket.getFiles({prefix: toDelete.contentPath});
        await Promise.all(snapshotsToDelete.map(snapshot => snapshot.delete()));
        const documents = database.collection("documents");
        for (const resourceId of toDelete.resourceIds) {
            await documents.updateOne({
                _id: new ObjectId(resourceId),
            }, {
                $pull: {dependentIds: resourceId}
            });
        }
        return NextResponse.json({ name: toDelete.name }, { status: 200 });
    } catch (error) {
        return NextResponse.json( { error: "Internal Server Error" }, { status: 500 });
    }
}