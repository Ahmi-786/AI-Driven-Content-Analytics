"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateNiche(formData: FormData): Promise<void> {
  const channelId = String(formData.get("channelId") ?? "");
  const niche = String(formData.get("niche") ?? "").trim();
  if (!channelId) return;

  const supabase = await createClient();
  await supabase.from("channels").update({ niche: niche || null }).eq("id", channelId);
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/trends");
}

export async function removeCompetitor(formData: FormData): Promise<void> {
  const competitorId = String(formData.get("competitorId") ?? "");
  if (!competitorId) return;

  const supabase = await createClient();
  // RLS ensures the user can only delete their own competitor rows.
  await supabase.from("channels").delete().eq("id", competitorId).eq("is_competitor", true);
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/competitors");
}
