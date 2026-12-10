import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Bouton maison aux couleurs Planoka (remplace l'import shadcn : plus aucune dépendance externe)
const VARIANTS = {
  default: "bg-brand text-white shadow-sm shadow-brand/30 hover:bg-brand-dark",
  outline: "border border-line bg-white text-ink hover:border-brand/40 hover:bg-brand-soft hover:text-brand-dark",
  ghost: "text-ink hover:bg-brand-soft hover:text-brand-dark",
  destructive: "bg-red-50 text-red-600 hover:bg-red-100",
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
        "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-xl font-semibold transition-all",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25",
        "active:scale-95 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        VARIANTS[variant], SIZES[size], className
      )}
      {...props}
    />
  );
}
