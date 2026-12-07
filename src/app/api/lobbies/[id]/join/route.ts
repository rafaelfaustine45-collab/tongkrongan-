import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: lobbyId } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  const existing = await sql`
    select id from public.lobby_members
    where lobby_id = ${lobbyId}::uuid and user_id = ${auth.ctx.userId}::uuid
    limit 1
  `;

  if (existing.length > 0) {
    await sql`delete from public.lobby_members where id = ${String(existing[0].id)}::uuid`;
    return NextResponse.json({ joined: false });
  }

  const lobbyRows = await sql`
    select max_members from public.youth_lobbies where id = ${lobbyId}::uuid limit 1
  `;
  const countRows = await sql`
    select count(*)::int as total from public.lobby_members where lobby_id = ${lobbyId}::uuid
  `;

  const maxMembers = Number(lobbyRows[0]?.max_members ?? 0);
  const currentTotal = Number(countRows[0]?.total ?? 0);

  if (lobbyRows.length > 0 && currentTotal >= maxMembers) {
    return NextResponse.json(
      { error: "Slot lobby sudah penuh." },
      { status: 409 }
    );
  }

  await sql`
    insert into public.lobby_members (lobby_id, user_id)
    values (${lobbyId}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (lobby_id, user_id) do nothing
  `;

  return NextResponse.json({ joined: true });
}
