"use client";

import { useState } from "react";
import { useRealtimeRows, useRealtimeRuns } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { fmtCompact, fmtPct, fmtRelative } from "@/lib/format";
import { asStringList } from "@/lib/safe";
import { IconForecast, IconAlert } from "@/components/ui/Icons";
import type { Forecast, AgentRun } from "@/lib/types";

const confTone = { high: "positive", medium: "neutral", low: "negative" } as const;

export function ForecastModule({
  channelId,
  initialForecasts,
  initialRuns,
}: {
  channelId: string;
  initialForecasts: Forecast[];
  initialRuns: AgentRun[];
}) {
  const [topic, setTopic] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const forecasts = useRealtimeRows<Forecast>("forecasts", channelId, initialForecasts, 10);
  const runs = useRealtimeRuns(channelId, initialRuns);
  const latestRun = runs.find((r) => r.agent === "forecast");
  const forecast = forecasts[0] ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      {/* Composer */}
      <Card className="h-fit p-5">
        <p className="num text-[10px] uppercase tracking-[0.16em] text-faint">New forecast</p>
        <label className="mt-3 block text-[13px] font-medium text-ink">Topic / idea</label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={3}
          placeholder="A retro tech haul comparing 2000s gadgets to today"
          className="ff-input mt-1.5 resize-none"
        />
        <label className="mt-4 block text-[13px] font-medium text-ink">
          Proposed title <span className="text-faint">(optional)</span>
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="I Ranked Every 2000s Gadget"
          className="ff-input mt-1.5"
        />

        {error && (
          <div className="mt-3 flex items-start gap-2 text-[12px] text-negative">
            <IconAlert size={14} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          {latestRun ? <RunStatusPill status={latestRun.status} /> : <span />}
          <AgentRunButton
            agent="forecast"
            channelId={channelId}
            onError={setError}
            onStarted={() => setError(null)}
            input={() => {
              if (!topic.trim()) {
                setError("Describe the topic first.");
                return null;
              }
              return { topic: topic.trim(), proposed_title: title.trim() || null };
            }}
          >
            Forecast
          </AgentRunButton>
        </div>

        <style>{`
          .ff-input {
            width: 100%;
            border-radius: 0.625rem;
            border: 1px solid var(--line-strong);
            background: var(--canvas);
            padding: 0.55rem 0.75rem;
            font-size: 13px;
            color: var(--ink);
          }
          .ff-input::placeholder { color: var(--faint); }
          .ff-input:focus {
            outline: none; border-color: var(--accent);
            box-shadow: 0 0 0 3px var(--accent-soft);
          }
        `}</style>
      </Card>

      {/* Latest forecast */}
      <div>
        {forecast ? (
          <ForecastView forecast={forecast} confTone={confTone} />
        ) : (
          <EmptyState
            icon={<IconForecast size={20} />}
            title="No forecasts yet"
            description="Describe a topic and the forecast agent will project its view range and engagement, grounded in your channel's real baselines."
            className="h-full"
          />
        )}
      </div>
    </div>
  );
}

function ForecastView({
  forecast,
  confTone,
}: {
  forecast: Forecast;
  confTone: Record<string, "positive" | "neutral" | "negative">;
}) {
  const r = forecast.result;
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="num text-[11px] text-faint">{fmtRelative(forecast.created_at)}</p>
            <h3 className="font-display mt-1 text-lg font-semibold tracking-tight text-ink">
              {forecast.proposed_title || forecast.topic}
            </h3>
            {forecast.proposed_title && <p className="mt-0.5 text-[13px] text-muted">{forecast.topic}</p>}
          </div>
          <ScoreRing score={r.score_0_100} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="Views (low)" value={fmtCompact(r.predicted_views_low)} />
          <Stat label="Views (high)" value={fmtCompact(r.predicted_views_high)} />
          <Stat label="Engagement" value={fmtPct(r.predicted_engagement_rate)} />
        </div>
        <div className="mt-3">
          <Badge tone={confTone[r.confidence]}>{r.confidence} confidence</Badge>
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-muted">{r.reasoning}</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <ListCard title="Recommendations" items={r.recommendations} tone="positive" />
        <ListCard title="Risks" items={r.risks} tone="negative" />
      </div>

      {(Array.isArray(r.comparables) ? r.comparables : []).length > 0 && (
        <Card>
          <CardHeader title="Comparable videos" subtitle="From your channel's history" />
          <ul className="divide-y divide-line">
            {(Array.isArray(r.comparables) ? r.comparables : []).map((c, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <span className="truncate text-[13px] text-ink">{c.title}</span>
                <span className="num shrink-0 text-[13px] text-muted">{fmtCompact(c.views)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-raised/40 px-3 py-2.5">
      <p className="num text-[18px] font-semibold text-ink">{value}</p>
      <p className="num text-[10px] tracking-widest text-faint">{label}</p>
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
  tone: "positive" | "negative";
}) {
  const list = asStringList(items);
  if (!list.length) return null;
  const dot = tone === "positive" ? "var(--positive)" : "var(--negative)";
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
