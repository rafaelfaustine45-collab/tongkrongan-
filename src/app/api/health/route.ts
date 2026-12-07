import { NextResponse, connection } from "next/server";
import { getDatabaseConfig } from "@/lib/db/config";
import { getSql } from "@/lib/db/neon";

export async function GET() {
  await connection();
  const { isConfigured, isGoogleConfigured } = getDatabaseConfig();

  if (!isConfigured) {
    return NextResponse.json({
      status: "ok",
      backendMode: "demo",
      databaseConnected: false,
      googleOAuthConfigured: isGoogleConfigured,
      runtime: process.env.VERCEL ? "vercel" : "local",
    });
  }

  try {
    const sql = getSql();
    await sql`select 1 as ok`;

    return NextResponse.json({
      status: "ok",
      backendMode: "neon",
      databaseConnected: true,
      googleOAuthConfigured: isGoogleConfigured,
      error: null,
      runtime: process.env.VERCEL ? "vercel" : "local",
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        backendMode: "neon",
        databaseConnected: false,
        googleOAuthConfigured: isGoogleConfigured,
        error: err instanceof Error ? err.message : "Database ping failed",
      },
      { status: 500 }
    );
  }
}
