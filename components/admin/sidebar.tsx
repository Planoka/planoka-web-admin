"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { Avatar } from "@/components/admin/ui";
import { Logo } from "@/components/admin/logo";
import { cn } from "@/lib/utils";
import { clearSession } from "@/lib/session";
import { useReports } from "@/hooks/use-api";

const MENU = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/users", icon: Users, label: "Utilisateurs" },
  { href: "/plans", icon: ShieldAlert, label: "Plans (modération)" },
  { href: "/reports", icon: Flag, label: "Signalements" },
  { href: "/analytics", icon: BarChart3, label: "Statistiques & Sessions" },
] as const;

export function Sidebar({ open, onClose, collapsed, onToggleCollapse }: {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const [profile, setProfile] = useState<{ nom: string; email: string }>({ nom: "Administrateur", email: "" });
  const pathname = usePathname();
  const router = useRouter();
  const reports = useReports();
  const pendingReports = reports.data?.data.filter((report) => report.statut === "EN_ATTENTE").length ?? 0;
  useEffect(() => {
    let active = true;
    fetch("/api/proxy/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((body: { data?: { nom?: string; email?: string }; nom?: string; email?: string } | null) => {
        if (!active || !body) return;
        const data = body.data ?? body;
        setProfile({ nom: data.nom ?? "Administrateur", email: data.email ?? "" });
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  const logout = () => {
    clearSession();
    router.replace("/login");
  };

  return (
    <>
      <button
        type="button"
        aria-label="Fermer le menu"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-black/35 transition-opacity duration-200 md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[248px] -translate-x-full shrink-0 flex-col border-r border-line bg-white transition-[width,transform] duration-200 md:static md:w-[68px] md:translate-x-0 md:shadow-none",
          open && "translate-x-0 shadow-xl",
          collapsed ? "lg:w-[68px]" : "lg:w-[248px]",
        )}
      >
        <div className={cn("flex h-[60px] shrink-0 items-center justify-between border-b border-line px-4", collapsed && "lg:justify-center lg:px-1")}>
          <div className={cn("flex items-center gap-2.5", collapsed && "lg:gap-1")}>
            <Logo size={32} withText={false} />
            <span className={cn("text-base font-semibold md:hidden", !collapsed && "lg:inline")}>Planoka</span>
            <span className={cn("rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-brand-dark md:hidden", !collapsed && "lg:inline-flex")}>Admin</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer le menu" className="rounded p-1.5 hover:bg-surface-muted md:hidden">
            <X size={18} />
          </button>
          <button type="button" onClick={onToggleCollapse} aria-label={collapsed ? "Développer la barre latérale" : "Réduire la barre latérale"}
            className="hidden size-6 shrink-0 items-center justify-center rounded text-ink/50 hover:bg-surface-muted lg:flex">
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav aria-label="Navigation principale" className="flex-1 space-y-1 overflow-y-auto p-3 md:px-2 lg:px-3">
          {MENU.map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-10 items-center gap-3 rounded px-3 py-2 text-sm transition-colors md:justify-center md:px-2",
                  collapsed ? "lg:justify-center lg:px-2" : "lg:justify-start lg:px-3",
                  active
                    ? "bg-primary-container font-medium text-brand-dark"
                    : "text-ink/70 hover:bg-surface-muted hover:text-ink",
                )}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span className={cn("truncate md:hidden", !collapsed && "lg:inline")}>{label}</span>
                {href === "/reports" && pendingReports > 0 && <span className="ml-auto rounded-full bg-primary-tint px-2 py-0.5 text-xs tabular-nums text-brand-dark md:absolute md:right-0 md:top-0 md:ml-0 md:px-1.5 md:text-[10px] lg:static lg:ml-auto lg:px-2 lg:text-xs">{pendingReports}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-3">
          <div className={cn(
            "flex items-center gap-3 rounded-md border border-line bg-surface-subtle p-2.5 md:justify-center md:border-0 md:bg-transparent md:p-0",
            !collapsed && "lg:justify-start lg:border lg:bg-surface-subtle lg:p-2.5",
          )}>
            <Avatar nom={profile.nom} />
            <div className={cn("min-w-0 md:hidden", !collapsed && "lg:block")}>
              <p className="truncate text-xs font-medium">{profile.nom}</p>
              <p className="truncate text-xs text-ink/55">{profile.email || "Profil administrateur"}</p>
            </div>
          </div>
          <div className={cn("flex items-center justify-between px-1 md:flex-col md:gap-1 md:px-0", !collapsed && "lg:flex-row lg:px-1")}>
            <span className={cn("rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-brand-dark md:hidden", !collapsed && "lg:inline-flex")}>ADMIN</span>
            <div className={cn("flex items-center gap-1 md:flex-col", !collapsed && "lg:flex-row")}>
              <Link href="/parametres" onClick={onClose} aria-label="Paramètres" className="flex size-9 items-center justify-center rounded text-ink/55 hover:bg-surface-muted">
                <Settings size={18} />
              </Link>
              <button onClick={logout} aria-label="Déconnexion" className="flex size-9 items-center justify-center rounded text-ink/55 hover:bg-danger-container hover:text-danger">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export function MobileNavigation({ onMore }: { onMore: () => void }) {
  const pathname = usePathname();
  const items = MENU.slice(0, 4);
  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-20 grid h-[68px] grid-cols-5 border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map(({ href, icon: Icon, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn("flex min-w-0 flex-col items-center justify-center gap-1 text-[10px]", active ? "text-brand-dark" : "text-ink/55")}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
            <span className="max-w-full truncate">{label === "Tableau de bord" ? "Accueil" : label === "Signalements" ? "Signal." : label === "Plans (modération)" ? "Plans" : label}</span>
          </Link>
        );
      })}
      <button type="button" onClick={onMore} className="flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] text-ink/55">
        <Menu size={20} />
        <span>Plus</span>
      </button>
    </nav>
  );
}
