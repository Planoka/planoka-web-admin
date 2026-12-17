"use client";
// Shared primitives for the Planoka Admin interface.
import { useEffect, useId, useState, type ReactNode } from "react";
import { Search, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/admin/button";
import { cn, getCloudinaryImageUrl } from "@/lib/utils";
import { avatarColor, initials, type Tone } from "@/lib/format";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("animate-fade-up rounded-lg border border-line bg-surface p-4 shadow-sm sm:p-5", className)}>{children}</div>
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

export function StatCard({ label, value, icon: Icon, delay = 0 }:
  { label: string; value?: number; icon?: LucideIcon; accent?: boolean; delay?: number }) {
  const shown = useCountUp(value);
  return (
    <div style={{ animationDelay: `${delay}ms` }}
      className="animate-fade-up rounded-lg border border-line bg-surface p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-ink/55">{label}</p>
        {Icon && (
          <span className="flex size-8 items-center justify-center rounded-md bg-surface-muted text-ink/60">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight sm:text-[28px]">
        {value === undefined ? "—" : shown.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}

const TONES: Record<Tone, string> = {
  green: "bg-success-container text-success", yellow: "bg-warning-container text-warning",
  red: "bg-danger-container text-danger", gray: "bg-surface-muted text-ink/65",
  blue: "bg-info-container text-info", orange: "bg-primary-container text-brand-dark",
};
export const Badge = ({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) => (
  <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium", TONES[tone])}>{children}</span>
);

export function Avatar({ nom, url }: { nom?: string; url?: string | null }) {
  const optimizedUrl = getCloudinaryImageUrl(url, 96, "fill");
  // eslint-disable-next-line @next/next/no-img-element
  if (optimizedUrl) return <img src={optimizedUrl} alt={nom} className="size-9 shrink-0 rounded-full object-cover" />;
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
      style={{ background: avatarColor(nom) }}>{initials(nom)}</div>
  );
}

// Shared loading, error, and empty states.
export function DataState({ isLoading, error, isEmpty, children }:
  { isLoading: boolean; error?: Error; isEmpty: boolean; children: ReactNode }) {
  if (isLoading)
    return (
      <div className="space-y-3 py-2" aria-busy>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-md bg-surface-muted"
            style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    );
  if (error)
    return (
      <div className="py-6">
        <p className="text-center text-sm font-medium">Impossible de charger les données.</p>
        <p className="mt-2 rounded-md bg-danger-container p-3 text-center text-xs text-danger">{error.message}</p>
      </div>
    );
  if (isEmpty) return <p className="py-8 text-center text-sm text-ink/55">Aucune donnée à afficher pour le moment.</p>;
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
export function Modal({ title, onClose, children, size = "md" }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "xl";
}) {
  const titleId = useId();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={`max-h-[92dvh] w-full ${size === "xl" ? "max-w-3xl" : "max-w-md"} animate-pop-in overflow-y-auto rounded-t-lg bg-surface p-6 shadow-2xl sm:rounded-lg`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Fermer" className="flex size-10 items-center justify-center rounded hover:bg-surface-muted"><X size={18} /></button>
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
export const Th = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <th className={cn("border-b border-line bg-surface-subtle px-3 py-3 text-[11px] font-medium text-ink/55", className)}>{children}</th>
);
export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <td className={cn("border-b border-line/70 px-3 py-3 text-sm text-ink/80", className)}>{children}</td>
);

export const SearchInput = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div className="relative w-full sm:w-72">
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="h-10 w-full rounded-md border border-line bg-surface-subtle pl-9 pr-3 text-sm outline-none transition focus:border-ink/35" />
  </div>
);
