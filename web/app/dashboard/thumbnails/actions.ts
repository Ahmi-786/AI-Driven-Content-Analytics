"use server";

import { createClient } from "@/lib/supabase/server";
import { fireAgentWebhook } from "@/lib/n8n";

/* Creates a thumbnail_tests row (images already uploaded to Storage by the
   client) and fires WF06 with the test id. */
export async function createThumbnailTest(input: {
  channelId: string;
  title: string;
  variantAUrl: string;
  variantBUrl: string;
}): Promise<{ testId?: string; error?: string }> {
  const { channelId, title, variantAUrl, variantBUrl } = input;
  if (!title.trim() || !variantAUrl || !variantBUrl) {
    return { error: "A title and both thumbnails are required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired — sign in again." };

  // Ownership via RLS — only returns the channel if it's the user's.
  const { data: channel } = await supabase.from("channels").select("id").eq("id", channelId).maybeSingle();
  if (!channel) return { error: "Channel not found." };

  const { data: test, error } = await supabase
    .from("thumbnail_tests")
    .insert({
      channel_id: channelId,
      title: title.trim(),
      variant_a_url: variantAUrl,
      variant_b_url: variantBUrl,
      status: "pending",
    })
    .select("id")
    .single();
  if (error || !test) return { error: error?.message ?? "Could not create the test." };

  const testId = test.id as string;

  const { data: run } = await supabase
    .from("agent_runs")
    .insert({ channel_id: channelId, agent: "thumbnail", status: "queued", input: { testId } })
    .select("id")
    .single();

  const fired = await fireAgentWebhook("thumbnail-agent", {
    runId: run?.id,
    channelId,
    testId,
  });
  if (!fired.ok) return { error: "Could not reach the thumbnail agent." };

  return { testId };
}
