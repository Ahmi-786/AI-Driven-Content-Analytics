import type { Metadata } from "next";
import {
  requireActiveChannel,
  getCompetitors,
  getBenchmarks,
  getRecentRuns,
} from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { CompetitorsModule } from "@/components/features/CompetitorsModule";

export const metadata: Metadata = { title: "Competitors" };

export default async function CompetitorsPage() {
  const { channel } = await requireActiveChannel();
  const [competitors, benchmarks, runs] = await Promise.all([
    getCompetitors(channel.id),
    getBenchmarks(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 07 · Competitor Benchmarking"
        title="Competitors"
        description="Stack your channel against up to three rivals. The benchmark agent finds content gaps and the moves you can win."
      />
      <CompetitorsModule
        ownChannelId={channel.id}
        initialCompetitors={competitors}
        initialBenchmarks={benchmarks}
        initialRuns={runs}
      />
    </div>
  );
}
