// Supabase row types — single source of truth for DB shapes.
// Mirrors schema in /CLAUDE.md §5. Update both together.

export type AgentName =
  | "channel_sync"
  | "sentiment"
  | "trend"
  | "forecast"
  | "script"
  | "thumbnail"
  | "benchmark"
  | "report";

export type RunStatus = "queued" | "running" | "succeeded" | "failed";

export type Sentiment = "positive" | "neutral" | "negative";

export interface Channel {
  id: string;
  user_id: string;
  yt_channel_id: string;
  handle: string | null;
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  niche: string | null;
  is_competitor: boolean;
  benchmark_of: string | null;
  subscriber_count: number | null;
  video_count: number | null;
  view_count: number | null;
  last_synced_at: string | null;
  created_at: string;
}

export interface Video {
  id: string;
  channel_id: string;
  yt_video_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  tags: string[] | null;
  duration_seconds: number | null;
  published_at: string | null;
  created_at: string;
}

export interface VideoMetric {
  id: string;
  video_id: string;
  views: number | null;
  likes: number | null;
  comments: number | null;
  engagement_rate: number | null;
  captured_at: string;
}

export interface Comment {
  id: string;
  video_id: string;
  yt_comment_id: string;
  author: string | null;
  text: string;
  like_count: number;
  published_at: string | null;
  sentiment: Sentiment | null;
  sentiment_score: number | null;
  created_at: string;
}

export interface AgentRun {
  id: string;
  channel_id: string;
  agent: AgentName;
  status: RunStatus;
  input: Record<string, unknown> | null;
  error: string | null;
  created_at: string;
  finished_at: string | null;
}

export interface SentimentSummaryResult {
  distribution: { positive: number; neutral: number; negative: number };
  themes: string[];
  pain_points: string[];
  praised: string[];
  summary: string;
}

export interface SentimentSummary {
  id: string;
  channel_id: string;
  video_id: string | null;
  result: SentimentSummaryResult;
  created_at: string;
}

export interface TrendKeyword {
  keyword: string;
  momentum: "rising" | "steady" | "cooling";
  avg_views: number;
  competition: "low" | "medium" | "high";
  opportunity_score: number; // 0–100
  sample_titles: string[];
}

export interface KeywordTrend {
  id: string;
  channel_id: string;
  niche: string;
  result: { keywords: TrendKeyword[]; insights: string };
  created_at: string;
}

export interface ForecastResult {
  predicted_views_low: number;
  predicted_views_high: number;
  predicted_engagement_rate: number;
  confidence: "low" | "medium" | "high";
  score_0_100: number;
  reasoning: string;
  comparables: { title: string; views: number }[];
  risks: string[];
  recommendations: string[];
}

export interface Forecast {
  id: string;
  channel_id: string;
  topic: string;
  proposed_title: string | null;
  result: ForecastResult;
  created_at: string;
}

export interface ScriptResult {
  titles: string[];
  hook: string;
  cold_open: string;
  outline: { beat: string; retention_tactic: string }[];
  cta: string;
  full_script: string;
}

export interface Script {
  id: string;
  channel_id: string;
  forecast_id: string | null;
  topic: string;
  result: ScriptResult;
  created_at: string;
}

export interface ThumbnailTestResult {
  winner: "A" | "B";
  ctr_estimate_a: number;
  ctr_estimate_b: number;
  persona_votes: { persona: string; vote: "A" | "B"; reason: string }[];
  reasoning: string;
  improvements: string[];
}

export interface ThumbnailTest {
  id: string;
  channel_id: string;
  title: string;
  variant_a_url: string;
  variant_b_url: string;
  status: "pending" | "done" | "failed";
  result: ThumbnailTestResult | null;
  created_at: string;
}

export interface BenchmarkResult {
  stat_comparison: {
    metric: string;
    own: number;
    competitor: number;
  }[];
  content_gaps: string[];
  upload_pattern_insights: string;
  what_they_do_better: string[];
  action_items: string[];
}

export interface Benchmark {
  id: string;
  channel_id: string;
  competitor_channel_id: string;
  result: BenchmarkResult;
  created_at: string;
}

export interface ReportResult {
  headline_kpis: {
    label: string;
    value: number;
    delta_pct: number | null;
  }[];
  wins: string[];
  losses: string[];
  video_highlights: { title: string; note: string }[];
  sentiment_shift: string;
  recommendations: string[];
  narrative: string;
}

export interface Report {
  id: string;
  channel_id: string;
  period_start: string;
  period_end: string;
  result: ReportResult;
  emailed_to: string | null;
  emailed_at: string | null;
  created_at: string;
}
