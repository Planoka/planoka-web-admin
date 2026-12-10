// Logo Planoka : pastille orange, repère de lieu qui flotte, étincelle qui scintille
import { cn } from "@/lib/utils";

export function Logo({ size = 40, withText = true, className }:
  { size?: number; withText?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative">
        {/* anneau qui pulse derrière le logo */}
        <span className="absolute inset-0 animate-pulse-ring rounded-[28%]" aria-hidden />
        <svg width={size} height={size} viewBox="0 0 48 48" className="relative drop-shadow-md" aria-label="Planoka">
          <defs>
            <linearGradient id="planoka-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FF9A4D" />
              <stop offset="1" stopColor="#E8590C" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="14" fill="url(#planoka-grad)" />
          <g className="animate-pin-bob">
            <path d="M24 9c-6.1 0-11 4.8-11 10.8C13 27.8 24 39 24 39s11-11.2 11-19.2C35 13.8 30.1 9 24 9z" fill="#fff" />
            <circle cx="24" cy="20" r="4.2" fill="#F26B1D" />
          </g>
          <path
            d="M38 7l1.3 3L42.3 11.3 39.3 12.6 38 15.6 36.7 12.6 33.7 11.3 36.7 10z"
            fill="#FFE2C7"
            className="animate-twinkle"
            style={{ transformOrigin: "38px 11.3px" }}
          />
        </svg>
      </div>
      {withText && (
        <div className="leading-none">
          <span className="block text-xl font-extrabold tracking-tight text-ink">Planoka</span>
          <span className="mt-1 inline-block rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-brand">
            Admin
          </span>
        </div>
      )}
    </div>
  );
}
