import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    name?: string;
    category?: string;
    dusun?: string;
    addressHint?: string;
    openHours?: string;
    priceRange?: string;
    budgetTier?: string;
    wifiMbps?: number | null;
    plugCount?: string;
    vibes?: string[];
    signatureItems?: string[];
    description?: string;
    mapPos?: { x: number; y: number };
    accentTone?: string;
  };

  if (!body.name?.trim()) {
    return NextResponse.json(
      { error: "Nama spot wajib diisi." },
      { status: 400 }
    );
  }

  const isAdmin = auth.ctx.profile.role === "admin";
  const sql = getSql();

  const rows = await sql`
    insert into public.hangout_spots (
      name, category, dusun, address_hint, open_hours, is_open_now,
      price_range, budget_tier, wifi_mbps, plug_count, crowd,
      vibes, signature_items, description, map_x, map_y, accent_tone,
      is_verified, created_by
    ) values (
      ${body.name.trim()},
      ${body.category ?? "Angkringan"},
      ${body.dusun ?? auth.ctx.profile.dusun},
      ${body.addressHint?.trim() || "Dekat jalur utama dusun"},
      ${body.openHours?.trim() || "16.00 – 23.00 WIB"},
      true,
      ${body.priceRange?.trim() || "Rp5rb – Rp15rb"},
      ${body.budgetTier ?? "Hemat"},
      ${body.wifiMbps ?? null},
      ${body.plugCount ?? "Terbatas"},
      'Santai',
      ${body.vibes ?? ["Anti Kantong Kering"]},
      ${body.signatureItems ?? ["Kopi & Gorengan"]},
      ${
        body.description?.trim() ||
        `Spot tongkrongan baru usulan ${auth.ctx.profile.displayName}.`
      },
      ${Math.min(90, Math.max(10, Math.round(body.mapPos?.x ?? 50)))},
      ${Math.min(90, Math.max(10, Math.round(body.mapPos?.y ?? 50)))},
      ${body.accentTone ?? "terracotta"},
      ${isAdmin},
      ${auth.ctx.userId}::uuid
    )
    returning *
  `;

  return NextResponse.json(
    { spot: rows[0], isVerified: isAdmin },
    { status: 201 }
  );
}
