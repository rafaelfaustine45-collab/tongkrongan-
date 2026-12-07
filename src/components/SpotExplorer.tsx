"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Wifi,
  PlugZap,
  Clock,
  Users,
  Plus,
  CheckCircle2,
  ArrowUpRight,
  Flame,
  Sparkles,
  Coffee,
  Gamepad2,
  BookOpen,
  Wallet,
  Music,
  MoonStar,
} from "lucide-react";
import {
  CrowdLevel,
  HangoutSpot,
  SpotCategory,
  VibeTag,
} from "@/types/tongkrongan";
import { VillageMap } from "./VillageMap";

interface SpotExplorerProps {
  spots: HangoutSpot[];
  userName: string;
  onToggleCheckIn: (spotId: string) => void;
  onOpenDetail: (spot: HangoutSpot) => void;
  onOpenAddSpot: () => void;
  onGoToLobby: () => void;
}

const CATEGORIES: ("Semua" | SpotCategory)[] = [
  "Semua",
  "Angkringan",
  "Warkop & Kedai",
  "Gazebo Sawah",
  "Balai & Pos",
  "Lapangan & Olahraga",
];

const MOOD_PRESETS: {
  id: string;
  label: string;
  vibe: VibeTag | null;
  icon: React.ReactNode;
}[] = [
  {
    id: "all",
    label: "Semua Vibe",
    vibe: null,
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  {
    id: "mabar",
    label: "Mabar & Push Rank",
    vibe: "Cocok Mabar",
    icon: <Gamepad2 className="w-3.5 h-3.5" />,
  },
  {
    id: "nugas",
    label: "Nugas / Wi-Fi Ngebut",
    vibe: "Enak Nugas",
    icon: <BookOpen className="w-3.5 h-3.5" />,
  },
  {
    id: "ngirit",
    label: "Anti Kantong Kering",
    vibe: "Anti Kantong Kering",
    icon: <Wallet className="w-3.5 h-3.5" />,
  },
  {
    id: "akustik",
    label: "Sawah & Akustikan",
    vibe: "Akustik & Gitar",
    icon: <Music className="w-3.5 h-3.5" />,
  },
  {
    id: "subuh",
    label: "Begadang / Ronda",
    vibe: "Buka Sampai Subuh",
    icon: <MoonStar className="w-3.5 h-3.5" />,
  },
];

function getCrowdBars(crowd: CrowdLevel): number {
  switch (crowd) {
    case "Sepi":
      return 1;
    case "Santai":
      return 2;
    case "Rame":
      return 3;
    case "Penuh":
      return 4;
  }
}

function getAccentHeaderClass(tone: HangoutSpot["accentTone"]): string {
  switch (tone) {
    case "terracotta":
      return "bg-terracotta text-white";
    case "pandan":
      return "bg-pandan text-white";
    case "kunyit":
      return "bg-kunyit text-ink";
    case "senja":
      return "bg-senja text-white";
  }
}

export function SpotExplorer({
  spots,
  userName,
  onToggleCheckIn,
  onOpenDetail,
  onOpenAddSpot,
  onGoToLobby,
}: SpotExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Semua" | SpotCategory>("Semua");
  const [selectedVibe, setSelectedVibe] = useState<VibeTag | null>(null);
  const [selectedMapSpotId, setSelectedMapSpotId] = useState<string>(
    spots[0]?.id ?? ""
  );

  const totalCheckedIn = useMemo(
    () => spots.reduce((sum, s) => sum + s.checkedInCount, 0),
    [spots]
  );

  const hottestSpot = useMemo(() => {
    return [...spots].sort((a, b) => b.checkedInCount - a.checkedInCount)[0];
  }, [spots]);

  const filteredSpots = useMemo(() => {
    return spots.filter((spot) => {
      const matchCategory =
        selectedCategory === "Semua" || spot.category === selectedCategory;
      const matchVibe = !selectedVibe || spot.vibes.includes(selectedVibe);
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        spot.name.toLowerCase().includes(q) ||
        spot.dusun.toLowerCase().includes(q) ||
        spot.signatureItems.some((item) => item.toLowerCase().includes(q)) ||
        spot.description.toLowerCase().includes(q);
      return matchCategory && matchVibe && matchQuery;
    });
  }, [spots, selectedCategory, selectedVibe, search]);

  return (
    <div className="space-y-8">
      {/* Asymmetric Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 card-tactile bg-surface bg-paper-dots p-5 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 mb-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 bg-kunyit text-ink border-2 border-border-strong">
                Desa Sukamaju • Edisi Nongkrong Pemuda
              </span>
              <span className="font-mono text-xs px-2.5 py-1 bg-pandan-soft text-pandan border border-pandan/40 font-semibold">
                Cuaca Desa: Cerah Berangin • 25°C
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-[1.08] mb-4">
              Gak usah bingung di grup WA, cek dulu spot yang lagi asik malam ini.
            </h1>

            <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed mb-6">
              Dari angkringan pertigaan, warkop Wi-Fi ngebut, sampai saung tepi sawah.
              Lihat siapa yang lagi nongkrong, kondisi colokan, sampai ajakan mabar &amp; voli dalam satu papan desa.
            </p>
          </div>

          {/* Mood Picker Pills */}
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted font-bold mb-2">
              Lagi nyari suasana seperti apa?
            </div>
            <div className="flex flex-wrap gap-2">
              {MOOD_PRESETS.map((preset) => {
                const active = selectedVibe === preset.vibe;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedVibe(preset.vibe)}
                    className={`btn-tactile px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? "bg-terracotta text-white"
                        : "bg-canvas text-ink hover:bg-surface-alt"
                    }`}
                  >
                    {preset.icon}
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Live Denyut Desa Status Card */}
        <div className="lg:col-span-4 card-tactile bg-surface-alt p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b-2 border-border-strong pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-terracotta animate-pulse" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Denyut Desa Live
                </span>
              </div>
              <span className="font-mono text-xs text-ink-muted">Update Warga</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-surface p-3 border-2 border-border-strong">
                <div className="font-mono text-[11px] text-ink-muted uppercase">
                  Anak Check-in
                </div>
                <div className="font-display font-extrabold text-3xl text-terracotta mt-0.5">
                  {totalCheckedIn}
                </div>
                <div className="text-[11px] text-ink-muted">di {spots.length} spot aktif</div>
              </div>
              <div className="bg-surface p-3 border-2 border-border-strong">
                <div className="font-mono text-[11px] text-ink-muted uppercase">
                  Spot Teramai
                </div>
                <div className="font-display font-bold text-sm mt-1 leading-snug line-clamp-2">
                  {hottestSpot ? hottestSpot.name : "Belum ada spot"}
                </div>
                <div className="font-mono text-[11px] text-pandan font-bold mt-1">
                  {hottestSpot ? `${hottestSpot.checkedInCount} anak kumpul` : "Menunggu input admin"}
                </div>
              </div>
            </div>

            <div className="bg-canvas p-3 border border-border-strong text-xs text-ink-muted leading-relaxed">
              <strong className="text-ink">Tips Pemuda:</strong> Mau cari teman push rank atau sparing voli sore ini? Cek papan{" "}
              <button
                type="button"
                onClick={onGoToLobby}
                className="underline font-bold text-terracotta cursor-pointer"
              >
                Open Lobby / Ajakin
              </button>{" "}
              biar gak wacana!
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddSpot}
            className="w-full btn-tactile bg-pandan text-white py-2.5 px-4 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Daftarin Spot Baru di Desa</span>
          </button>
        </div>
      </section>

      {/* Interactive Village Map */}
      <VillageMap
        spots={spots}
        selectedSpotId={selectedMapSpotId}
        onSelectSpot={setSelectedMapSpotId}
        onOpenDetail={onOpenDetail}
        onToggleCheckIn={onToggleCheckIn}
        userName={userName}
      />

      {/* Search & Category Directory Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              Direktori Tongkrongan Desa
            </h2>
            <p className="text-sm text-ink-muted">
              Menampilkan <span className="font-mono font-bold text-ink">{filteredSpots.length}</span> dari {spots.length} titik kumpul pemuda Desa Sukamaju.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kopi jos, dusun, wifi, sawah..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-surface border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-ink)] focus:outline-none focus:border-terracotta"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-bold border-2 border-border-strong cursor-pointer transition-colors ${
                  active
                    ? "bg-ink text-canvas"
                    : "bg-surface text-ink hover:bg-surface-alt"
                }`}
              >
                {cat}
              </button>
            );
          })}
          {selectedVibe && (
            <button
              type="button"
              onClick={() => setSelectedVibe(null)}
              className="px-3 py-1.5 text-xs font-mono font-bold bg-terracotta-soft text-terracotta border-2 border-terracotta cursor-pointer"
            >
              Vibe: {selectedVibe} ✕
            </button>
          )}
        </div>

        {/* Spot Cards Grid */}
        {filteredSpots.length === 0 ? (
          <div className="card-tactile p-8 text-center bg-surface">
            <Coffee className="w-8 h-8 mx-auto text-terracotta mb-2" />
            <p className="font-display font-bold text-lg mb-1">
              Belum ada spot yang cocok dengan filter itu
            </p>
            <p className="text-sm text-ink-muted mb-4">
              Coba reset filter atau daftarin spot tongkrongan baru biar anak desa lain pada tahu!
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("Semua");
                setSelectedVibe(null);
              }}
              className="btn-tactile bg-terracotta text-white px-4 py-2 text-xs font-bold cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredSpots.map((spot) => {
              const isCheckedIn = spot.checkedInUsers.includes(userName);
              const bars = getCrowdBars(spot.crowd);

              return (
                <article
                  key={spot.id}
                  className="card-tactile card-tactile-interactive flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Editorial Colored Top Strip */}
                    <div
                      className={`px-4 py-2.5 border-b-2 border-border-strong flex items-center justify-between gap-2 ${getAccentHeaderClass(
                        spot.accentTone
                      )}`}
                    >
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                        {spot.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!spot.isVerified && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-kunyit text-ink border border-border-strong">
                            Pending ACC
                          </span>
                        )}
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-black/20 text-white">
                          {spot.dusun}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-display font-extrabold text-xl leading-snug">
                          {spot.name}
                        </h3>
                        <span className="shrink-0 font-mono text-[11px] font-bold px-2 py-0.5 bg-surface-alt border border-border-strong">
                          {spot.priceRange}
                        </span>
                      </div>

                      <p className="text-xs text-ink-muted mb-3">
                        {spot.addressHint}
                      </p>

                      <p className="text-sm text-ink leading-relaxed mb-4 line-clamp-2">
                        {spot.description}
                      </p>

                      {/* Crowd Meter Bar */}
                      <div className="p-2.5 bg-canvas border border-border-strong mb-4">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-mono font-bold inline-flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-terracotta" />
                            Kondisi: {spot.crowd}
                          </span>
                          <span className="font-mono text-[11px] text-ink-muted inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> {spot.checkedInCount} anak
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-2 border border-border-strong ${
                                step <= bars
                                  ? bars >= 3
                                    ? "bg-terracotta"
                                    : bars === 2
                                      ? "bg-kunyit"
                                      : "bg-pandan"
                                  : "bg-surface-alt"
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Specs */}
                      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono mb-3">
                        <div className="px-2 py-1 bg-surface-alt border border-border-subtle flex items-center gap-1 truncate">
                          <Wifi className="w-3 h-3 shrink-0 text-pandan" />
                          <span>{spot.wifiMbps ? `${spot.wifiMbps} Mbps` : "No Wi-Fi"}</span>
                        </div>
                        <div className="px-2 py-1 bg-surface-alt border border-border-subtle flex items-center gap-1 truncate">
                          <PlugZap className="w-3 h-3 shrink-0 text-terracotta" />
                          <span>{spot.plugCount}</span>
                        </div>
                        <div className="px-2 py-1 bg-surface-alt border border-border-subtle flex items-center gap-1 truncate">
                          <Clock className="w-3 h-3 shrink-0 text-senja" />
                          <span>{spot.openHours.split(" ")[0]}</span>
                        </div>
                      </div>

                      {/* Signature Menu Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {spot.signatureItems.slice(0, 3).map((item) => (
                          <span
                            key={item}
                            className="text-[11px] font-medium px-2 py-0.5 bg-kunyit-soft border border-border-subtle"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="px-4 py-3 bg-surface-alt border-t-2 border-border-strong flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCheckIn(spot.id)}
                      className={`flex-1 btn-tactile py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        isCheckedIn
                          ? "bg-pandan text-white"
                          : "bg-terracotta text-white"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isCheckedIn ? "Sudah Check-in" : "Gas Check-in"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMapSpotId(spot.id);
                        onOpenDetail(spot);
                      }}
                      className="btn-tactile bg-surface text-ink py-2 px-3 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Detail</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
