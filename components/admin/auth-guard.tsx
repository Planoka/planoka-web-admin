"use client";
// Vérifie la session avant d'afficher l'admin : token présent, non expiré, rôle ADMIN
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { clearSession } from "@/lib/session";
import { useMe } from "@/hooks/use-api";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: me, error, isLoading } = useMe();

  useEffect(() => {
    if (isLoading) return;
    if (error || !me) {
      clearSession();
      router.replace("/login");
      return;
    }
    if (me.role !== "ADMIN") {
      clearSession();
      router.replace("/403");
      return;
    }
  }, [error, isLoading, me, router]);

  const ok = !isLoading && !error && me?.role === "ADMIN";
  if (!ok) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas text-sm text-ink/60">
        <div className="flex items-center gap-3"><LoaderCircle size={20} className="animate-spin text-brand" />Chargement de votre espace…</div>
      </main>
    );
  }
  return <>{children}</>;
}
