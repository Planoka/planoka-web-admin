"use client";
import { useState } from "react";
import { useTheme } from "next-themes";
import { LogOut, Moon, Sun, Monitor, RefreshCw, Clapperboard } from "lucide-react";
import { Button } from "@/components/admin/button";
import { Card, PageHeader } from "@/components/admin/ui";
import { clearSession } from "@/lib/session";
import { useRouter } from "next/navigation";
import { actions, useFeedConfig, useMe, useReelStats } from "@/hooks/use-api";
import { safe } from "@/lib/format";

export default function Page() {
  const { theme, setTheme } = useTheme();
  const [refreshingFeed, setRefreshingFeed] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const router = useRouter();
  const { data: me } = useMe();
  const { data: feedConfig } = useFeedConfig();
  const { data: reelStats } = useReelStats();
  const logout = () => { clearSession(); router.replace("/login"); };

  const toggleFeedSetting = (key: "enabled" | "reelsEnabled") => {
    if (!feedConfig) return;
    void safe(async () => {
      setSavingConfig(true);
      try {
        await actions.updateFeedConfig({
          ...feedConfig.settings,
          [key]: !feedConfig.settings[key],
        });
      } finally {
        setSavingConfig(false);
      }
    }, undefined, "Configuration mise à jour.");
  };

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Profil administrateur et apparence" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">Profil administrateur</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-ink/50">Nom</dt><dd className="mt-1 font-semibold">{me?.nom ?? "—"}</dd></div>
            <div><dt className="text-ink/50">E-mail</dt><dd className="mt-1 font-semibold">{me?.email ?? "—"}</dd></div>
            <div><dt className="text-ink/50">Rôle</dt><dd className="mt-1 font-semibold">{me?.role ?? "ADMIN"}</dd></div>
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
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">Algorithme Feed &amp; Reels</h2>
            {feedConfig && <span className="rounded bg-canvas px-2 py-0.5 text-xs font-mono text-ink/60">v{feedConfig.version}</span>}
          </div>
          {feedConfig ? (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                <div>
                  <p className="font-medium">Feed personnalisé v2</p>
                  <p className="text-xs text-ink/55">Ratios : {feedConfig.settings.feed.interestRatio}% intérêts · {feedConfig.settings.feed.followingRatio}% suivis · {feedConfig.settings.feed.discoveryRatio}% découverte</p>
                </div>
                <Button size="sm" variant={feedConfig.settings.enabled ? "default" : "outline"} disabled={savingConfig} onClick={() => toggleFeedSetting("enabled")}>
                  {feedConfig.settings.enabled ? "Activé" : "Désactivé"}
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                <div>
                  <p className="font-medium">Flux Reels</p>
                  <p className="text-xs text-ink/55">Min. {feedConfig.settings.minPhotos} photos · {Math.round(feedConfig.settings.photoSlideDurationMs / 1000)}s / slide</p>
                </div>
                <Button size="sm" variant={feedConfig.settings.reelsEnabled ? "default" : "outline"} disabled={savingConfig} onClick={() => toggleFeedSetting("reelsEnabled")}>
                  {feedConfig.settings.reelsEnabled ? "Activé" : "Désactivé"}
                </Button>
              </div>
              {reelStats && (
                <div className="flex items-center gap-2 rounded-lg bg-surface-subtle p-3 text-xs text-ink/70">
                  <Clapperboard size={16} className="shrink-0 text-brand" />
                  <span>
                    {reelStats.eligible} plans éligibles Reels ({reelStats.byFormat.map((f) => `${f.format}: ${f.count}`).join(" · ") || "aucun"})
                  </span>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink/55">Chargement de la configuration…</p>
          )}
        </Card>
      </div>
    </>
  );
}
