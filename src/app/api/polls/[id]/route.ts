import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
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

  const body = (await request.json()) as { isActive?: boolean };
  const sql = getSql();
  await sql`
    update public.youth_polls
    set is_active = ${Boolean(body.isActive)}
    where id = ${id}::uuid
  `;

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  await sql`delete from public.youth_polls where id = ${id}::uuid`;

  return NextResponse.json({ ok: true });
}
