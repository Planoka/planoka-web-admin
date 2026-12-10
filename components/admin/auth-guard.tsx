"use client";
// Vérifie la session avant d'afficher l'admin : token présent, non expiré, rôle ADMIN
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { clearSession } from "@/lib/session";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/proxy/me", { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const body = await response.json() as { data?: { role?: string }; role?: string };
        const role = body.data?.role ?? body.role;
        if (role !== "ADMIN") throw new Error("FORBIDDEN");
        if (active) setOk(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        clearSession();
        router.replace(error instanceof Error && error.message === "FORBIDDEN" ? "/403" : "/login");
      });
    return () => { active = false; };
  }, [router]);

  if (!ok) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas text-sm text-ink/60">
        <div className="flex items-center gap-3"><LoaderCircle size={20} className="animate-spin text-brand" />Chargement de votre espace…</div>
      </main>
    );
  }
  return <>{children}</>;
}
