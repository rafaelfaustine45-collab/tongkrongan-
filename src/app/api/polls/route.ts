import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    question?: string;
    context?: string;
    closesIn?: string;
    options?: string[];
  };

  const validOptions = (body.options ?? [])
    .map((o) => o.trim())
    .filter(Boolean);

  if (!body.question?.trim() || validOptions.length < 2) {
    return NextResponse.json(
      { error: "Pertanyaan polling dan minimal 2 pilihan wajib diisi." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const rows = await sql`
    insert into public.youth_polls (question, context, closes_in, is_active, created_by)
    values (
      ${body.question.trim()},
      ${body.context?.trim() || "Musyawarah pemuda Desa Sukamaju."},
      ${body.closesIn?.trim() || "Berakhir minggu ini"},
      true,
      ${auth.ctx.userId}::uuid
    )
    returning *
  `;
  const poll = rows[0];

  for (let i = 0; i < validOptions.length; i += 1) {
    await sql`
      insert into public.poll_options (poll_id, label, sort_order)
      values (${String(poll.id)}::uuid, ${validOptions[i]}, ${i + 1})
    `;
  }

  return NextResponse.json({ poll }, { status: 201 });
}
