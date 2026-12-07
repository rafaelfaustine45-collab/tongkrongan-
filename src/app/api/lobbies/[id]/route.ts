import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const isAdmin = auth.ctx.profile.role === "admin";
  const sql = getSql();
  const deleted = await sql`
    delete from public.youth_lobbies
    where id = ${id}::uuid
      and (host_id = ${auth.ctx.userId}::uuid or ${isAdmin} = true)
    returning id
  `;

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Tidak punya izin atau lobby tidak ditemukan." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true });
}
