// Layout racine : obligatoire dans Next.js (contient <html> et <body>)
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FeedbackHost } from "@/components/admin/feedback";

export const metadata: Metadata = {
  title: "Planoka Admin",
  description: "Interface d'administration Planoka",
  icons: { icon: "/pako.png" },
};

// Écran mobile : largeur de l'appareil + couleur de la barre du navigateur
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f26b1d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        {/* Notifications (toasts) et fenêtres de confirmation, disponibles partout */}
        <FeedbackHost />
      </body>
    </html>
  );
}
