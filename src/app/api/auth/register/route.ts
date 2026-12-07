import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDatabaseConfig } from "@/lib/db/config";
import { getSql } from "@/lib/db/neon";

export async function POST(request: Request) {
  const { isConfigured } = getDatabaseConfig();
  if (!isConfigured) {
    return NextResponse.json(
      { error: "Database Neon belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const body = (await request.json()) as {
    email?: string;
    password?: string;
    displayName?: string;
    dusun?: string;
  };

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const displayName = body.displayName?.trim().slice(0, 40) || email.split("@")[0];
  const dusun = body.dusun?.trim() || "Dusun Krajan";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password minimal 6 karakter." },
      { status: 400 }
    );
  }

  const sql = getSql();
  const existing = await sql`
    select id from public.users where email = ${email} limit 1
  `;
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Email sudah terdaftar. Silakan masuk saja." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const rows = await sql`
    insert into public.users (email, password_hash, display_name, dusun, role, provider)
    values (${email}, ${passwordHash}, ${displayName}, ${dusun}, 'anggota', 'credentials')
    returning id, email, display_name, dusun, role
  `;

  return NextResponse.json({ user: rows[0] }, { status: 201 });
}
