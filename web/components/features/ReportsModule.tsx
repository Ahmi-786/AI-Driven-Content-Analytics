"use client";

import { useState } from "react";
import { useRealtimeRows, useRealtimeRuns } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { DeltaChip } from "@/components/ui/Delta";
import { cn } from "@/lib/cn";
import { fmtCompact, fmtDate, fmtRelative } from "@/lib/format";
import { IconReports, IconCheck, IconAlert } from "@/components/ui/Icons";
import type { Report, AgentRun } from "@/lib/types";

const PERIODS = [
  { label: "7 days", days: 7 },
  { label: "28 days", days: 28 },
  { label: "90 days", days: 90 },
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function ReportsModule({
  channelId,
  initialReports,
  initialRuns,
}: {
  channelId: string;
  initialReports: Report[];
  initialRuns: AgentRun[];
}) {
  const [days, setDays] = useState(28);
  const [error, setError] = useState<string | null>(null);

  const reports = useRealtimeRows<Report>("reports", channelId, initialReports, 12);
  const runs = useRealtimeRuns(channelId, initialRuns);
  const latestRun = runs.find((r) => r.agent === "report");
  const report = reports[0] ?? null;

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="num text-[11px] uppercase tracking-widest text-faint">Period</span>
          <div className="flex gap-1 rounded-lg border border-line p-0.5">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                onClick={() => setDays(p.days)}
                className={cn(
                  "rounded-md px-3 py-1 text-[13px] font-medium transition-colors",
                  days === p.days ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {latestRun && <RunStatusPill status={latestRun.status} />}
          <AgentRunButton
            agent="report"
            channelId={channelId}
            onError={setError}
            onStarted={() => setError(null)}
            input={{ period_start: isoDaysAgo(days), period_end: isoDaysAgo(0) }}
          >
            Generate report
          </AgentRunButton>
        </div>
      </Card>
      {error && (
        <p className="flex items-center gap-1.5 text-[12px] text-negative">
          <IconAlert size={14} /> {error}
        </p>
      )}

      {report ? (
        <ReportView report={report} />
      ) : (
        <EmptyState
          icon={<IconReports size={20} />}
          title="No reports yet"
          description="Generate a performance report and the agent will compile your KPIs, wins, losses and a written narrative — and email it to you."
        />
      )}
    </div>
  );
}

type Kpi = { label: string; value: number; delta_pct: number | null };

/* headline_kpis may arrive as an array of { label, value, delta_pct } or as an
   object keyed by metric ({ views_gained: 123, ... }) — Gemini output varies.
   Normalize both; drop bare *_delta_pct keys that aren't standalone KPIs. */
function normalizeKpis(raw: unknown): Kpi[] {
  const titleCase = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  if (Array.isArray(raw)) {
    return raw
      .filter((k): k is Record<string, unknown> => !!k && typeof k === "object")
      .map((k) => ({
        label: String(k.label ?? ""),
        value: Number(k.value) || 0,
        delta_pct: k.delta_pct == null ? null : Number(k.delta_pct),
      }))
      .filter((k) => k.label);
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>)
      .filter(([key]) => !/_delta_pct$/.test(key) && !/^delta/i.test(key))
      .map(([key, v]) => ({ label: titleCase(key), value: Number(v) || 0, delta_pct: null }));
  }
  return [];
}

function ReportView({ report }: { report: Report }) {
  const r = report.result;
  const kpis = normalizeKpis(r.headline_kpis as unknown);
  const highlights = Array.isArray(r.video_highlights) ? r.video_highlights : [];
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="num text-[11px] text-faint">
              {fmtDate(report.period_start)} – {fmtDate(report.period_end)} · {fmtRelative(report.created_at)}
            </p>
            <h3 className="font-display mt-1 text-lg font-semibold tracking-tight text-ink">
              Performance report
            </h3>
          </div>
          {report.emailed_at && (
            <Badge tone="positive">
              <IconCheck size={12} /> Emailed
            </Badge>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k, i) => (
            <div key={i} className="rounded-xl border border-line bg-raised/40 p-3">
              <p className="num text-[10px] uppercase tracking-widest text-faint">{k.label}</p>
              <p className="num mt-1 text-xl font-semibold text-ink">{fmtCompact(k.value)}</p>
              {k.delta_pct !== null && <DeltaChip pct={k.delta_pct} className="mt-1" />}
            </div>
          ))}
        </div>

        <p className="mt-5 text-[14px] leading-relaxed text-muted">{r.narrative}</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <ListCard title="Wins" items={r.wins} tone="positive" />
        <ListCard title="Losses" items={r.losses} tone="negative" />
      </div>

      {highlights.length > 0 && (
        <Card>
          <CardHeader title="Video highlights" />
          <ul className="divide-y divide-line">
            {highlights.map((v, i) => (
              <li key={i} className="px-5 py-3">
                <p className="text-[13px] font-medium text-ink">{v.title}</p>
                <p className="mt-0.5 text-[12px] text-muted">{v.note}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <p className="num mb-2 text-[10px] uppercase tracking-[0.16em] text-faint">Sentiment shift</p>
          <p className="text-[14px] leading-relaxed text-muted">{r.sentiment_shift}</p>
        </Card>
        <ListCard title="Recommendations" items={r.recommendations} tone="accent" />
      </div>
    </div>
  );
}

function ListCard({
  title,
  items,
  tone,
}: {
  title: string;
  items: unknown;
  tone: "positive" | "negative" | "accent";
}) {
  const list = (Array.isArray(items) ? items : []).map((it) =>
    typeof it === "string" ? it : JSON.stringify(it)
  );
  if (!list.length) return null;
  const dot =
    tone === "positive" ? "var(--positive)" : tone === "negative" ? "var(--negative)" : "var(--accent)";
  return (
    <Card className="p-5">
      <p className="num mb-3 text-[10px] uppercase tracking-[0.16em] text-faint">{title}</p>
      <ul className="space-y-2">
        {list.map((it, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-muted">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: dot }} />
            {it}
          </li>
        ))}
      </ul>
    </Card>
  );
}
