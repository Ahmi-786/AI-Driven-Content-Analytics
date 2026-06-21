import type { Metadata } from "next";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = { title: "Get started" };

export default function OnboardingPage() {
  return (
    <div className="relative flex min-h-full flex-col">
      <div className="bg-grid bg-grid-fade pointer-events-none absolute inset-0 -z-10 opacity-40" />
      <header className="flex items-center justify-between px-6 py-5">
        <Brand />
        <ThemeToggle />
      </header>
      <div className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="w-full animate-rise">
          <div className="mx-auto mb-8 max-w-xl text-center">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              Set up your console
            </h1>
            <p className="mt-2 text-[14px] text-muted">
              Four quick steps and your first sync is on its way.
            </p>
          </div>
          <div className="flex justify-center">
            <OnboardingWizard />
          </div>
        </div>
      </div>
    </div>
  );
}
