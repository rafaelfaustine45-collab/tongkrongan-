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

  const body = (await request.json()) as { role?: string };
  if (body.role !== "admin" && body.role !== "anggota") {
    return NextResponse.json({ error: "Role tidak valid." }, { status: 400 });
  }

  if (id === auth.ctx.userId && body.role !== "admin") {
    return NextResponse.json(
      { error: "Admin tidak dapat menurunkan role akunnya sendiri." },
      { status: 400 }
    );
  }

  const sql = getSql();
  await sql`
    update public.users
    set role = ${body.role}, updated_at = now()
    where id = ${id}::uuid
  `;

  return NextResponse.json({ ok: true, role: body.role });
}
