import { NextResponse, connection } from "next/server";
import { loadBootstrapPayload } from "@/lib/db/repository";

export async function GET() {
  await connection();
  try {
    const payload = await loadBootstrapPayload();
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat data desa dari Neon PostgreSQL.",
      },
      { status: 500 }
    );
  }
}
