import { NextResponse } from "next/server";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    crowd?: string;
    isVerified?: boolean;
    isOpenNow?: boolean;
  };

  const isAdmin = auth.ctx.profile.role === "admin";
  if (
    (body.isVerified !== undefined || body.isOpenNow !== undefined) &&
    !isAdmin
  ) {
    return NextResponse.json(
      {
        error:
          "Hanya Admin Karang Taruna yang dapat memverifikasi atau mengubah status spot.",
      },
      { status: 403 }
    );
  }

  const sql = getSql();

  if (body.crowd !== undefined) {
    if (!["Sepi", "Santai", "Rame", "Penuh"].includes(body.crowd)) {
      return NextResponse.json(
        { error: "Status keramaian tidak valid." },
        { status: 400 }
      );
    }
    await sql`
      update public.hangout_spots
      set crowd = ${body.crowd}
      where id = ${id}::uuid
        and (is_verified = true or ${isAdmin} = true)
    `;
  }

  if (isAdmin && body.isVerified !== undefined) {
    await sql`
      update public.hangout_spots
      set is_verified = ${Boolean(body.isVerified)}
      where id = ${id}::uuid
    `;
  }

  if (isAdmin && body.isOpenNow !== undefined) {
    await sql`
      update public.hangout_spots
      set is_open_now = ${Boolean(body.isOpenNow)}
      where id = ${id}::uuid
    `;
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sql = getSql();
  await sql`delete from public.hangout_spots where id = ${id}::uuid`;

  return NextResponse.json({ ok: true });
}
