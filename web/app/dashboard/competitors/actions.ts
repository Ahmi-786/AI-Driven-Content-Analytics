"use server";

import { createClient } from "@/lib/supabase/server";
import { fireAgentWebhook } from "@/lib/n8n";
import type { ResolvedChannel } from "@/lib/youtube";

/* Add a competitor channel for an owner channel, then sync it so the
   benchmark agent has data to compare against. */
export async function addCompetitor(input: {
  ownChannelId: string;
  competitor: ResolvedChannel;
}): Promise<{ id?: string; error?: string }> {
  const { ownChannelId, competitor } = input;
  if (!competitor?.yt_channel_id) return { error: "Invalid channel." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Session expired — sign in again." };

  const { data: own } = await supabase
    .from("channels")
    .select("id, yt_channel_id")
    .eq("id", ownChannelId)
    .maybeSingle();
  if (!own) return { error: "Owner channel not found." };
  if (own.yt_channel_id === competitor.yt_channel_id) return { error: "That's your own channel." };

  const { data: row, error } = await supabase
    .from("channels")
    .upsert(
      {
        user_id: user.id,
        yt_channel_id: competitor.yt_channel_id,
        handle: competitor.handle,
        title: competitor.title,
        description: competitor.description,
        thumbnail_url: competitor.thumbnail_url,
        subscriber_count: competitor.subscriber_count,
        video_count: competitor.video_count,
        view_count: competitor.view_count,
        is_competitor: true,
        benchmark_of: ownChannelId,
      },
      { onConflict: "user_id,yt_channel_id" }
    )
    .select("id")
    .single();
  if (error || !row) return { error: error?.message ?? "Could not add competitor." };

  const competitorId = row.id as string;

  // Sync the competitor so benchmarking has fresh data.
  const { data: run } = await supabase
    .from("agent_runs")
    .insert({ channel_id: competitorId, agent: "channel_sync", status: "queued", input: {} })
    .select("id")
    .single();
  if (run?.id) await fireAgentWebhook("channel-sync", { runId: run.id, channelId: competitorId });

  return { id: competitorId };
}
