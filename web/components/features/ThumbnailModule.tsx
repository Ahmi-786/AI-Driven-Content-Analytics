"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeRows } from "@/components/realtime/hooks";
import { Card, CardHeader, EmptyState, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { createThumbnailTest } from "@/app/dashboard/thumbnails/actions";
import { fmtRelative } from "@/lib/format";
import { asStringList } from "@/lib/safe";
import { cn } from "@/lib/cn";
import { IconThumbnails, IconUpload, IconAlert, IconSpinner, IconCheck, IconX } from "@/components/ui/Icons";
import type { ThumbnailTest } from "@/lib/types";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

interface Pick {
  file: File;
  preview: string;
}

export function ThumbnailModule({
  channelId,
  initial,
}: {
  channelId: string;
  initial: ThumbnailTest[];
}) {
  const [title, setTitle] = useState("");
  const [a, setA] = useState<Pick | null>(null);
  const [b, setB] = useState<Pick | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tests = useRealtimeRows<ThumbnailTest>("thumbnail_tests", channelId, initial, 12);

  function choose(setter: (p: Pick | null) => void) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!ACCEPT.includes(file.type)) return setError("Use a JPG, PNG or WEBP image.");
      if (file.size > MAX_BYTES) return setError("Images must be 2 MB or smaller.");
      setError(null);
      setter({ file, preview: URL.createObjectURL(file) });
    };
  }

  async function run() {
    if (!a || !b) return setError("Upload both thumbnail variants.");
    if (!title.trim()) return setError("Add the video title.");
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Session expired — sign in again.");

      const upload = async (file: File) => {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("thumbnails")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw upErr;
        return supabase.storage.from("thumbnails").getPublicUrl(path).data.publicUrl;
      };

      const [variantAUrl, variantBUrl] = await Promise.all([upload(a.file), upload(b.file)]);
      const res = await createThumbnailTest({ channelId, title, variantAUrl, variantBUrl });
      if (res.error) throw new Error(res.error);

      setTitle("");
      setA(null);
      setB(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="num text-[10px] uppercase tracking-[0.16em] text-faint">New A/B test</p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Video title (gives the personas context)"
          className="tb-input mt-3"
        />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Dropzone label="Variant A" pick={a} onPick={choose(setA)} onClear={() => setA(null)} />
          <Dropzone label="Variant B" pick={b} onPick={choose(setB)} onClear={() => setB(null)} />
        </div>
        {error && (
          <p className="mt-3 flex items-center gap-1.5 text-[12px] text-negative">
            <IconAlert size={14} /> {error}
          </p>
        )}
        <div className="mt-4 flex justify-end">
          <Button onClick={run} disabled={busy || !a || !b || !title.trim()}>
            {busy ? <IconSpinner size={18} /> : <IconThumbnails size={18} />}
            {busy ? "Uploading…" : "Run A/B test"}
          </Button>
        </div>
        <style>{`
          .tb-input {
            width: 100%; height: 2.6rem; border-radius: 0.625rem;
            border: 1px solid var(--line-strong); background: var(--canvas);
            padding: 0 0.75rem; font-size: 13px; color: var(--ink);
          }
          .tb-input::placeholder { color: var(--faint); }
          .tb-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
        `}</style>
      </Card>

      {tests.length === 0 ? (
        <EmptyState
          icon={<IconThumbnails size={20} />}
          title="No thumbnail tests yet"
          description="Upload two variants and five audience personas will vote between them with CTR estimates — before you ever publish."
        />
      ) : (
        <div className="space-y-4">
          {tests.map((t) => (
            <TestCard key={t.id} test={t} />
          ))}
        </div>
      )}
    </div>
  );
}

function Dropzone({
  label,
  pick,
  onPick,
  onClear,
}: {
  label: string;
  pick: Pick | null;
  onPick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) {
  return (
    <div>
      <p className="num mb-1.5 text-[10px] uppercase tracking-widest text-faint">{label}</p>
      {pick ? (
        <div className="group relative aspect-video overflow-hidden rounded-xl border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pick.preview} alt={label} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={onClear}
            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-black/70 text-white"
            aria-label="Remove"
          >
            <IconX size={14} />
          </button>
        </div>
      ) : (
        <label className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong text-faint transition-colors hover:border-accent hover:text-accent">
          <IconUpload size={20} />
          <span className="text-[12px]">Upload image</span>
          <input type="file" accept={ACCEPT.join(",")} onChange={onPick} className="hidden" />
        </label>
      )}
    </div>
  );
}

function TestCard({ test }: { test: ThumbnailTest }) {
  const r = test.result;
  const done = test.status === "done" && r;
  return (
    <Card>
      <CardHeader
        title={test.title}
        subtitle={fmtRelative(test.created_at)}
        action={
          <Badge tone={test.status === "done" ? "positive" : test.status === "failed" ? "negative" : "accent"}>
            {test.status === "pending" ? (
              <span className="inline-flex items-center gap-1">
                <IconSpinner size={11} /> analyzing
              </span>
            ) : (
              test.status
            )}
          </Badge>
        }
      />
      <div className="grid gap-4 px-5 pb-5 pt-3 lg:grid-cols-[1fr_1fr]">
        <div className="grid grid-cols-2 gap-3">
          <Variant url={test.variant_a_url} label="A" win={done ? r!.winner === "A" : false} ctr={done ? r!.ctr_estimate_a : null} />
          <Variant url={test.variant_b_url} label="B" win={done ? r!.winner === "B" : false} ctr={done ? r!.ctr_estimate_b : null} />
        </div>
        <div>
          {done ? (
            <div className="space-y-3">
              <p className="text-[13px] leading-relaxed text-muted">{r!.reasoning}</p>
              <div>
                <p className="num mb-1.5 text-[10px] uppercase tracking-widest text-faint">Persona votes</p>
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(r!.persona_votes) ? r!.persona_votes : []).map((v, i) => (
                    <Badge key={i} tone={v.vote === "A" ? "accent" : "neutral"}>
                      {v.persona}: {v.vote}
                    </Badge>
                  ))}
                </div>
              </div>
              {asStringList(r!.improvements).length > 0 && (
                <div>
                  <p className="num mb-1.5 text-[10px] uppercase tracking-widest text-faint">Improvements</p>
                  <ul className="space-y-1">
                    {asStringList(r!.improvements).map((it, i) => (
                      <li key={i} className="flex gap-2 text-[13px] text-muted">
                        <IconCheck size={14} className="mt-0.5 shrink-0 text-accent" />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="num text-[12px] text-faint">
              {test.status === "failed" ? "This test failed — try again." : "Personas are voting…"}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function Variant({
  url,
  label,
  win,
  ctr,
}: {
  url: string;
  label: string;
  win: boolean;
  ctr: number | null;
}) {
  return (
    <div className={cn("overflow-hidden rounded-xl border", win ? "border-accent ring-accent" : "border-line")}>
      <div className="relative aspect-video">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={`Variant ${label}`} className="h-full w-full object-cover" />
        {win && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-[color:var(--accent-ink)]">
            WINNER
          </span>
        )}
      </div>
      <div className="flex items-center justify-between px-2.5 py-1.5">
        <span className="num text-[11px] text-faint">VARIANT {label}</span>
        {ctr !== null && <span className="num text-[12px] font-medium text-ink">{ctr.toFixed(1)}% CTR</span>}
      </div>
    </div>
  );
}
