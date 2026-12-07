import { NextResponse } from "next/server";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { isPinned?: boolean };
  const sql = getSql();
  await sql`
    update public.mading_notes
    set is_pinned = ${Boolean(body.isPinned)}
    where id = ${id}::uuid
  `;

  return NextResponse.json({ ok: true });
}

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
    delete from public.mading_notes
    where id = ${id}::uuid
      and (user_id = ${auth.ctx.userId}::uuid or ${isAdmin} = true)
    returning id
  `;

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Tidak punya izin atau catatan tidak ditemukan." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true });
}
