import Link from "next/link";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconChevronRight, IconArrowUp } from "@/components/ui/Icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-full lg:grid-cols-2">
      {/* Left: the form */}
      <div className="relative flex flex-col px-6 py-8 sm:px-12">
        <div className="bg-grid bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-40 lg:hidden" />
        <header className="flex items-center justify-between">
          <Brand />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm animate-rise">{children}</div>
        </div>
        <footer className="num text-center text-[11px] text-faint">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-muted">
            <IconChevronRight size={12} className="rotate-180" />
            Back to home
          </Link>
        </footer>
      </div>

      {/* Right: branded console panel */}
      <div className="relative hidden overflow-hidden border-l border-line bg-surface lg:block">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-20 top-0 h-96 w-96 rounded-full bg-accent-soft blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-14">
          <p className="num text-[11px] uppercase tracking-[0.22em] text-accent">The creator console</p>
          <h2 className="font-display mt-4 max-w-md text-balance text-4xl font-semibold leading-tight tracking-tight text-ink">
            Stop guessing what to post next.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
            Seven AI agents read your channel and your competitors, then tell you what is working,
            what is rising, and what to make next.
          </p>

          {/* mini stat strip */}
          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {[
              { k: "AGENTS", v: "7" },
              { k: "DATA SOURCE", v: "YT" },
              { k: "OAUTH", v: "NONE" },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-line bg-canvas/60 p-4">
                <p className="num text-2xl font-semibold text-ink">{s.v}</p>
                <p className="num mt-1 text-[10px] tracking-widest text-faint">{s.k}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 inline-flex max-w-md items-center gap-2 rounded-xl border border-line bg-canvas/60 px-4 py-3">
            <span className="inline-flex items-center gap-0.5 text-[12px] text-positive">
              <IconArrowUp size={13} />
              <span className="num">+11.4%</span>
            </span>
            <span className="text-[13px] text-muted">views this period, with a forecast for next.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
