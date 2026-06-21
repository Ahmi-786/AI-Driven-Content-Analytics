import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/primitives";
import { DeltaChip } from "@/components/ui/Delta";

/* The hero metric card — big tabular number, label eyebrow, delta chip,
   optional sparkline slot rendered behind the value. */
export function KpiCard({
  label,
  value,
  unit,
  delta,
  invertDelta,
  icon,
  spark,
  className,
}: {
  label: string;
  value: string;
  unit?: string;
  delta?: number | null;
  invertDelta?: boolean;
  icon?: ReactNode;
  spark?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("relative overflow-hidden p-5", className)}>
      <div className="flex items-center justify-between">
        <span className="num text-[11px] font-medium uppercase tracking-[0.16em] text-faint">
          {label}
        </span>
        {icon && <span className="text-faint">{icon}</span>}
      </div>

      <div className="mt-3 flex items-end gap-2">
        <span className="num text-[30px] font-semibold leading-none text-ink">{value}</span>
        {unit && <span className="num mb-0.5 text-sm text-muted">{unit}</span>}
      </div>

      {delta !== undefined && (
        <div className="mt-3">
          <DeltaChip pct={delta} invert={invertDelta} />
          <span className="ml-1.5 text-[11px] text-faint">vs prev period</span>
        </div>
      )}

      {spark && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-70">{spark}</div>}
    </Card>
  );
}
