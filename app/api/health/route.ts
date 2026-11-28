import { NextResponse } from "next/server";
import { isPostgresConfigured } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: isPostgresConfigured() ? "postgresql" : "local-json",
    timestamp: new Date().toISOString(),
  });
}
