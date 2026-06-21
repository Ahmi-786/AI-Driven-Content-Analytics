"use server";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { fireAgentWebhook } from "@/lib/n8n";
import type { ResolvedChannel } from "@/lib/youtube";

export interface OnboardingInput {
  own: ResolvedChannel;
  niche: string;
  competitors: ResolvedChannel[];
}

function channelRow(c: ResolvedChannel, userId: string, extra: Record<string, unknown>) {
  return {
    user_id: userId,
    yt_channel_id: c.yt_channel_id,
    handle: c.handle,
    title: c.title,
    description: c.description,
    thumbnail_url: c.thumbnail_url,
    subscriber_count: c.subscriber_count,
    video_count: c.video_count,
    view_count: c.view_count,
    ...extra,
  };
}

/** Insert a queued channel_sync run and fire WF01 for one channel. */
async function queueSync(supabase: SupabaseClient, channelId: string) {
  const { data: run } = await supabase
    .from("agent_runs")
    .insert({ channel_id: channelId, agent: "channel_sync", status: "queued", input: {} })
    .select("id")
    .single();
  if (run?.id) await fireAgentWebhook("channel-sync", { runId: run.id, channelId });
}

export async function createChannelsAndSync(
  input: OnboardingInput
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired — please sign in again." };

  if (!input.own?.yt_channel_id) return { error: "Select your channel first." };

  // Upsert the owner channel (idempotent on user_id + yt_channel_id).
  const { data: own, error: ownErr } = await supabase
    .from("channels")
    .upsert(
      channelRow(input.own, user.id, { is_competitor: false, niche: input.niche.trim() || null }),
      { onConflict: "user_id,yt_channel_id" }
    )
    .select("id")
    .single();
  if (ownErr || !own) return { error: ownErr?.message ?? "Could not save your channel." };

  const ownId = own.id as string;

  // Upsert competitors (max 3) linked back to the owner channel.
  const competitorIds: string[] = [];
  for (const comp of input.competitors.slice(0, 3)) {
    if (!comp?.yt_channel_id || comp.yt_channel_id === input.own.yt_channel_id) continue;
    const { data: row } = await supabase
      .from("channels")
      .upsert(channelRow(comp, user.id, { is_competitor: true, benchmark_of: ownId }), {
        onConflict: "user_id,yt_channel_id",
      })
      .select("id")
      .single();
    if (row?.id) competitorIds.push(row.id as string);
  }

  // Kick off the first sync for the owner and each competitor.
  await queueSync(supabase, ownId);
  for (const id of competitorIds) await queueSync(supabase, id);

  redirect("/dashboard");
}
