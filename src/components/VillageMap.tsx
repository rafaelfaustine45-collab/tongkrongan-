"use client";

import React from "react";
import {
  MapPin,
  Wifi,
  Users,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Flame,
} from "lucide-react";
import { HangoutSpot } from "@/types/tongkrongan";

interface VillageMapProps {
  spots: HangoutSpot[];
  selectedSpotId: string;
  onSelectSpot: (spotId: string) => void;
  onOpenDetail: (spot: HangoutSpot) => void;
  onToggleCheckIn: (spotId: string) => void;
  userName: string;
}

const CROWD_COLORS: Record<HangoutSpot["crowd"], string> = {
  Sepi: "bg-pandan text-white",
  Santai: "bg-senja text-white",
  Rame: "bg-terracotta text-white",
  Penuh: "bg-kunyit text-ink",
};

export function VillageMap({
  spots,
  selectedSpotId,
  onSelectSpot,
  onOpenDetail,
  onToggleCheckIn,
  userName,
}: VillageMapProps) {
  const activeSpot = spots.find((s) => s.id === selectedSpotId) ?? spots[0];
  const isCheckedIn = activeSpot?.checkedInUsers.includes(userName) ?? false;

  return (
    <section className="card-tactile p-4 sm:p-6 bg-surface">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 pb-3 border-b border-border-subtle">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-pandan font-bold mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>Peta Radar Tongkrongan Desa Sukamaju</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl">
            Klik pin untuk intip keramaian &amp; jarak antar dusun
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-surface-alt border border-border-strong">
            <span className="w-2 h-2 rounded-full bg-terracotta" /> Rame
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-surface-alt border border-border-strong">
            <span className="w-2 h-2 rounded-full bg-senja" /> Santai
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-surface-alt border border-border-strong">
            <span className="w-2 h-2 rounded-full bg-pandan" /> Sepi Nugas
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Vector Village Map */}
        <div className="lg:col-span-7 relative border-2 border-border-strong bg-surface-alt overflow-hidden min-h-[320px] sm:min-h-[360px]">
          <svg
            viewBox="0 0 800 480"
            className="w-full h-full object-cover select-none"
            aria-label="Peta Zona Tongkrongan Desa Sukamaju"
          >
            {/* Background terrain zones */}
            <rect width="800" height="480" fill="var(--surface-alt)" />

            {/* Sawah Utara green blocks */}
            <g opacity="0.32">
              <rect x="24" y="22" width="240" height="145" rx="8" fill="var(--pandan)" />
              <line x1="24" y1="60" x2="264" y2="60" stroke="var(--canvas)" strokeWidth="2" strokeDasharray="6 4" />
              <line x1="24" y1="100" x2="264" y2="100" stroke="var(--canvas)" strokeWidth="2" strokeDasharray="6 4" />
              <line x1="24" y1="138" x2="264" y2="138" stroke="var(--canvas)" strokeWidth="2" strokeDasharray="6 4" />
            </g>

            {/* River (Kali Bening) */}
            <path
              d="M 0 380 Q 160 320, 290 365 T 570 390 T 800 330"
              fill="none"
              stroke="var(--senja)"
              strokeOpacity="0.45"
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M 0 380 Q 160 320, 290 365 T 570 390 T 800 330"
              fill="none"
              stroke="var(--canvas)"
              strokeOpacity="0.4"
              strokeWidth="2"
              strokeDasharray="10 8"
            />

            {/* Main Village Roads */}
            <path
              d="M 40 245 L 760 220"
              stroke="var(--border-strong)"
              strokeOpacity="0.22"
              strokeWidth="18"
            />
            <path
              d="M 40 245 L 760 220"
              stroke="var(--canvas)"
              strokeWidth="2"
              strokeDasharray="10 8"
            />
            <path
              d="M 375 30 L 365 450"
              stroke="var(--border-strong)"
              strokeOpacity="0.2"
              strokeWidth="14"
            />
            <path
              d="M 520 50 L 500 440"
              stroke="var(--border-strong)"
              strokeOpacity="0.16"
              strokeWidth="10"
            />

            {/* Landmarks & Zone Labels */}
            <text
              x="44"
              y="48"
              className="fill-current text-ink-muted font-mono text-[13px] font-bold uppercase"
              opacity="0.75"
            >
              AREA SAWAH UTARA
            </text>
            <text
              x="585"
              y="55"
              className="fill-current text-ink-muted font-mono text-[13px] font-bold uppercase"
              opacity="0.7"
            >
              DUSUN TENGAH
            </text>
            <text
              x="590"
              y="260"
              className="fill-current text-ink-muted font-mono text-[13px] font-bold uppercase"
              opacity="0.7"
            >
              DUSUN WETAN
            </text>
            <text
              x="56"
              y="418"
              className="fill-current text-senja font-mono text-[13px] font-bold uppercase"
              opacity="0.9"
            >
              BANTARAN KALI BENING
            </text>
            <text
              x="402"
              y="210"
              className="fill-current text-ink font-mono text-[11px] font-bold"
              opacity="0.6"
            >
              JL. POROS DESA SUKAMAJU
            </text>

            {/* Tugu Bambu Center Icon */}
            <circle cx="370" cy="233" r="10" fill="var(--kunyit)" stroke="var(--border-strong)" strokeWidth="2" />
          </svg>

          {/* Interactive HTML Pins layered accurately by percentage */}
          {spots.map((spot) => {
            const isSelected = spot.id === activeSpot?.id;
            const pinBg =
              spot.crowd === "Rame" || spot.crowd === "Penuh"
                ? "bg-terracotta text-white"
                : spot.crowd === "Santai"
                  ? "bg-senja text-white"
                  : "bg-pandan text-white";

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onSelectSpot(spot.id)}
                style={{
                  left: `${spot.mapPos.x}%`,
                  top: `${spot.mapPos.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform ${
                  isSelected ? "z-20 scale-110" : "z-10 hover:scale-105"
                }`}
                aria-label={`Pilih ${spot.name}`}
              >
                {isSelected && (
                  <span className="absolute inset-0 -m-1.5 rounded-full border-2 border-terracotta animate-ping opacity-70" />
                )}
                <div
                  className={`relative px-2 py-1 border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-ink)] flex items-center gap-1.5 text-xs font-bold ${pinBg}`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline max-w-[115px] truncate">
                    {spot.name.split(" ")[0]} {spot.name.split(" ")[1]}
                  </span>
                  <span className="font-mono text-[10px] px-1 bg-black/25">
                    {spot.checkedInCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Spot Quick Inspector */}
        {activeSpot ? (
          <div className="lg:col-span-5 flex flex-col justify-between border-2 border-border-strong bg-canvas p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[11px] uppercase px-2 py-0.5 bg-surface-alt border border-border-strong font-bold">
                  {activeSpot.category}
                </span>
                <span
                  className={`font-mono text-[11px] uppercase px-2 py-0.5 border border-border-strong font-bold inline-flex items-center gap-1 ${CROWD_COLORS[activeSpot.crowd]}`}
                >
                  <Flame className="w-3 h-3" />
                  Lagi {activeSpot.crowd}
                </span>
              </div>

              <h3 className="font-display font-extrabold text-xl sm:text-2xl leading-tight mb-1">
                {activeSpot.name}
              </h3>
              <p className="text-xs font-semibold text-terracotta mb-2">
                {activeSpot.dusun} • {activeSpot.addressHint}
              </p>
              <p className="text-sm text-ink-muted leading-relaxed mb-4">
                {activeSpot.description}
              </p>

              {/* Spec Strip */}
              <div className="grid grid-cols-3 gap-2 mb-4 font-mono text-xs">
                <div className="bg-surface p-2 border border-border-strong">
                  <div className="text-[10px] text-ink-muted uppercase flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> Wi-Fi
                  </div>
                  <div className="font-bold mt-0.5">
                    {activeSpot.wifiMbps ? `${activeSpot.wifiMbps} Mbps` : "Non Wi-Fi"}
                  </div>
                </div>
                <div className="bg-surface p-2 border border-border-strong">
                  <div className="text-[10px] text-ink-muted uppercase flex items-center gap-1">
                    <Users className="w-3 h-3" /> Nongkrong
                  </div>
                  <div className="font-bold mt-0.5">
                    {activeSpot.checkedInCount} Anak
                  </div>
                </div>
                <div className="bg-surface p-2 border border-border-strong">
                  <div className="text-[10px] text-ink-muted uppercase flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Budget
                  </div>
                  <div className="font-bold mt-0.5 truncate">{activeSpot.priceRange}</div>
                </div>
              </div>

              {/* Who's there */}
              <div className="mb-4">
                <div className="text-[11px] font-mono uppercase text-ink-muted mb-1.5">
                  Lagi di lokasi sekarang:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeSpot.checkedInUsers.slice(0, 6).map((person) => (
                    <span
                      key={person}
                      className={`text-xs px-2 py-0.5 border border-border-strong font-medium ${
                        person === userName
                          ? "bg-terracotta text-white font-bold"
                          : "bg-surface text-ink"
                      }`}
                    >
                      {person === userName ? `${person} (Kamu)` : person}
                    </span>
                  ))}
                  {activeSpot.checkedInCount > activeSpot.checkedInUsers.length && (
                    <span className="text-xs px-2 py-0.5 bg-surface-alt border border-border-subtle font-mono text-ink-muted">
                      +{activeSpot.checkedInCount - activeSpot.checkedInUsers.length} lainnya
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => onToggleCheckIn(activeSpot.id)}
                className={`flex-1 btn-tactile py-2 px-3 text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isCheckedIn
                    ? "bg-pandan text-white"
                    : "bg-terracotta text-white"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCheckedIn ? "Sudah Check-in!" : "Gas Check-in"}
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail(activeSpot)}
                className="btn-tactile bg-surface text-ink py-2 px-3 text-sm font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Detail</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-5 flex flex-col items-center justify-center text-center border-2 border-dashed border-border-strong bg-canvas p-6">
            <MapPin className="w-8 h-8 text-terracotta mb-2" />
            <h3 className="font-display font-bold text-lg mb-1">
              Peta Spot Masih Kosong
            </h3>
            <p className="text-xs text-ink-muted max-w-xs leading-relaxed">
              Belum ada titik tongkrongan yang ditambahkan. Admin atau anggota bisa klik tombol <strong>Daftarin Spot Baru di Desa</strong> di atas.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
