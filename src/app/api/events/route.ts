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
    dateLabel?: string;
    timeLabel?: string;
    location?: string;
    description?: string;
    highlightBadge?: string;
  };

  if (!body.title?.trim()) {
    return NextResponse.json(
      { error: "Nama acara wajib diisi." },
      { status: 400 }
    );
  }

  const isAdmin = auth.ctx.profile.role === "admin";
  const status = isAdmin ? "approved" : "pending";
  const sql = getSql();

  const rows = await sql`
    insert into public.youth_events (
      title, category, date_label, time_label, location, organizer, description, highlight_badge, status, created_by
    ) values (
      ${body.title.trim()},
      ${body.category ?? "Musik & Seni"},
      ${body.dateLabel?.trim() || "Akhir Pekan Ini"},
      ${body.timeLabel?.trim() || "19.30 WIB"},
      ${body.location?.trim() || "Balai Pemuda Sukamaju"},
      ${isAdmin ? "Karang Taruna Desa Sukamaju" : `Usulan ${auth.ctx.profile.displayName}`},
      ${body.description?.trim() || "Kegiatan pemuda terbuka untuk seluruh warga muda Desa Sukamaju."},
      ${body.highlightBadge?.trim() || (isAdmin ? "Resmi Desa" : "Menunggu ACC Admin")},
      ${status},
      ${auth.ctx.userId}::uuid
    )
    returning *
  `;

  const evt = rows[0];
  await sql`
    insert into public.event_rsvps (event_id, user_id)
    values (${String(evt.id)}::uuid, ${auth.ctx.userId}::uuid)
    on conflict (event_id, user_id) do nothing
  `;

  return NextResponse.json({ event: evt, status }, { status: 201 });
}
