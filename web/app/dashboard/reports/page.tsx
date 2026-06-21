import type { Metadata } from "next";
import { requireActiveChannel, getReports, getRecentRuns } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ReportsModule } from "@/components/features/ReportsModule";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const { channel } = await requireActiveChannel();
  const [reports, runs] = await Promise.all([
    getReports(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 01 · Performance Reports"
        title="Reports"
        description="A period report compiled and written for you — KPIs with deltas, wins and losses, highlights and a narrative. Also emailed weekly."
      />
      <ReportsModule channelId={channel.id} initialReports={reports} initialRuns={runs} />
    </div>
  );
}
