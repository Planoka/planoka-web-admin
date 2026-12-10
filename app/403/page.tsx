import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas p-6">
      <section className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-xl">
        <ShieldAlert className="mx-auto size-12 text-brand" />
        <p className="mt-4 text-sm font-bold text-brand">403</p>
        <h1 className="mt-1 text-2xl font-extrabold">Accès refusé</h1>
        <p className="mt-2 text-sm text-ink/60">Cette espace est réservé aux administrateurs Planoka.</p>
        <Link href="/login" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-bold text-white">Se connecter</Link>
      </section>
    </main>
  );
}
