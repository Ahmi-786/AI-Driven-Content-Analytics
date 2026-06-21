import { cn } from "@/lib/cn";
import type { RunStatus } from "@/lib/types";
import { RUN_STATUS_LABEL } from "@/lib/agents";

/* Live status pill for an agent run. The "running" state breathes. */
const config: Record<RunStatus, { dot: string; text: string; ring: string; pulse?: boolean }> = {
  queued: { dot: "bg-neutral", text: "text-muted", ring: "border-line" },
  running: {
    dot: "bg-accent",
    text: "text-accent",
    ring: "border-accent/30 bg-accent-soft",
    pulse: true,
  },
  succeeded: {
    dot: "bg-positive",
    text: "text-positive",
    ring: "border-[color:var(--positive)]/30 bg-[color:var(--positive)]/10",
  },
  failed: {
    dot: "bg-negative",
    text: "text-negative",
    ring: "border-[color:var(--negative)]/30 bg-[color:var(--negative)]/10",
  },
};

export function RunStatusPill({
  status,
  label,
  className,
}: {
  status: RunStatus;
  label?: string;
  className?: string;
}) {
  const c = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        c.ring,
        c.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot, c.pulse && "animate-pulse-ring")} />
      {label ?? RUN_STATUS_LABEL[status] ?? status}
    </span>
  );
}
