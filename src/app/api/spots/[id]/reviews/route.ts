import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: spotId } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    comment?: string;
    vibeNote?: string;
  };

  if (!body.comment?.trim()) {
    return NextResponse.json(
      { error: "Komentar kondisi spot tidak boleh kosong." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const rows = await sql`
    insert into public.spot_reviews (spot_id, user_id, comment, vibe_note)
    values (
      ${spotId}::uuid,
      ${auth.ctx.userId}::uuid,
      ${body.comment.trim().slice(0, 400)},
      ${body.vibeNote?.trim() || "Nyaman & Asik"}
    )
    returning *
  `;

  return NextResponse.json({ review: rows[0] }, { status: 201 });
}
