"use client";

import React, { useMemo, useState } from "react";
import {
  Calculator,
  Plus,
  Trash2,
  Copy,
  Check,
  Store,
  Clock,
  MapPin,
  Tag,
  Users,
} from "lucide-react";
import { JajanStall, SplitItem } from "@/types/tongkrongan";

interface PatunganJajanProps {
  stalls: JajanStall[];
}

const PRESET_MENU: { name: string; price: number }[] = [
  { name: "Es Teh Jumbo", price: 3000 },
  { name: "Kopi Jos Arang", price: 5000 },
  { name: "Nasi Kucing Teri", price: 3500 },
  { name: "Gorengan Sebakul", price: 15000 },
  { name: "Mie Dokdok", price: 12000 },
  { name: "Pentol Kuah Pedas", price: 10000 },
];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PatunganJajan({ stalls }: PatunganJajanProps) {
  const [spotLabel, setSpotLabel] = useState("Angkringan Mbah Karso");
  const [peopleCount, setPeopleCount] = useState(4);
  const [kasExtra, setKasExtra] = useState(2000);
  const [roundUp500, setRoundUp500] = useState(true);
  const [items, setItems] = useState<SplitItem[]>([
    { id: "it-1", name: "Gorengan Sebakul", price: 15000, qty: 1 },
    { id: "it-2", name: "Kopi Jos Arang", price: 5000, qty: 2 },
    { id: "it-3", name: "Es Teh Jumbo", price: 3000, qty: 2 },
  ]);

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [copied, setCopied] = useState(false);

  const [stallFilter, setStallFilter] = useState<
    "Semua" | JajanStall["category"]
  >("Semua");

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.qty, 0),
    [items]
  );

  const grandTotal = subtotal + kasExtra;

  const perPersonRaw = peopleCount > 0 ? grandTotal / peopleCount : grandTotal;
  const perPersonFinal = roundUp500
    ? Math.ceil(perPersonRaw / 500) * 500
    : Math.round(perPersonRaw);

  const handleAddPreset = (name: string, price: number) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.name === name && p.price === price);
      if (existing) {
        return prev.map((p) =>
          p.id === existing.id ? { ...p, qty: p.qty + 1 } : p
        );
      }
      return [...prev, { id: `it-${Date.now()}-${Math.random()}`, name, price, qty: 1 }];
    });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(newPrice);
    if (!newName.trim() || Number.isNaN(numPrice) || numPrice <= 0) return;
    handleAddPreset(newName.trim(), numPrice);
    setNewName("");
    setNewPrice("");
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleCopyWa = async () => {
    const lines = [
      `*STRUK PATUNGAN TONGKRONGAN*`,
      `Spot: ${spotLabel}`,
      `----------------------------`,
      ...items.map(
        (i) => `- ${i.name} x${i.qty} = ${formatRupiah(i.price * i.qty)}`
      ),
      ...(kasExtra > 0 ? [`- Parkir / Kas Tongkrongan = ${formatRupiah(kasExtra)}`] : []),
      `----------------------------`,
      `Total: *${formatRupiah(grandTotal)}*`,
      `Dibagi ${peopleCount} anak -> *${formatRupiah(perPersonFinal)} / orang*`,
      `_(Dihitung lewat KUMPUL.DESA)_`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const filteredStalls = useMemo(() => {
    return stalls.filter(
      (s) => stallFilter === "Semua" || s.category === stallFilter
    );
  }, [stalls, stallFilter]);

  return (
    <div className="space-y-8">
      {/* Patungan Calculator Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 card-tactile bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold uppercase px-2 py-0.5 bg-kunyit text-ink border border-border-strong">
              Kalkulator Patungan Cepat
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl mb-1">
            Hitung Patungan Kopi &amp; Gorengan Tanpa Ribet
          </h1>
          <p className="text-sm text-ink-muted mb-5">
            Tambah pesanan sekali klik, atur jumlah orang yang ikut nongkrong, lalu salin struknya ke grup WhatsApp.
          </p>

          {/* Quick Presets */}
          <div className="mb-5">
            <div className="font-mono text-[11px] uppercase text-ink-muted font-bold mb-2">
              Klik Cepat Menu Tongkrongan Desa
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_MENU.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleAddPreset(preset.name, preset.price)}
                  className="btn-tactile bg-canvas px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-kunyit-soft"
                >
                  <Plus className="w-3.5 h-3.5 text-terracotta" />
                  <span>{preset.name}</span>
                  <span className="font-mono text-ink-muted">
                    {preset.price / 1000}rb
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Add Custom Item */}
          <form onSubmit={handleAddCustom} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama jajan / minuman lain..."
              className="sm:col-span-6 px-3 py-2 text-sm bg-canvas border-2 border-border-strong"
            />
            <input
              type="number"
              min={500}
              step={500}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Harga (Rp)"
              className="sm:col-span-4 px-3 py-2 text-sm font-mono bg-canvas border-2 border-border-strong"
            />
            <button
              type="submit"
              className="sm:col-span-2 btn-tactile bg-terracotta text-white py-2 px-3 text-xs font-bold cursor-pointer"
            >
              + Tambah
            </button>
          </form>

          {/* Itemized List */}
          <div className="border-2 border-border-strong bg-canvas divide-y divide-border-subtle">
            {items.length === 0 ? (
              <div className="p-5 text-center text-sm text-ink-muted">
                Belum ada pesanan. Klik tombol menu di atas buat mulai hitung!
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="font-mono text-xs text-ink-muted">
                      {formatRupiah(item.price)} / item
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex items-center border-2 border-border-strong bg-surface">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.id, -1)}
                        className="px-2 py-0.5 font-mono font-bold hover:bg-surface-alt cursor-pointer"
                        aria-label={`Kurangi ${item.name}`}
                      >
                        -
                      </button>
                      <span className="px-2.5 py-0.5 font-mono text-xs font-bold border-x border-border-strong">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.id, 1)}
                        className="px-2 py-0.5 font-mono font-bold hover:bg-surface-alt cursor-pointer"
                        aria-label={`Tambah ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <div className="font-mono text-xs font-bold w-24 text-right">
                      {formatRupiah(item.price * item.qty)}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.id, -item.qty)}
                      className="text-ink-muted hover:text-terracotta cursor-pointer"
                      aria-label={`Hapus ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Receipt Summary Card */}
        <div className="lg:col-span-5 card-tactile bg-surface-alt p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-border-strong pb-3">
            <div className="flex items-center gap-2 font-display font-extrabold text-xl">
              <Calculator className="w-5 h-5 text-terracotta" />
              <span>Struk Patungan</span>
            </div>
            <span className="font-mono text-xs text-ink-muted">Mode Anti Ribet</span>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
              Nama Spot (Untuk di Struk WA)
            </label>
            <input
              type="text"
              value={spotLabel}
              onChange={(e) => setSpotLabel(e.target.value)}
              className="w-full px-3 py-1.5 text-sm bg-surface border-2 border-border-strong"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Jumlah Anak
              </label>
              <div className="flex items-center border-2 border-border-strong bg-surface">
                <button
                  type="button"
                  onClick={() => setPeopleCount((c) => Math.max(1, c - 1))}
                  className="px-3 py-1.5 font-mono font-bold hover:bg-surface-alt cursor-pointer"
                >
                  -
                </button>
                <div className="flex-1 text-center font-mono font-bold text-sm inline-flex items-center justify-center gap-1">
                  <Users className="w-3.5 h-3.5 text-pandan" />
                  {peopleCount}
                </div>
                <button
                  type="button"
                  onClick={() => setPeopleCount((c) => Math.min(25, c + 1))}
                  className="px-3 py-1.5 font-mono font-bold hover:bg-surface-alt cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                Parkir / Kas Tambahan
              </label>
              <select
                value={kasExtra}
                onChange={(e) => setKasExtra(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-xs font-mono bg-surface border-2 border-border-strong"
              >
                <option value={0}>Rp0 (Tanpa tambahan)</option>
                <option value={2000}>Rp2.000 (Parkir)</option>
                <option value={5000}>Rp5.000 (Kas Tongkrongan)</option>
                <option value={10000}>Rp10.000 (Air + Kas)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={roundUp500}
              onChange={(e) => setRoundUp500(e.target.checked)}
              className="w-4 h-4 accent-terracotta"
            />
            <span>Bulatkan iuran ke kelipatan Rp500 terdekat (biar gampang kembalian)</span>
          </label>

          {/* Totals Box */}
          <div className="p-4 bg-surface border-2 border-border-strong space-y-2">
            <div className="flex justify-between text-xs font-mono text-ink-muted">
              <span>Subtotal Jajan</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs font-mono text-ink-muted">
              <span>Parkir / Kas</span>
              <span>{formatRupiah(kasExtra)}</span>
            </div>
            <div className="flex justify-between text-sm font-mono font-bold pt-2 border-t border-border-subtle">
              <span>Total Keseluruhan</span>
              <span>{formatRupiah(grandTotal)}</span>
            </div>
            <div className="mt-2 p-3 bg-kunyit-soft border-2 border-border-strong text-center">
              <div className="font-mono text-[11px] uppercase text-ink-muted font-bold">
                Patungan Per Orang ({peopleCount} Anak)
              </div>
              <div className="font-display font-extrabold text-3xl text-terracotta mt-0.5">
                {formatRupiah(perPersonFinal)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyWa}
            className="w-full btn-tactile bg-pandan text-white py-2.5 px-4 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Tersalin! Tinggal Paste di Grup WA</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Struk Patungan ke WA</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Radar Jajan & Lapak Pemuda */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-pandan mb-1">
              <Store className="w-4 h-4" />
              <span>Ekonomi Kreatif Anak Muda Desa</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              Radar Jajan &amp; Lapak Sekitar Tongkrongan
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["Semua", "Makanan", "Minuman", "Rental Alat"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStallFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-bold border-2 border-border-strong cursor-pointer ${
                    stallFilter === cat
                      ? "bg-ink text-canvas"
                      : "bg-surface text-ink hover:bg-surface-alt"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {filteredStalls.length === 0 ? (
          <div className="card-tactile p-8 text-center bg-surface">
            <Store className="w-8 h-8 mx-auto text-pandan mb-2" />
            <p className="font-display font-bold text-lg mb-1">
              Belum ada data lapak jajan
            </p>
            <p className="text-sm text-ink-muted">
              Admin Karang Taruna dapat menambahkan info lapak jajan &amp; sewa alat lewat tab <strong>Admin Desa</strong>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStalls.map((stall) => (
              <article
                key={stall.id}
                className="card-tactile card-tactile-interactive p-5 bg-surface flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-terracotta-soft text-terracotta border border-terracotta/40">
                      {stall.category}
                    </span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-kunyit-soft border border-border-strong">
                      {stall.priceStart}
                    </span>
                  </div>

                  <h3 className="font-display font-extrabold text-xl mb-1">
                    {stall.name}
                  </h3>
                  <p className="text-xs text-ink-muted mb-3">
                    Dikelola oleh <strong className="text-ink">{stall.owner}</strong>
                  </p>

                  <div className="space-y-1.5 text-xs font-mono mb-3">
                    <div className="flex items-center gap-2 text-ink">
                      <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0" />
                      <span>{stall.nearSpot}</span>
                    </div>
                    <div className="flex items-center gap-2 text-ink">
                      <Clock className="w-3.5 h-3.5 text-senja shrink-0" />
                      <span>{stall.openTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-ink">
                      <Tag className="w-3.5 h-3.5 text-pandan shrink-0" />
                      <span>Andalan: {stall.bestSeller}</span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-pandan-soft border border-pandan/40 text-xs font-semibold text-pandan">
                  Promo Warga: {stall.promoNote}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
