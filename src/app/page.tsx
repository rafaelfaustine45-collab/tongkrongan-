import { Suspense } from "react";
import { connection } from "next/server";
import { TongkronganApp } from "@/components/TongkronganApp";
import { loadBootstrapPayload } from "@/lib/db/repository";

async function TongkronganLoader() {
  await connection();
  const initialData = await loadBootstrapPayload();
  return <TongkronganApp initialData={initialData} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
          <div className="card-tactile bg-surface px-6 py-4 font-mono text-sm font-bold">
            Memuat Papan Tongkrongan Desa Sukamaju...
          </div>
        </div>
      }
    >
      <TongkronganLoader />
    </Suspense>
  );
}
