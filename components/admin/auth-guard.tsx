"use client";
// Vérifie la session avant d'afficher l'admin : token présent, non expiré, rôle ADMIN
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PakoLoader } from "@/components/admin/mascot";
import { clearSession, getClaims } from "@/lib/session";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const c = getClaims();
    if (!c || c.role !== "ADMIN" || c.type !== "admin_session") {
      clearSession();
      router.replace("/login");
    } else setOk(true);
  }, [router]);

  if (!ok) return <PakoLoader full label="Pako prépare ton espace…" />;
  return <>{children}</>;
}
