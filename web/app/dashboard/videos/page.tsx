import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireActiveChannel, getVideos, getLatestMetrics } from "@/lib/supabase/queries";
import { fmtCompact, fmtPct, fmtDate, fmtDuration } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Card, EmptyState } from "@/components/ui/primitives";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { IconVideos, IconExternal, IconRefresh } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Videos" };

export default async function VideosPage() {
  const { channel } = await requireActiveChannel();
  const videos = await getVideos(channel.id, 50);
  const metrics = await getLatestMetrics(videos.map((v) => v.id));

  const rows = videos
    .map((v) => ({ v, m: metrics.get(v.id) }))
    .sort((a, b) => (b.m?.views ?? 0) - (a.m?.views ?? 0));

  return (
    <div>
      <PageHeader
        eyebrow="Library"
        title="Videos"
        description="Every tracked upload with its latest metrics. Sorted by views."
        actions={
          <AgentRunButton agent="channel_sync" channelId={channel.id} icon={false} variant="secondary" size="sm">
            <IconRefresh size={15} />
            Re-sync
          </AgentRunButton>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={<IconVideos size={20} />}
          title="No videos yet"
          description="Run a channel sync to pull this channel's recent uploads and their metrics."
          action={
            <AgentRunButton agent="channel_sync" channelId={channel.id} icon={false}>
              Sync channel
            </AgentRunButton>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          {/* header */}
          <div className="hidden grid-cols-[1fr_repeat(4,88px)_40px] gap-3 border-b border-line px-4 py-2.5 sm:grid">
            {["Video", "Views", "Likes", "Comments", "Engage", ""].map((h, i) => (
              <span
                key={h + i}
                className={`num text-[10px] uppercase tracking-widest text-faint ${i === 0 ? "" : "text-right"}`}
              >
                {h}
              </span>
            ))}
          </div>
          <ul className="divide-y divide-line">
            {rows.map(({ v, m }) => (
              <li
                key={v.id}
                className="grid grid-cols-1 items-center gap-3 px-4 py-3 transition-colors hover:bg-raised/40 sm:grid-cols-[1fr_repeat(4,88px)_40px]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-11 w-[76px] shrink-0 overflow-hidden rounded-md border border-line bg-raised">
                    {v.thumbnail_url && (
                      <Image src={v.thumbnail_url} alt="" fill className="object-cover" sizes="76px" />
                    )}
                    {v.duration_seconds != null && (
                      <span className="num absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[9px] text-white">
                        {fmtDuration(v.duration_seconds)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-ink">{v.title}</p>
                    <p className="num text-[11px] text-faint">{fmtDate(v.published_at)}</p>
                  </div>
                </div>
                <Metric value={fmtCompact(m?.views)} />
                <Metric value={fmtCompact(m?.likes)} />
                <Metric value={fmtCompact(m?.comments)} />
                <Metric value={fmtPct(m?.engagement_rate)} accent />
                <Link
                  href={`https://youtube.com/watch?v=${v.yt_video_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden justify-self-end text-faint transition-colors hover:text-accent sm:block"
                  aria-label="Open on YouTube"
                >
                  <IconExternal size={15} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Metric({ value, accent }: { value: string; accent?: boolean }) {
  return (
    <span
      className={`num text-right text-[13px] ${accent ? "text-accent" : "text-ink"} max-sm:text-left`}
    >
      {value}
    </span>
  );
}
