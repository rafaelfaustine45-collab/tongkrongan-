import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  const existing = await sql`
    select id from public.event_rsvps
    where event_id = ${eventId}::uuid and user_id = ${auth.ctx.userId}::uuid
    limit 1
  `;

  if (existing.length > 0) {
    await sql`delete from public.event_rsvps where id = ${String(existing[0].id)}::uuid`;
    return NextResponse.json({ joined: false });
  }

  await sql`
    insert into public.event_rsvps (event_id, user_id)
    values (${eventId}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (event_id, user_id) do nothing
  `;

  return NextResponse.json({ joined: true });
}
