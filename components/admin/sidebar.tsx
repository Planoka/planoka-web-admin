"use client";
// Menu latéral : fixe sur ordinateur, tiroir coulissant sur mobile
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, CreditCard, Image as ImageIcon, LayoutDashboard, LogOut, ScrollText,
  ShieldAlert, ShieldCheck, SlidersHorizontal, Tag, Users, X,
} from "lucide-react";
import { Logo } from "@/components/admin/logo";
import { Pako } from "@/components/admin/mascot";
import { cn } from "@/lib/utils";
import { clearSession } from "@/lib/session";

// Chaque entrée correspond à un dossier dans app/(admin)/
const MENU = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/users", icon: Users, label: "Utilisateurs" },
  { href: "/plans", icon: CreditCard, label: "Plans" },
  { href: "/reports", icon: ShieldAlert, label: "Signalements" },
  { href: "/categories", icon: Tag, label: "Catégories" },
  { href: "/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/admins", icon: ShieldCheck, label: "Admins" },
  { href: "/medias", icon: ImageIcon, label: "Médias" },
  { href: "/logs", icon: ScrollText, label: "Logs" },
  { href: "/parametres", icon: SlidersHorizontal, label: "Paramètres" },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = () => { clearSession(); router.replace("/login"); };

  return (
    <>
      {/* Fond sombre derrière le tiroir (mobile) */}
      <div onClick={onClose} aria-hidden
        className={cn("fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0")} />

      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white py-5 transition-transform duration-300 ease-out lg:static lg:translate-x-0",
        open ? "translate-x-0 shadow-2xl" : "-translate-x-full")}>
        <div className="mb-5 flex items-center justify-between px-5">
          <Logo size={38} />
          <button onClick={onClose} aria-label="Fermer le menu" className="rounded-lg p-1.5 hover:bg-brand-soft lg:hidden"><X size={18} /></button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {MENU.map(({ href, icon: Icon, label }, i) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={onClose} style={{ animationDelay: `${i * 35}ms` }}
                className={cn(
                  "group relative flex animate-fade-up items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-all",
                  active ? "bg-brand-soft font-bold text-brand-dark" : "text-ink/65 hover:translate-x-1 hover:bg-canvas hover:text-ink")}>
                {active && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 animate-pop-in rounded-r-full bg-brand" />}
                <Icon size={17} className={cn("transition-transform group-hover:scale-110", active && "text-brand")} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Pako veille en bas du menu (grands écrans) */}
        <div className="mx-3 mt-3 hidden rounded-2xl bg-brand-soft p-3 text-center xl:block">
          <Pako animate="wave" className="mx-auto w-20" />
          <p className="mt-1 text-[11px] font-semibold text-brand-dark">Pako veille sur ta plateforme !</p>
        </div>

        <button onClick={logout}
          className="mx-3 mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-ink/55 transition hover:bg-red-50 hover:text-red-600">
          <LogOut size={17} /> Déconnexion
        </button>
      </aside>
    </>
  );
}
