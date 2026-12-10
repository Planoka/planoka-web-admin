/* eslint-disable @next/next/no-img-element */
// Pako, la mascotte de Planoka, et ses déclinaisons (bulle de dialogue, écran de chargement)
import { cn } from "@/lib/utils";

type Anim = "float" | "wave" | "none";

// variant "full" = Pako avec sa bulle « Salut ! Ravi de te voir ! » (page de connexion)
// variant "solo" = Pako seul (partout ailleurs)
export function Pako({ variant = "solo", animate = "float", className }:
  { variant?: "solo" | "full"; animate?: Anim; className?: string }) {
  return (
    <img
      src={variant === "full" ? "/pako-full.png" : "/pako.png"}
      alt="Pako, la mascotte de Planoka"
      draggable={false}
      className={cn(
        "select-none object-contain drop-shadow-[0_12px_18px_rgba(194,80,15,0.28)]",
        animate === "float" && "animate-float",
        animate === "wave" && "origin-bottom animate-wave",
        className
      )}
    />
  );
}

// Pako qui « parle » : bulle de dialogue avec un message
export function PakoSays({ message, pakoClass = "w-24", className }:
  { message: string; pakoClass?: string; className?: string }) {
  return (
    <div className={cn("flex items-end justify-center gap-2", className)}>
      <Pako className={pakoClass} />
      <div className="relative mb-12 max-w-[15rem] animate-pop-in rounded-2xl rounded-bl-sm border-2 border-brand/30 bg-white px-4 py-3 text-sm font-semibold text-brand-dark shadow-sm">
        {message}
      </div>
    </div>
  );
}

// Écran de chargement : Pako qui rebondit + 3 points
export function PakoLoader({ label = "Chargement…", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", full ? "min-h-dvh" : "min-h-[40vh]")}>
      <Pako animate="none" className="w-24 animate-bounce-soft sm:w-28" />
      <div className="flex gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 animate-dot rounded-full bg-brand" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <p className="text-xs font-medium text-brand-dark/70">{label}</p>
    </div>
  );
}
