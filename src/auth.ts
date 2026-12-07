import NextAuth, { type DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDatabaseConfig } from "@/lib/db/config";
import { getSql } from "@/lib/db/neon";
import { UserRole } from "@/types/tongkrongan";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      dusun: string;
      role: UserRole;
    } & DefaultSession["user"];
  }
}

const { isGoogleConfigured } = getDatabaseConfig();

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || "dev-only-secret-change-in-production",
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    ...(isGoogleConfigured
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID!,
            clientSecret: process.env.AUTH_GOOGLE_SECRET!,
          }),
        ]
      : []),
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const { isConfigured } = getDatabaseConfig();
        if (!isConfigured) return null;

        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const sql = getSql();
        const rows = await sql`
          select id, email, password_hash, display_name, avatar_url, dusun, role
          from public.users
          where email = ${email}
          limit 1
        `;
        const userRow = rows[0];
        if (!userRow || !userRow.password_hash) return null;

        const valid = await bcrypt.compare(password, String(userRow.password_hash));
        if (!valid) return null;

        return {
          id: String(userRow.id),
          email: String(userRow.email),
          name: String(userRow.display_name),
          image: userRow.avatar_url ? String(userRow.avatar_url) : null,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      const { isConfigured } = getDatabaseConfig();
      if (!isConfigured) return false;

      if (account?.provider === "google") {
        const email = user.email?.trim().toLowerCase();
        if (!email) return false;

        const displayName =
          user.name?.trim().slice(0, 40) || email.split("@")[0];
        const avatarUrl = user.image ?? null;

        const sql = getSql();
        const rows = await sql`
          insert into public.users (email, display_name, avatar_url, dusun, role, provider)
          values (${email}, ${displayName}, ${avatarUrl}, 'Dusun Krajan', 'anggota', 'google')
          on conflict (email) do update
            set avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url),
                updated_at = now()
          returning id
        `;
        if (rows[0]?.id) {
          user.id = String(rows[0].id);
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      if (user?.email) {
        token.email = user.email.toLowerCase();
      }
      return token;
    },
    async session({ session, token }) {
      const { isConfigured } = getDatabaseConfig();
      const email = (token.email ?? session.user?.email ?? "").toLowerCase();

      if (isConfigured && (token.sub || email)) {
        const sql = getSql();
        const rows = token.sub
          ? await sql`
              select id, email, display_name, avatar_url, dusun, role
              from public.users
              where id = ${token.sub}
              limit 1
            `
          : await sql`
              select id, email, display_name, avatar_url, dusun, role
              from public.users
              where email = ${email}
              limit 1
            `;

        const dbUser = rows[0];
        if (dbUser) {
          session.user = {
            ...session.user,
            id: String(dbUser.id),
            email: String(dbUser.email),
            name: String(dbUser.display_name),
            image: dbUser.avatar_url ? String(dbUser.avatar_url) : null,
            dusun: String(dbUser.dusun),
            role: dbUser.role === "admin" ? "admin" : "anggota",
          };
          return session;
        }
      }

      session.user = {
        ...session.user,
        id: String(token.sub ?? ""),
        email,
        name: session.user?.name ?? "Pemuda Desa",
        image: session.user?.image ?? null,
        dusun: "Dusun Krajan",
        role: "anggota",
      };
      return session;
    },
  },
});
