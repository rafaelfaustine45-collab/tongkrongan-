import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    title?: string;
    category?: string;
    spotId?: string | null;
    spotName?: string;
    timeLabel?: string;
    note?: string;
    maxMembers?: number;
    tags?: string[];
  };

  if (!body.title?.trim()) {
    return NextResponse.json(
      { error: "Judul ajakan lobby wajib diisi." },
      { status: 400 }
    );
  }

  const maxMembers = Math.max(2, Math.min(50, Number(body.maxMembers) || 5));
  const sql = getSql();

  const rows = await sql`
    insert into public.youth_lobbies (
      title, category, spot_id, spot_name, host_id, time_label, note, max_members, tags
    ) values (
      ${body.title.trim()},
      ${body.category ?? "Mabar"},
      ${body.spotId ? body.spotId : null},
      ${body.spotName?.trim() || "Balai Pemuda Sukamaju"},
      ${auth.ctx.userId}::uuid,
      ${body.timeLabel?.trim() || "Malam ini"},
      ${body.note?.trim() || "Merapat langsung ke lokasi ya!"},
      ${maxMembers},
      ${body.tags ?? []}
    )
    returning *
  `;

  const lobby = rows[0];
  await sql`
    insert into public.lobby_members (lobby_id, user_id)
    values (${String(lobby.id)}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (lobby_id, user_id) do nothing
  `;

  return NextResponse.json({ lobby }, { status: 201 });
}
