"use client";

import { useRealtimeRows } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { MiniBars } from "@/components/charts/Charts";
import { fmtCompact, fmtRelative } from "@/lib/format";
import { IconTrends } from "@/components/ui/Icons";
import type { KeywordTrend } from "@/lib/types";

const momentumTone = { rising: "positive", steady: "neutral", cooling: "negative" } as const;

export function TrendResult({ channelId, initial }: { channelId: string; initial: KeywordTrend[] }) {
  const all = useRealtimeRows<KeywordTrend>("keyword_trends", channelId, initial, 10);
  const trend = all[0] ?? null;

  if (!trend) {
    return (
      <EmptyState
        icon={<IconTrends size={20} />}
        title="No trend scan yet"
        description="Run the trend agent to surface rising keywords and topic opportunities in your niche, scored for momentum and competition."
      />
    );
  }

  const keywords = (Array.isArray(trend.result.keywords) ? trend.result.keywords : [])
    .slice()
    .sort((a, b) => b.opportunity_score - a.opportunity_score);
  const chartData = keywords.slice(0, 8).map((k) => ({ label: k.keyword, value: k.opportunity_score }));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Opportunity scores"
            subtitle={`Scanned ${fmtRelative(trend.created_at)} · niche: ${trend.niche}`}
            icon={<IconTrends size={18} />}
          />
          <div className="px-4 pb-5 pt-2">
            <MiniBars data={chartData} height={Math.max(180, chartData.length * 30)} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Insights" />
          <div className="px-5 pb-5 pt-3">
            <p className="text-[14px] leading-relaxed text-muted">{trend.result.insights}</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Keywords" subtitle="Ranked by opportunity" />
        <ul className="divide-y divide-line">
          {keywords.map((k) => (
            <li key={k.keyword} className="px-5 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-medium text-ink">{k.keyword}</span>
                    <Badge tone={momentumTone[k.momentum]}>{k.momentum}</Badge>
                  </div>
                  {k.sample_titles?.length > 0 && (
                    <p className="mt-1 truncate text-[12px] text-faint">e.g. {k.sample_titles[0]}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-5 text-right">
                  <Stat label="AVG VIEWS" value={fmtCompact(k.avg_views)} />
                  <Stat label="COMP" value={k.competition} />
                  <div>
                    <p className="num text-lg font-semibold text-accent">{k.opportunity_score}</p>
                    <p className="num text-[9px] tracking-widest text-faint">SCORE</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="hidden sm:block">
      <p className="num text-[13px] text-ink">{value}</p>
      <p className="num text-[9px] tracking-widest text-faint">{label}</p>
    </div>
  );
}
