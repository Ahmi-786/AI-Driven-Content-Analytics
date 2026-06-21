import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  Channel,
  Video,
  VideoMetric,
  AgentRun,
  SentimentSummary,
  KeywordTrend,
  Forecast,
  Script,
  ThumbnailTest,
  Benchmark,
  Report,
} from "@/lib/types";

/* Server-side read helpers. All queries run through the RLS-scoped server
   client, so a user only ever sees their own channels and children. */

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

/** All of the user's own channels (not competitors), oldest first.
    Cached per-request so the layout and page share one query. */
export const getOwnChannels = cache(async (): Promise<Channel[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("channels")
    .select("*")
    .eq("is_competitor", false)
    .order("created_at", { ascending: true });
  return (data as Channel[]) ?? [];
});

/** The active channel: explicit id if owned, else the first own channel.
    Redirects to onboarding when the user has no channels yet. */
export async function requireActiveChannel(channelId?: string): Promise<{
  channel: Channel;
  channels: Channel[];
}> {
  const channels = await getOwnChannels();
  if (channels.length === 0) redirect("/onboarding");
  const channel = (channelId && channels.find((c) => c.id === channelId)) || channels[0];
  return { channel, channels };
}

export async function getCompetitors(channelId: string): Promise<Channel[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("channels")
    .select("*")
    .eq("is_competitor", true)
    .eq("benchmark_of", channelId)
    .order("created_at", { ascending: true });
  return (data as Channel[]) ?? [];
}

export async function getVideos(channelId: string, limit = 50): Promise<Video[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("videos")
    .select("*")
    .eq("channel_id", channelId)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data as Video[]) ?? [];
}

/** Latest metric snapshot per video for a channel, keyed by video_id. */
export async function getLatestMetrics(videoIds: string[]): Promise<Map<string, VideoMetric>> {
  const map = new Map<string, VideoMetric>();
  if (videoIds.length === 0) return map;
  const supabase = await createClient();
  const { data } = await supabase
    .from("video_metrics")
    .select("*")
    .in("video_id", videoIds)
    .order("captured_at", { ascending: false });
  for (const m of (data as VideoMetric[]) ?? []) {
    if (!map.has(m.video_id)) map.set(m.video_id, m);
  }
  return map;
}

/** Daily-ish views series for the channel, built from metric snapshots. */
export async function getViewsSeries(
  channelId: string
): Promise<Array<{ label: string; value: number }>> {
  const supabase = await createClient();
  const videos = await getVideos(channelId, 200);
  const ids = videos.map((v) => v.id);
  if (ids.length === 0) return [];

  const { data } = await supabase
    .from("video_metrics")
    .select("views, captured_at, video_id")
    .in("video_id", ids)
    .order("captured_at", { ascending: true });

  // Sum views across videos per capture day → a channel-wide trend.
  const byDay = new Map<string, number>();
  for (const row of (data as Array<{ views: number | null; captured_at: string }>) ?? []) {
    const day = row.captured_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + (row.views ?? 0));
  }
  return [...byDay.entries()].map(([day, value]) => ({
    label: new Date(day).toLocaleDateString("en", { month: "short", day: "numeric" }),
    value,
  }));
}

export async function getRecentRuns(channelId: string, limit = 12): Promise<AgentRun[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("agent_runs")
    .select("*")
    .eq("channel_id", channelId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as AgentRun[]) ?? [];
}

export async function getLatestSentiment(channelId: string): Promise<SentimentSummary | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sentiment_summaries")
    .select("*")
    .eq("channel_id", channelId)
    .is("video_id", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as SentimentSummary) ?? null;
}

export async function getLatestTrend(channelId: string): Promise<KeywordTrend | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("keyword_trends")
    .select("*")
    .eq("channel_id", channelId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as KeywordTrend) ?? null;
}

/** Generic recent-rows fetch for a channel-scoped result table. */
async function recentByChannel<T>(table: string, channelId: string, limit: number): Promise<T[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from(table)
    .select("*")
    .eq("channel_id", channelId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as T[]) ?? [];
}

export const getForecasts = (channelId: string, limit = 10) =>
  recentByChannel<Forecast>("forecasts", channelId, limit);

export const getScripts = (channelId: string, limit = 10) =>
  recentByChannel<Script>("scripts", channelId, limit);

export const getThumbnailTests = (channelId: string, limit = 12) =>
  recentByChannel<ThumbnailTest>("thumbnail_tests", channelId, limit);

export const getBenchmarks = (channelId: string, limit = 12) =>
  recentByChannel<Benchmark>("benchmarks", channelId, limit);

export const getReports = (channelId: string, limit = 12) =>
  recentByChannel<Report>("reports", channelId, limit);
