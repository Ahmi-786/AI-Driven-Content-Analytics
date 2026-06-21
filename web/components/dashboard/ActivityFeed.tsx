"use client";

import { useRealtimeRuns } from "@/components/realtime/hooks";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { EmptyState } from "@/components/ui/primitives";
import { AGENTS } from "@/lib/agents";
import { fmtRelative } from "@/lib/format";
import { IconBolt } from "@/components/ui/Icons";
import type { AgentRun } from "@/lib/types";

/* Live agent activity. New runs and status flips arrive over Realtime. */
export function ActivityFeed({
  channelId,
  initial,
  limit = 8,
}: {
  channelId: string;
  initial: AgentRun[];
  limit?: number;
}) {
  const runs = useRealtimeRuns(channelId, initial).slice(0, limit);

  if (runs.length === 0) {
    return (
      <EmptyState
        icon={<IconBolt size={20} />}
        title="No agent activity yet"
        description="Run an agent and its progress will stream in here live."
        className="border-0 py-8"
      />
    );
  }

  return (
    <ul className="divide-y divide-line">
      {runs.map((run) => (
        <li key={run.id} className="flex items-center justify-between gap-3 px-5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised/60 text-faint">
              <IconBolt size={15} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">
                {AGENTS[run.agent]?.label ?? run.agent}
              </p>
              <p className="num text-[11px] text-faint">{fmtRelative(run.created_at)}</p>
            </div>
          </div>
          <RunStatusPill status={run.status} />
        </li>
      ))}
    </ul>
  );
}
