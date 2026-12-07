"use client";

import React, { useState } from "react";
import { X, PlusCircle } from "lucide-react";
import { HangoutSpot, SpotCategory, VibeTag } from "@/types/tongkrongan";

interface AddSpotModalProps {
  open: boolean;
  onClose: () => void;
  onAddSpot: (spot: HangoutSpot) => void;
  userName: string;
}

const CATEGORIES: SpotCategory[] = [
  "Angkringan",
  "Warkop & Kedai",
  "Gazebo Sawah",
  "Balai & Pos",
  "Lapangan & Olahraga",
];

const VIBE_OPTIONS: VibeTag[] = [
  "Wi-Fi Kencang",
  "Anti Kantong Kering",
  "Banyak Colokan",
  "Buka Sampai Subuh",
  "View Sawah",
  "Cocok Mabar",
  "Enak Nugas",
  "Akustik & Gitar",
];

export function AddSpotModal({
  open,
  onClose,
  onAddSpot,
  userName,
}: AddSpotModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SpotCategory>("Angkringan");
  const [dusun, setDusun] = useState("Dusun Krajan");
  const [addressHint, setAddressHint] = useState("");
  const [openHours, setOpenHours] = useState("16.00 – 00.00 WIB");
  const [priceRange, setPriceRange] = useState("Rp5rb – Rp15rb");
  const [wifiMbps, setWifiMbps] = useState("25");
  const [plugCount, setPlugCount] = useState<HangoutSpot["plugCount"]>("Terbatas");
  const [signature, setSignature] = useState("Kopi Hitam & Gorengan");
  const [description, setDescription] = useState("");
  const [selectedVibes, setSelectedVibes] = useState<VibeTag[]>([
    "Anti Kantong Kering",
  ]);

  if (!open) return null;

  const toggleVibe = (vibe: VibeTag) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((item) => item !== vibe) : [...prev, vibe]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const wifiNum = Number(wifiMbps);
    const budgetTier: HangoutSpot["budgetTier"] = priceRange
      .toLowerCase()
      .includes("gratis")
      ? "Gratis"
      : "Hemat";

    const newSpot: HangoutSpot = {
      id: `spot-${Date.now()}`,
      name: name.trim(),
      category,
      dusun,
      addressHint: addressHint.trim() || "Dekat jalur utama dusun",
      openHours: openHours.trim() || "16.00 – 23.00 WIB",
      isOpenNow: true,
      priceRange: priceRange.trim() || "Rp5rb – Rp15rb",
      budgetTier,
      wifiMbps: !Number.isNaN(wifiNum) && wifiNum > 0 ? wifiNum : null,
      plugCount,
      crowd: "Santai",
      checkedInCount: 1,
      checkedInUsers: [userName],
      vibes: selectedVibes.length > 0 ? selectedVibes : ["Anti Kantong Kering"],
      signatureItems: signature
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description:
        description.trim() ||
        `Spot tongkrongan baru usulan ${userName}. Cocok untuk kumpul sore sampai malam bersama anak muda desa.`,
      mapPos: {
        x: 20 + Math.floor(Math.random() * 60),
        y: 25 + Math.floor(Math.random() * 55),
      },
      accentTone: "terracotta",
      isVerified: false,
      reviews: [],
    };

    onAddSpot(newSpot);
    setName("");
    setAddressHint("");
    setDescription("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Daftarkan Spot Tongkrongan Baru"
    >
      <div className="card-tactile w-full max-w-xl max-h-[90vh] overflow-y-auto bg-surface p-5 sm:p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 btn-tactile bg-surface-alt p-1.5 cursor-pointer"
          aria-label="Tutup form tambah spot"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="font-display font-extrabold text-2xl mb-1 pr-8">
          Daftarin Spot Nongkrong Baru
        </h2>
        <p className="text-xs text-ink-muted mb-4">
          Punya warung baru, pos ronda asik, atau gazebo tepi sawah yang belum masuk peta? Tambahkan langsung!
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Nama Spot *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Warung Kopi Pak Slamet"
                className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SpotCategory)}
                className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Dusun / Zona
              </label>
              <select
                value={dusun}
                onChange={(e) => setDusun(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
              >
                <option value="Dusun Krajan">Dusun Krajan</option>
                <option value="Dusun Tengah">Dusun Tengah</option>
                <option value="Sawah Utara">Sawah Utara</option>
                <option value="Dusun Wetan">Dusun Wetan</option>
                <option value="Dusun Kali Bening">Dusun Kali Bening</option>
                <option value="Dusun Ngemplak">Dusun Ngemplak</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Patokan Lokasi
              </label>
              <input
                type="text"
                value={addressHint}
                onChange={(e) => setAddressHint(e.target.value)}
                placeholder="Misal: Sebelah gapura RT 03"
                className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Jam Buka
              </label>
              <input
                type="text"
                value={openHours}
                onChange={(e) => setOpenHours(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-canvas border-2 border-border-strong"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Estimasi Harga
              </label>
              <input
                type="text"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-canvas border-2 border-border-strong"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Wi-Fi (Mbps)
              </label>
              <input
                type="number"
                min={0}
                value={wifiMbps}
                onChange={(e) => setWifiMbps(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-canvas border-2 border-border-strong"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Colokan
              </label>
              <select
                value={plugCount}
                onChange={(e) =>
                  setPlugCount(e.target.value as HangoutSpot["plugCount"])
                }
                className="w-full px-2 py-2 text-xs bg-canvas border-2 border-border-strong"
              >
                <option value="Banyak">Banyak</option>
                <option value="Terbatas">Terbatas</option>
                <option value="Tidak Ada">Tidak Ada</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
              Menu / Aktivitas Andalan (pisahkan koma)
            </label>
            <input
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1.5">
              Vibe Cocok Buat Apa?
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VIBE_OPTIONS.map((v) => {
                const active = selectedVibes.includes(v);
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => toggleVibe(v)}
                    className={`px-2.5 py-1 text-xs font-semibold border cursor-pointer transition-colors ${
                      active
                        ? "bg-terracotta text-white border-border-strong"
                        : "bg-surface-alt text-ink border-border-subtle"
                    }`}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
              Catatan Singkat
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritain kenapa spot ini asik buat nongkrong..."
              className="w-full px-3 py-2 text-sm bg-canvas border-2 border-border-strong focus:outline-none focus:border-terracotta"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold border-2 border-border-strong bg-surface-alt cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-tactile bg-terracotta text-white px-5 py-2 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Masukin ke Peta Desa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
