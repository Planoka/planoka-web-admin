import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ size = 40, withText = true, className }:
  { size?: number; withText?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className="flex shrink-0 items-center justify-center rounded bg-brand text-primary-foreground"
        style={{ width: size, height: size }}
      >
        <Compass size={Math.round(size * 0.58)} strokeWidth={1.8} aria-label="Planoka" />
      </span>
      {withText && (
        <span className="leading-none">
          <span className="block text-base font-semibold tracking-tight text-ink">Planoka</span>
          <span className="mt-1 inline-block rounded-full bg-primary-container px-2 py-0.5 text-[10px] font-medium text-brand-dark">Admin</span>
        </span>
      )}
    </div>
  );
}
