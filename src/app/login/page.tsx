import { Suspense } from "react";
import { connection } from "next/server";
import { getDatabaseConfig } from "@/lib/db/config";
import { LoginFormClient } from "@/components/LoginFormClient";

async function LoginContent() {
  await connection();
  const { isConfigured, isGoogleConfigured } = getDatabaseConfig();
  return (
    <LoginFormClient
      dbConfigured={isConfigured}
      googleConfigured={isGoogleConfigured}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center p-6 font-mono text-sm font-bold">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
