"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Radio,
  Users,
  BarChart3,
  MapPin,
  CalendarDays,
  Plus,
  UserCog,
  Pin,
  Store,
} from "lucide-react";
import {
  AnnouncementItem,
  HangoutSpot,
  JajanStall,
  MadingNote,
  MemberRecord,
  UserRole,
  YouthEvent,
  YouthPoll,
} from "@/types/tongkrongan";

interface AdminPanelProps {
  backendMode: "neon" | "demo";
  currentUserId: string;
  spots: HangoutSpot[];
  events: YouthEvent[];
  announcements: AnnouncementItem[];
  polls: YouthPoll[];
  madingNotes: MadingNote[];
  stalls: JajanStall[];
  members: MemberRecord[];
  onVerifySpot: (spotId: string, isVerified: boolean) => void;
  onDeleteSpot: (spotId: string) => void;
  onApproveEvent: (eventId: string, status: YouthEvent["status"]) => void;
  onDeleteEvent: (eventId: string) => void;
  onAddAnnouncement: (message: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onCreatePoll: (question: string, context: string, closesIn: string, options: string[]) => void;
  onTogglePinMading: (noteId: string, isPinned: boolean) => void;
  onDeleteMading: (noteId: string) => void;
  onAddStall: (stall: Omit<JajanStall, "id">) => void;
  onDeleteStall: (stallId: string) => void;
  onChangeMemberRole: (memberId: string, role: UserRole) => void;
}

export function AdminPanel({
  backendMode,
  currentUserId,
  spots,
  events,
  announcements,
  polls,
  madingNotes,
  stalls,
  members,
  onVerifySpot,
  onDeleteSpot,
  onApproveEvent,
  onDeleteEvent,
  onAddAnnouncement,
  onDeleteAnnouncement,
  onCreatePoll,
  onTogglePinMading,
  onDeleteMading,
  onAddStall,
  onDeleteStall,
  onChangeMemberRole,
}: AdminPanelProps) {
  const [tickerText, setTickerText] = useState("");
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollContext, setPollContext] = useState("");
  const [pollOptionsText, setPollOptionsText] = useState(
    "Pilihan A\nPilihan B\nPilihan C"
  );
  const [stallName, setStallName] = useState("");
  const [stallOwner, setStallOwner] = useState("");
  const [stallNearSpot, setStallNearSpot] = useState("");
  const [stallPrice, setStallPrice] = useState("Mulai Rp5.000");
  const [stallOpen, setStallOpen] = useState("16.00 – 22.00 WIB");
  const [stallBestSeller, setStallBestSeller] = useState("");
  const [stallPromo, setStallPromo] = useState("");
  const [stallCategory, setStallCategory] = useState<JajanStall["category"]>("Makanan");

  const pendingSpots = spots.filter((s) => !s.isVerified);
  const pendingEvents = events.filter((e) => e.status === "pending");

  const handleTickerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tickerText.trim()) return;
    onAddAnnouncement(tickerText.trim());
    setTickerText("");
  };

  const handleCreatePollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = pollOptionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!pollQuestion.trim() || opts.length < 2) return;
    onCreatePoll(
      pollQuestion.trim(),
      pollContext.trim() || "Keputusan bersama pemuda Desa Sukamaju.",
      "Berakhir 3 hari lagi",
      opts
    );
    setPollQuestion("");
    setPollContext("");
  };

  const handleAddStallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stallName.trim()) return;
    onAddStall({
      name: stallName.trim(),
      owner: stallOwner.trim() || "Pemuda Desa",
      nearSpot: stallNearSpot.trim() || "Balai Pemuda Sukamaju",
      priceStart: stallPrice.trim() || "Mulai Rp5.000",
      openTime: stallOpen.trim() || "16.00 – 22.00 WIB",
      bestSeller: stallBestSeller.trim() || "Menu Andalan",
      promoNote: stallPromo.trim() || "Harga ramah anak desa",
      category: stallCategory,
    });
    setStallName("");
    setStallOwner("");
    setStallNearSpot("");
    setStallBestSeller("");
    setStallPromo("");
  };

  return (
    <div className="space-y-8">
      {/* Admin Masthead */}
      <section className="card-tactile bg-surface bg-paper-dots p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-2.5 py-1 bg-terracotta text-white border border-border-strong mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Panel Admin Karang Taruna</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl mb-1">
            Kendali Data Desa, Verifikasi Spot &amp; Role Anggota
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl">
            Hanya akun dengan role <code className="font-mono font-bold text-ink">admin</code> yang memiliki akses ke panel ini.{" "}
            {backendMode === "demo"
              ? "Saat ini berjalan di Mode Demo Lokal."
              : "Terhubung langsung dengan Neon Serverless PostgreSQL."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 font-mono text-center shrink-0">
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-[10px] text-ink-muted uppercase">Spot Pending</div>
            <div className="font-display font-extrabold text-2xl text-terracotta">
              {pendingSpots.length}
            </div>
          </div>
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-[10px] text-ink-muted uppercase">Agenda Pending</div>
            <div className="font-display font-extrabold text-2xl text-kunyit">
              {pendingEvents.length}
            </div>
          </div>
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-[10px] text-ink-muted uppercase">Anggota</div>
            <div className="font-display font-extrabold text-2xl text-pandan">
              {members.length}
            </div>
          </div>
        </div>
      </section>

      {/* Grid: Member Role Management & Live Info Desa Ticker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Member Role Table */}
        <div className="lg:col-span-7 card-tactile bg-surface p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-1 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-terracotta" />
            <span>Manajemen Role Anggota ({members.length})</span>
          </h2>
          <p className="text-xs text-ink-muted mb-4">
            Promosikan anggota aktif menjadi Pengurus/Admin atau ubah kembali menjadi Anggota.
          </p>

          <div className="border-2 border-border-strong divide-y divide-border-subtle bg-canvas">
            {members.map((member) => {
              const isSelf = member.id === currentUserId;
              return (
                <div
                  key={member.id}
                  className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sm flex items-center gap-2">
                      <span>{member.displayName}</span>
                      {isSelf && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 bg-kunyit-soft border border-border-strong">
                          Kamu
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      {member.dusun}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold uppercase px-2 py-0.5 border border-border-strong ${
                        member.role === "admin"
                          ? "bg-terracotta text-white"
                          : "bg-pandan-soft text-pandan"
                      }`}
                    >
                      {member.role}
                    </span>

                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() =>
                        onChangeMemberRole(
                          member.id,
                          member.role === "admin" ? "anggota" : "admin"
                        )
                      }
                      className="btn-tactile bg-surface px-2.5 py-1 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {member.role === "admin"
                        ? "Jadikan Anggota"
                        : "Jadikan Admin"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info Desa Ticker Manager */}
        <div className="lg:col-span-5 card-tactile bg-surface-alt p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-1 flex items-center gap-2">
            <Radio className="w-5 h-5 text-terracotta" />
            <span>Pita Info Desa Live</span>
          </h2>
          <p className="text-xs text-ink-muted mb-4">
            Pengumuman singkat yang berjalan di pita paling atas halaman.
          </p>

          <form onSubmit={handleTickerSubmit} className="flex gap-2 mb-4">
            <input
              type="text"
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              placeholder="Misal: Kerja bakti dimulai 07.00..."
              className="flex-1 px-3 py-2 text-xs bg-surface border-2 border-border-strong"
            />
            <button
              type="submit"
              className="btn-tactile bg-terracotta text-white px-3 py-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Kirim
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-2.5 bg-surface border border-border-strong flex items-start justify-between gap-2 text-xs"
              >
                <span>{ann.message}</span>
                <button
                  type="button"
                  onClick={() => onDeleteAnnouncement(ann.id)}
                  className="text-ink-muted hover:text-terracotta shrink-0 cursor-pointer"
                  aria-label="Hapus pengumuman"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spot & Event Moderation */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spot Verification */}
        <div className="card-tactile bg-surface p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-pandan" />
            <span>Moderasi &amp; Verifikasi Spot ({spots.length})</span>
          </h2>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {spots.map((spot) => (
              <div
                key={spot.id}
                className="p-3 bg-canvas border-2 border-border-strong flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{spot.name}</div>
                  <div className="font-mono text-[11px] text-ink-muted">
                    {spot.dusun} • {spot.category}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onVerifySpot(spot.id, !spot.isVerified)}
                    className={`px-2.5 py-1 text-[11px] font-mono font-bold border border-border-strong cursor-pointer ${
                      spot.isVerified
                        ? "bg-pandan-soft text-pandan"
                        : "bg-kunyit text-ink"
                    }`}
                  >
                    {spot.isVerified ? "Terverifikasi ✓" : "ACC Spot"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSpot(spot.id)}
                    className="p-1.5 border border-border-strong bg-surface hover:bg-terracotta-soft text-terracotta cursor-pointer"
                    aria-label={`Hapus ${spot.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Event Approval */}
        <div className="card-tactile bg-surface p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-3 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-terracotta" />
            <span>Persetujuan Agenda Pemuda ({events.length})</span>
          </h2>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="p-3 bg-canvas border-2 border-border-strong flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{evt.title}</div>
                  <div className="font-mono text-[11px] text-ink-muted">
                    {evt.dateLabel} • {evt.organizer}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {evt.status !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => onApproveEvent(evt.id, "approved")}
                      className="px-2.5 py-1 text-[11px] font-mono font-bold bg-pandan text-white border border-border-strong inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      ACC
                    </button>
                  ) : (
                    <span className="px-2 py-1 text-[11px] font-mono font-bold bg-pandan-soft text-pandan border border-pandan/40">
                      Tayang
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(evt.id)}
                    className="p-1.5 border border-border-strong bg-surface hover:bg-terracotta-soft text-terracotta cursor-pointer"
                    aria-label={`Hapus ${evt.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Poll Creator + Mading Moderation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 card-tactile bg-surface-alt p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-1 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-senja" />
            <span>Buat Polling Resmi Baru ({polls.length})</span>
          </h2>
          <p className="text-xs text-ink-muted mb-3">
            Tanyakan prioritas kas atau agenda ke seluruh anggota desa.
          </p>

          <form onSubmit={handleCreatePollSubmit} className="space-y-3">
            <input
              type="text"
              required
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Pertanyaan polling..."
              className="w-full px-3 py-2 text-sm bg-surface border-2 border-border-strong"
            />
            <input
              type="text"
              value={pollContext}
              onChange={(e) => setPollContext(e.target.value)}
              placeholder="Konteks singkat (misal: Anggaran Rp300rb)"
              className="w-full px-3 py-2 text-xs bg-surface border-2 border-border-strong"
            />
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Opsi Jawaban (1 baris per opsi)
              </label>
              <textarea
                rows={3}
                value={pollOptionsText}
                onChange={(e) => setPollOptionsText(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-surface border-2 border-border-strong"
              />
            </div>
            <button
              type="submit"
              className="w-full btn-tactile bg-senja text-white py-2 text-xs font-bold cursor-pointer"
            >
              Terbitkan Polling
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 card-tactile bg-surface p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-terracotta" />
            <span>Moderasi Mading Pemuda ({madingNotes.length})</span>
          </h2>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {madingNotes.map((note) => (
              <div
                key={note.id}
                className="p-3 bg-canvas border-2 border-border-strong flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold mb-0.5">
                    {note.author}{" "}
                    <span className="font-mono font-normal text-ink-muted">
                      [{note.tag}] • {note.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">
                    {note.message}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePinMading(note.id, !note.isPinned)}
                    className={`p-1.5 border border-border-strong cursor-pointer ${
                      note.isPinned
                        ? "bg-kunyit text-ink"
                        : "bg-surface text-ink-muted"
                    }`}
                    title={note.isPinned ? "Lepas Pin" : "Pin ke Atas"}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMading(note.id)}
                    className="p-1.5 border border-border-strong bg-surface hover:bg-terracotta-soft text-terracotta cursor-pointer"
                    aria-label="Hapus catatan mading"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lapak Jajan & Rental Management */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 card-tactile bg-surface-alt p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-1 flex items-center gap-2">
            <Store className="w-5 h-5 text-pandan" />
            <span>Tambah Lapak Jajan / Rental</span>
          </h2>
          <p className="text-xs text-ink-muted mb-3">
            Daftarkan UMKM anak muda atau inventaris alat Karang Taruna agar muncul di Radar Jajan.
          </p>

          <form onSubmit={handleAddStallSubmit} className="space-y-2.5">
            <input
              type="text"
              required
              value={stallName}
              onChange={(e) => setStallName(e.target.value)}
              placeholder="Nama lapak / usaha *"
              className="w-full px-3 py-2 text-sm bg-surface border-2 border-border-strong"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={stallOwner}
                onChange={(e) => setStallOwner(e.target.value)}
                placeholder="Pemilik (misal: Mas Rian)"
                className="w-full px-3 py-2 text-xs bg-surface border-2 border-border-strong"
              />
              <select
                value={stallCategory}
                onChange={(e) =>
                  setStallCategory(e.target.value as JajanStall["category"])
                }
                className="w-full px-2.5 py-2 text-xs bg-surface border-2 border-border-strong"
              >
                <option value="Makanan">Makanan</option>
                <option value="Minuman">Minuman</option>
                <option value="Rental Alat">Rental Alat</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={stallNearSpot}
                onChange={(e) => setStallNearSpot(e.target.value)}
                placeholder="Dekat spot mana?"
                className="w-full px-3 py-2 text-xs bg-surface border-2 border-border-strong"
              />
              <input
                type="text"
                value={stallPrice}
                onChange={(e) => setStallPrice(e.target.value)}
                placeholder="Mulai Rp5.000"
                className="w-full px-3 py-2 text-xs font-mono bg-surface border-2 border-border-strong"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={stallOpen}
                onChange={(e) => setStallOpen(e.target.value)}
                placeholder="Jam buka"
                className="w-full px-3 py-2 text-xs font-mono bg-surface border-2 border-border-strong"
              />
              <input
                type="text"
                value={stallBestSeller}
                onChange={(e) => setStallBestSeller(e.target.value)}
                placeholder="Menu/alat andalan"
                className="w-full px-3 py-2 text-xs bg-surface border-2 border-border-strong"
              />
            </div>
            <input
              type="text"
              value={stallPromo}
              onChange={(e) => setStallPromo(e.target.value)}
              placeholder="Catatan promo warga (opsional)"
              className="w-full px-3 py-2 text-xs bg-surface border-2 border-border-strong"
            />
            <button
              type="submit"
              className="w-full btn-tactile bg-pandan text-white py-2 text-xs font-bold cursor-pointer"
            >
              Tambahkan Lapak
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 card-tactile bg-surface p-5 sm:p-6">
          <h2 className="font-display font-extrabold text-xl mb-3 flex items-center gap-2">
            <Store className="w-5 h-5 text-terracotta" />
            <span>Daftar Lapak Terdaftar ({stalls.length})</span>
          </h2>
          {stalls.length === 0 ? (
            <p className="text-xs text-ink-muted p-4 border-2 border-dashed border-border-strong bg-canvas">
              Belum ada lapak terdaftar. Tambahkan lewat form di sebelah kiri.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {stalls.map((stall) => (
                <div
                  key={stall.id}
                  className="p-3 bg-canvas border-2 border-border-strong flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{stall.name}</div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      {stall.category} • {stall.priceStart} • {stall.nearSpot}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteStall(stall.id)}
                    className="p-1.5 border border-border-strong bg-surface hover:bg-terracotta-soft text-terracotta cursor-pointer shrink-0"
                    aria-label={`Hapus ${stall.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
