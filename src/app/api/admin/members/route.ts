import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  const rows = await sql`
    select id, display_name, dusun, role, avatar_url, created_at
    from public.users
    order by created_at desc
  `;

  const members = rows.map((row) => ({
    id: String(row.id),
    displayName: String(row.display_name),
    dusun: String(row.dusun),
    role: row.role === "admin" ? "admin" : "anggota",
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    createdAt: String(row.created_at),
  }));

  return NextResponse.json({ members });
}
