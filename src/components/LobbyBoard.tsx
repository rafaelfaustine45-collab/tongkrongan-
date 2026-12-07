"use client";

import React, { useMemo, useState } from "react";
import {
  Gamepad2,
  Volleyball,
  BookOpen,
  Music,
  Plus,
  Clock,
  MapPin,
  Users,
  X,
  Check,
} from "lucide-react";
import { HangoutSpot, LobbyCategory, YouthLobby } from "@/types/tongkrongan";

interface LobbyBoardProps {
  lobbies: YouthLobby[];
  spots: HangoutSpot[];
  userName: string;
  onToggleJoinLobby: (lobbyId: string) => void;
  onCreateLobby: (lobby: YouthLobby) => void;
}

const LOBBY_FILTERS: ("Semua" | LobbyCategory)[] = [
  "Semua",
  "Mabar",
  "Olahraga",
  "Nugas",
  "Musik & Nobar",
];

function getLobbyIcon(category: LobbyCategory) {
  switch (category) {
    case "Mabar":
      return <Gamepad2 className="w-4 h-4" />;
    case "Olahraga":
      return <Volleyball className="w-4 h-4" />;
    case "Nugas":
      return <BookOpen className="w-4 h-4" />;
    case "Musik & Nobar":
      return <Music className="w-4 h-4" />;
  }
}

export function LobbyBoard({
  lobbies,
  spots,
  userName,
  onToggleJoinLobby,
  onCreateLobby,
}: LobbyBoardProps) {
  const [filter, setFilter] = useState<"Semua" | LobbyCategory>("Semua");
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<LobbyCategory>("Mabar");
  const [spotId, setSpotId] = useState(spots[0]?.id ?? "");
  const [timeLabel, setTimeLabel] = useState("Malam ini • 20.00 WIB");
  const [maxMembers, setMaxMembers] = useState("5");
  const [note, setNote] = useState("");

  const filtered = useMemo(() => {
    return lobbies.filter((l) => filter === "Semua" || l.category === filter);
  }, [lobbies, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const chosenSpot = spots.find((s) => s.id === spotId) ?? spots[0];
    const maxNum = Math.max(2, Math.min(30, Number(maxMembers) || 5));

    const created: YouthLobby = {
      id: `lob-${Date.now()}`,
      title: title.trim(),
      category,
      spotId: chosenSpot?.id ?? "custom",
      spotName: chosenSpot?.name ?? "Balai Desa",
      host: userName,
      timeLabel: timeLabel.trim() || "Malam ini",
      note:
        note.trim() ||
        "Merapat langsung ke titik kumpul ya, santai aja jangan sungkan!",
      currentMembers: [userName],
      maxMembers: maxNum,
      tags: [chosenSpot?.dusun ?? "Desa Sukamaju", `${maxNum} Slot`],
    };

    onCreateLobby(created);
    setTitle("");
    setNote("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="card-tactile bg-surface bg-paper-dots p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-bold uppercase px-2.5 py-1 bg-terracotta text-white border border-border-strong inline-block mb-2">
            Open Lobby / Ajakin Anak Desa
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl mb-1.5">
            Pengin mabar, sparing voli, atau nugas tapi gak ada barengan?
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl">
            Bikin ajakan terbuka atau langsung klik <strong>Gas Ikut</strong> di lobby yang tersedia. Jelas jamnya, jelas tempatnya, anti wacana!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-tactile bg-terracotta text-white px-5 py-3 text-sm font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>Buka Ajakan Baru</span>
        </button>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {LOBBY_FILTERS.map((cat) => {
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

      {/* Lobby Cards */}
      {filtered.length === 0 ? (
        <div className="card-tactile p-8 text-center bg-surface">
          <Users className="w-8 h-8 mx-auto text-terracotta mb-2" />
          <p className="font-display font-bold text-lg mb-1">
            Belum ada ajakan terbuka
          </p>
          <p className="text-sm text-ink-muted mb-4">
            Jadi yang pertama buka ajakan mabar, voli, atau nugas bareng anak desa!
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-tactile bg-terracotta text-white px-4 py-2 text-xs font-bold cursor-pointer"
          >
            + Buka Ajakan Baru
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((lobby) => {
          const joined = lobby.currentMembers.includes(userName);
          const isFull = lobby.currentMembers.length >= lobby.maxMembers;
          const pct = Math.min(
            100,
            Math.round((lobby.currentMembers.length / lobby.maxMembers) * 100)
          );

          return (
            <article
              key={lobby.id}
              className="card-tactile card-tactile-interactive p-5 flex flex-col justify-between bg-surface"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-2.5 py-1 bg-kunyit-soft border border-border-strong">
                    {getLobbyIcon(lobby.category)}
                    {lobby.category}
                  </span>
                  <span className="font-mono text-xs text-ink-muted inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {lobby.timeLabel}
                  </span>
                </div>

                <h2 className="font-display font-extrabold text-xl leading-snug mb-1.5">
                  {lobby.title}
                </h2>
                <div className="text-xs font-semibold text-terracotta flex items-center gap-1.5 mb-3">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{lobby.spotName}</span>
                  <span className="text-ink-muted">• Diundang oleh {lobby.host}</span>
                </div>

                <p className="text-sm text-ink-muted leading-relaxed mb-4">
                  {lobby.note}
                </p>

                {/* Slot Progress */}
                <div className="p-3 bg-canvas border border-border-strong mb-4">
                  <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-pandan" />
                      Slot Terisi
                    </span>
                    <span>
                      {lobby.currentMembers.length}/{lobby.maxMembers} Anak
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-alt border border-border-strong overflow-hidden mb-2.5">
                    <div
                      className={`h-full transition-all ${
                        isFull ? "bg-terracotta" : "bg-pandan"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lobby.currentMembers.map((member) => (
                      <span
                        key={member}
                        className={`text-[11px] px-2 py-0.5 border border-border-strong font-medium ${
                          member === userName
                            ? "bg-terracotta text-white font-bold"
                            : "bg-surface text-ink"
                        }`}
                      >
                        {member === userName ? `${member} (Kamu)` : member}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-border-subtle">
                <div className="flex flex-wrap gap-1.5">
                  {lobby.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] px-2 py-0.5 bg-surface-alt border border-border-subtle text-ink-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!joined && isFull}
                  onClick={() => onToggleJoinLobby(lobby.id)}
                  className={`btn-tactile px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    joined
                      ? "bg-pandan text-white"
                      : isFull
                        ? "bg-surface-alt text-ink-muted"
                        : "bg-terracotta text-white"
                  }`}
                >
                  {joined ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Ikut (Batal?)
                    </>
                  ) : isFull ? (
                    "Slot Penuh"
                  ) : (
                    "Gas Ikut!"
                  )}
                </button>
              </div>
            </article>
          );
        })}
        </div>
      )}

      {/* Create Lobby Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buka Ajakan Lobby Baru"
        >
          <div className="card-tactile w-full max-w-lg bg-surface p-5 sm:p-6 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 btn-tactile bg-surface-alt p-1.5 cursor-pointer"
              aria-label="Tutup form ajakan"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-extrabold text-2xl mb-1 pr-8">
              Buka Ajakan Tongkrongan
            </h2>
            <p className="text-xs text-ink-muted mb-4">
              Ajakan akan langsung muncul dengan nama kamu (<strong>{userName}</strong>).
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                  Judul Ajakan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Mabar Valorant / Futsal 5v5 / Ngopi Bahas Lomba"
                  className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as LobbyCategory)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  >
                    <option value="Mabar">Mabar</option>
                    <option value="Olahraga">Olahraga</option>
                    <option value="Nugas">Nugas</option>
                    <option value="Musik & Nobar">Musik &amp; Nobar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Pilih Spot
                  </label>
                  <select
                    value={spotId}
                    onChange={(e) => setSpotId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
                  >
                    {spots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                    Jam Kumpul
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
                    Maksimal Orang
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={maxMembers}
                    onChange={(e) => setMaxMembers(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-canvas border-2 border-border-strong"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: Bawa jaket ya, atau patungan air Rp3rb..."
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
                  className="btn-tactile bg-terracotta text-white px-5 py-2 text-sm font-bold cursor-pointer"
                >
                  Terbitkan Ajakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
