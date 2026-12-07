import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: pollId } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { optionId?: string };
  if (!body.optionId) {
    return NextResponse.json(
      { error: "Pilihan vote wajib ditentukan." },
      { status: 400 }
    );
  }

  const sql = getSql();
  await sql`
    insert into public.poll_votes (poll_id, option_id, user_id)
    values (${pollId}::uuid, ${body.optionId}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (poll_id, user_id)
    do update set option_id = excluded.option_id
  `;

  return NextResponse.json({ ok: true });
}
