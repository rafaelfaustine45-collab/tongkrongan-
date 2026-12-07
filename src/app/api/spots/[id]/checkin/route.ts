import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: spotId } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  const existing = await sql`
    select id
    from public.spot_checkins
    where spot_id = ${spotId}::uuid
      and user_id = ${auth.ctx.userId}::uuid
    limit 1
  `;

  if (existing.length > 0) {
    await sql`
      delete from public.spot_checkins
      where id = ${String(existing[0].id)}::uuid
    `;
    return NextResponse.json({ checkedIn: false });
  }

  await sql`
    insert into public.spot_checkins (spot_id, user_id)
    values (${spotId}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (spot_id, user_id) do nothing
  `;

  return NextResponse.json({ checkedIn: true });
}
