import { NextResponse } from "next/server";
import { isProd } from "@/utils/auth";

/**
 * Handles POST requests to log out a user by clearing authentication and refresh tokens.
 * Sets expired cookies for 'token' and 'refresh_token' with appropriate security flags based on environment.
 * Returns a JSON response with status 200.
 */
export async function POST() {
    const response = NextResponse.json({
        status: 200,
        headers: { "Content-Type": "application/json" },
    });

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