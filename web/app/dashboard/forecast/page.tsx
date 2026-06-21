import type { Metadata } from "next";
import { requireActiveChannel, getForecasts, getRecentRuns } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ForecastModule } from "@/components/features/ForecastModule";

export const metadata: Metadata = { title: "Forecast" };

export default async function ForecastPage() {
  const { channel } = await requireActiveChannel();
  const [forecasts, runs] = await Promise.all([
    getForecasts(channel.id),
    getRecentRuns(channel.id, 20),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 03 · Engagement Forecast"
        title="Forecast studio"
        description="Project any idea's view range and engagement before you film it — grounded in your channel's real baselines, never empty hype."
      />
      <ForecastModule channelId={channel.id} initialForecasts={forecasts} initialRuns={runs} />
    </div>
  );
}
