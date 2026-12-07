import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    name?: string;
    owner?: string;
    nearSpot?: string;
    priceStart?: string;
    openTime?: string;
    bestSeller?: string;
    promoNote?: string;
    category?: string;
  };

  if (!body.name?.trim()) {
    return NextResponse.json(
      { error: "Nama lapak wajib diisi." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const rows = await sql`
    insert into public.jajan_stalls (
      name, owner_name, near_spot, price_start, open_time, best_seller, promo_note, category, is_active, created_by
    ) values (
      ${body.name.trim()},
      ${body.owner?.trim() || "Pemuda Desa"},
      ${body.nearSpot?.trim() || "Balai Pemuda Sukamaju"},
      ${body.priceStart?.trim() || "Mulai Rp5.000"},
      ${body.openTime?.trim() || "16.00 – 22.00 WIB"},
      ${body.bestSeller?.trim() || "Menu Spesial"},
      ${body.promoNote?.trim() || "Harga bersahabat warga desa"},
      ${body.category ?? "Makanan"},
      true,
      ${auth.ctx.userId}::uuid
    )
    returning *
  `;

  return NextResponse.json({ stall: rows[0] }, { status: 201 });
}
