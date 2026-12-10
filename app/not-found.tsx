import Link from "next/link";
import { Pako } from "@/components/admin/mascot";

// Page 404 : Pako s'excuse
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas p-6 text-center">
      <Pako className="w-44" />
      <h1 className="text-3xl font-extrabold tracking-tight">Oups, page introuvable</h1>
      <p className="text-ink/60">Même Pako ne trouve pas cette page…</p>
      <Link href="/dashboard" className="inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-md shadow-brand/30 transition hover:bg-brand-dark active:scale-95">
        Retour au dashboard
      </Link>
    </div>
  );
}
