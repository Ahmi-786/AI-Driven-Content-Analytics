"use client";

import { useRealtimeRows } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { Donut } from "@/components/charts/Charts";
import { fmtRelative } from "@/lib/format";
import { asStringList } from "@/lib/safe";
import { IconAudience } from "@/components/ui/Icons";
import type { SentimentSummary } from "@/lib/types";

export function SentimentResult({
  channelId,
  initial,
}: {
  channelId: string;
  initial: SentimentSummary[];
}) {
  const all = useRealtimeRows<SentimentSummary>("sentiment_summaries", channelId, initial, 10);
  const summary = all.find((s) => s.video_id === null) ?? null;

  if (!summary) {
    return (
      <EmptyState
        icon={<IconAudience size={20} />}
        title="No sentiment read yet"
        description="Run the sentiment agent to classify your audience's comments and surface themes, praise and pain points."
      />
    );
  }

  const r = summary.result;
  const d = (r.distribution && typeof r.distribution === "object" ? r.distribution : {}) as Partial<
    Record<"positive" | "neutral" | "negative", number>
  >;
  const dist = {
    positive: Number(d.positive) || 0,
    neutral: Number(d.neutral) || 0,
    negative: Number(d.negative) || 0,
  };
  const total = dist.positive + dist.neutral + dist.negative;
  const positivePct = total ? Math.round((dist.positive / total) * 100) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <CardHeader title="Distribution" subtitle={`Updated ${fmtRelative(summary.created_at)}`} />
        <div className="px-5 pb-5 pt-1">
          <Donut
            height={190}
            centerLabel="positive"
            centerValue={`${positivePct}%`}
            data={[
              { name: "Positive", value: dist.positive, color: "var(--positive)" },
              { name: "Neutral", value: dist.neutral, color: "var(--neutral)" },
              { name: "Negative", value: dist.negative, color: "var(--negative)" },
            ]}
          />
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader title="What your audience is saying" />
        <div className="space-y-4 px-5 pb-5 pt-3">
          <p className="text-[14px] leading-relaxed text-muted">{r.summary}</p>
          <TagSection title="Themes" tone="neutral" items={r.themes} />
          <TagSection title="Praised" tone="positive" items={r.praised} />
          <TagSection title="Pain points" tone="negative" items={r.pain_points} />
        </div>
      </Card>
    </div>
  );
}

function TagSection({
  title,
  items,
  tone,
}: {
  title: string;
  items: unknown;
  tone: "positive" | "negative" | "neutral";
}) {
  const list = asStringList(items);
  if (!list.length) return null;
  return (
    <div>
      <p className="num mb-2 text-[10px] uppercase tracking-[0.16em] text-faint">{title}</p>
      <div className="flex flex-wrap gap-2">
        {list.map((t, i) => (
          <Badge key={i} tone={tone}>
            {t}
          </Badge>
        ))}
      </div>
    </div>
  );
}
