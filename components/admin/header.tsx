"use client";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Avatar } from "@/components/admin/ui";
import { Logo } from "@/components/admin/logo";
import { getClaims, type AdminClaims } from "@/lib/session";

// Barre du haut : bouton menu (mobile) + admin connecté (infos lues dans le token)
export function Header({ onMenu }: { onMenu: () => void }) {
  const [me, setMe] = useState<AdminClaims | null>(null);
  useEffect(() => setMe(getClaims()), []);
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-white/80 px-4 backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} aria-label="Ouvrir le menu"
          className="flex size-10 items-center justify-center rounded-xl border border-line transition hover:bg-brand-soft lg:hidden">
          <Menu size={20} />
        </button>
        <Logo size={32} withText={false} className="lg:hidden" />
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-[13px] font-bold">{me?.nom ?? "Admin"}</p>
          <p className="text-[11px] text-ink/45">{me?.email}</p>
        </div>
        <Avatar nom={me?.nom ?? "A"} />
      </div>
    </header>
  );
}
