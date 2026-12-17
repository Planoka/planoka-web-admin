"use client";
// Connexion admin : email + mot de passe → le backend renvoie un JWT (admin_session)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/admin/logo";
import { useHydrated } from "@/hooks/use-hydrated";

export default function LoginPage() {
  const router = useRouter();
  const mounted = useHydrated();
  const { resolvedTheme, setTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const payload = await res.json().catch(() => ({})) as { message?: string | string[] };
      if (!res.ok) {
        throw new Error(Array.isArray(payload.message) ? payload.message.join(", ") : payload.message ?? "Connexion impossible");
      }
      const target = new URLSearchParams(window.location.search).get("redirect");
      const isSafeRedirect =
        typeof target === "string" &&
        target.startsWith("/") &&
        !target.startsWith("//") &&
        !target.startsWith("/\\");
      router.replace(isSafeRedirect ? target : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
      setLoading(false);
    }
  }

  const field = "min-h-11 w-full rounded border border-line bg-surface-subtle py-2 pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-ink/45 focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <div className="flex min-h-dvh flex-col bg-surface-subtle">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Logo size={32} withText={false} />
          <span className="text-base font-semibold">Planoka</span>
          <span className="rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-brand-dark">Admin</span>
        </div>
        <button type="button" aria-label="Basculer le thème" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="flex size-10 items-center justify-center rounded text-ink/70 hover:bg-surface-muted">
          {mounted && resolvedTheme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-xl border border-line bg-white shadow-sm lg:grid-cols-2">
          <section aria-label="Formulaire de connexion" className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:p-10">
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Connexion administrateur</h1>
              <p className="mt-1.5 text-sm leading-5 text-ink/60">Connectez-vous pour gérer la communauté et modérer les bons plans.</p>
            </div>

            {error && <p role="alert" className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-container p-3 text-xs text-danger">{error}</p>}
            <form onSubmit={submit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-ink/75">
                Adresse e-mail
                <span className="relative flex items-center">
                  <Mail className="absolute left-3 text-ink/45" size={17} />
                  <input className={field} type="email" required autoComplete="username" inputMode="email" placeholder="Adresse e-mail"
                    value={email} onChange={(e) => setEmail(e.target.value)} />
                </span>
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-ink/75">
                Mot de passe
                <span className="relative flex items-center">
                  <Lock className="absolute left-3 text-ink/45" size={17} />
                  <input className={`${field} pr-10`} type={show ? "text" : "password"} required autoComplete="current-password" placeholder="Votre mot de passe"
                    value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    className="absolute right-2 flex size-8 items-center justify-center rounded text-ink/55 hover:bg-surface-muted">
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </label>
              <button type="submit" disabled={loading} className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded bg-brand px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60">
                {loading && <Loader2 className="animate-spin" size={17} />}
                {loading ? "Connexion…" : "Se connecter"}
              </button>
            </form>
            <div className="flex items-center gap-2 border-t border-line pt-4 text-xs leading-5 text-ink/55">
              <Lock size={16} className="shrink-0" />
              <span>Accès strictement réservé aux administrateurs Planoka.</span>
            </div>
          </section>

          <aside aria-hidden="true" className="relative hidden flex-col justify-between overflow-hidden border-l border-line bg-primary-container p-8 dark:bg-primary-container/50 lg:flex lg:p-10">
            <svg viewBox="0 0 400 320" className="h-64 w-full" fill="none">
              <circle cx="290" cy="80" r="90" fill="var(--primary)" opacity=".2" />
              <circle cx="130" cy="210" r="110" fill="var(--primary-tint)" opacity=".75" />
              <rect x="70" y="65" width="230" height="150" rx="14" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.5" />
              <rect x="92" y="90" width="90" height="10" rx="5" fill="var(--primary)" />
              <rect x="92" y="112" width="150" height="8" rx="4" fill="var(--surface-muted)" />
              <path d="M92 182 C125 170, 155 152, 185 154 C215 156, 240 132, 278 122" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="278" cy="122" r="5" fill="var(--primary)" />
            </svg>
            <div className="relative">
              <h2 className="text-base font-semibold">Modération &amp; pilotage local</h2>
              <p className="mt-1.5 max-w-sm text-sm leading-5 text-ink/70">Validez les nouveaux bons plans à Douala, Yaoundé, Bafoussam et Kribi en toute sérénité.</p>
            </div>
          </aside>
        </div>
      </main>
      <footer className="flex h-12 items-center justify-center px-4 text-xs text-ink/50">© 2026 Planoka • Console d’administration</footer>
    </div>
  );
}
