"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowLeft,
  ShieldCheck,
  Users,
  Mail,
  Lock,
  UserPlus,
  LogIn,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const DUSUN_LIST = [
  "Dusun Krajan",
  "Dusun Tengah",
  "Sawah Utara",
  "Dusun Wetan",
  "Dusun Kali Bening",
  "Dusun Ngemplak",
];

interface LoginFormClientProps {
  dbConfigured: boolean;
  googleConfigured: boolean;
}

export function LoginFormClient({
  dbConfigured,
  googleConfigured,
}: LoginFormClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [dusun, setDusun] = useState("Dusun Krajan");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!dbConfigured) {
      setErrorMsg(
        "DATABASE_URL Neon belum diisi di .env.local. Kamu tetap bisa jelajah lewat Mode Demo di beranda."
      );
      return;
    }
    if (!googleConfigured) {
      setErrorMsg(
        "AUTH_GOOGLE_ID & AUTH_GOOGLE_SECRET dari Google Cloud Console belum diisi di .env.local."
      );
      return;
    }
    setLoading(true);
    await signIn("google", { callbackUrl: "/" });
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!dbConfigured) {
      setErrorMsg(
        "DATABASE_URL Neon belum dikonfigurasi di .env.local. Isi koneksi Neon terlebih dahulu."
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            displayName: displayName.trim() || email.split("@")[0],
            dusun,
          }),
        });
        const regJson = (await regRes.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!regRes.ok) {
          setErrorMsg(regJson.error || "Gagal mendaftar akun baru.");
          setLoading(false);
          return;
        }
        setInfoMsg("Akun anggota dibuat! Mengarahkan masuk...");
      }

      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMsg("Email atau password salah.");
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan autentikasi."
      );
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-canvas bg-paper-dots py-8 px-4 flex items-center justify-center">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Editorial Role Info Panel */}
        <section className="lg:col-span-5 card-tactile bg-surface-alt p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-ink-muted hover:text-ink mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Portal Desa
            </Link>

            <div className="inline-block font-mono text-[11px] font-bold uppercase px-2.5 py-1 bg-terracotta text-white border border-border-strong mb-3">
              Sistem Akses Anggota &amp; Admin
            </div>

            <h1 className="font-display font-extrabold text-3xl leading-tight mb-3">
              Masuk ke KUMPUL.DESA Sukamaju
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed mb-6">
              Autentikasi ditenagai <strong>Auth.js + Google Cloud Console OAuth 2.0</strong> dan database <strong>Neon Serverless PostgreSQL</strong>.
            </p>

            <div className="space-y-3">
              <div className="p-3.5 bg-surface border-2 border-border-strong">
                <div className="flex items-center gap-2 font-display font-bold text-sm mb-1">
                  <Users className="w-4 h-4 text-pandan" />
                  <span>Role: Anggota Pemuda</span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Otomatis didapat saat daftar/login Google. Bisa check-in spot, update keramaian, buat lobby mabar, RSVP agenda, voting, dan tempel catatan mading.
                </p>
              </div>

              <div className="p-3.5 bg-surface border-2 border-border-strong">
                <div className="flex items-center gap-2 font-display font-bold text-sm mb-1">
                  <ShieldCheck className="w-4 h-4 text-terracotta" />
                  <span>Role: Admin Karang Taruna</span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Verifikasi spot baru, setujui usulan agenda, kelola polling &amp; pengumuman Info Desa, tambah lapak jajan, moderasi mading, serta atur role anggota.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border-subtle text-[11px] font-mono text-ink-muted space-y-1">
            <div>
              Database Neon:{" "}
              <strong className={dbConfigured ? "text-pandan" : "text-terracotta"}>
                {dbConfigured ? "Terhubung" : "Mode Demo (Belum set DATABASE_URL)"}
              </strong>
            </div>
            <div>
              Google OAuth:{" "}
              <strong className={googleConfigured ? "text-pandan" : "text-ink-muted"}>
                {googleConfigured ? "Siap" : "Belum diisi di .env"}
              </strong>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-7 card-tactile bg-surface p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex border-2 border-border-strong bg-surface-alt mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold cursor-pointer ${
                mode === "signin" ? "bg-ink text-canvas" : "text-ink"
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold cursor-pointer ${
                mode === "signup" ? "bg-ink text-canvas" : "text-ink"
              }`}
            >
              Daftar Anggota Baru
            </button>
          </div>

          {/* Google Cloud OAuth Button */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full btn-tactile bg-kunyit-soft text-ink py-3 px-4 text-sm font-bold flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-2H12z"
              />
            </svg>
            <span>Lanjutkan dengan Google (Google Cloud OAuth)</span>
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-mono text-ink-muted">
            <span className="flex-1 h-px bg-border-strong/30" />
            <span>ATAU EMAIL DESA</span>
            <span className="flex-1 h-px bg-border-strong/30" />
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-terracotta-soft border-2 border-terracotta text-xs font-semibold text-ink flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 bg-pandan-soft border-2 border-pandan text-xs font-semibold text-pandan flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Nama Panggilan *
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Misal: Raka"
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Asal Dusun
                  </label>
                  <select
                    value={dusun}
                    onChange={(e) => setDusun(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  >
                    {DUSUN_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pemuda@sukamaju.id"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-tactile bg-terracotta text-white py-2.5 px-4 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {mode === "signin" ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? "Memproses..." : "Masuk Sekarang"}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? "Mendaftarkan..." : "Daftar sebagai Anggota"}</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
