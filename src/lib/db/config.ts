export function getDatabaseConfig() {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
  const isConfigured =
    (databaseUrl.startsWith("postgresql://") ||
      databaseUrl.startsWith("postgres://")) &&
    !databaseUrl.includes("USER:PASSWORD") &&
    !databaseUrl.includes("ep-xxxx");

  const googleId = process.env.AUTH_GOOGLE_ID?.trim() ?? "";
  const googleSecret = process.env.AUTH_GOOGLE_SECRET?.trim() ?? "";
  const isGoogleConfigured =
    googleId.length > 10 &&
    !googleId.includes("YOUR_GOOGLE_CLIENT_ID") &&
    googleSecret.length > 8 &&
    !googleSecret.includes("YOUR_GOOGLE_CLIENT_SECRET");

  return {
    databaseUrl,
    isConfigured,
    isGoogleConfigured,
  };
}
