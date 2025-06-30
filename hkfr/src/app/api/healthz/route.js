import { NextResponse } from "next/server";

// This route is used for Kubernetes health check

export function GET() {
  return NextResponse.json({});
}