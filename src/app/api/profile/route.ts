import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function PATCH(request: Request) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    displayName?: string;
    dusun?: string;
  };

  const displayName = body.displayName?.trim().slice(0, 40);
  const dusun = body.dusun?.trim().slice(0, 40);

  if (!displayName || !dusun) {
    return NextResponse.json(
      { error: "Nama panggilan dan dusun wajib diisi." },
      { status: 400 }
    );
  }

  const sql = getSql();
  await sql`
    update public.users
    set display_name = ${displayName},
        dusun = ${dusun},
        updated_at = now()
    where id = ${auth.ctx.userId}::uuid
  `;

  return NextResponse.json({ ok: true, displayName, dusun });
}
