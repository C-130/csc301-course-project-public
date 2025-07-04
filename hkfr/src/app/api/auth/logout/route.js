import { NextResponse } from "next/server";
import { isProd } from "@/utils/auth";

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