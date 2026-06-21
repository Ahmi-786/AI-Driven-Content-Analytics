"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthState } from "./actions";
import { Button } from "@/components/ui/Button";
import { IconAlert, IconCheck, IconSpinner } from "@/components/ui/Icons";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const action = mode === "login" ? login : signup;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-[color:var(--negative)]/30 bg-[color:var(--negative)]/10 px-3.5 py-3 text-[13px] text-negative">
          <IconAlert size={16} className="mt-0.5 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}
      {state.notice && (
        <div className="flex items-start gap-2 rounded-xl border border-[color:var(--positive)]/30 bg-[color:var(--positive)]/10 px-3.5 py-3 text-[13px] text-positive">
          <IconCheck size={16} className="mt-0.5 shrink-0" />
          <span>{state.notice}</span>
        </div>
      )}

      <Field label="Email" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@channel.com"
          className="auth-input"
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        hint={mode === "signup" ? "At least 8 characters" : undefined}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={mode === "signup" ? 8 : undefined}
          placeholder="••••••••"
          className="auth-input"
        />
      </Field>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <IconSpinner size={18} />}
        {mode === "login" ? "Sign in" : "Create account"}
      </Button>

      <p className="pt-1 text-center text-[13px] text-muted">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/signup" className="font-medium text-accent hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-accent hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>

      <style>{`
        .auth-input {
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
        .auth-input::placeholder { color: var(--faint); }
        .auth-input:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-soft);
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {hint && <span className="text-[11px] text-faint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
