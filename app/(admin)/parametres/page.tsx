"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { LogOut, Moon, Sun, Monitor, RefreshCw } from "lucide-react";
import { Button } from "@/components/admin/button";
import { Card, PageHeader } from "@/components/admin/ui";
import { clearSession } from "@/lib/session";
import { useRouter } from "next/navigation";
import { actions } from "@/hooks/use-api";
import { safe } from "@/lib/format";

export default function Page() {
  const { theme, setTheme } = useTheme();
  const [me, setMe] = useState<{ nom?: string; email?: string; role?: string }>({});
  const [refreshingFeed, setRefreshingFeed] = useState(false);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/proxy/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : {})
      .then((body: { data?: { nom?: string; email?: string; role?: string }; nom?: string; email?: string; role?: string }) =>
        setMe(body.data ?? body))
      .catch(() => undefined);
  }, []);
  const logout = () => { clearSession(); router.replace("/login"); };
  return (
    <>
      <PageHeader title="Paramètres" subtitle="Profil administrateur et apparence" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">Profil administrateur</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-ink/50">Nom</dt><dd className="mt-1 font-semibold">{me.nom ?? "—"}</dd></div>
            <div><dt className="text-ink/50">E-mail</dt><dd className="mt-1 font-semibold">{me.email ?? "—"}</dd></div>
            <div><dt className="text-ink/50">Rôle</dt><dd className="mt-1 font-semibold">{me.role ?? "ADMIN"}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="font-bold">Apparence</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {([
              ["light", "Clair", Sun],
              ["dark", "Sombre", Moon],
              ["system", "Système", Monitor],
            ] as const).map(([value, label, Icon]) => (
              <button key={value} onClick={() => setTheme(value)}
                className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${theme === value ? "border-brand bg-brand-soft text-brand-dark" : "border-line hover:bg-canvas"}`}>
                <Icon size={18} />{label}
              </button>
            ))}
          </div>
          <Button variant="destructive" className="mt-6 w-full" onClick={logout}><LogOut />Se déconnecter</Button>
        </Card>
        <Card>
          <h2 className="font-bold">Outils d’administration</h2>
          <p className="mt-2 text-sm text-ink/60">Invalidez les caches du fil recommandé après une opération de modération.</p>
          <Button className="mt-4" variant="outline" disabled={refreshingFeed}
            onClick={() => {
              void safe(async () => {
                setRefreshingFeed(true);
                try {
                  const result = await actions.refreshFeed();
                  return result;
                } finally {
                  setRefreshingFeed(false);
                }
              }, undefined, "Cache du fil actualisé.");
            }}>
            <RefreshCw className={refreshingFeed ? "animate-spin" : ""} />Actualiser le fil recommandé
          </Button>
        </Card>
      </div>
    </>
  );
}
