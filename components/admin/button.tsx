import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Bouton maison aux couleurs Planoka (remplace l'import shadcn : plus aucune dépendance externe)
const VARIANTS = {
  default: "bg-brand text-primary-foreground shadow-sm hover:bg-primary-hover",
  outline: "border border-line bg-white text-ink hover:bg-surface-muted",
  ghost: "text-ink hover:bg-surface-muted",
  destructive: "bg-danger-container text-danger hover:bg-danger-container/80",
} as const;

const SIZES = {
  default: "h-10 gap-1.5 px-4 text-sm",
  sm: "h-9 gap-1 px-3 text-xs",
  lg: "h-11 gap-2 px-6 text-sm",
  icon: "size-10",
  "icon-sm": "size-9",
} as const;

export function Button({
  variant = "default", size = "default", className, type = "button", ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-md font-medium transition-all active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35",
        "disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        VARIANTS[variant], SIZES[size], className
      )}
      {...props}
    />
  );
}
