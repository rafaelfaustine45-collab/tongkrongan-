import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    tag?: string;
    message?: string;
    color?: string;
    isAnonymous?: boolean;
  };

  if (!body.message?.trim()) {
    return NextResponse.json(
      { error: "Isi catatan mading tidak boleh kosong." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const rows = await sql`
    insert into public.mading_notes (user_id, tag, message, color, is_anonymous, is_pinned)
    values (
      ${auth.ctx.userId}::uuid,
      ${body.tag ?? "Info Jalan"},
      ${body.message.trim().slice(0, 240)},
      ${body.color ?? "kunyit"},
      ${Boolean(body.isAnonymous)},
      false
    )
    returning *
  `;

  return NextResponse.json({ note: rows[0] }, { status: 201 });
}
