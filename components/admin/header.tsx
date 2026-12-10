"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Bell, ChevronDown, Command, Moon, Search, Sun, X } from "lucide-react";
import { Avatar } from "@/components/admin/ui";
import { Logo } from "@/components/admin/logo";
import { useReports } from "@/hooks/use-api";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import type { AdminClaims } from "@/lib/session";

const ROUTES = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/users", label: "Utilisateurs" },
  { href: "/plans", label: "Plans (modération)" },
  { href: "/reports", label: "Signalements" },
  { href: "/analytics", label: "Statistiques & Sessions" },
  { href: "/parametres", label: "Paramètres" },
];

export function Header() {
  const mounted = useHydrated();
  const [me, setMe] = useState<AdminClaims | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const reports = useReports();
  const currentPage = ROUTES.find((route) => pathname.startsWith(route.href))?.label ?? "Administration";
  const pendingCount = reports.data?.data.filter((report) => report.statut === "EN_ATTENTE").length ?? 0;
  const filteredRoutes = useMemo(
    () => ROUTES.filter((route) => route.label.toLocaleLowerCase("fr").includes(query.toLocaleLowerCase("fr"))),
    [query],
  );

  useEffect(() => {
    let active = true;
    fetch("/api/proxy/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((body: { data?: Partial<AdminClaims>; nom?: string; email?: string } | null) => {
        if (!active || !body) return;
        const data = body.data ?? body;
        setMe({
          sub: "", type: "admin_session", iat: 0, exp: 0, role: "ADMIN",
          nom: data.nom ?? "Admin", email: data.email ?? "",
        });
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:h-[60px] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 md:hidden">
            <Logo size={32} withText={false} />
            <span className="text-base font-semibold">Planoka</span>
            <span className="rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-brand-dark">Admin</span>
          </Link>
          <nav aria-label="Fil d’Ariane" className="hidden min-w-0 items-center gap-2 md:flex">
            <span className="text-xs text-ink/55">Planoka Admin</span>
            <span className="text-ink/35">/</span>
            <span className="truncate text-sm font-medium">{currentPage}</span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label="Rechercher dans l’administration"
            onClick={() => setPaletteOpen(true)}
            className="hidden h-9 w-64 items-center justify-between rounded border border-line bg-surface-subtle px-3 text-xs text-ink/55 transition-colors hover:border-ink/30 md:flex"
          >
            <span className="flex items-center gap-2"><Search size={16} />Rechercher…</span>
            <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
          </button>
          <button type="button" aria-label="Rechercher" onClick={() => setPaletteOpen(true)} className="flex size-11 items-center justify-center rounded text-ink/70 hover:bg-surface-muted md:hidden">
            <Search size={20} />
          </button>
          <button
            type="button"
            aria-label="Basculer le thème clair/sombre"
            onClick={toggleTheme}
            className="flex size-11 items-center justify-center rounded border border-line text-ink/70 transition-colors hover:bg-surface-muted sm:size-9"
          >
            {mounted && resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link
            href="/reports"
            aria-label={`Notifications${pendingCount ? `, ${pendingCount} signalements en attente` : ""}`}
            className="relative flex size-11 items-center justify-center rounded border border-line text-ink/70 transition-colors hover:bg-surface-muted sm:size-9"
          >
            <Bell size={18} />
            {pendingCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-brand px-1 text-center text-[10px] font-semibold leading-4 text-primary-foreground">{pendingCount}</span>}
          </Link>
          <Link href="/parametres" aria-label="Ouvrir les paramètres du compte" className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-surface-muted sm:flex">
            <Avatar nom={me?.nom ?? "Admin"} />
            <span className="hidden max-w-36 truncate text-xs font-medium xl:block">{me?.nom ?? "Administrateur"}</span>
            <ChevronDown size={15} className="text-ink/50" />
          </Link>
        </div>
      </header>

      {paletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[12vh] backdrop-blur-[2px]" onClick={() => setPaletteOpen(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Recherche et navigation"
            className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Command size={18} className="text-ink/50" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une page ou des utilisateurs…"
                className="h-14 min-w-0 flex-1 border-0 bg-transparent text-sm outline-none focus:ring-0"
              />
              <button type="button" onClick={() => setPaletteOpen(false)} aria-label="Fermer la recherche" className="rounded p-1.5 text-ink/50 hover:bg-surface-muted"><X size={17} /></button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {filteredRoutes.map((route) => (
                <button
                  type="button"
                  key={route.href}
                  onClick={() => { router.push(route.href); setPaletteOpen(false); setQuery(""); }}
                  className={cn("flex min-h-11 w-full items-center rounded px-3 text-left text-sm hover:bg-primary-container hover:text-brand-dark", pathname === route.href && "bg-surface-subtle")}
                >
                  {route.label}
                </button>
              ))}
              {filteredRoutes.length === 0 && <p className="px-3 py-5 text-center text-sm text-ink/55">Aucun écran trouvé.</p>}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
