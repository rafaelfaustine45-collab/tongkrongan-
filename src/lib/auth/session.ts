import { auth } from "@/auth";
import { getDatabaseConfig } from "@/lib/db/config";
import { UserProfile } from "@/types/tongkrongan";

export interface AuthSessionContext {
  configured: boolean;
  userId: string | null;
  profile: UserProfile | null;
}

export interface AuthenticatedContext {
  configured: true;
  userId: string;
  profile: UserProfile;
}

export async function getServerAuthContext(): Promise<AuthSessionContext> {
  const { isConfigured } = getDatabaseConfig();
  if (!isConfigured) {
    return {
      configured: false,
      userId: null,
      profile: null,
    };
  }

  const session = await auth();
  const user = session?.user;

  if (!user?.id) {
    return {
      configured: true,
      userId: null,
      profile: null,
    };
  }

  return {
    configured: true,
    userId: user.id,
    profile: {
      id: user.id,
      displayName: user.name || "Pemuda Desa",
      avatarUrl: user.image ?? null,
      dusun: user.dusun || "Dusun Krajan",
      role: user.role === "admin" ? "admin" : "anggota",
      isAuthenticated: true,
    },
  };
}

export async function requireAuthenticatedUser() {
  const ctx = await getServerAuthContext();
  if (!ctx.configured) {
    return {
      ok: false as const,
      status: 503,
      error: "Database Neon belum dikonfigurasi.",
    };
  }
  if (!ctx.userId || !ctx.profile) {
    return {
      ok: false as const,
      status: 401,
      error: "Silakan masuk dengan akun Google atau email terlebih dahulu.",
    };
  }
  return {
    ok: true as const,
    ctx: {
      configured: true,
      userId: ctx.userId,
      profile: ctx.profile,
    } satisfies AuthenticatedContext,
  };
}

export async function requireAdminUser() {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return authResult;
  if (authResult.ctx.profile.role !== "admin") {
    return {
      ok: false as const,
      status: 403,
      error: "Akses ditolak: fitur ini khusus Admin Karang Taruna.",
    };
  }
  return authResult;
}
