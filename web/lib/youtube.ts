// Server-only YouTube Data API v3 helpers. Used by the onboarding resolve
// route to turn a pasted URL / @handle / channel id into a channel preview.
// Reads YOUTUBE_API_KEY (never NEXT_PUBLIC) — must run on the server only.

export interface ResolvedChannel {
  yt_channel_id: string;
  handle: string | null;
  title: string;
  description: string;
  thumbnail_url: string | null;
  subscriber_count: number | null;
  video_count: number | null;
  view_count: number | null;
}

type ChannelQuery =
  | { kind: "id"; value: string }
  | { kind: "handle"; value: string }
  | { kind: "username"; value: string };

/** Parse many shapes of channel reference into a structured query. */
export function parseChannelInput(raw: string): ChannelQuery | null {
  const input = raw.trim();
  if (!input) return null;

  // Raw channel id (UC… 24 chars)
  if (/^UC[\w-]{20,}$/.test(input)) return { kind: "id", value: input };

  // Bare @handle
  if (input.startsWith("@")) return { kind: "handle", value: input.replace(/^@/, "") };

  // URL forms
  try {
    const url = new URL(input.includes("://") ? input : `https://${input}`);
    const parts = url.pathname.split("/").filter(Boolean);

    // /channel/UC...
    const chIdx = parts.indexOf("channel");
    if (chIdx >= 0 && parts[chIdx + 1]) return { kind: "id", value: parts[chIdx + 1] };

    // /@handle
    const at = parts.find((p) => p.startsWith("@"));
    if (at) return { kind: "handle", value: at.replace(/^@/, "") };

    // /user/name (legacy)
    const userIdx = parts.indexOf("user");
    if (userIdx >= 0 && parts[userIdx + 1]) return { kind: "username", value: parts[userIdx + 1] };

    // /c/name (legacy custom) — best-effort as a handle lookup
    const cIdx = parts.indexOf("c");
    if (cIdx >= 0 && parts[cIdx + 1]) return { kind: "handle", value: parts[cIdx + 1] };
  } catch {
    // not a URL — fall through to treat as a handle
  }

  // Fallback: treat as a handle
  return { kind: "handle", value: input };
}

function toInt(v: string | undefined): number | null {
  if (v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Resolve a channel reference to its public metadata, or null if not found. */
export async function resolveChannel(raw: string): Promise<ResolvedChannel | null> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not configured");

  const query = parseChannelInput(raw);
  if (!query) return null;

  const url = new URL("https://www.googleapis.com/youtube/v3/channels");
  url.searchParams.set("part", "snippet,statistics");
  url.searchParams.set("key", apiKey);
  if (query.kind === "id") url.searchParams.set("id", query.value);
  else if (query.kind === "handle") url.searchParams.set("forHandle", query.value);
  else url.searchParams.set("forUsername", query.value);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`YouTube API error ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    items?: Array<{
      id: string;
      snippet?: {
        title?: string;
        description?: string;
        customUrl?: string;
        thumbnails?: { high?: { url?: string }; medium?: { url?: string }; default?: { url?: string } };
      };
      statistics?: { subscriberCount?: string; videoCount?: string; viewCount?: string };
    }>;
  };

  const item = data.items?.[0];
  if (!item) return null;

  const thumb =
    item.snippet?.thumbnails?.high?.url ??
    item.snippet?.thumbnails?.medium?.url ??
    item.snippet?.thumbnails?.default?.url ??
    null;

  return {
    yt_channel_id: item.id,
    handle: item.snippet?.customUrl ?? null,
    title: item.snippet?.title ?? "Untitled channel",
    description: item.snippet?.description ?? "",
    thumbnail_url: thumb,
    subscriber_count: toInt(item.statistics?.subscriberCount),
    video_count: toInt(item.statistics?.videoCount),
    view_count: toInt(item.statistics?.viewCount),
  };
}
