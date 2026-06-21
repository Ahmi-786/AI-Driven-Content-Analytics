import type { Metadata } from "next";
import { requireActiveChannel, getLatestSentiment, getRecentRuns } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RunControl } from "@/components/features/RunControl";
import { SentimentResult } from "@/components/features/SentimentResult";

export const metadata: Metadata = { title: "Audience" };

export default async function AudiencePage() {
  const { channel } = await requireActiveChannel();
  const [summary, runs] = await Promise.all([
    getLatestSentiment(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 05 · Sentiment"
        title="Audience"
        description="Read the room. The sentiment agent classifies every recent comment and distils the themes, praise and pain points."
        actions={
          <RunControl channelId={channel.id} agent="sentiment" initialRuns={runs} label="Analyze comments" />
        }
      />
      <SentimentResult channelId={channel.id} initial={summary ? [summary] : []} />
    </div>
  );
}
