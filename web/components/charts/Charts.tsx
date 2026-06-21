"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";
import { fmtCompact } from "@/lib/format";

/* Themed Recharts wrappers. Never default colours — every series reads a
   CSS variable from the Signal palette. Tick labels are mono + tabular. */

const tickStyle = { fontSize: 11, className: "num", fill: "var(--faint)" } as const;

function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = fmtCompact,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: Record<string, unknown> }>;
  label?: string;
  valueFormatter?: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line-strong bg-raised/95 px-3 py-2 text-xs shadow-[var(--shadow-pop)] backdrop-blur">
      {label && <p className="mb-1 font-medium text-ink">{label}</p>}
      <div className="space-y-0.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color ?? "var(--accent)" }} />
            <span className="text-muted">{p.name}</span>
            <span className="num ml-auto font-medium text-ink">
              {valueFormatter(Number(p.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Area trend (views over time) ──────────────────────────────── */
export function AreaTrend({
  data,
  color = "var(--chart-1)",
  height = 260,
  name = "Views",
}: {
  data: Array<{ label: string; value: number }>;
  color?: string;
  height?: number;
  name?: string;
}) {
  const gradId = `grad-${name.replace(/\s/g, "")}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.32} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tick={tickStyle} tickLine={false} axisLine={false} minTickGap={28} />
        <YAxis
          tick={tickStyle}
          tickLine={false}
          axisLine={false}
          width={44}
          tickFormatter={(v) => fmtCompact(Number(v))}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="value"
          name={name}
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: "var(--canvas)", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ── Sparkline (KPI cards) ─────────────────────────────────────── */
export function Sparkline({
  data,
  color = "var(--chart-1)",
  height = 48,
}: {
  data: Array<{ value: number }>;
  color?: string;
  height?: number;
}) {
  const id = `spark-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.6} fill={`url(#${id})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ── Donut (sentiment pulse) ───────────────────────────────────── */
export function Donut({
  data,
  height = 200,
  centerLabel,
  centerValue,
}: {
  data: Array<{ name: string; value: number; color: string }>;
  height?: number;
  centerLabel?: string;
  centerValue?: ReactNode;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="64%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="var(--canvas)"
            strokeWidth={2}
            startAngle={90}
            endAngle={-270}
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            content={<ChartTooltip valueFormatter={(n) => `${total ? Math.round((n / total) * 100) : 0}%`} />}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {centerValue && <span className="num text-2xl font-semibold text-ink">{centerValue}</span>}
        {centerLabel && (
          <span className="num text-[10px] uppercase tracking-[0.16em] text-faint">{centerLabel}</span>
        )}
      </div>
    </div>
  );
}

/* ── Horizontal mini-bars (opportunity scores, comparisons) ────── */
export function MiniBars({
  data,
  color = "var(--chart-3)",
  height = 220,
}: {
  data: Array<{ label: string; value: number }>;
  color?: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          tick={tickStyle}
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <Tooltip content={<ChartTooltip valueFormatter={(n) => String(n)} />} cursor={{ fill: "var(--line)" }} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} fill={color} barSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
