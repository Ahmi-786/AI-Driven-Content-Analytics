"use client";

import { useState } from "react";
import { useRealtimeRuns } from "@/components/realtime/hooks";
import { RunStatusPill } from "@/components/ui/RunStatusPill";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { fmtRelative } from "@/lib/format";
import type { AgentName, AgentRun } from "@/lib/types";

/* Run button + live status for one agent. Shows the most recent run of
   that agent for the channel, updating over Realtime. For agents that take
   no input (sentiment, trend, report). Input-taking agents build their own. */
export function RunControl({
  channelId,
  agent,
  initialRuns,
  label = "Run agent",
  input,
  size = "md",
}: {
  channelId: string;
  agent: AgentName;
  initialRuns: AgentRun[];
  label?: string;
  input?: Record<string, unknown>;
  size?: "sm" | "md" | "lg";
}) {
  const [error, setError] = useState<string | null>(null);
  const runs = useRealtimeRuns(channelId, initialRuns);
  const latest = runs.find((r) => r.agent === agent);

  return (
    <div className="flex items-center gap-3">
      {latest && (
        <span className="hidden items-center gap-2 sm:flex">
          <RunStatusPill status={latest.status} />
          <span className="num text-[11px] text-faint">{fmtRelative(latest.created_at)}</span>
        </span>
      )}
      {error && <span className="max-w-[200px] truncate text-[12px] text-negative">{error}</span>}
      <AgentRunButton
        agent={agent}
        channelId={channelId}
        input={input}
        size={size}
        onError={setError}
        onStarted={() => setError(null)}
      >
        {label}
      </AgentRunButton>
    </div>
  );
}
