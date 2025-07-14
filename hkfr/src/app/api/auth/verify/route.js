import { NextResponse } from "next/server";
import { verifyToken } from "@/utils/auth";
import { database } from "@/utils/db";

/**
 * Handles GET requests to retrieve authenticated user profile information.
 *
 * Verifies the user's token from cookies, checks for valid access and user role,
 * and fetches user details from the database. Returns user profile data if authorized,
 * or appropriate error responses for unauthorized, invalid, or non-existent users.
 */
export async function GET(request) {
    const token = request.cookies.get("token")?.value;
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
        const users = database.collection("users");
        const user = await users.findOne({ email: decoded.email });


        if (!user) {
            return NextResponse.json({ error: "User does not exist" },{
                status: 400,
                headers: { "Content-Type": "application/json" },
            });
        }

        return NextResponse.json({ 
            firstName: user.firstName, 
            lastName: user.lastName, 
            email: user.email, 
            role: user.role, 
            profilePicture: user.profilePicture, 
            phone: user.phone 
        },{
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" },{
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}

/**
 * Handles PATCH requests to update a user's profile.
 *
 * Authenticates the user via a token from cookies, verifies access rights,
 * and updates the user's profile information in the database.
 * Returns the updated user data on success, or an error response on failure.
 *
 * @param {Request} request - The incoming request object.
 * @returns {Promise<NextResponse>} JSON response with updated user data or error message.
 */
export async function PATCH(request) {
    const token = request.cookies.get("token")?.value;
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token, true);
    if (!decoded) {
        return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }

    if (decoded.role !== "USER" ) {
        return NextResponse.json({ error: "Access Denied" }, { status: 403 });
    }

    try {
        const body = await request.json();
        const { firstName, lastName, profilePicture, phone } = body;

        const users = database.collection("users");
        const updatedUser = await  users.updateOne({ email: decoded.email }, { $set: { firstName: firstName, lastName: lastName, profilePicture: profilePicture, phone: phone } })

        return NextResponse.json({
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            email: updatedUser.email,
            role: updatedUser.role,
            profilePicture: updatedUser.profilePicture,
            phone: updatedUser.phone,
        },{
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}