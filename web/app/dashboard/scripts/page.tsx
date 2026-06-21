import type { Metadata } from "next";
import { requireActiveChannel, getScripts, getRecentRuns } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ScriptModule } from "@/components/features/ScriptModule";

export const metadata: Metadata = { title: "Scripts" };

export default async function ScriptsPage() {
  const { channel } = await requireActiveChannel();
  const [scripts, runs] = await Promise.all([
    getScripts(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 04 · Script Studio"
        title="Script studio"
        description="From a topic to a shoot-ready script — titles, a hook, a beat-by-beat outline with retention tactics, all in your channel's voice."
      />
      <ScriptModule channelId={channel.id} initialScripts={scripts} initialRuns={runs} />
    </div>
  );
}
