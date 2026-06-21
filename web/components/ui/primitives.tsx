import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/* Presentational surface primitives for the Signal console.
   No interactivity here → safe in both server and client trees. */

/* ── Card ──────────────────────────────────────────────────────── */
export function Card({
  className,
  children,
  interactive,
  ...props
}: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface/80 backdrop-blur-sm",
        "shadow-[var(--shadow-soft)]",
        interactive && "transition-colors hover:border-line-strong hover:bg-raised/60",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  icon,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5", className)}>
      <div className="flex items-start gap-3">
        {icon && <span className="mt-0.5 text-accent">{icon}</span>}
        <div>
          <h3 className="font-display text-[15px] font-semibold leading-tight tracking-tight text-ink">
            {title}
          </h3>
          {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-muted">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ── Section label (mono eyebrow) ──────────────────────────────── */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "num text-[11px] font-medium uppercase tracking-[0.18em] text-faint",
        className
      )}
    >
      {children}
    </span>
  );
}

/* ── Badge ─────────────────────────────────────────────────────── */
type Tone = "default" | "accent" | "positive" | "negative" | "neutral";

const toneClasses: Record<Tone, string> = {
  default: "border-line text-muted",
  accent: "border-accent/30 bg-accent-soft text-accent",
  positive: "border-[color:var(--positive)]/30 bg-[color:var(--positive)]/10 text-positive",
  negative: "border-[color:var(--negative)]/30 bg-[color:var(--negative)]/10 text-negative",
  neutral: "border-line bg-raised/60 text-neutral",
};

export function Badge({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ── Empty state ───────────────────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-12 text-center",
        className
      )}
    >
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-raised/60 text-faint">
          {icon}
        </div>
      )}
      <p className="font-display text-[15px] font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Skeleton ──────────────────────────────────────────────────── */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}

/* ── Hairline divider ──────────────────────────────────────────── */
export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}
