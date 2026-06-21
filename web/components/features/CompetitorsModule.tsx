"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRealtimeRows, useRealtimeRuns } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { ChannelAvatar } from "@/components/dashboard/ChannelAvatar";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { addCompetitor } from "@/app/dashboard/competitors/actions";
import { fmtCompact, fmtRelative } from "@/lib/format";
import { IconCompetitors, IconPlus, IconSpinner, IconAlert, IconTarget } from "@/components/ui/Icons";
import type { Channel, Benchmark, AgentRun } from "@/lib/types";
import type { ResolvedChannel } from "@/lib/youtube";

export function CompetitorsModule({
  ownChannelId,
  initialCompetitors,
  initialBenchmarks,
  initialRuns,
}: {
  ownChannelId: string;
  initialCompetitors: Channel[];
  initialBenchmarks: Benchmark[];
  initialRuns: AgentRun[];
}) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const benchmarks = useRealtimeRows<Benchmark>("benchmarks", ownChannelId, initialBenchmarks, 20);
  const runs = useRealtimeRuns(ownChannelId, initialRuns);
  const benchRun = runs.find((r) => r.agent === "benchmark");

  const canAdd = initialCompetitors.length < 3;

  async function add() {
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/channels/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const data = (await res.json().catch(() => ({}))) as { channel?: ResolvedChannel; error?: string };
      if (!res.ok || !data.channel) throw new Error(data.error ?? "Could not resolve that channel.");
      const added = await addCompetitor({ ownChannelId, competitor: data.channel });
      if (added.error) throw new Error(added.error);
      setInput("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add competitor.");
    } finally {
      setBusy(false);
    }
  }

  const latestFor = (competitorId: string) =>
    benchmarks.find((b) => b.competitor_channel_id === competitorId) ?? null;

  return (
    <div className="space-y-4">
      {/* Add competitor */}
      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="text-[13px] font-medium text-ink">Add a competitor</label>
            <div className="relative mt-1.5">
              <IconTarget size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && canAdd && add()}
                placeholder="Competitor URL or @handle"
                disabled={!canAdd}
                className="cm-input pl-9"
              />
            </div>
          </div>
          <Button variant="secondary" onClick={add} disabled={busy || !input.trim() || !canAdd}>
            {busy ? <IconSpinner size={18} /> : <IconPlus size={18} />}
            Add
          </Button>
        </div>
        {!canAdd && <p className="num mt-2 text-[12px] text-faint">Maximum of 3 competitors.</p>}
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-negative">
            <IconAlert size={14} /> {error}
          </p>
        )}
        <style>{`
          .cm-input {
            width: 100%; height: 2.6rem; border-radius: 0.625rem;
            border: 1px solid var(--line-strong); background: var(--canvas);
            padding: 0 0.75rem; font-size: 13px; color: var(--ink);
          }
          .cm-input::placeholder { color: var(--faint); }
          .cm-input:disabled { opacity: 0.5; }
          .cm-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
        `}</style>
      </Card>

      {initialCompetitors.length === 0 ? (
        <EmptyState
          icon={<IconCompetitors size={20} />}
          title="No competitors yet"
          description="Add up to three channels to benchmark against. We'll sync each one, then the benchmark agent finds your content gaps."
        />
      ) : (
        <div className="space-y-4">
          {initialCompetitors.map((c) => {
            const bench = latestFor(c.id);
            return (
              <Card key={c.id}>
                <div className="flex items-center justify-between gap-3 px-5 pt-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <ChannelAvatar url={c.thumbnail_url} title={c.title} size={40} />
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-semibold text-ink">{c.title}</p>
                      <p className="num text-[11px] text-faint">
                        {fmtCompact(c.subscriber_count)} subs · {fmtCompact(c.video_count)} videos
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {benchRun && benchRun.status === "running" && <RunStatusPill status="running" />}
                    <AgentRunButton
                      agent="benchmark"
                      channelId={ownChannelId}
                      input={{ competitorChannelId: c.id }}
                      size="sm"
                      icon={false}
                    >
                      Benchmark
                    </AgentRunButton>
                  </div>
                </div>
                {bench ? (
                  <BenchmarkView benchmark={bench} />
                ) : (
                  <p className="num px-5 py-4 text-[12px] text-faint">
                    No benchmark yet — run one to compare against this channel.
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

type StatRow = { metric: string; own: number | null; competitor: number | null };

/* The benchmark agent's stat_comparison can come back either as an array of
   { metric, own, competitor } or as an object keyed by metric
   ({ subscribers: { own, competitor }, ... }) — Gemini output varies. Normalize
   both into a single array shape and tolerate missing/null values. */
function normalizeStats(raw: unknown): StatRow[] {
  const toNum = (v: unknown): number | null => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const prettyMetric = (m: string) => m.replace(/_/g, " ");

  if (Array.isArray(raw)) {
    return raw
      .filter((s): s is Record<string, unknown> => !!s && typeof s === "object")
      .map((s) => ({
        metric: prettyMetric(String(s.metric ?? "")),
        own: toNum(s.own),
        competitor: toNum(s.competitor),
      }))
      .filter((s) => s.metric);
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>).map(([metric, v]) => {
      const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
      return { metric: prettyMetric(metric), own: toNum(o.own), competitor: toNum(o.competitor) };
    });
  }
  return [];
}

function BenchmarkView({ benchmark }: { benchmark: Benchmark }) {
  const r = benchmark.result;
  const stats = normalizeStats(r.stat_comparison as unknown);
  return (
    <div className="px-5 pb-5 pt-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="num mb-2 text-[10px] uppercase tracking-[0.16em] text-faint">
            Head to head · {fmtRelative(benchmark.created_at)}
          </p>
          <div className="space-y-2">
            {stats.map((s, i) => {
              const own = s.own ?? 0;
              const competitor = s.competitor ?? 0;
              const total = Math.max(own, competitor, 1);
              return (
                <div key={i}>
                  <div className="mb-0.5 flex items-center justify-between text-[12px]">
                    <span className="text-muted">{s.metric}</span>
                    <span className="num text-ink">
                      {s.own == null ? "—" : fmtCompact(s.own)}{" "}
                      <span className="text-faint">vs</span>{" "}
                      {s.competitor == null ? "—" : fmtCompact(s.competitor)}
                    </span>
                  </div>
                  <div className="flex h-1.5 gap-0.5">
                    <div className="rounded-l-full bg-accent" style={{ width: `${(own / total) * 50}%` }} />
                    <div className="rounded-r-full bg-chart-3" style={{ width: `${(competitor / total) * 50}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          {r.upload_pattern_insights && (
            <p className="mt-3 text-[13px] leading-relaxed text-muted">{r.upload_pattern_insights}</p>
          )}
        </div>
        <div className="space-y-3">
          <ListBlock title="Content gaps" items={r.content_gaps} />
          <ListBlock title="What they do better" items={r.what_they_do_better} />
          <ListBlock title="Action items" items={r.action_items} accent />
        </div>
      </div>
    </div>
  );
}

function ListBlock({ title, items, accent }: { title: string; items: unknown; accent?: boolean }) {
  const list = (Array.isArray(items) ? items : []).map((it) =>
    typeof it === "string" ? it : JSON.stringify(it)
  );
  if (!list.length) return null;
  return (
    <div>
      <p className="num mb-1.5 text-[10px] uppercase tracking-widest text-faint">{title}</p>
      <ul className="space-y-1">
        {list.map((it, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-muted">
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: accent ? "var(--accent)" : "var(--line-strong)" }}
            />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
