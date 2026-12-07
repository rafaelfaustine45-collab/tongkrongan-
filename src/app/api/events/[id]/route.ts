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

  const body = (await request.json()) as {
    status?: "approved" | "pending" | "rejected";
  };

  if (!body.status || !["approved", "pending", "rejected"].includes(body.status)) {
    return NextResponse.json({ error: "Status agenda tidak valid." }, { status: 400 });
  }

  const sql = getSql();
  await sql`
    update public.youth_events
    set status = ${body.status},
        highlight_badge = case when ${body.status} = 'approved' then 'Disetujui Admin' else highlight_badge end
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
  await sql`delete from public.youth_events where id = ${id}::uuid`;

  return NextResponse.json({ ok: true });
}
