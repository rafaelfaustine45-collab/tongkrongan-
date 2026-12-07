export type UserRole = "admin" | "anggota";

export interface UserProfile {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  dusun: string;
  role: UserRole;
  isAuthenticated: boolean;
}

export interface MemberRecord {
  id: string;
  displayName: string;
  dusun: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  message: string;
  isActive: boolean;
  createdAt: string;
}

export type SpotCategory =
  | "Angkringan"
  | "Warkop & Kedai"
  | "Gazebo Sawah"
  | "Balai & Pos"
  | "Lapangan & Olahraga";

export type CrowdLevel = "Sepi" | "Santai" | "Rame" | "Penuh";

export type VibeTag =
  | "Wi-Fi Kencang"
  | "Anti Kantong Kering"
  | "Banyak Colokan"
  | "Buka Sampai Subuh"
  | "View Sawah"
  | "Cocok Mabar"
  | "Enak Nugas"
  | "Akustik & Gitar";

export interface SpotReview {
  id: string;
  author: string;
  dusun: string;
  comment: string;
  vibeNote: string;
  timestamp: string;
}

export interface HangoutSpot {
  id: string;
  name: string;
  category: SpotCategory;
  dusun: string;
  addressHint: string;
  openHours: string;
  isOpenNow: boolean;
  priceRange: string;
  budgetTier: "Gratis" | "Hemat" | "Santai";
  wifiMbps: number | null;
  plugCount: "Banyak" | "Terbatas" | "Tidak Ada";
  crowd: CrowdLevel;
  checkedInCount: number;
  checkedInUsers: string[];
  vibes: VibeTag[];
  signatureItems: string[];
  description: string;
  mapPos: { x: number; y: number };
  accentTone: "terracotta" | "pandan" | "kunyit" | "senja";
  isVerified: boolean;
  reviews: SpotReview[];
}

export type LobbyCategory = "Mabar" | "Olahraga" | "Nugas" | "Musik & Nobar";

export interface YouthLobby {
  id: string;
  title: string;
  category: LobbyCategory;
  spotId: string | null;
  spotName: string;
  hostId?: string;
  host: string;
  timeLabel: string;
  note: string;
  currentMembers: string[];
  maxMembers: number;
  tags: string[];
}

export type AgendaCategory =
  | "Turnamen"
  | "Musik & Seni"
  | "Kreatif & Skill"
  | "Sosial Desa";

export interface YouthEvent {
  id: string;
  title: string;
  category: AgendaCategory;
  dateLabel: string;
  timeLabel: string;
  location: string;
  organizer: string;
  description: string;
  rsvpCount: number;
  isJoined: boolean;
  highlightBadge?: string;
  status: "approved" | "pending" | "rejected";
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface YouthPoll {
  id: string;
  question: string;
  context: string;
  closesIn: string;
  isActive: boolean;
  options: PollOption[];
  votedOptionId: string | null;
}

export interface MadingNote {
  id: string;
  userId?: string;
  author: string;
  dusun: string;
  tag: "Info Jalan" | "Titip Barang" | "Cari Teman" | "Curhat Desa";
  message: string;
  timeAgo: string;
  color: "cream" | "kunyit" | "pandan" | "terracotta";
  isPinned?: boolean;
  likes: number;
  likedByMe?: boolean;
}

export interface JajanStall {
  id: string;
  name: string;
  owner: string;
  nearSpot: string;
  priceStart: string;
  openTime: string;
  bestSeller: string;
  promoNote: string;
  category: "Makanan" | "Minuman" | "Rental Alat";
}

export interface SplitItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export type ActiveTab =
  | "jelajah"
  | "lobby"
  | "agenda"
  | "patungan"
  | "suara"
  | "admin";

export interface BootstrapPayload {
  backendMode: "neon" | "demo";
  profile: UserProfile | null;
  announcements: AnnouncementItem[];
  spots: HangoutSpot[];
  lobbies: YouthLobby[];
  events: YouthEvent[];
  polls: YouthPoll[];
  madingNotes: MadingNote[];
  stalls: JajanStall[];
  members?: MemberRecord[];
}
