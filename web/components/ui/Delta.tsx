import { cn } from "@/lib/cn";
import { fmtDelta, deltaDir } from "@/lib/format";
import { IconArrowUp, IconArrowDown } from "@/components/ui/Icons";

/* Delta chip — ▲/▼ as SVG, coloured. Numbers are mono. */
export function DeltaChip({
  pct,
  className,
  invert = false,
}: {
  pct: number | null | undefined;
  className?: string;
  /** When true, "down" is good (e.g. negative sentiment falling). */
  invert?: boolean;
}) {
  const dir = deltaDir(pct);
  const good = invert ? dir === "down" : dir === "up";
  const bad = invert ? dir === "up" : dir === "down";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[12px] font-medium",
        dir === "flat" && "bg-raised/60 text-faint",
        good && "bg-[color:var(--positive)]/10 text-positive",
        bad && "bg-[color:var(--negative)]/10 text-negative",
        className
      )}
    >
      {dir === "up" && <IconArrowUp size={12} />}
      {dir === "down" && <IconArrowDown size={12} />}
      <span className="num">{fmtDelta(pct)}</span>
    </span>
  );
}
