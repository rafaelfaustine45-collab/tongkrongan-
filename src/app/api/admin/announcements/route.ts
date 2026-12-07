import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { message?: string };
  if (!body.message?.trim()) {
    return NextResponse.json(
      { error: "Teks pengumuman wajib diisi." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const rows = await sql`
    insert into public.village_announcements (message, is_active, created_by)
    values (${body.message.trim().slice(0, 180)}, true, ${auth.ctx.userId}::uuid)
    returning *
  `;

  return NextResponse.json({ announcement: rows[0] }, { status: 201 });
}
