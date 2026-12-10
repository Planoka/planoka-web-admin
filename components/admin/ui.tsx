"use client";
// Bibliothèque UI partagée par toutes les pages admin (thème orange Planoka)
import { useEffect, useState, type ReactNode } from "react";
import { Search, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/admin/button";
import { PakoSays } from "@/components/admin/mascot";
import { cn } from "@/lib/utils";
import { avatarColor, initials, type Tone } from "@/lib/format";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("animate-fade-up rounded-2xl border border-line bg-white p-4 shadow-sm shadow-brand/5 sm:p-5", className)}>{children}</div>
);

// Nombre qui défile jusqu'à sa valeur
function useCountUp(target?: number, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (target === undefined) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / duration, 1);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); // ralentit vers la fin
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

export function StatCard({ label, value, icon: Icon, accent, delay = 0 }:
  { label: string; value?: number; icon?: LucideIcon; accent?: boolean; delay?: number }) {
  const shown = useCountUp(value);
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "group animate-fade-up rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5",
        accent
          ? "bg-gradient-to-br from-brand to-[#ff9a52] text-white shadow-md shadow-brand/30"
          : "border border-line bg-white shadow-sm shadow-brand/5 hover:shadow-brand/15"
      )}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-xs font-semibold", accent ? "text-white/85" : "text-ink/55")}>{label}</p>
        {Icon && (
          <span className={cn("flex size-8 items-center justify-center rounded-lg transition-transform group-hover:rotate-6 group-hover:scale-110",
            accent ? "bg-white/20" : "bg-brand-soft text-brand")}>
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
        {value === undefined ? "—" : shown.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}

const TONES: Record<Tone, string> = {
  green: "bg-green-100 text-green-700", yellow: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700", gray: "bg-gray-100 text-gray-600",
  blue: "bg-blue-100 text-blue-700", orange: "bg-brand-soft text-brand-dark",
};
export const Badge = ({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) => (
  <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-bold", TONES[tone])}>{children}</span>
);

export function Avatar({ nom, url }: { nom?: string; url?: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img src={url} alt={nom} className="size-9 shrink-0 rounded-full object-cover ring-2 ring-white" />;
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white"
      style={{ background: avatarColor(nom) }}>{initials(nom)}</div>
  );
}

// Chargement (squelette animé) / erreur / liste vide (avec Pako), sinon le contenu
export function DataState({ isLoading, error, isEmpty, children }:
  { isLoading: boolean; error?: Error; isEmpty: boolean; children: ReactNode }) {
  if (isLoading)
    return (
      <div className="space-y-3 py-2" aria-busy>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-12 animate-shimmer rounded-xl bg-[linear-gradient(90deg,#fff1e6_25%,#ffe4cf_50%,#fff1e6_75%)] bg-[length:200%_100%]"
            style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    );
  if (error)
    return (
      <div className="py-6">
        <PakoSays message="Oups ! Je n'arrive pas à joindre le serveur." />
        <p className="mt-2 rounded-xl bg-red-50 p-3 text-center text-xs text-red-700">{error.message}</p>
      </div>
    );
  if (isEmpty) return <PakoSays className="py-6" message="Rien à afficher pour le moment !" />;
  return <>{children}</>;
}

export function Pagination({ page, total, limit, onChange }:
  { page: number; total: number; limit: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / (limit || 10)));
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-ink/60 sm:flex-row">
      <span>{total} résultat(s) · page {page}/{pages}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Précédent</Button>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Suivant</Button>
      </div>
    </div>
  );
}

// Fenêtre modale : se ferme avec Échap ou un clic à côté
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="w-full max-w-md animate-pop-in rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 hover:bg-brand-soft"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Tableaux : défilement horizontal sur petit écran
export const Table = ({ children }: { children: ReactNode }) => (
  <div className="-mx-1 overflow-x-auto px-1"><table className="w-full min-w-[620px] text-left text-sm">{children}</table></div>
);
export const Th = ({ children }: { children?: ReactNode }) => (
  <th className="border-b border-line px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-ink/40">{children}</th>
);
export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <td className={cn("border-b border-line/60 px-3 py-3", className)}>{children}</td>
);

export const SearchInput = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div className="relative w-full sm:w-72">
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15" />
  </div>
);
