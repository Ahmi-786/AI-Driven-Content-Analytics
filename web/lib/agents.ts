import type { AgentName } from "@/lib/types";

// Agent registry — the bridge between the dashboard and the n8n webhooks.
// Data-only (no JSX) so it can be imported from Route Handlers and the client.
// Webhook path is appended to N8N_BASE_WEBHOOK_URL.

export interface AgentMeta {
  name: AgentName;
  webhookPath: string; // n8n webhook segment, e.g. "sentiment-agent"
  label: string;
  blurb: string;
}

export const AGENTS: Record<AgentName, AgentMeta> = {
  channel_sync: {
    name: "channel_sync",
    webhookPath: "channel-sync",
    label: "Channel Sync",
    blurb: "Pull the latest stats, videos, metrics and comments from YouTube.",
  },
  sentiment: {
    name: "sentiment",
    webhookPath: "sentiment-agent",
    label: "Sentiment Analysis",
    blurb: "Classify audience comments and surface themes, praise and pain points.",
  },
  trend: {
    name: "trend",
    webhookPath: "trend-agent",
    label: "Keyword Trends",
    blurb: "Find rising keywords and topic opportunities in your niche.",
  },
  forecast: {
    name: "forecast",
    webhookPath: "forecast-agent",
    label: "Engagement Forecast",
    blurb: "Project a topic's view range and engagement, grounded in your baselines.",
  },
  script: {
    name: "script",
    webhookPath: "script-agent",
    label: "Script Studio",
    blurb: "Generate titles, hooks and a retention-tuned outline in your voice.",
  },
  thumbnail: {
    name: "thumbnail",
    webhookPath: "thumbnail-agent",
    label: "Thumbnail A/B Lab",
    blurb: "Simulate audience personas voting between two thumbnail variants.",
  },
  benchmark: {
    name: "benchmark",
    webhookPath: "benchmark-agent",
    label: "Competitor Benchmark",
    blurb: "Compare your channel to a competitor and find content gaps.",
  },
  report: {
    name: "report",
    webhookPath: "report-agent",
    label: "Performance Report",
    blurb: "Compile a period report with KPIs, wins, losses and a narrative.",
  },
};

export const AGENT_NAMES = Object.keys(AGENTS) as AgentName[];

export function isAgentName(value: string): value is AgentName {
  return value in AGENTS;
}

/** Human label for a run status. */
export const RUN_STATUS_LABEL: Record<string, string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
};
