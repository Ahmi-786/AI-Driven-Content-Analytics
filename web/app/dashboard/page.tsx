import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  requireActiveChannel,
  getVideos,
  getLatestMetrics,
  getViewsSeries,
  getRecentRuns,
  getLatestSentiment,
  getLatestTrend,
} from "@/lib/supabase/queries";
import { fmtCompact, fmtPct, fmtFull } from "@/lib/format";
import { KpiCard } from "@/components/ui/KpiCard";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { AreaTrend, Donut } from "@/components/charts/Charts";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { buttonStyles } from "@/components/ui/Button";
import {
  IconUsers,
  IconEye,
  IconBolt,
  IconVideos,
  IconTrends,
  IconAudience,
  IconChevronRight,
  IconExternal,
} from "@/components/ui/Icons";
import type { Video, VideoMetric } from "@/lib/types";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { channel } = await requireActiveChannel();
  const videos = await getVideos(channel.id, 60);
  const metrics = await getLatestMetrics(videos.map((v) => v.id));
  const [series, runs, sentiment, trend] = await Promise.all([
    getViewsSeries(channel.id),
    getRecentRuns(channel.id),
    getLatestSentiment(channel.id),
    getLatestTrend(channel.id),
  ]);

  // Channel-wide engagement from the latest snapshot per video.
  let likesPlusComments = 0;
  let viewsSum = 0;
  for (const v of videos) {
    const m = metrics.get(v.id);
    if (!m) continue;
    likesPlusComments += (m.likes ?? 0) + (m.comments ?? 0);
    viewsSum += m.views ?? 0;
  }
  const engagement = viewsSum > 0 ? likesPlusComments / viewsSum : null;

  // Top videos by latest views.
  const ranked = [...videos]
    .map((v) => ({ video: v, metric: metrics.get(v.id) }))
    .filter((r) => r.metric)
    .sort((a, b) => (b.metric!.views ?? 0) - (a.metric!.views ?? 0))
    .slice(0, 5);

  const dist = sentiment?.result.distribution;
  const sentimentTotal = dist ? dist.positive + dist.neutral + dist.negative : 0;
  const positivePct = sentimentTotal ? Math.round((dist!.positive / sentimentTotal) * 100) : 0;

  const neverSynced = !channel.last_synced_at && videos.length === 0;

  return (
    <div className="stagger">
      {/* KPI row */}
      <div style={{ "--i": 0 } as React.CSSProperties} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Subscribers"
          value={fmtCompact(channel.subscriber_count)}
          icon={<IconUsers size={16} />}
        />
        <KpiCard label="Total views" value={fmtCompact(channel.view_count)} icon={<IconEye size={16} />} />
        <KpiCard
          label="Engagement"
          value={engagement !== null ? fmtPct(engagement) : "—"}
          icon={<IconBolt size={16} />}
        />
        <KpiCard
          label="Videos tracked"
          value={fmtFull(videos.length)}
          icon={<IconVideos size={16} />}
        />
      </div>

      {neverSynced && (
        <div style={{ "--i": 1 } as React.CSSProperties} className="mt-4">
          <Card className="flex flex-col items-start justify-between gap-4 border-accent/30 bg-accent-soft p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-[15px] font-semibold text-ink">Run your first sync</p>
              <p className="mt-1 text-[13px] text-muted">
                Pull this channel&apos;s videos, metrics and comments from YouTube to light up the console.
              </p>
            </div>
            <AgentRunButton agent="channel_sync" channelId={channel.id} icon={false}>
              Sync channel now
            </AgentRunButton>
          </Card>
        </div>
      )}

      {/* Trend + activity */}
      <div style={{ "--i": 1 } as React.CSSProperties} className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Views over time"
            subtitle="Summed across tracked videos, per sync snapshot"
            icon={<IconTrends size={18} />}
          />
          <div className="px-3 pb-4 pt-2">
            {series.length > 1 ? (
              <AreaTrend data={series} />
            ) : (
              <EmptyState
                title="Not enough history yet"
                description="The trend builds as the channel syncs over time. Check back after a couple of syncs."
                className="border-0"
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Activity" subtitle="Live agent runs" icon={<IconBolt size={18} />} />
          <div className="pb-2 pt-1">
            <ActivityFeed channelId={channel.id} initial={runs} />
          </div>
        </Card>
      </div>

      {/* Top videos + sentiment + trends */}
      <div style={{ "--i": 2 } as React.CSSProperties} className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Top videos */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Top performing videos"
            subtitle="By latest view count"
            icon={<IconVideos size={18} />}
            action={
              <Link href="/dashboard/videos" className="text-[13px] font-medium text-accent hover:underline">
                All videos
              </Link>
            }
          />
          <div className="px-2 py-2">
            {ranked.length > 0 ? (
              <ul className="space-y-1">
                {ranked.map(({ video, metric }, i) => (
                  <TopVideoRow key={video.id} rank={i + 1} video={video} metric={metric!} />
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No videos yet"
                description="Sync the channel to pull recent uploads and their metrics."
                className="border-0"
              />
            )}
          </div>
        </Card>

        {/* Sentiment pulse */}
        <Card>
          <CardHeader title="Sentiment pulse" subtitle="Latest audience read" icon={<IconAudience size={18} />} />
          <div className="px-5 pb-5 pt-1">
            {dist && sentimentTotal > 0 ? (
              <>
                <Donut
                  height={180}
                  centerLabel="positive"
                  centerValue={`${positivePct}%`}
                  data={[
                    { name: "Positive", value: dist.positive, color: "var(--positive)" },
                    { name: "Neutral", value: dist.neutral, color: "var(--neutral)" },
                    { name: "Negative", value: dist.negative, color: "var(--negative)" },
                  ]}
                />
                <div className="mt-3 flex justify-center gap-4 text-[12px]">
                  <Legend color="var(--positive)" label="Positive" value={dist.positive} />
                  <Legend color="var(--neutral)" label="Neutral" value={dist.neutral} />
                  <Legend color="var(--negative)" label="Negative" value={dist.negative} />
                </div>
              </>
            ) : (
              <EmptyState
                title="No sentiment yet"
                description="Run the sentiment agent to read your audience."
                className="border-0"
                action={
                  <Link href="/dashboard/audience" className={buttonStyles("secondary", "sm")}>
                    Open Audience
                    <IconChevronRight size={15} />
                  </Link>
                }
              />
            )}
          </div>
        </Card>
      </div>

      {/* Latest trends */}
      <div style={{ "--i": 3 } as React.CSSProperties} className="mt-4">
        <Card>
          <CardHeader
            title="Rising in your niche"
            subtitle={channel.niche ? `Niche: ${channel.niche}` : "Latest keyword scan"}
            icon={<IconTrends size={18} />}
            action={
              <Link href="/dashboard/trends" className="text-[13px] font-medium text-accent hover:underline">
                Trend studio
              </Link>
            }
          />
          <div className="px-5 pb-5 pt-3">
            {trend && trend.result.keywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {trend.result.keywords.slice(0, 10).map((k) => (
                  <span
                    key={k.keyword}
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-raised/50 px-3 py-1.5 text-[13px]"
                  >
                    <span className="text-ink">{k.keyword}</span>
                    <Badge tone={k.momentum === "rising" ? "positive" : k.momentum === "cooling" ? "negative" : "neutral"}>
                      {k.opportunity_score}
                    </Badge>
                  </span>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No trend scan yet"
                description="Run the trend agent to surface rising keywords and opportunities in your niche."
                className="border-0"
                action={
                  <Link href="/dashboard/trends" className={buttonStyles("secondary", "sm")}>
                    Open Trends
                    <IconChevronRight size={15} />
                  </Link>
                }
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
      <span className="num text-ink">{value}</span>
    </span>
  );
}

function TopVideoRow({ rank, video, metric }: { rank: number; video: Video; metric: VideoMetric }) {
  return (
    <li className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-raised/50">
      <span className="num w-4 shrink-0 text-center text-[13px] text-faint">{rank}</span>
      <div className="relative h-10 w-[68px] shrink-0 overflow-hidden rounded-md border border-line bg-raised">
        {video.thumbnail_url && (
          <Image src={video.thumbnail_url} alt="" fill className="object-cover" sizes="68px" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink">{video.title}</p>
        <p className="num text-[11px] text-faint">
          {fmtCompact(metric.views)} views · {fmtPct(metric.engagement_rate)} eng
        </p>
      </div>
      <Link
        href={`https://youtube.com/watch?v=${video.yt_video_id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-faint transition-colors hover:text-accent"
        aria-label="Open on YouTube"
      >
        <IconExternal size={15} />
      </Link>
    </li>
  );
}
