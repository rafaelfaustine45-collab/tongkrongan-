"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Heart,
  Pin,
  Send,
  CheckCircle2,
  Megaphone,
} from "lucide-react";
import { MadingNote, YouthPoll } from "@/types/tongkrongan";

interface SuaraPemudaProps {
  polls: YouthPoll[];
  madingNotes: MadingNote[];
  userName: string;
  userDusun: string;
  onVotePoll: (pollId: string, optionId: string) => void;
  onAddMadingNote: (note: MadingNote) => void;
  onToggleLikeMading: (noteId: string) => void;
}

const NOTE_TAGS: MadingNote["tag"][] = [
  "Info Jalan",
  "Titip Barang",
  "Cari Teman",
  "Curhat Desa",
];

function getStickyClass(color: MadingNote["color"]): string {
  switch (color) {
    case "kunyit":
      return "bg-kunyit-soft";
    case "pandan":
      return "bg-pandan-soft";
    case "terracotta":
      return "bg-terracotta-soft";
    default:
      return "bg-surface";
  }
}

export function SuaraPemuda({
  polls,
  madingNotes,
  userName,
  userDusun,
  onVotePoll,
  onAddMadingNote,
  onToggleLikeMading,
}: SuaraPemudaProps) {
  const [tagFilter, setTagFilter] = useState<"Semua" | MadingNote["tag"]>("Semua");
  const [message, setMessage] = useState("");
  const [tag, setTag] = useState<MadingNote["tag"]>("Info Jalan");
  const [color, setColor] = useState<MadingNote["color"]>("kunyit");
  const [anonymous, setAnonymous] = useState(false);

  const filteredNotes = useMemo(() => {
    return madingNotes.filter((n) => tagFilter === "Semua" || n.tag === tagFilter);
  }, [madingNotes, tagFilter]);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const newNote: MadingNote = {
      id: `mad-${Date.now()}`,
      author: anonymous ? "Anonim Pemuda" : userName,
      dusun: userDusun.replace("Dusun ", ""),
      tag,
      message: message.trim(),
      timeAgo: "Baru saja",
      color,
      likes: 1,
      likedByMe: true,
    };
    onAddMadingNote(newNote);
    setMessage("");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="card-tactile bg-surface bg-paper-dots p-5 sm:p-7">
        <span className="font-mono text-xs font-bold uppercase px-2.5 py-1 bg-senja text-white border border-border-strong inline-block mb-2">
          Suara Pemuda &amp; Mading Desa
        </span>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl mb-1.5">
          Tentukan Arah Kas Tongkrongan &amp; Tempel Info Warga
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl">
          Voting transparan untuk fasilitas tongkrongan desa, ditambah papan mading digital buat titip info jalan, barang ketinggalan, atau ajakan spontan.
        </p>
      </section>

      {/* Voting Polls */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-terracotta" />
          <h2 className="font-display font-extrabold text-xl sm:text-2xl">
            Polling Cepat Pemuda Desa
          </h2>
        </div>

        {polls.length === 0 ? (
          <div className="card-tactile p-6 text-center bg-surface text-sm text-ink-muted">
            Belum ada polling aktif. Admin Karang Taruna bisa menerbitkan polling baru dari tab <strong>Admin Desa</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {polls.map((poll) => {
            const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

            return (
              <article
                key={poll.id}
                className="card-tactile bg-surface p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2 font-mono text-xs">
                    <span className="px-2 py-0.5 bg-kunyit-soft border border-border-strong font-bold">
                      {totalVotes} Suara Masuk
                    </span>
                    <span className="text-ink-muted">{poll.closesIn}</span>
                  </div>

                  <h3 className="font-display font-extrabold text-lg sm:text-xl leading-snug mb-1.5">
                    {poll.question}
                  </h3>
                  <p className="text-xs text-ink-muted mb-4">{poll.context}</p>

                  <div className="space-y-2.5">
                    {poll.options.map((opt) => {
                      const pct =
                        totalVotes > 0
                          ? Math.round((opt.votes / totalVotes) * 100)
                          : 0;
                      const isVoted = poll.votedOptionId === opt.id;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onVotePoll(poll.id, opt.id)}
                          className={`w-full text-left p-3 border-2 relative overflow-hidden cursor-pointer transition-colors ${
                            isVoted
                              ? "border-terracotta bg-canvas"
                              : "border-border-strong bg-canvas hover:bg-surface-alt"
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                              isVoted ? "bg-terracotta/25" : "bg-pandan/15"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between gap-3">
                            <span className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                              {isVoted && (
                                <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0" />
                              )}
                              <span>{opt.label}</span>
                            </span>
                            <span className="font-mono text-xs font-bold shrink-0">
                              {pct}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        )}
      </section>

      {/* Digital Mading Board */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Post Sticky Note */}
        <div className="lg:col-span-4 card-tactile bg-surface-alt p-5">
          <h2 className="font-display font-extrabold text-xl mb-1 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-terracotta" />
            <span>Tempel di Mading Desa</span>
          </h2>
          <p className="text-xs text-ink-muted mb-4">
            Bagikan info lampu jalan mati, barang tertinggal, atau cari teman olahraga pagi.
          </p>

          <form onSubmit={handleSubmitNote} className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Kategori Info
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value as MadingNote["tag"])}
                className="w-full px-3 py-2 text-sm bg-surface border-2 border-border-strong"
              >
                {NOTE_TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Isi Catatan *
              </label>
              <textarea
                rows={3}
                required
                maxLength={220}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis info singkat untuk anak muda desa..."
                className="w-full px-3 py-2 text-sm bg-surface border-2 border-border-strong focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1.5">
                Warna Kertas Tempel
              </label>
              <div className="flex gap-2">
                {(["kunyit", "pandan", "terracotta", "cream"] as const).map(
                  (c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 border-2 border-border-strong cursor-pointer ${getStickyClass(
                        c
                      )} ${color === c ? "ring-2 ring-terracotta ring-offset-1" : ""}`}
                      aria-label={`Warna ${c}`}
                    />
                  )
                )}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="w-4 h-4 accent-terracotta"
              />
              <span>Kirim sebagai Anonim Pemuda</span>
            </label>

            <button
              type="submit"
              className="w-full btn-tactile bg-terracotta text-white py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Tempel Catatan Sekarang</span>
            </button>
          </form>
        </div>

        {/* Sticky Notes Wall */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-extrabold text-xl">
              Dinding Catatan Pemuda ({filteredNotes.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(["Semua", ...NOTE_TAGS] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTagFilter(t)}
                  className={`px-2.5 py-1 text-xs font-bold border-2 border-border-strong cursor-pointer ${
                    tagFilter === t
                      ? "bg-ink text-canvas"
                      : "bg-surface text-ink hover:bg-surface-alt"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="card-tactile p-8 text-center bg-surface text-sm text-ink-muted">
              Belum ada catatan tempel di kategori ini. Yuk tempel info pertama di samping!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredNotes.map((note) => (
              <article
                key={note.id}
                className={`card-tactile p-4 flex flex-col justify-between ${getStickyClass(
                  note.color
                )}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-surface border border-border-strong inline-flex items-center gap-1">
                        <Pin className="w-3 h-3 text-terracotta" />
                        {note.tag}
                      </span>
                      {note.isPinned && (
                        <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-terracotta text-white border border-border-strong">
                          Disematkan
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {note.timeAgo}
                    </span>
                  </div>

                  <p className="text-sm font-medium leading-relaxed mb-4">
                    &ldquo;{note.message}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-xs">
                  <span className="font-bold">
                    {note.author}{" "}
                    <span className="font-normal text-ink-muted">• {note.dusun}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleLikeMading(note.id)}
                    className={`px-2.5 py-1 border border-border-strong font-mono text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      note.likedByMe
                        ? "bg-terracotta text-white"
                        : "bg-surface text-ink hover:bg-surface-alt"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        note.likedByMe ? "fill-current" : ""
                      }`}
                    />
                    <span>{note.likes}</span>
                  </button>
                </div>
              </article>
            ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
