import { NextResponse } from "next/server";
import { database } from "@/utils/db";
import { isProd, generateToken, comparePassword, getTokenExpiry } from "@/utils/auth";

/**
 * Handles POST requests for user login and visitor logout.
 *
 * Authenticates a user by verifying email and password, generates and sets access and refresh tokens as cookies upon successful login,
 * or clears authentication cookies if the request is from a visitor. Returns appropriate JSON responses for success, authentication errors, or server errors.
 *
 * @param {Request} request - The incoming HTTP request containing user credentials or visitor flag.
 * @returns {Promise<NextResponse>} JSON response with status and authentication cookies.
 */
export async function POST(request) {
    try {
        const body = await request.json();
        const { email, password, isVisitor } = body;
        const parseIsVisitor = typeof isVisitor === "boolean" ? isVisitor : isVisitor === "true";

        if (parseIsVisitor) {
            const response = NextResponse.json({
                status: 200,
                headers: { "Content-Type": "application/json" },
            });

            // Clear cookies
            response.headers.set(
                "Set-Cookie",
                `token=; HttpOnly; Path=/; Max-Age=0;${isProd ? ' Secure;' : ''}`
            );
            response.headers.append(
                "Set-Cookie",
                `refresh_token=; HttpOnly; Path=/; Max-Age=0;${isProd ? ' Secure;' : ''}`
            );
            return response;
        }

        const users = database.collection('users');
        const user = await users.findOne({ email: email });

        if (!user) {
            return NextResponse.json({ error: "User with this email does not exist" },{
                status: 401,
                headers: { "Content-Type": "application/json" },
            });
        }

        const isPasswordValid = comparePassword(password, user.password);
        if (!isPasswordValid) {
            return NextResponse.json({ error: "Password is invalid" },{
                status: 401,
                headers: { "Content-Type": "application/json" },
            });
        }

        const payload = {
            id: user._id,
            email: user.email,
            role: user.role,
            expiresAt: Math.floor(Date.now() / 1000) + getTokenExpiry(true),
        };
        
        const accessToken = generateToken(payload, true);
        const refreshToken = generateToken(payload, false);

        const response = NextResponse.json({
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
        response.headers.set(
            "Set-Cookie",
            `token=${accessToken}; HttpOnly; Path=/; Max-Age=${getTokenExpiry(true)};${isProd ? ' Secure;' : ''}`
        );

        response.headers.append(
            "Set-Cookie",
            `refresh_token=${refreshToken}; HttpOnly; Path=/; Max-Age=${getTokenExpiry(false)};${isProd ? ' Secure;' : ''}`
        );

        return response;

    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" },{
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}