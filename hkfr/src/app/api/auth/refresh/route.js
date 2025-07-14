import { NextResponse } from "next/server";
import { isProd, verifyToken, generateToken, getTokenExpiry } from "@/utils/auth";

/**
 * Handles POST requests to refresh the access token using a valid refresh token.
 *
 * Retrieves the refresh token from cookies, verifies its validity, and if valid,
 * generates a new access token with the same user payload. Sets the new access token
 * as an HTTP-only cookie in the response. Returns a 401 error if the refresh token is expired or invalid.
 *
 * @param {Request} request - The incoming HTTP request object.
 * @returns {Promise<NextResponse>} The HTTP response with a new access token or an error message.
 */
export async function POST(request) {
    const refreshToken = request.cookies.get("refresh_token")?.value;
    const token = verifyToken(refreshToken, false);

    if (!token) {
        return NextResponse.json({ error: "Refresh Token Expired" },{
            status: 401,
            headers: { "Content-Type": "application/json" },
        });
    }

    // Generate a new access token with the same payload
    const payload = {
        id: token.id,
        email: token.email,
        role: token.role,
        expiresAt: Math.floor(Date.now() / 1000) + getTokenExpiry(true),
    };
    const accessToken = generateToken(payload, true);

    const response = NextResponse.json({
        status: 200,
        headers: { "Content-Type": "application/json" },
    });

    response.headers.set(
        "Set-Cookie",
        `token=${accessToken}; HttpOnly; Path=/; Max-Age=${getTokenExpiry(false)};${isProd ? ' Secure;' : ''}`
    );

    return response;
}