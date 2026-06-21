import { signOut } from "@/app/(auth)/actions";
import type { Channel } from "@/lib/types";
import { fmtRelative } from "@/lib/format";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChannelAvatar } from "@/components/dashboard/ChannelAvatar";
import { AgentRunButton } from "@/components/agents/AgentRunButton";
import { IconClock, IconLogout, IconRefresh } from "@/components/ui/Icons";

export function Topbar({ channel }: { channel: Channel }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/70 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <ChannelAvatar url={channel.thumbnail_url} title={channel.title} size={36} />
        <div className="min-w-0">
          <p className="truncate font-display text-[15px] font-semibold leading-tight tracking-tight text-ink">
            {channel.title ?? "Untitled channel"}
          </p>
          <p className="num flex items-center gap-1 truncate text-[11px] text-faint">
            <IconClock size={11} />
            synced {fmtRelative(channel.last_synced_at)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <AgentRunButton
          agent="channel_sync"
          channelId={channel.id}
          variant="secondary"
          size="sm"
          icon={false}
          className="hidden sm:inline-flex"
        >
          <IconRefresh size={15} />
          Sync
        </AgentRunButton>
        <ThemeToggle />
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Sign out"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-negative"
          >
            <IconLogout size={18} />
          </button>
        </form>
      </div>
    </header>
  );
}
