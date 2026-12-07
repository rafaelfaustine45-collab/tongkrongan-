"use client";

import React, { useState } from "react";
import {
  X,
  Wifi,
  PlugZap,
  Clock,
  Wallet,
  MapPin,
  Users,
  MessageSquarePlus,
  CheckCircle2,
  Send,
} from "lucide-react";
import { CrowdLevel, HangoutSpot } from "@/types/tongkrongan";

interface SpotDetailModalProps {
  spot: HangoutSpot | null;
  onClose: () => void;
  userName: string;
  userDusun: string;
  onToggleCheckIn: (spotId: string) => void;
  onUpdateCrowd: (spotId: string, crowd: CrowdLevel) => void;
  onAddReview: (spotId: string, comment: string, vibeNote: string) => void;
}

const CROWD_LEVELS: CrowdLevel[] = ["Sepi", "Santai", "Rame", "Penuh"];

export function SpotDetailModal({
  spot,
  onClose,
  userName,
  userDusun,
  onToggleCheckIn,
  onUpdateCrowd,
  onAddReview,
}: SpotDetailModalProps) {
  const [comment, setComment] = useState("");
  const [vibeNote, setVibeNote] = useState("Nyaman & Asik");

  if (!spot) return null;

  const isCheckedIn = spot.checkedInUsers.includes(userName);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddReview(spot.id, comment.trim(), vibeNote);
    setComment("");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${spot.name}`}
    >
      <div className="card-tactile w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface p-5 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 btn-tactile bg-surface-alt p-1.5 cursor-pointer"
          aria-label="Tutup detail spot"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-10 mb-5">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs uppercase px-2 py-0.5 bg-terracotta text-white border border-border-strong font-bold">
              {spot.category}
            </span>
            <span className="font-mono text-xs px-2 py-0.5 bg-pandan-soft text-pandan border border-pandan/40 font-semibold">
              {spot.isOpenNow ? "Buka Sekarang" : "Tutup"}
            </span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-1">
            {spot.name}
          </h2>
          <p className="text-sm text-ink-muted flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-terracotta shrink-0" />
            <span>
              {spot.dusun} — {spot.addressHint}
            </span>
          </p>
        </div>

        {/* Key Specs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5 font-mono text-xs">
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-ink-muted flex items-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5" /> JAM BUKA
            </div>
            <div className="font-bold">{spot.openHours}</div>
          </div>
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-ink-muted flex items-center gap-1 mb-1">
              <Wallet className="w-3.5 h-3.5" /> BUDGET
            </div>
            <div className="font-bold">{spot.priceRange}</div>
          </div>
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-ink-muted flex items-center gap-1 mb-1">
              <Wifi className="w-3.5 h-3.5" /> WI-FI
            </div>
            <div className="font-bold">
              {spot.wifiMbps ? `${spot.wifiMbps} Mbps` : "Tidak Ada"}
            </div>
          </div>
          <div className="p-3 bg-canvas border-2 border-border-strong">
            <div className="text-ink-muted flex items-center gap-1 mb-1">
              <PlugZap className="w-3.5 h-3.5" /> COLOKAN
            </div>
            <div className="font-bold">{spot.plugCount}</div>
          </div>
        </div>

        {/* Description & Signature */}
        <p className="text-sm sm:text-base leading-relaxed text-ink mb-4">
          {spot.description}
        </p>

        <div className="mb-5">
          <div className="font-mono text-[11px] uppercase text-ink-muted mb-2 font-bold">
            Menu &amp; Aktivitas Andalan
          </div>
          <div className="flex flex-wrap gap-2">
            {spot.signatureItems.map((item) => (
              <span
                key={item}
                className="text-xs font-semibold px-2.5 py-1 bg-kunyit-soft border border-border-strong"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Live Crowd Reporter + Check-in */}
        <div className="p-4 bg-surface-alt border-2 border-border-strong mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <div className="font-display font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-terracotta" />
                <span>Update Kondisi Lapangan ({spot.checkedInCount} Anak di sini)</span>
              </div>
              <p className="text-xs text-ink-muted">
                Lagi nongkrong di sini? Bantu kasih tahu teman desa kondisi keramaian sekarang.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleCheckIn(spot.id)}
              className={`btn-tactile px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isCheckedIn ? "bg-pandan text-white" : "bg-terracotta text-white"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCheckedIn ? "Kamu Lagi di Sini ✓" : "Gas Check-in Sekarang"}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {CROWD_LEVELS.map((lvl) => {
              const active = spot.crowd === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateCrowd(spot.id, lvl)}
                  className={`py-1.5 text-xs font-mono font-bold border-2 transition-colors cursor-pointer ${
                    active
                      ? "bg-ink text-canvas border-border-strong"
                      : "bg-surface text-ink border-border-strong hover:bg-canvas"
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reviews / Live Spill Feed */}
        <div>
          <h3 className="font-display font-bold text-lg mb-3 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-terracotta" />
            <span>Spill Review Anak Desa ({spot.reviews.length})</span>
          </h3>

          <form onSubmit={handleSubmitReview} className="mb-4 space-y-2.5 bg-canvas p-3.5 border-2 border-border-strong">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Tulis info terbaru sebagai ${userName} (${userDusun})...`}
                className="flex-1 px-3 py-2 text-sm bg-surface border-2 border-border-strong focus:outline-none focus:border-terracotta"
              />
              <select
                value={vibeNote}
                onChange={(e) => setVibeNote(e.target.value)}
                className="px-2.5 py-2 text-xs font-semibold bg-surface border-2 border-border-strong"
              >
                <option value="Nyaman & Asik">Nyaman &amp; Asik</option>
                <option value="Wi-Fi Ngebut">Wi-Fi Ngebut</option>
                <option value="Rame & Seru">Rame &amp; Seru</option>
                <option value="Tenang Buat Nugas">Tenang Buat Nugas</option>
                <option value="Ramah Tanggal Tua">Ramah Tanggal Tua</option>
              </select>
            </div>
            <button
              type="submit"
              className="btn-tactile bg-terracotta text-white px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Kirim Info Kondisi
            </button>
          </form>

          <div className="space-y-2.5">
            {spot.reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3 bg-canvas border border-border-strong flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold">
                    {rev.author}{" "}
                    <span className="font-normal text-ink-muted">• {rev.dusun}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-pandan-soft text-pandan font-semibold">
                      {rev.vibeNote}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {rev.timestamp}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-ink">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
