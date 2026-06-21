import type { Metadata } from "next";
import { requireUser, requireActiveChannel, getCompetitors } from "@/lib/supabase/queries";
import { fmtCompact, fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Card, CardHeader } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { ChannelAvatar } from "@/components/dashboard/ChannelAvatar";
import { IconX, IconYouTube } from "@/components/ui/Icons";
import { updateNiche, removeCompetitor } from "./actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user } = await requireUser();
  const { channel } = await requireActiveChannel();
  const competitors = await getCompetitors(channel.id);

  return (
    <div>
      <PageHeader eyebrow="Console" title="Settings" description="Manage your channel, niche and competitors." />

      <div className="space-y-4">
        {/* Channel */}
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <ChannelAvatar url={channel.thumbnail_url} title={channel.title} size={52} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[16px] font-semibold text-ink">{channel.title}</p>
              <p className="num text-[12px] text-muted">
                {channel.handle ?? channel.yt_channel_id} · {fmtCompact(channel.subscriber_count)} subs
              </p>
            </div>
            <a
              href={`https://youtube.com/channel/${channel.yt_channel_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-faint transition-colors hover:text-accent"
              aria-label="Open channel on YouTube"
            >
              <IconYouTube size={20} />
            </a>
          </div>
          <p className="num mt-3 text-[11px] text-faint">
            Connected {fmtDate(channel.created_at)} · last synced{" "}
            {channel.last_synced_at ? fmtDate(channel.last_synced_at) : "never"}
          </p>
        </Card>

        {/* Niche */}
        <Card>
          <CardHeader title="Niche" subtitle="Focuses the trend and forecast agents." />
          <form action={updateNiche} className="flex flex-col gap-3 px-5 pb-5 pt-3 sm:flex-row">
            <input type="hidden" name="channelId" value={channel.id} />
            <input
              name="niche"
              defaultValue={channel.niche ?? ""}
              placeholder="e.g. Consumer tech reviews"
              className="set-input flex-1"
            />
            <Button type="submit" variant="secondary">
              Save niche
            </Button>
          </form>
        </Card>

        {/* Competitors */}
        <Card>
          <CardHeader
            title="Competitors"
            subtitle={`${competitors.length} of 3 tracked`}
            action={
              <a href="/dashboard/competitors" className="text-[13px] font-medium text-accent hover:underline">
                Manage
              </a>
            }
          />
          <div className="px-5 pb-5 pt-2">
            {competitors.length === 0 ? (
              <p className="num py-3 text-[12px] text-faint">No competitors added.</p>
            ) : (
              <ul className="space-y-2">
                {competitors.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-raised/40 px-3 py-2"
                  >
                    <ChannelAvatar url={c.thumbnail_url} title={c.title} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{c.title}</p>
                      <p className="num text-[11px] text-faint">{fmtCompact(c.subscriber_count)} subs</p>
                    </div>
                    <form action={removeCompetitor}>
                      <input type="hidden" name="competitorId" value={c.id} />
                      <button
                        type="submit"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-faint transition-colors hover:text-negative"
                        aria-label={`Remove ${c.title}`}
                      >
                        <IconX size={16} />
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Account */}
        <Card className="p-5">
          <p className="num text-[10px] uppercase tracking-[0.16em] text-faint">Account</p>
          <p className="mt-2 text-[14px] text-ink">{user.email}</p>
        </Card>
      </div>

      <style>{`
        .set-input {
          height: 2.6rem; border-radius: 0.625rem;
          border: 1px solid var(--line-strong); background: var(--canvas);
          padding: 0 0.75rem; font-size: 13px; color: var(--ink);
        }
        .set-input::placeholder { color: var(--faint); }
        .set-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
      `}</style>
    </div>
  );
}
