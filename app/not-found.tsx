import Link from "next/link";
import { MapPinOff } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas p-6">
      <section className="w-full max-w-md rounded-lg border border-line bg-white p-8 text-center shadow-sm">
        <MapPinOff className="mx-auto size-11 text-brand" strokeWidth={1.6} />
        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink/50">Erreur 404</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Page introuvable</h1>
        <p className="mt-2 text-sm text-ink/60">Cette page n’existe pas ou a été déplacée.</p>
        <Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-brand px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
          Retour au tableau de bord
        </Link>
      </section>
    </main>
  );
}
