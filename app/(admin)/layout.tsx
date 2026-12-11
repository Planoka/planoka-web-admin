"use client";
// Layout commun à toutes les pages admin : garde d'accès + menu + en-tête
import { useState } from "react";
import { usePathname } from "next/navigation";
import { SWRConfig } from "swr";
import { AuthGuard } from "@/components/admin/auth-guard";
import { MobileNavigation, Sidebar } from "@/components/admin/sidebar";
import { Header } from "@/components/admin/header";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false); // tiroir du menu sur mobile
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <SWRConfig value={{
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
      errorRetryCount: 0,
      dedupingInterval: 2_000,
    }}>
      <AuthGuard>
        <div className="flex h-dvh overflow-hidden bg-canvas text-sm text-ink">
          <Sidebar
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            {/* key = chemin : la page rejoue son animation d'entrée à chaque navigation */}
            <main key={pathname} className="mx-auto w-full max-w-[1400px] flex-1 animate-fade-up overflow-y-auto px-4 py-5 pb-24 sm:px-6 sm:py-6 sm:pb-24 lg:px-8 lg:pb-8">{children}</main>
          </div>
          <MobileNavigation onMore={() => setMenuOpen(true)} />
        </div>
      </AuthGuard>
    </SWRConfig>
  );
}
