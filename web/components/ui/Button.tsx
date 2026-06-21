import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.985]";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-[color:var(--accent-ink)] hover:brightness-110 shadow-[0_6px_20px_-6px_var(--accent-glow)]",
  secondary: "border border-line-strong bg-raised text-ink hover:bg-raised-2 hover:border-faint",
  ghost: "text-muted hover:text-ink hover:bg-raised/70",
  danger:
    "border border-[color:var(--negative)]/40 bg-[color:var(--negative)]/10 text-negative hover:bg-[color:var(--negative)]/20",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

export const buttonStyles = (variant: Variant = "primary", size: Size = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);
