"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  Users,
  CalendarDays,
  ReceiptText,
  Megaphone,
  ShieldCheck,
  Sun,
  Moon,
  UserCheck,
  Radio,
  Check,
  LogIn,
  LogOut,
} from "lucide-react";
import { ActiveTab, AnnouncementItem, UserRole } from "@/types/tongkrongan";

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  theme: "day" | "night";
  onToggleTheme: () => void;
  userName: string;
  userDusun: string;
  userRole: UserRole;
  backendMode: "neon" | "demo";
  isAuthenticated: boolean;
  onUpdateProfile: (name: string, dusun: string) => void;
  onSwitchDemoRole: (role: UserRole) => void;
  onSignOut: () => void;
  openLobbyCount: number;
  activeSpotCount: number;
  announcements: AnnouncementItem[];
}

const DUSUN_OPTIONS = [
  "Dusun Krajan",
  "Dusun Tengah",
  "Sawah Utara",
  "Dusun Wetan",
  "Dusun Kali Bening",
  "Dusun Ngemplak",
];

export function Navbar({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  userName,
  userDusun,
  userRole,
  backendMode,
  isAuthenticated,
  onUpdateProfile,
  onSwitchDemoRole,
  onSignOut,
  openLobbyCount,
  activeSpotCount,
  announcements,
}: NavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const [draftDusun, setDraftDusun] = useState(userDusun);

  const tickerMessages =
    announcements.length > 0
      ? announcements.map((a) => a.message)
      : [
          "Portal KUMPUL.DESA aktif — Admin dapat menambahkan pengumuman pita info lewat tab Admin Desa",
        ];

  const navItems: {
    id: ActiveTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "jelajah",
      label: "Jelajah Spot",
      shortLabel: "Spot",
      icon: <Compass className="w-4 h-4" strokeWidth={2.3} />,
      badge: activeSpotCount,
    },
    {
      id: "lobby",
      label: "Open Lobby",
      shortLabel: "Ajakin",
      icon: <Users className="w-4 h-4" strokeWidth={2.3} />,
      badge: openLobbyCount,
    },
    {
      id: "agenda",
      label: "Agenda Pemuda",
      shortLabel: "Agenda",
      icon: <CalendarDays className="w-4 h-4" strokeWidth={2.3} />,
    },
    {
      id: "patungan",
      label: "Patungan & Jajan",
      shortLabel: "Patungan",
      icon: <ReceiptText className="w-4 h-4" strokeWidth={2.3} />,
    },
    {
      id: "suara",
      label: "Suara Pemuda",
      shortLabel: "Mading",
      icon: <Megaphone className="w-4 h-4" strokeWidth={2.3} />,
    },
    ...(userRole === "admin"
      ? [
          {
            id: "admin" as ActiveTab,
            label: "Admin Desa",
            shortLabel: "Admin",
            icon: <ShieldCheck className="w-4 h-4" strokeWidth={2.3} />,
          },
        ]
      : []),
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || "Pemuda Desa";
    onUpdateProfile(cleaned, draftDusun);
    setProfileOpen(false);
  };

  return (
    <>
      {/* Live Info Desa Ticker */}
      <div className="bg-ink text-canvas border-b-2 border-border-strong text-xs font-mono py-1.5 overflow-hidden select-none">
        <div className="flex items-center">
          <div className="shrink-0 bg-terracotta text-white font-bold px-3 py-0.5 mr-3 flex items-center gap-1.5 z-10 border-r-2 border-canvas/20 uppercase tracking-wider text-[11px]">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Info Desa</span>
          </div>
          <div className="overflow-hidden flex-1">
            <div className="animate-marquee gap-10 items-center whitespace-nowrap">
              {[...tickerMessages, ...tickerMessages].map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-3 text-canvas/90">
                  <span>{item}</span>
                  <span className="text-kunyit font-bold">{"///"}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Masthead */}
      <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b-2 border-border-strong">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => onTabChange("jelajah")}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 bg-terracotta text-white border-2 border-border-strong shadow-[2px_2px_0px_var(--shadow-ink)] flex items-center justify-center font-display font-extrabold text-lg tracking-tight group-hover:-translate-y-0.5 transition-transform">
              KD
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight leading-none">
                  KUMPUL.DESA
                </span>
                <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-pandan-soft text-pandan border border-pandan/40 font-semibold">
                  {backendMode === "neon" ? "Neon DB" : "Mode Demo"}
                </span>
              </div>
              <p className="text-[11px] text-ink-muted font-medium hidden sm:block">
                Portal Tongkrongan &amp; Karang Taruna Desa Sukamaju
              </p>
            </div>
          </button>

          {/* Desktop Tab Switcher */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi Utama">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`px-2.5 py-1.5 text-xs xl:text-sm font-semibold flex items-center gap-1.5 border-2 transition-all cursor-pointer ${
                    active
                      ? "bg-terracotta text-white border-border-strong shadow-[2px_2px_0px_var(--shadow-ink)]"
                      : "bg-transparent border-transparent hover:bg-surface-alt text-ink"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.2 rounded-sm ${
                        active
                          ? "bg-black/25 text-white"
                          : "bg-surface-alt text-ink-muted border border-border-subtle"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Theme + Auth/Profile */}
          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === "day" ? "Pindah ke Mode Malam / Ronda" : "Pindah ke Mode Sore"}
              className="btn-tactile bg-surface px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {theme === "day" ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-senja" strokeWidth={2.3} />
                  <span className="hidden sm:inline">Mode Ronda</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-kunyit" strokeWidth={2.3} />
                  <span className="hidden sm:inline">Mode Sore</span>
                </>
              )}
            </button>

            {backendMode === "neon" && !isAuthenticated ? (
              <Link
                href="/login"
                className="btn-tactile bg-terracotta text-white px-3 py-1.5 text-xs font-bold flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk Google</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftName(userName);
                  setDraftDusun(userDusun);
                  setProfileOpen((prev) => !prev);
                }}
                className="btn-tactile bg-kunyit-soft text-ink px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-terracotta" strokeWidth={2.4} />
                <span className="max-w-[82px] truncate">{userName}</span>
                <span
                  className={`font-mono text-[10px] uppercase px-1.5 py-0.2 border border-border-strong font-bold ${
                    userRole === "admin"
                      ? "bg-terracotta text-white"
                      : "bg-pandan text-white"
                  }`}
                >
                  {userRole}
                </span>
              </button>
            )}

            {/* Quick Profile & Role Popover */}
            {profileOpen && (
              <div className="absolute right-0 top-12 w-80 card-tactile p-4 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display font-bold text-sm">
                    Profil &amp; Hak Akses
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase px-2 py-0.5 font-bold border border-border-strong ${
                      userRole === "admin"
                        ? "bg-terracotta text-white"
                        : "bg-pandan-soft text-pandan"
                    }`}
                  >
                    Role: {userRole}
                  </span>
                </div>

                {backendMode === "demo" ? (
                  <div className="mb-3 p-2.5 bg-surface-alt border border-border-strong space-y-2">
                    <div className="font-mono text-[10px] uppercase text-ink-muted font-bold">
                      Simulasi Role (Mode Demo Lokal)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSwitchDemoRole("anggota")}
                        className={`py-1.5 text-xs font-bold border border-border-strong cursor-pointer ${
                          userRole === "anggota"
                            ? "bg-pandan text-white"
                            : "bg-surface text-ink"
                        }`}
                      >
                        Anggota
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchDemoRole("admin")}
                        className={`py-1.5 text-xs font-bold border border-border-strong cursor-pointer ${
                          userRole === "admin"
                            ? "bg-terracotta text-white"
                            : "bg-surface text-ink"
                        }`}
                      >
                        Admin Desa
                      </button>
                    </div>
                    <Link
                      href="/login"
                      className="block text-center text-[11px] font-mono underline text-terracotta font-bold pt-1"
                    >
                      Buka Halaman Login Google / Auth.js →
                    </Link>
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted mb-3">
                    Role dikelola aman di Neon PostgreSQL (<code className="font-mono">users.role</code>).
                  </p>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                      Nama Panggilan
                    </label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={32}
                      className="w-full px-2.5 py-1.5 text-sm bg-canvas border-2 border-border-strong focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-ink-muted mb-1">
                      Asal Dusun
                    </label>
                    <select
                      value={draftDusun}
                      onChange={(e) => setDraftDusun(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm bg-canvas border-2 border-border-strong focus:outline-none focus:border-terracotta"
                    >
                      {DUSUN_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 btn-tactile bg-terracotta text-white py-1.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Simpan
                    </button>
                    {backendMode === "neon" && isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onSignOut();
                        }}
                        className="px-3 py-1.5 text-xs font-bold border-2 border-border-strong bg-surface-alt inline-flex items-center gap-1 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setProfileOpen(false)}
                      className="px-3 py-1.5 text-xs font-semibold border-2 border-border-strong bg-surface-alt cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Dock */}
      <nav
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t-2 border-border-strong grid ${
          userRole === "admin" ? "grid-cols-6" : "grid-cols-5"
        }`}
        aria-label="Navigasi Mobile"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`py-2.5 px-1 flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-terracotta text-white"
                  : "text-ink-muted hover:bg-surface-alt"
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
