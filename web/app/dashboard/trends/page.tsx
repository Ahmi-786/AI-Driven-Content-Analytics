import type { Metadata } from "next";
import Link from "next/link";
import { requireActiveChannel, getLatestTrend, getRecentRuns } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RunControl } from "@/components/features/RunControl";
import { TrendResult } from "@/components/features/TrendResult";
import { Card } from "@/components/ui/primitives";
import { IconAlert } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Trends" };

export default async function TrendsPage() {
  const { channel } = await requireActiveChannel();
  const [trend, runs] = await Promise.all([
    getLatestTrend(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 02 · Keyword Trends"
        title="Trends"
        description="Find what's rising in your niche before it peaks — scored by momentum, competition and opportunity."
        actions={
          channel.niche ? (
            <RunControl
              channelId={channel.id}
              agent="trend"
              initialRuns={runs}
              label="Scan niche"
              input={{ niche: channel.niche }}
            />
          ) : undefined
        }
      />

      {!channel.niche ? (
        <Card className="flex items-center gap-3 border-accent/30 bg-accent-soft p-5">
          <IconAlert size={18} className="text-accent" />
          <p className="text-[14px] text-muted">
            Set a niche in{" "}
            <Link href="/dashboard/settings" className="font-medium text-accent hover:underline">
              Settings
            </Link>{" "}
            to enable the trend agent.
          </p>
        </Card>
      ) : (
        <TrendResult channelId={channel.id} initial={trend ? [trend] : []} />
      )}
    </div>
  );
}
