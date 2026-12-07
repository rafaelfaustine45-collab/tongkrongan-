"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Plus,
  CheckCircle2,
  X,
  Trophy,
} from "lucide-react";
import { AgendaCategory, YouthEvent } from "@/types/tongkrongan";

interface AgendaBoardProps {
  events: YouthEvent[];
  userName: string;
  onToggleRsvp: (eventId: string) => void;
  onCreateEvent: (event: YouthEvent) => void;
}

const AGENDA_CATEGORIES: ("Semua" | AgendaCategory)[] = [
  "Semua",
  "Turnamen",
  "Musik & Seni",
  "Kreatif & Skill",
  "Sosial Desa",
];

export function AgendaBoard({
  events,
  userName,
  onToggleRsvp,
  onCreateEvent,
}: AgendaBoardProps) {
  const [filter, setFilter] = useState<"Semua" | AgendaCategory>("Semua");
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<AgendaCategory>("Musik & Seni");
  const [dateLabel, setDateLabel] = useState("Sabtu, 26 Des");
  const [timeLabel, setTimeLabel] = useState("19.30 – 22.00 WIB");
  const [location, setLocation] = useState("Pendopo Balai Desa Sukamaju");
  const [description, setDescription] = useState("");

  const filtered = useMemo(() => {
    return events.filter(
      (e) =>
        e.status !== "rejected" &&
        (filter === "Semua" || e.category === filter)
    );
  }, [events, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newEvt: YouthEvent = {
      id: `evt-${Date.now()}`,
      title: title.trim(),
      category,
      dateLabel: dateLabel.trim() || "Akhir Pekan Ini",
      timeLabel: timeLabel.trim() || "19.30 WIB",
      location: location.trim() || "Balai Pemuda Sukamaju",
      organizer: `Usulan ${userName}`,
      description:
        description.trim() ||
        "Kegiatan pemuda terbuka untuk seluruh warga muda Desa Sukamaju.",
      rsvpCount: 1,
      isJoined: true,
      highlightBadge: "Menunggu ACC Admin",
      status: "pending",
    };

    onCreateEvent(newEvt);
    setTitle("");
    setDescription("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="card-tactile bg-surface bg-paper-dots p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-bold uppercase px-2.5 py-1 bg-pandan text-white border border-border-strong inline-block mb-2">
            Kalender Karang Taruna &amp; Komunitas
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl mb-1.5">
            Agenda Pemuda Desa Sukamaju
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl">
            Turnamen esports RT, panggung akustik tepi sawah, sampai kerja bakti ngopi bareng. Konfirmasi kehadiran biar panitia siapin konsumsi!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-tactile bg-pandan text-white px-5 py-3 text-sm font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>Usulkan Agenda Desa</span>
        </button>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {AGENDA_CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-bold border-2 border-border-strong cursor-pointer transition-colors ${
                active
                  ? "bg-ink text-canvas"
                  : "bg-surface text-ink hover:bg-surface-alt"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Events List */}
      {filtered.length === 0 ? (
        <div className="card-tactile p-8 text-center bg-surface">
          <CalendarDays className="w-8 h-8 mx-auto text-pandan mb-2" />
          <p className="font-display font-bold text-lg mb-1">
            Belum ada agenda pemuda
          </p>
          <p className="text-sm text-ink-muted mb-4">
            Admin Karang Taruna bisa langsung menambahkan agenda resmi, atau anggota bisa mengusulkan ide kegiatan baru.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-tactile bg-pandan text-white px-4 py-2 text-xs font-bold cursor-pointer"
          >
            + Buat / Usulkan Agenda
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((evt) => (
          <article
            key={evt.id}
            className="card-tactile card-tactile-interactive bg-surface p-5 sm:p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 bg-surface-alt border border-border-strong">
                    {evt.category}
                  </span>
                  {evt.highlightBadge && (
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-kunyit text-ink border border-border-strong inline-flex items-center gap-1">
                      <Trophy className="w-3 h-3" />
                      {evt.highlightBadge}
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-bold text-terracotta inline-flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {evt.dateLabel}
                </span>
              </div>

              <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-snug mb-2">
                {evt.title}
              </h2>

              <p className="text-sm text-ink-muted leading-relaxed mb-4">
                {evt.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono mb-4">
                <div className="p-2.5 bg-canvas border border-border-strong flex items-center gap-2">
                  <Clock className="w-4 h-4 text-terracotta shrink-0" />
                  <span>{evt.timeLabel}</span>
                </div>
                <div className="p-2.5 bg-canvas border border-border-strong flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-pandan shrink-0" />
                  <span className="truncate">{evt.location}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold">{evt.organizer}</div>
                <div className="font-mono text-xs text-ink-muted inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-pandan" />
                  <span>{evt.rsvpCount} pemuda konfirmasi hadir</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleRsvp(evt.id)}
                className={`btn-tactile px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  evt.isJoined
                    ? "bg-pandan text-white"
                    : "bg-terracotta text-white"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {evt.isJoined ? "Terdaftar Hadir ✓" : "Gas Hadir (RSVP)"}
              </button>
            </div>
          </article>
        ))}
        </div>
      )}

      {/* Propose Event Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Usulkan Agenda Pemuda"
        >
          <div className="card-tactile w-full max-w-lg bg-surface p-5 sm:p-6 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 btn-tactile bg-surface-alt p-1.5 cursor-pointer"
              aria-label="Tutup form usulan agenda"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-extrabold text-2xl mb-1 pr-8">
              Usulkan Agenda Pemuda
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              Punya ide turnamen, kelas skill, atau bakti sosial? Ajukan biar anak desa bisa RSVP.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                  Nama Acara *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Turnamen Catur Kilat Malam Minggu"
                  className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AgendaCategory)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  >
                    <option value="Turnamen">Turnamen</option>
                    <option value="Musik & Seni">Musik &amp; Seni</option>
                    <option value="Kreatif & Skill">Kreatif &amp; Skill</option>
                    <option value="Sosial Desa">Sosial Desa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Tanggal
                  </label>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Jam
                  </label>
                  <input
                    type="text"
                    value={timeLabel}
                    onChange={(e) => setTimeLabel(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan konsep kegiatan dan apa yang perlu dibawa..."
                  className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold border-2 border-border-strong bg-surface-alt cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-tactile bg-pandan text-white px-5 py-2 text-sm font-bold cursor-pointer"
                >
                  Publikasikan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
