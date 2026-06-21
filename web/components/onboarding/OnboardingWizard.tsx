"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { fmtCompact } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ChannelAvatar } from "@/components/dashboard/ChannelAvatar";
import { createChannelsAndSync } from "@/app/onboarding/actions";
import type { ResolvedChannel } from "@/lib/youtube";
import {
  IconSearch,
  IconSpinner,
  IconCheck,
  IconAlert,
  IconPlus,
  IconX,
  IconChevronRight,
  IconYouTube,
  IconTarget,
} from "@/components/ui/Icons";

const NICHES = [
  "Tech reviews", "Gaming", "Education", "Finance", "Fitness",
  "Cooking", "Beauty", "Vlogs", "Music", "Comedy", "DIY", "Travel",
];

const STEPS = ["Channel", "Niche", "Competitors", "Launch"];

async function resolve(input: string): Promise<{ channel?: ResolvedChannel; error?: string }> {
  const res = await fetch("/api/channels/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input }),
  });
  const data = (await res.json().catch(() => ({}))) as { channel?: ResolvedChannel; error?: string };
  if (!res.ok) return { error: data.error ?? "Could not resolve that channel." };
  return { channel: data.channel };
}

export function OnboardingWizard() {
  const [step, setStep] = useState(0);

  // step 0 — own channel
  const [ownInput, setOwnInput] = useState("");
  const [own, setOwn] = useState<ResolvedChannel | null>(null);
  const [ownBusy, setOwnBusy] = useState(false);
  const [ownErr, setOwnErr] = useState<string | null>(null);

  // step 1 — niche
  const [niche, setNiche] = useState("");

  // step 2 — competitors
  const [compInput, setCompInput] = useState("");
  const [competitors, setCompetitors] = useState<ResolvedChannel[]>([]);
  const [compBusy, setCompBusy] = useState(false);
  const [compErr, setCompErr] = useState<string | null>(null);

  // step 3 — launch
  const [launching, setLaunching] = useState(false);
  const [launchErr, setLaunchErr] = useState<string | null>(null);

  async function findOwn() {
    if (!ownInput.trim()) return;
    setOwnBusy(true);
    setOwnErr(null);
    const { channel, error } = await resolve(ownInput);
    setOwnBusy(false);
    if (error) setOwnErr(error);
    else setOwn(channel ?? null);
  }

  async function addCompetitor() {
    if (!compInput.trim() || competitors.length >= 3) return;
    setCompBusy(true);
    setCompErr(null);
    const { channel, error } = await resolve(compInput);
    setCompBusy(false);
    if (error) return setCompErr(error);
    if (!channel) return;
    if (channel.yt_channel_id === own?.yt_channel_id) return setCompErr("That's your own channel.");
    if (competitors.some((c) => c.yt_channel_id === channel.yt_channel_id))
      return setCompErr("Already added.");
    setCompetitors((c) => [...c, channel]);
    setCompInput("");
  }

  async function launch() {
    if (!own) return;
    setLaunching(true);
    setLaunchErr(null);
    const res = await createChannelsAndSync({ own, niche, competitors });
    if (res?.error) {
      setLaunchErr(res.error);
      setLaunching(false);
    }
    // success → the action redirects to /dashboard
  }

  return (
    <div className="w-full max-w-xl">
      <Stepper step={step} />

      <div className="mt-7 rounded-2xl border border-line bg-surface/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur sm:p-8">
        {/* STEP 0 — channel */}
        {step === 0 && (
          <div className="animate-fade">
            <StepTitle
              eyebrow="Step 1"
              title="Connect your channel"
              subtitle="Paste your channel URL or @handle. We read public data only — no sign-in to YouTube."
            />
            <div className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  value={ownInput}
                  onChange={(e) => setOwnInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && findOwn()}
                  placeholder="youtube.com/@mkbhd  or  @mkbhd"
                  className="onb-input pl-9"
                />
              </div>
              <Button onClick={findOwn} disabled={ownBusy || !ownInput.trim()}>
                {ownBusy ? <IconSpinner size={18} /> : "Find"}
              </Button>
            </div>

            {ownErr && <ErrorNote>{ownErr}</ErrorNote>}
            {own && (
              <div className="mt-4">
                <ChannelPreview channel={own} />
              </div>
            )}

            <Nav
              onNext={() => setStep(1)}
              nextDisabled={!own}
              nextLabel="Continue"
            />
          </div>
        )}

        {/* STEP 1 — niche */}
        {step === 1 && (
          <div className="animate-fade">
            <StepTitle
              eyebrow="Step 2"
              title="Declare your niche"
              subtitle="This focuses the trend and forecast agents. Pick one or write your own."
            />
            <input
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Consumer tech reviews"
              className="onb-input mt-5"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {NICHES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNiche(n)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-[13px] transition-colors",
                    niche === n
                      ? "border-accent/40 bg-accent-soft text-accent"
                      : "border-line text-muted hover:border-line-strong hover:text-ink"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
            <Nav onBack={() => setStep(0)} onNext={() => setStep(2)} nextDisabled={!niche.trim()} />
          </div>
        )}

        {/* STEP 2 — competitors */}
        {step === 2 && (
          <div className="animate-fade">
            <StepTitle
              eyebrow="Step 3"
              title="Add competitors"
              subtitle="Up to three channels to benchmark against. You can skip and add them later."
            />
            <div className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <IconTarget size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  value={compInput}
                  onChange={(e) => setCompInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addCompetitor()}
                  placeholder="Competitor URL or @handle"
                  disabled={competitors.length >= 3}
                  className="onb-input pl-9"
                />
              </div>
              <Button
                variant="secondary"
                onClick={addCompetitor}
                disabled={compBusy || !compInput.trim() || competitors.length >= 3}
              >
                {compBusy ? <IconSpinner size={18} /> : <IconPlus size={18} />}
                Add
              </Button>
            </div>
            {compErr && <ErrorNote>{compErr}</ErrorNote>}

            <div className="mt-4 space-y-2">
              {competitors.map((c) => (
                <div
                  key={c.yt_channel_id}
                  className="flex items-center gap-3 rounded-xl border border-line bg-raised/40 px-3 py-2"
                >
                  <ChannelAvatar url={c.thumbnail_url} title={c.title} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{c.title}</p>
                    <p className="num text-[11px] text-faint">{fmtCompact(c.subscriber_count)} subs</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompetitors((x) => x.filter((y) => y.yt_channel_id !== c.yt_channel_id))}
                    className="text-faint hover:text-negative"
                    aria-label="Remove"
                  >
                    <IconX size={16} />
                  </button>
                </div>
              ))}
              {competitors.length === 0 && (
                <p className="num py-2 text-center text-[12px] text-faint">No competitors added yet</p>
              )}
            </div>
            <Nav
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
              nextLabel={competitors.length ? "Continue" : "Skip for now"}
            />
          </div>
        )}

        {/* STEP 3 — launch */}
        {step === 3 && own && (
          <div className="animate-fade">
            <StepTitle
              eyebrow="Step 4"
              title="Launch your console"
              subtitle="We'll save everything and run the first sync to pull videos, metrics and comments."
            />
            <div className="mt-5 space-y-3">
              <ReviewRow label="Channel">
                <span className="flex items-center gap-2">
                  <ChannelAvatar url={own.thumbnail_url} title={own.title} size={24} />
                  <span className="text-ink">{own.title}</span>
                </span>
              </ReviewRow>
              <ReviewRow label="Niche">
                <span className="text-ink">{niche.trim() || "—"}</span>
              </ReviewRow>
              <ReviewRow label="Competitors">
                <span className="num text-ink">{competitors.length} tracked</span>
              </ReviewRow>
            </div>

            {launchErr && <ErrorNote>{launchErr}</ErrorNote>}

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep(2)} disabled={launching}>
                Back
              </Button>
              <Button size="lg" onClick={launch} disabled={launching}>
                {launching ? <IconSpinner size={18} /> : <IconYouTube size={18} />}
                {launching ? "Launching…" : "Launch & sync"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .onb-input {
          width: 100%;
          height: 2.75rem;
          border-radius: 0.75rem;
          border: 1px solid var(--line-strong);
          background: var(--canvas);
          padding: 0 0.875rem;
          font-size: 14px;
          color: var(--ink);
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .onb-input::placeholder { color: var(--faint); }
        .onb-input:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-soft);
        }
        .onb-input:disabled { opacity: 0.5; }
      `}</style>
    </div>
  );
}

/* ── sub-components ────────────────────────────────────────────── */
function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2">
      {STEPS.map((label, i) => (
        <div key={label} className="flex flex-1 items-center gap-2">
          <div
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors",
              i < step && "border-accent bg-accent text-[color:var(--accent-ink)]",
              i === step && "border-accent text-accent",
              i > step && "border-line text-faint"
            )}
          >
            {i < step ? <IconCheck size={13} /> : i + 1}
          </div>
          <span className={cn("hidden text-[12px] sm:block", i === step ? "text-ink" : "text-faint")}>
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <div className={cn("h-px flex-1", i < step ? "bg-accent/50" : "bg-line")} />
          )}
        </div>
      ))}
    </div>
  );
}

function StepTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div>
      <span className="num text-[11px] uppercase tracking-[0.18em] text-accent">{eyebrow}</span>
      <h2 className="font-display mt-1.5 text-xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{subtitle}</p>
    </div>
  );
}

function Nav({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continue",
}: {
  onBack?: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="mt-7 flex items-center justify-between">
      {onBack ? (
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      ) : (
        <span />
      )}
      <Button onClick={onNext} disabled={nextDisabled}>
        {nextLabel}
        <IconChevronRight size={16} />
      </Button>
    </div>
  );
}

function ChannelPreview({ channel }: { channel: ResolvedChannel }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-accent/30 bg-accent-soft/40 p-4">
      <ChannelAvatar url={channel.thumbnail_url} title={channel.title} size={48} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[15px] font-semibold text-ink">{channel.title}</p>
        {channel.handle && <p className="num text-[12px] text-muted">{channel.handle}</p>}
      </div>
      <div className="flex gap-4 text-right">
        <Stat label="SUBS" value={fmtCompact(channel.subscriber_count)} />
        <Stat label="VIDEOS" value={fmtCompact(channel.video_count)} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="num text-[15px] font-semibold text-ink">{value}</p>
      <p className="num text-[9px] tracking-widest text-faint">{label}</p>
    </div>
  );
}

function ReviewRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-line bg-raised/40 px-4 py-3 text-[13px]">
      <span className="text-faint">{label}</span>
      {children}
    </div>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 flex items-start gap-2 rounded-lg border border-[color:var(--negative)]/30 bg-[color:var(--negative)]/10 px-3 py-2 text-[12px] text-negative">
      <IconAlert size={14} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
