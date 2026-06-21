"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconSpinner, IconBolt } from "@/components/ui/Icons";
import type { AgentName } from "@/lib/types";

/* Fires an agent run. The button only owns the request → 202 handshake;
   the run's lifecycle (running → succeeded/failed) is shown by Realtime
   wherever the parent renders a RunStatusPill / live results. */
export function AgentRunButton({
  agent,
  channelId,
  input,
  children,
  variant = "primary",
  size = "md",
  icon = true,
  disabled,
  className,
  onStarted,
  onError,
}: {
  agent: AgentName;
  channelId: string;
  /** Extra payload, or a getter that may return null to abort (e.g. invalid form). */
  input?: Record<string, unknown> | (() => Record<string, unknown> | null);
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: boolean;
  disabled?: boolean;
  className?: string;
  onStarted?: (runId: string) => void;
  onError?: (message: string) => void;
}) {
  const [pending, setPending] = useState(false);

  async function run() {
    const payload = typeof input === "function" ? input() : input ?? {};
    if (payload === null) return; // getter aborted
    setPending(true);
    try {
      const res = await fetch(`/api/agents/${agent}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId, ...payload }),
      });
      const data = (await res.json().catch(() => ({}))) as { runId?: string; error?: string };
      if (!res.ok) {
        onError?.(data.error ?? "The agent could not be started.");
        return;
      }
      if (data.runId) onStarted?.(data.runId);
    } catch {
      onError?.("Network error — could not reach the agent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled || pending}
      onClick={run}
      className={className}
    >
      {pending ? <IconSpinner size={size === "sm" ? 15 : 18} /> : icon ? <IconBolt size={size === "sm" ? 15 : 18} /> : null}
      {children}
    </Button>
  );
}
