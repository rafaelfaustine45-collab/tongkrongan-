import { neon } from "@neondatabase/serverless";
import { getDatabaseConfig } from "./config";

export function getSql() {
  const { databaseUrl, isConfigured } = getDatabaseConfig();
  if (!isConfigured) {
    throw new Error(
      "DATABASE_URL Neon belum dikonfigurasi di .env.local atau Vercel."
    );
  }
  return neon(databaseUrl);
}
