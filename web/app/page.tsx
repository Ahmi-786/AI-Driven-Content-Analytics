import Link from "next/link";
import type { Metadata } from "next";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { buttonStyles } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/primitives";
import {
  IconReports,
  IconTrends,
  IconForecast,
  IconScripts,
  IconAudience,
  IconThumbnails,
  IconCompetitors,
  IconArrowUp,
  IconSparkle,
  IconChevronRight,
} from "@/components/ui/Icons";

export const metadata: Metadata = {
  description:
    "CreatorLens turns public YouTube data into forecasts, trends, sentiment, scripts, thumbnail tests and competitor benchmarks — a strategy console for creators.",
};

const capabilities = [
  { icon: IconReports, title: "Performance Reports", body: "Period KPIs, wins and losses, written up as a narrative you can act on." },
  { icon: IconTrends, title: "Keyword Trends", body: "Rising topics in your niche scored by momentum, competition and opportunity." },
  { icon: IconForecast, title: "Engagement Forecasts", body: "A view range and confidence for any idea, grounded in your real baselines." },
  { icon: IconScripts, title: "Script Studio", body: "Titles, hooks and a retention-tuned outline generated in your channel's voice." },
  { icon: IconAudience, title: "Sentiment Analysis", body: "Every comment classified, with themes, praise and pain points surfaced." },
  { icon: IconThumbnails, title: "Thumbnail A/B Lab", body: "Five audience personas vote between two thumbnails before you ever publish." },
  { icon: IconCompetitors, title: "Competitor Benchmarks", body: "Stack up against any channel and find the content gaps you can win." },
];

export default function Home() {
  return (
    <div className="relative flex min-h-full flex-col overflow-hidden">
      {/* Atmospheric grid backdrop */}
      <div className="bg-grid bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-60" />

      {/* ── Nav ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonStyles("ghost", "sm", "hidden sm:inline-flex")}>
              Sign in
            </Link>
            <Link href="/signup" className={buttonStyles("primary", "sm")}>
              Start free
            </Link>
            <ThemeToggle className="ml-1" />
          </div>
        </nav>
      </header>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-20 pb-16 sm:pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="stagger">
            <div style={{ "--i": 0 } as React.CSSProperties}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1">
                <IconSparkle size={14} className="text-accent" />
                <Eyebrow>AI content analytics · for YouTube creators</Eyebrow>
              </span>
            </div>
            <h1
              style={{ "--i": 1 } as React.CSSProperties}
              className="font-display mt-6 text-balance text-5xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-6xl"
            >
              Read the <span className="text-accent">signal</span> in your channel.
            </h1>
            <p
              style={{ "--i": 2 } as React.CSSProperties}
              className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted"
            >
              CreatorLens ingests public YouTube data — yours and your competitors&apos; — and runs
              seven AI agents over it. Forecasts, trends, sentiment, scripts and thumbnail tests, in
              one studio console.
            </p>
            <div style={{ "--i": 3 } as React.CSSProperties} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/signup" className={buttonStyles("primary", "lg")}>
                Open your console
                <IconChevronRight size={18} />
              </Link>
              <Link href="/login" className={buttonStyles("secondary", "lg")}>
                Sign in
              </Link>
            </div>
            <p style={{ "--i": 4 } as React.CSSProperties} className="num mt-5 text-[12px] tracking-wide text-faint">
              Public data only · No channel OAuth required · Free to start
            </p>
          </div>

          {/* Console preview */}
          <div className="animate-rise" style={{ animationDelay: "240ms" }}>
            <ConsolePreview />
          </div>
        </div>
      </section>

      {/* ── Capabilities ────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <Eyebrow>Seven agents, one console</Eyebrow>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink">
              Everything a channel strategist would do — automated.
            </h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((c, i) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface/70 p-6 transition-colors hover:border-line-strong"
              >
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-accent-soft opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-raised text-accent">
                  <Icon size={22} />
                </div>
                <h3 className="font-display text-[17px] font-semibold tracking-tight text-ink">{c.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{c.body}</p>
                <span className="num mt-4 inline-block text-[11px] tracking-widest text-faint">
                  0{i + 1}
                </span>
              </div>
            );
          })}
          {/* CTA tile */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-accent/30 bg-accent-soft p-6">
            <div>
              <h3 className="font-display text-[17px] font-semibold tracking-tight text-ink">
                Ready when you are.
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Connect a channel and run your first sync in under a minute.
              </p>
            </div>
            <Link href="/signup" className={buttonStyles("primary", "md", "mt-6 self-start")}>
              Get started
              <IconChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Brand size="sm" />
          <p className="num text-[12px] text-faint">
            Built at UMT Lahore · Powered by Gemini, Supabase & n8n
          </p>
        </div>
      </footer>
    </div>
  );
}

/* A faux live console — hand-drawn SVG so the landing stays light. */
function ConsolePreview() {
  return (
    <div className="rounded-3xl border border-line-strong bg-surface/90 p-3 shadow-[var(--shadow-pop)] backdrop-blur">
      <div className="rounded-2xl border border-line bg-canvas/80 p-5">
        {/* window dots */}
        <div className="mb-5 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--negative)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--positive)]/70" />
          <span className="num ml-3 text-[11px] tracking-widest text-faint">OVERVIEW</span>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { k: "SUBS", v: "248K", d: "+3.2%" },
            { k: "VIEWS / 28D", v: "4.1M", d: "+11.4%" },
            { k: "ENGAGE", v: "5.8%", d: "+0.6%" },
          ].map((m) => (
            <div key={m.k} className="rounded-xl border border-line bg-raised/60 p-3">
              <p className="num text-[9px] tracking-widest text-faint">{m.k}</p>
              <p className="num mt-1 text-lg font-semibold text-ink">{m.v}</p>
              <span className="num inline-flex items-center gap-0.5 text-[10px] text-positive">
                <IconArrowUp size={10} />
                {m.d}
              </span>
            </div>
          ))}
        </div>

        {/* Area chart */}
        <div className="mt-3 rounded-xl border border-line bg-raised/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="num text-[10px] tracking-widest text-faint">VIEWS · 28 DAYS</p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-ring" />
              live
            </span>
          </div>
          <svg viewBox="0 0 320 90" className="w-full" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 70 L40 62 L80 66 L120 48 L160 52 L200 34 L240 38 L280 20 L320 14 L320 90 L0 90 Z"
              fill="url(#hero-area)"
            />
            <path
              d="M0 70 L40 62 L80 66 L120 48 L160 52 L200 34 L240 38 L280 20 L320 14"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="320" cy="14" r="3.5" fill="var(--accent)" />
          </svg>
        </div>

        {/* agent row */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-line bg-raised/40 px-4 py-2.5">
          <span className="num text-[11px] text-muted">forecast · &quot;retro tech haul&quot;</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--positive)]/30 bg-[color:var(--positive)]/10 px-2 py-0.5 text-[10px] text-positive">
            <span className="h-1.5 w-1.5 rounded-full bg-positive" />
            succeeded
          </span>
        </div>
      </div>
    </div>
  );
}
