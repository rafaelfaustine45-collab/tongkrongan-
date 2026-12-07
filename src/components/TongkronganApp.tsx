"use client";

import React, { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ActiveTab,
  AnnouncementItem,
  BootstrapPayload,
  CrowdLevel,
  HangoutSpot,
  JajanStall,
  MadingNote,
  MemberRecord,
  UserRole,
  YouthEvent,
  YouthLobby,
  YouthPoll,
} from "@/types/tongkrongan";
import {
  DEMO_MEMBERS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_EVENTS,
  INITIAL_LOBBIES,
  INITIAL_MADING,
  INITIAL_POLLS,
  INITIAL_SPOTS,
  JAJAN_STALLS,
} from "@/data/villageData";
import { signOut } from "next-auth/react";
import { Navbar } from "./Navbar";
import { SpotExplorer } from "./SpotExplorer";
import { SpotDetailModal } from "./SpotDetailModal";
import { AddSpotModal } from "./AddSpotModal";
import { LobbyBoard } from "./LobbyBoard";
import { AgendaBoard } from "./AgendaBoard";
import { PatunganJajan } from "./PatunganJajan";
import { SuaraPemuda } from "./SuaraPemuda";
import { AdminPanel } from "./AdminPanel";

const STORAGE_KEY = "kumpul_desa_demo_v2";
const THEME_KEY = "kumpul_desa_theme_v1";

interface DemoState {
  userName: string;
  userDusun: string;
  userRole: UserRole;
  announcements: AnnouncementItem[];
  spots: HangoutSpot[];
  lobbies: YouthLobby[];
  events: YouthEvent[];
  polls: YouthPoll[];
  madingNotes: MadingNote[];
  stalls: JajanStall[];
  members: MemberRecord[];
}

const DEFAULT_DEMO_STATE: DemoState = {
  userName: "Raka",
  userDusun: "Dusun Krajan",
  userRole: "anggota",
  announcements: INITIAL_ANNOUNCEMENTS,
  spots: INITIAL_SPOTS,
  lobbies: INITIAL_LOBBIES,
  events: INITIAL_EVENTS,
  polls: INITIAL_POLLS,
  madingNotes: INITIAL_MADING,
  stalls: JAJAN_STALLS,
  members: DEMO_MEMBERS,
};

let clientDemoState: DemoState | null = null;
const demoListeners = new Set<() => void>();

function readDemoState(): DemoState {
  if (typeof window === "undefined") return DEFAULT_DEMO_STATE;
  if (clientDemoState) return clientDemoState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      clientDemoState = {
        userName: parsed.userName || DEFAULT_DEMO_STATE.userName,
        userDusun: parsed.userDusun || DEFAULT_DEMO_STATE.userDusun,
        userRole: parsed.userRole === "admin" ? "admin" : "anggota",
        announcements:
          Array.isArray(parsed.announcements) && parsed.announcements.length > 0
            ? parsed.announcements
            : DEFAULT_DEMO_STATE.announcements,
        spots:
          Array.isArray(parsed.spots) && parsed.spots.length > 0
            ? parsed.spots
            : DEFAULT_DEMO_STATE.spots,
        lobbies: Array.isArray(parsed.lobbies)
          ? parsed.lobbies
          : DEFAULT_DEMO_STATE.lobbies,
        events: Array.isArray(parsed.events)
          ? parsed.events
          : DEFAULT_DEMO_STATE.events,
        polls: Array.isArray(parsed.polls) ? parsed.polls : DEFAULT_DEMO_STATE.polls,
        madingNotes: Array.isArray(parsed.madingNotes)
          ? parsed.madingNotes
          : DEFAULT_DEMO_STATE.madingNotes,
        stalls: Array.isArray(parsed.stalls) ? parsed.stalls : DEFAULT_DEMO_STATE.stalls,
        members: Array.isArray(parsed.members)
          ? parsed.members
          : DEFAULT_DEMO_STATE.members,
      };
      return clientDemoState;
    }
  } catch {
    // Fallback to default
  }
  clientDemoState = DEFAULT_DEMO_STATE;
  return clientDemoState;
}

function subscribeDemo(cb: () => void): () => void {
  demoListeners.add(cb);
  return () => {
    demoListeners.delete(cb);
  };
}

function updateDemoStore(updater: (prev: DemoState) => DemoState): void {
  const next = updater(readDemoState());
  clientDemoState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota
    }
  }
  demoListeners.forEach((l) => l());
}

let clientTheme: "day" | "night" | null = null;
const themeListeners = new Set<() => void>();

function readTheme(): "day" | "night" {
  if (typeof window === "undefined") return "day";
  if (clientTheme) return clientTheme;
  const saved = window.localStorage.getItem(THEME_KEY);
  clientTheme = saved === "night" ? "night" : "day";
  return clientTheme;
}

function subscribeTheme(cb: () => void): () => void {
  themeListeners.add(cb);
  return () => {
    themeListeners.delete(cb);
  };
}

function setThemeStore(next: "day" | "night") {
  clientTheme = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(THEME_KEY, next);
  }
  themeListeners.forEach((l) => l());
}

interface TongkronganAppProps {
  initialData: BootstrapPayload;
}

export function TongkronganApp({ initialData }: TongkronganAppProps) {
  const router = useRouter();
  const isLive = initialData.backendMode === "neon";

  const demoState = useSyncExternalStore(
    subscribeDemo,
    readDemoState,
    () => DEFAULT_DEMO_STATE
  );
  const theme = useSyncExternalStore<"day" | "night">(
    subscribeTheme,
    readTheme,
    () => "day"
  );

  const [liveData, setLiveData] = useState<BootstrapPayload>(initialData);
  const [activeTab, setActiveTab] = useState<ActiveTab>("jelajah");
  const [detailSpotId, setDetailSpotId] = useState<string | null>(null);
  const [addSpotOpen, setAddSpotOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (theme === "night") {
      document.documentElement.setAttribute("data-theme", "night");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const refreshLive = useCallback(async () => {
    if (!isLive) return;
    const res = await fetch("/api/bootstrap", { cache: "no-store" });
    if (res.ok) {
      const fresh = (await res.json()) as BootstrapPayload;
      setLiveData(fresh);
    }
  }, [isLive]);

  // Helper for Live API calls with clean 401 -> /login redirect
  async function apiMutate(
    url: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: unknown
  ) {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const payload = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.status === 401) {
      showToast("Masuk akun dulu untuk melakukan aksi ini.");
      router.push("/login");
      return { ok: false, payload };
    }
    if (!res.ok) {
      showToast(payload.error || "Terjadi kesalahan pada server.");
      return { ok: false, payload };
    }
    await refreshLive();
    return { ok: true, payload };
  }

  // Unified read state depending on backend mode
  const profile = isLive ? liveData.profile : null;
  const userName = isLive
    ? profile?.displayName ?? "Tamu Desa"
    : demoState.userName;
  const userDusun = isLive
    ? profile?.dusun ?? "Dusun Krajan"
    : demoState.userDusun;
  const userRole: UserRole = isLive
    ? profile?.role ?? "anggota"
    : demoState.userRole;
  const currentUserId = isLive ? profile?.id ?? "" : "demo-member-1";
  const isAuthenticated = isLive ? Boolean(profile?.isAuthenticated) : true;

  const spots = isLive ? liveData.spots : demoState.spots;
  const lobbies = isLive ? liveData.lobbies : demoState.lobbies;
  const events = isLive ? liveData.events : demoState.events;
  const polls = isLive ? liveData.polls : demoState.polls;
  const madingNotes = isLive ? liveData.madingNotes : demoState.madingNotes;
  const stalls = isLive ? liveData.stalls : demoState.stalls;
  const announcements = isLive
    ? liveData.announcements
    : demoState.announcements;
  const members = isLive ? liveData.members ?? [] : demoState.members;

  // Handlers
  const handleToggleCheckIn = async (spotId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/spots/${spotId}/checkin`, "POST");
      if (r.ok) {
        const checkedIn = (r.payload as { checkedIn?: boolean }).checkedIn;
        showToast(checkedIn ? "Check-in spot berhasil!" : "Check-out dari spot.");
      }
      return;
    }
    const target = demoState.spots.find((s) => s.id === spotId);
    const already = target?.checkedInUsers.includes(userName) ?? false;
    updateDemoStore((prev) => ({
      ...prev,
      spots: prev.spots.map((spot) => {
        if (spot.id !== spotId) return spot;
        const inList = spot.checkedInUsers.includes(prev.userName);
        return inList
          ? {
              ...spot,
              checkedInCount: Math.max(0, spot.checkedInCount - 1),
              checkedInUsers: spot.checkedInUsers.filter((u) => u !== prev.userName),
            }
          : {
              ...spot,
              checkedInCount: spot.checkedInCount + 1,
              checkedInUsers: [prev.userName, ...spot.checkedInUsers],
            };
      }),
    }));
    if (target) {
      showToast(already ? `Check-out dari ${target.name}` : `Check-in di ${target.name}!`);
    }
  };

  const handleUpdateCrowd = async (spotId: string, crowd: CrowdLevel) => {
    if (isLive) {
      const r = await apiMutate(`/api/spots/${spotId}`, "PATCH", { crowd });
      if (r.ok) showToast(`Kondisi spot diperbarui jadi "${crowd}"`);
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      spots: prev.spots.map((s) => (s.id === spotId ? { ...s, crowd } : s)),
    }));
    showToast(`Status keramaian diperbarui jadi "${crowd}"`);
  };

  const handleAddReview = async (
    spotId: string,
    comment: string,
    vibeNote: string
  ) => {
    if (isLive) {
      const r = await apiMutate(`/api/spots/${spotId}/reviews`, "POST", {
        comment,
        vibeNote,
      });
      if (r.ok) showToast("Review kondisi spot terkirim!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      spots: prev.spots.map((spot) =>
        spot.id === spotId
          ? {
              ...spot,
              reviews: [
                {
                  id: `rev-${Date.now()}`,
                  author: prev.userName,
                  dusun: prev.userDusun.replace("Dusun ", ""),
                  comment,
                  vibeNote,
                  timestamp: "Baru saja",
                },
                ...spot.reviews,
              ],
            }
          : spot
      ),
    }));
    showToast("Info kondisi spot berhasil dikirim!");
  };

  const handleAddSpot = async (newSpot: HangoutSpot) => {
    if (isLive) {
      const r = await apiMutate("/api/spots", "POST", newSpot);
      if (r.ok) {
        const verified = (r.payload as { isVerified?: boolean }).isVerified;
        showToast(
          verified
            ? `Spot "${newSpot.name}" langsung tayang di peta desa!`
            : `Spot "${newSpot.name}" dikirim, menunggu verifikasi Admin.`
        );
      }
      return;
    }
    const verified = demoState.userRole === "admin";
    updateDemoStore((prev) => ({
      ...prev,
      spots: [{ ...newSpot, isVerified: verified }, ...prev.spots],
    }));
    showToast(
      verified
        ? `Spot "${newSpot.name}" ditambahkan ke peta desa!`
        : `Spot "${newSpot.name}" dikirim (menunggu ACC Admin).`
    );
  };

  const handleToggleJoinLobby = async (lobbyId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/lobbies/${lobbyId}/join`, "POST");
      if (r.ok) {
        const joined = (r.payload as { joined?: boolean }).joined;
        showToast(joined ? "Gas! Kamu masuk lobby!" : "Kamu keluar dari lobby.");
      }
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      lobbies: prev.lobbies.map((lobby) => {
        if (lobby.id !== lobbyId) return lobby;
        const joined = lobby.currentMembers.includes(prev.userName);
        if (joined) {
          return {
            ...lobby,
            currentMembers: lobby.currentMembers.filter((m) => m !== prev.userName),
          };
        }
        if (lobby.currentMembers.length >= lobby.maxMembers) return lobby;
        return {
          ...lobby,
          currentMembers: [...lobby.currentMembers, prev.userName],
        };
      }),
    }));
    showToast("Status keikutsertaan lobby diperbarui!");
  };

  const handleCreateLobby = async (lobby: YouthLobby) => {
    if (isLive) {
      const r = await apiMutate("/api/lobbies", "POST", lobby);
      if (r.ok) showToast("Ajakan lobby baru diterbitkan!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      lobbies: [lobby, ...prev.lobbies],
    }));
    showToast("Ajakan lobby baru diterbitkan!");
  };

  const handleToggleRsvp = async (eventId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/events/${eventId}/rsvp`, "POST");
      if (r.ok) {
        const joined = (r.payload as { joined?: boolean }).joined;
        showToast(joined ? "RSVP acara dikonfirmasi!" : "RSVP dibatalkan.");
      }
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      events: prev.events.map((evt) => {
        if (evt.id !== eventId) return evt;
        const nextJoined = !evt.isJoined;
        return {
          ...evt,
          isJoined: nextJoined,
          rsvpCount: nextJoined ? evt.rsvpCount + 1 : Math.max(0, evt.rsvpCount - 1),
        };
      }),
    }));
    showToast("Status kehadiran agenda diperbarui!");
  };

  const handleCreateEvent = async (evt: YouthEvent) => {
    if (isLive) {
      const r = await apiMutate("/api/events", "POST", evt);
      if (r.ok) {
        const st = (r.payload as { status?: string }).status;
        showToast(
          st === "approved"
            ? "Agenda resmi desa diterbitkan!"
            : "Usulan agenda dikirim untuk ACC Admin Karang Taruna!"
        );
      }
      return;
    }
    const isAdmin = demoState.userRole === "admin";
    updateDemoStore((prev) => ({
      ...prev,
      events: [
        {
          ...evt,
          status: isAdmin ? "approved" : "pending",
          highlightBadge: isAdmin ? "Resmi Desa" : "Menunggu ACC Admin",
        },
        ...prev.events,
      ],
    }));
    showToast(
      isAdmin
        ? `Agenda "${evt.title}" resmi dipublikasikan!`
        : `Usulan "${evt.title}" menunggu persetujuan Admin.`
    );
  };

  const handleVotePoll = async (pollId: string, optionId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/polls/${pollId}/vote`, "POST", {
        optionId,
      });
      if (r.ok) showToast("Suara kamu tercatat di polling desa!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      polls: prev.polls.map((poll) => {
        if (poll.id !== pollId || poll.votedOptionId === optionId) return poll;
        const prevOpt = poll.votedOptionId;
        return {
          ...poll,
          votedOptionId: optionId,
          options: poll.options.map((opt) => {
            if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
            if (opt.id === prevOpt)
              return { ...opt, votes: Math.max(0, opt.votes - 1) };
            return opt;
          }),
        };
      }),
    }));
    showToast("Suara kamu tercatat di polling desa!");
  };

  const handleAddMadingNote = async (note: MadingNote) => {
    if (isLive) {
      const r = await apiMutate("/api/mading", "POST", {
        tag: note.tag,
        message: note.message,
        color: note.color,
        isAnonymous: note.author === "Anonim Pemuda",
      });
      if (r.ok) showToast("Catatan ditempel di Mading Desa!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      madingNotes: [note, ...prev.madingNotes],
    }));
    showToast("Catatan ditempel di Mading Desa!");
  };

  const handleToggleLikeMading = async (noteId: string) => {
    if (isLive) {
      await apiMutate(`/api/mading/${noteId}/like`, "POST");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      madingNotes: prev.madingNotes.map((n) => {
        if (n.id !== noteId) return n;
        const liked = !n.likedByMe;
        return {
          ...n,
          likedByMe: liked,
          likes: liked ? n.likes + 1 : Math.max(0, n.likes - 1),
        };
      }),
    }));
  };

  // Admin handlers
  const handleVerifySpot = async (spotId: string, isVerified: boolean) => {
    if (isLive) {
      const r = await apiMutate(`/api/spots/${spotId}`, "PATCH", { isVerified });
      if (r.ok) showToast(isVerified ? "Spot diverifikasi!" : "Verifikasi spot dicabut.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      spots: prev.spots.map((s) => (s.id === spotId ? { ...s, isVerified } : s)),
    }));
    showToast(isVerified ? "Spot diverifikasi!" : "Status verifikasi spot diubah.");
  };

  const handleDeleteSpot = async (spotId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/spots/${spotId}`, "DELETE");
      if (r.ok) showToast("Spot dihapus dari direktori.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      spots: prev.spots.filter((s) => s.id !== spotId),
    }));
    showToast("Spot dihapus dari direktori.");
  };

  const handleApproveEvent = async (
    eventId: string,
    status: YouthEvent["status"]
  ) => {
    if (isLive) {
      const r = await apiMutate(`/api/events/${eventId}`, "PATCH", { status });
      if (r.ok) showToast("Agenda pemuda disetujui!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId
          ? { ...e, status, highlightBadge: "Disetujui Admin" }
          : e
      ),
    }));
    showToast("Agenda pemuda disetujui & tayang!");
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/events/${eventId}`, "DELETE");
      if (r.ok) showToast("Agenda dihapus.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
    showToast("Agenda dihapus.");
  };

  const handleAddAnnouncement = async (message: string) => {
    if (isLive) {
      const r = await apiMutate("/api/admin/announcements", "POST", { message });
      if (r.ok) showToast("Info Desa baru ditambahkan ke ticker!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      announcements: [
        {
          id: `ann-${Date.now()}`,
          message,
          isActive: true,
          createdAt: "Baru saja",
        },
        ...prev.announcements,
      ],
    }));
    showToast("Info Desa ditambahkan ke ticker!");
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/admin/announcements/${id}`, "DELETE");
      if (r.ok) showToast("Info Desa dihapus.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
    showToast("Info Desa dihapus.");
  };

  const handleCreatePoll = async (
    question: string,
    context: string,
    closesIn: string,
    options: string[]
  ) => {
    if (isLive) {
      const r = await apiMutate("/api/polls", "POST", {
        question,
        context,
        closesIn,
        options,
      });
      if (r.ok) showToast("Polling baru diterbitkan!");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      polls: [
        {
          id: `poll-${Date.now()}`,
          question,
          context,
          closesIn,
          isActive: true,
          votedOptionId: null,
          options: options.map((label, i) => ({
            id: `opt-${Date.now()}-${i}`,
            label,
            votes: 0,
          })),
        },
        ...prev.polls,
      ],
    }));
    showToast("Polling baru diterbitkan!");
  };

  const handleTogglePinMading = async (noteId: string, isPinned: boolean) => {
    if (isLive) {
      const r = await apiMutate(`/api/mading/${noteId}`, "PATCH", { isPinned });
      if (r.ok) showToast(isPinned ? "Catatan disematkan!" : "Pin dilepas.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      madingNotes: prev.madingNotes.map((n) =>
        n.id === noteId ? { ...n, isPinned } : n
      ),
    }));
    showToast(isPinned ? "Catatan disematkan!" : "Pin dilepas.");
  };

  const handleDeleteMading = async (noteId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/mading/${noteId}`, "DELETE");
      if (r.ok) showToast("Catatan mading dihapus.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      madingNotes: prev.madingNotes.filter((n) => n.id !== noteId),
    }));
    showToast("Catatan mading dihapus.");
  };

  const handleAddStall = async (stall: Omit<JajanStall, "id">) => {
    if (isLive) {
      const r = await apiMutate("/api/admin/stalls", "POST", stall);
      if (r.ok) showToast(`Lapak "${stall.name}" ditambahkan!`);
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      stalls: [{ id: `jaj-${Date.now()}`, ...stall }, ...prev.stalls],
    }));
    showToast(`Lapak "${stall.name}" ditambahkan!`);
  };

  const handleDeleteStall = async (stallId: string) => {
    if (isLive) {
      const r = await apiMutate(`/api/admin/stalls/${stallId}`, "DELETE");
      if (r.ok) showToast("Lapak jajan dihapus.");
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      stalls: prev.stalls.filter((s) => s.id !== stallId),
    }));
    showToast("Lapak jajan dihapus.");
  };

  const handleChangeMemberRole = async (memberId: string, role: UserRole) => {
    if (isLive) {
      const r = await apiMutate(`/api/admin/members/${memberId}`, "PATCH", {
        role,
      });
      if (r.ok) {
        showToast(`Role anggota diubah menjadi ${role}.`);
      }
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, role } : m
      ),
    }));
    showToast(`Role anggota diubah menjadi ${role}.`);
  };

  const handleUpdateProfile = async (displayName: string, dusun: string) => {
    if (isLive) {
      const r = await apiMutate("/api/profile", "PATCH", { displayName, dusun });
      if (r.ok) showToast(`Profil diperbarui: ${displayName} (${dusun})`);
      return;
    }
    updateDemoStore((prev) => ({
      ...prev,
      userName: displayName,
      userDusun: dusun,
    }));
    showToast(`Identitas diubah jadi ${displayName} (${dusun})`);
  };

  const handleSignOut = async () => {
    if (!isLive) return;
    await signOut({ redirect: false });
    await refreshLive();
    setActiveTab("jelajah");
    showToast("Berhasil keluar akun.");
  };

  const detailSpot = spots.find((s) => s.id === detailSpotId) ?? null;

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-10">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={() =>
          setThemeStore(theme === "day" ? "night" : "day")
        }
        userName={userName}
        userDusun={userDusun}
        userRole={userRole}
        backendMode={initialData.backendMode}
        isAuthenticated={isAuthenticated}
        onUpdateProfile={handleUpdateProfile}
        onSwitchDemoRole={(role) => {
          updateDemoStore((prev) => ({ ...prev, userRole: role }));
          if (role !== "admin" && activeTab === "admin") {
            setActiveTab("jelajah");
          }
          showToast(
            role === "admin"
              ? "Beralih ke Simulasi Role: Admin Karang Taruna"
              : "Beralih ke Simulasi Role: Anggota Pemuda"
          );
        }}
        onSignOut={handleSignOut}
        openLobbyCount={lobbies.length}
        activeSpotCount={spots.length}
        announcements={announcements}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === "jelajah" && (
          <SpotExplorer
            spots={spots}
            userName={userName}
            onToggleCheckIn={handleToggleCheckIn}
            onOpenDetail={(spot) => setDetailSpotId(spot.id)}
            onOpenAddSpot={() => setAddSpotOpen(true)}
            onGoToLobby={() => setActiveTab("lobby")}
          />
        )}

        {activeTab === "lobby" && (
          <LobbyBoard
            lobbies={lobbies}
            spots={spots}
            userName={userName}
            onToggleJoinLobby={handleToggleJoinLobby}
            onCreateLobby={handleCreateLobby}
          />
        )}

        {activeTab === "agenda" && (
          <AgendaBoard
            events={events}
            userName={userName}
            onToggleRsvp={handleToggleRsvp}
            onCreateEvent={handleCreateEvent}
          />
        )}

        {activeTab === "patungan" && <PatunganJajan stalls={stalls} />}

        {activeTab === "suara" && (
          <SuaraPemuda
            polls={polls}
            madingNotes={madingNotes}
            userName={userName}
            userDusun={userDusun}
            onVotePoll={handleVotePoll}
            onAddMadingNote={handleAddMadingNote}
            onToggleLikeMading={handleToggleLikeMading}
          />
        )}

        {activeTab === "admin" && userRole === "admin" && (
          <AdminPanel
            backendMode={initialData.backendMode}
            currentUserId={currentUserId}
            spots={spots}
            events={events}
            announcements={announcements}
            polls={polls}
            madingNotes={madingNotes}
            stalls={stalls}
            members={members}
            onVerifySpot={handleVerifySpot}
            onDeleteSpot={handleDeleteSpot}
            onApproveEvent={handleApproveEvent}
            onDeleteEvent={handleDeleteEvent}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onCreatePoll={handleCreatePoll}
            onTogglePinMading={handleTogglePinMading}
            onDeleteMading={handleDeleteMading}
            onAddStall={handleAddStall}
            onDeleteStall={handleDeleteStall}
            onChangeMemberRole={handleChangeMemberRole}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t-2 border-border-strong bg-surface-alt mt-10 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <div>
            <span className="font-display font-extrabold text-sm text-ink">
              KUMPUL.DESA — Desa Sukamaju
            </span>
            <p className="mt-0.5">
              {isLive
                ? "Terhubung ke Neon Serverless PostgreSQL + Auth.js Google OAuth."
                : "Berjalan di Mode Demo Lokal — siap dihubungkan ke Neon Postgres & Google Cloud OAuth."}
            </p>
          </div>
          <div className="font-mono text-[11px] flex flex-wrap items-center gap-3">
            <span>Mode: {theme === "day" ? "Sore Kertas" : "Malam Ronda"}</span>
            <span>•</span>
            <span className="uppercase font-bold text-ink">
              Role: {userRole}
            </span>
            <span>•</span>
            <span>Akun: {userName}</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SpotDetailModal
        spot={detailSpot}
        onClose={() => setDetailSpotId(null)}
        userName={userName}
        userDusun={userDusun}
        onToggleCheckIn={handleToggleCheckIn}
        onUpdateCrowd={handleUpdateCrowd}
        onAddReview={handleAddReview}
      />

      <AddSpotModal
        open={addSpotOpen}
        onClose={() => setAddSpotOpen(false)}
        onAddSpot={handleAddSpot}
        userName={userName}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 btn-tactile bg-ink text-canvas px-4 py-2.5 text-xs font-mono font-bold"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
