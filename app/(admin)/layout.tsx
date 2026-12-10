"use client";
// Layout commun à toutes les pages admin : garde d'accès + menu + en-tête
import { useState } from "react";
import { usePathname } from "next/navigation";
import { SWRConfig } from "swr";
import { AuthGuard } from "@/components/admin/auth-guard";
import { Sidebar } from "@/components/admin/sidebar";
import { Header } from "@/components/admin/header";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false); // tiroir du menu sur mobile

  return (
    <AuthGuard>
      <SWRConfig value={{ revalidateOnFocus: false }}>
        <div className="flex h-dvh overflow-hidden bg-canvas text-sm text-ink">
          <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header onMenu={() => setMenuOpen(true)} />
            {/* key = chemin : la page rejoue son animation d'entrée à chaque navigation */}
            <main key={pathname} className="flex-1 animate-fade-up overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </SWRConfig>
    </AuthGuard>
  );
}
