// Layout racine : obligatoire dans Next.js (contient <html> et <body>)
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { FeedbackHost } from "@/components/admin/feedback";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Planoka Admin",
  description: "Interface d'administration Planoka",
};

// Écran mobile : largeur de l'appareil + couleur de la barre du navigateur
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f26b1d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
        {/* Notifications (toasts) et fenêtres de confirmation, disponibles partout */}
        <FeedbackHost />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
