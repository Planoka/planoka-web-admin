"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import {
  Clapperboard,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/admin/button";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { actions, useFeedConfig, useMe, useReelStats } from "@/hooks/use-api";
import { safe } from "@/lib/format";
import { clearSession } from "@/lib/session";

const inputClass =
  "mt-1 h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-brand";

export default function Page() {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const { data: me } = useMe();
  const { data: feedConfig } = useFeedConfig();
  const { data: reelStats } = useReelStats();

  // ── Profil administrateur ──
  const [profileDraft, setProfileDraft] = useState<{
    nom?: string;
    ville?: string;
    langue?: "fr" | "en";
  }>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const nomValue = profileDraft.nom ?? me?.nom ?? "";
  const villeValue = profileDraft.ville ?? me?.ville ?? "";
  const langueValue = (profileDraft.langue ?? me?.langue ?? "fr") as "fr" | "en";

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomValue.trim() || nomValue.trim().length < 2) {
      toast.error("Le nom doit contenir au moins 2 caractères.");
      return;
    }
    void safe(async () => {
      setSavingProfile(true);
      try {
        await actions.updateMe({
          nom: nomValue.trim(),
          ville: villeValue.trim(),
          langue: langueValue,
        });
        setProfileDraft({});
      } finally {
        setSavingProfile(false);
      }
    }, undefined, "Profil administrateur mis à jour.");
  };

  // ── Changement de mot de passe ──
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const passwordTooShort = newPassword.length > 0 && newPassword.length < 8;
  const passwordMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Veuillez saisir votre mot de passe actuel.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }
    void safe(async () => {
      setSavingPassword(true);
      try {
        await actions.changePassword({ currentPassword, newPassword });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } finally {
        setSavingPassword(false);
      }
    }, undefined, "Mot de passe modifié avec succès.");
  };

  // ── Algorithme Feed & Reels ──
  const [savingConfig, setSavingConfig] = useState(false);
  const [ratiosDraft, setRatiosDraft] = useState<{
    interestRatio?: number;
    followingRatio?: number;
    discoveryRatio?: number;
    minPhotos?: number;
    slideSeconds?: number;
  }>({});

  const interestRatio = ratiosDraft.interestRatio ?? feedConfig?.settings.feed.interestRatio ?? 50;
  const followingRatio = ratiosDraft.followingRatio ?? feedConfig?.settings.feed.followingRatio ?? 30;
  const discoveryRatio = ratiosDraft.discoveryRatio ?? feedConfig?.settings.feed.discoveryRatio ?? 20;
  const minPhotos = ratiosDraft.minPhotos ?? feedConfig?.settings.minPhotos ?? 2;
  const slideSeconds =
    ratiosDraft.slideSeconds ??
    Math.round((feedConfig?.settings.photoSlideDurationMs ?? 3000) / 1000);
  const ratioSum = interestRatio + followingRatio + discoveryRatio;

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

  const handleSaveFeedParams = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedConfig) return;
    if (ratioSum !== 100) {
      toast.error("La somme des ratios du feed doit être exactement égale à 100%.");
      return;
    }
    void safe(async () => {
      setSavingConfig(true);
      try {
        await actions.updateFeedConfig({
          ...feedConfig.settings,
          minPhotos: Math.max(2, Math.min(10, minPhotos)),
          photoSlideDurationMs: Math.max(1, Math.min(15, slideSeconds)) * 1000,
          feed: {
            ...feedConfig.settings.feed,
            interestRatio,
            followingRatio,
            discoveryRatio,
          },
        });
        setRatiosDraft({});
      } finally {
        setSavingConfig(false);
      }
    }, undefined, "Paramètres Feed & Reels enregistrés.");
  };

  // ── Maintenance ──
  const [refreshingFeed, setRefreshingFeed] = useState(false);
  const [cleaningEvents, setCleaningEvents] = useState(false);
  const [lastCleanupCount, setLastCleanupCount] = useState<number | null>(null);

  const logout = () => {
    clearSession();
    router.replace("/login");
  };

  return (
    <>
      <PageHeader
        title="Paramètres"
        subtitle="Profil, sécurité du compte, apparence, algorithme et maintenance"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ── 1. Profil administrateur ── */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserIcon size={18} className="text-brand" />
              <h2 className="font-bold">Profil administrateur</h2>
            </div>
            <Badge tone={me?.role === "ADMIN" ? "orange" : "blue"}>{me?.role ?? "ADMIN"}</Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3 text-sm">
            <div>
              <label className="text-xs font-medium text-ink/60">Adresse e-mail</label>
              <input
                type="email"
                value={me?.email ?? ""}
                disabled
                className={`${inputClass} opacity-65`}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink/60">Nom complet</label>
                <input
                  type="text"
                  value={nomValue}
                  onChange={(e) => setProfileDraft((d) => ({ ...d, nom: e.target.value }))}
                  placeholder="Nom"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink/60">Ville</label>
                <input
                  type="text"
                  value={villeValue}
                  onChange={(e) => setProfileDraft((d) => ({ ...d, ville: e.target.value }))}
                  placeholder="Ex : Douala"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-ink/60">Langue de l’interface</label>
              <select
                value={langueValue}
                onChange={(e) =>
                  setProfileDraft((d) => ({ ...d, langue: e.target.value as "fr" | "en" }))
                }
                className={inputClass}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>

            <Button type="submit" disabled={savingProfile} className="w-full sm:w-auto">
              <Save size={15} />
              {savingProfile ? "Enregistrement..." : "Enregistrer le profil"}
            </Button>
          </form>
        </Card>

        {/* ── 2. Sécurité & Mot de passe ── */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound size={18} className="text-brand" />
              <h2 className="font-bold">Sécurité &amp; Mot de passe</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink/65 hover:bg-surface-muted"
            >
              {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPasswords ? "Masquer" : "Afficher"}
            </button>
          </div>

          <form onSubmit={handleChangePassword} className="mt-4 space-y-3 text-sm">
            <div>
              <label className="text-xs font-medium text-ink/60">Mot de passe actuel</label>
              <input
                type={showPasswords ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink/60">Nouveau mot de passe</label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Min. 8 caractères"
                  className={inputClass}
                />
                {passwordTooShort && (
                  <p className="mt-1 text-xs text-danger">Minimum 8 caractères requis.</p>
                )}
              </div>
              <div>
                <label className="text-xs font-medium text-ink/60">Confirmer</label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Répéter le mot de passe"
                  className={inputClass}
                />
                {passwordMismatch && (
                  <p className="mt-1 text-xs text-danger">Les mots de passe diffèrent.</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                type="submit"
                disabled={savingPassword || passwordTooShort || passwordMismatch}
              >
                <ShieldCheck size={15} />
                {savingPassword ? "Mise à jour..." : "Changer le mot de passe"}
              </Button>
              <Button type="button" variant="destructive" onClick={logout}>
                <LogOut size={15} />
                Se déconnecter
              </Button>
            </div>
          </form>
        </Card>

        {/* ── 3. Apparence & Session ── */}
        <Card>
          <h2 className="font-bold">Apparence de la console</h2>
          <p className="mt-1 text-xs text-ink/60">
            Choisissez le thème appliqué à votre espace d’administration.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {([
              ["light", "Clair", Sun],
              ["dark", "Sombre", Moon],
              ["system", "Système", Monitor],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                  theme === value
                    ? "border-brand bg-brand-soft text-brand-dark"
                    : "border-line hover:bg-canvas"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-line bg-surface-subtle p-3 text-xs text-ink/70">
            <p className="font-semibold text-ink">Sécurité de session</p>
            <p className="mt-1">
              Votre session administrateur expire automatiquement après 4 heures d’activité pour
              limiter les risques en cas d’oubli sur un poste partagé.
            </p>
          </div>
        </Card>

        {/* ── 4. Maintenance & Données ── */}
        <Card>
          <div className="flex items-center gap-2">
            <Database size={18} className="text-brand" />
            <h2 className="font-bold">Maintenance &amp; Données</h2>
          </div>
          <p className="mt-1 text-xs text-ink/60">
            Outils d’exploitation pour garder le fil d’actualité rapide et la base propre.
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
              <div>
                <p className="text-sm font-medium">Cache du fil recommandé</p>
                <p className="text-xs text-ink/55">
                  Invalide les caches Redis après une vague de modération.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={refreshingFeed}
                onClick={() => {
                  void safe(async () => {
                    setRefreshingFeed(true);
                    try {
                      return await actions.refreshFeed();
                    } finally {
                      setRefreshingFeed(false);
                    }
                  }, undefined, "Cache du fil actualisé.");
                }}
              >
                <RefreshCw size={14} className={refreshingFeed ? "animate-spin" : ""} />
                Actualiser
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
              <div>
                <p className="text-sm font-medium">Rétention des événements (90 jours)</p>
                <p className="text-xs text-ink/55">
                  Purge les anciens logs de vues/clics de plus de 90 jours.
                  {lastCleanupCount !== null && ` (${lastCleanupCount} supprimé(s))`}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={cleaningEvents}
                onClick={() => {
                  void safe(async () => {
                    setCleaningEvents(true);
                    try {
                      const res = await actions.cleanupEvents();
                      setLastCleanupCount(res.deletedCount);
                      return res;
                    } finally {
                      setCleaningEvents(false);
                    }
                  }, undefined, "Nettoyage des événements terminé.");
                }}
              >
                <Trash2 size={14} />
                {cleaningEvents ? "Purge..." : "Purger (>90j)"}
              </Button>
            </div>
          </div>
        </Card>

        {/* ── 5. Algorithme Feed & Reels (pleine largeur) ── */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-brand" />
              <h2 className="font-bold">Algorithme Feed &amp; Reels</h2>
            </div>
            {feedConfig && (
              <span className="rounded bg-canvas px-2 py-0.5 font-mono text-xs text-ink/60">
                v{feedConfig.version}
              </span>
            )}
          </div>

          {feedConfig ? (
            <div className="mt-4 space-y-4 text-sm">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                  <div>
                    <p className="font-medium">Feed personnalisé v2</p>
                    <p className="text-xs text-ink/55">
                      Activation du classement par intérêts, suivis et découverte
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={feedConfig.settings.enabled ? "default" : "outline"}
                    disabled={savingConfig}
                    onClick={() => toggleFeedSetting("enabled")}
                  >
                    {feedConfig.settings.enabled ? "Activé" : "Désactivé"}
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                  <div>
                    <p className="font-medium">Flux Reels</p>
                    <p className="text-xs text-ink/55">
                      Vidéos et carrousels multi-photos ({minPhotos}+ photos)
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={feedConfig.settings.reelsEnabled ? "default" : "outline"}
                    disabled={savingConfig}
                    onClick={() => toggleFeedSetting("reelsEnabled")}
                  >
                    {feedConfig.settings.reelsEnabled ? "Activé" : "Désactivé"}
                  </Button>
                </div>
              </div>

              <form onSubmit={handleSaveFeedParams} className="rounded-lg border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">Répartition du Feed &amp; Paramètres Reels</p>
                  <span
                    className={`font-mono text-xs ${
                      ratioSum === 100 ? "text-success" : "text-danger"
                    }`}
                  >
                    Total ratios : {ratioSum}%
                  </span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-5">
                  <div>
                    <label className="text-xs text-ink/60">Intérêts (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={interestRatio}
                      onChange={(e) =>
                        setRatiosDraft((d) => ({ ...d, interestRatio: Number(e.target.value) }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-ink/60">Suivis (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={followingRatio}
                      onChange={(e) =>
                        setRatiosDraft((d) => ({ ...d, followingRatio: Number(e.target.value) }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-ink/60">Découverte (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={discoveryRatio}
                      onChange={(e) =>
                        setRatiosDraft((d) => ({ ...d, discoveryRatio: Number(e.target.value) }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-ink/60">Min. photos Reel</label>
                    <input
                      type="number"
                      min={2}
                      max={10}
                      value={minPhotos}
                      onChange={(e) =>
                        setRatiosDraft((d) => ({ ...d, minPhotos: Number(e.target.value) }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-ink/60">Durée slide (s)</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={slideSeconds}
                      onChange={(e) =>
                        setRatiosDraft((d) => ({ ...d, slideSeconds: Number(e.target.value) }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {reelStats ? (
                    <div className="flex items-center gap-2 text-xs text-ink/70">
                      <Clapperboard size={16} className="shrink-0 text-brand" />
                      <span>
                        {reelStats.eligible} plans éligibles Reels (
                        {reelStats.byFormat.map((f) => `${f.format}: ${f.count}`).join(" · ") ||
                          "aucun"}
                        )
                      </span>
                    </div>
                  ) : (
                    <span />
                  )}
                  <Button type="submit" size="sm" disabled={savingConfig || ratioSum !== 100}>
                    <Save size={14} />
                    Enregistrer la configuration
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink/55">Chargement de la configuration…</p>
          )}
        </Card>
      </div>
    </>
  );
}
