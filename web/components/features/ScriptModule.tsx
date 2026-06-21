"use client";

import { useState } from "react";
import { useRealtimeRows, useRealtimeRuns } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState } from "@/components/ui/primitives";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { CopyButton } from "@/components/ui/CopyButton";
import { fmtRelative } from "@/lib/format";
import { IconScripts, IconAlert, IconSparkle } from "@/components/ui/Icons";
import type { Script, AgentRun } from "@/lib/types";

export function ScriptModule({
  channelId,
  initialScripts,
  initialRuns,
}: {
  channelId: string;
  initialScripts: Script[];
  initialRuns: AgentRun[];
}) {
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);

  const scripts = useRealtimeRows<Script>("scripts", channelId, initialScripts, 10);
  const runs = useRealtimeRuns(channelId, initialRuns);
  const latestRun = runs.find((r) => r.agent === "script");
  const script = scripts[0] ?? null;

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="text-[13px] font-medium text-ink">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="How creators are using AI to plan a week of content"
              className="sc-input mt-1.5"
            />
          </div>
          <div className="flex items-center gap-3">
            {latestRun && <RunStatusPill status={latestRun.status} />}
            <AgentRunButton
              agent="script"
              channelId={channelId}
              onError={setError}
              onStarted={() => setError(null)}
              input={() => {
                if (!topic.trim()) {
                  setError("Enter a topic first.");
                  return null;
                }
                return { topic: topic.trim() };
              }}
            >
              Write script
            </AgentRunButton>
          </div>
        </div>
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-negative">
            <IconAlert size={14} /> {error}
          </p>
        )}
        <style>{`
          .sc-input {
            width: 100%; height: 2.6rem; border-radius: 0.625rem;
            border: 1px solid var(--line-strong); background: var(--canvas);
            padding: 0 0.75rem; font-size: 13px; color: var(--ink);
          }
          .sc-input::placeholder { color: var(--faint); }
          .sc-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
        `}</style>
      </Card>

      {script ? (
        <ScriptView script={script} />
      ) : (
        <EmptyState
          icon={<IconScripts size={20} />}
          title="No scripts yet"
          description="Give the script agent a topic and it will draft titles, a hook, a retention-tuned beat outline and a full script — in your channel's voice."
        />
      )}
    </div>
  );
}

function ScriptView({ script }: { script: Script }) {
  const r = script.result;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="num mb-3 text-[10px] uppercase tracking-[0.16em] text-faint">Title options</p>
          <ul className="space-y-2">
            {(Array.isArray(r.titles) ? r.titles : []).map((t, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg border border-line bg-raised/40 px-3 py-2">
                <IconSparkle size={14} className="mt-0.5 shrink-0 text-accent" />
                <span className="text-[14px] text-ink">{t}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <p className="num mb-2 text-[10px] uppercase tracking-[0.16em] text-faint">Hook</p>
          <p className="text-[14px] leading-relaxed text-ink">{r.hook}</p>
          <p className="num mb-2 mt-4 text-[10px] uppercase tracking-[0.16em] text-faint">Cold open</p>
          <p className="text-[14px] leading-relaxed text-muted">{r.cold_open}</p>
        </Card>
      </div>

      <Card>
        <CardHeader title="Beat outline" subtitle="With retention tactics" />
        <ol className="divide-y divide-line">
          {(Array.isArray(r.outline) ? r.outline : []).map((b, i) => (
            <li key={i} className="flex gap-3 px-5 py-3">
              <span className="num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-[12px] text-accent">
                {i + 1}
              </span>
              <div>
                <p className="text-[14px] text-ink">{b.beat}</p>
                <p className="mt-0.5 text-[12px] text-faint">↳ {b.retention_tactic}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <CardHeader
          title="Full script"
          subtitle={`Drafted ${fmtRelative(script.created_at)}`}
          action={<CopyButton text={r.full_script} />}
        />
        <div className="px-5 pb-5 pt-2">
          <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-canvas/60 p-4 text-[13px] leading-relaxed text-muted">
            {r.full_script}
          </pre>
          <p className="num mt-3 text-[12px] text-faint">CTA · {r.cta}</p>
        </div>
      </Card>
    </div>
  );
}
