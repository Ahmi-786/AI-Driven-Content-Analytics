import type { Metadata } from "next";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Create your console</h1>
      <p className="mt-1.5 mb-7 text-[14px] text-muted">
        Start free. Connect a channel and run your first sync in a minute.
      </p>
      <AuthForm mode="signup" />
    </div>
  );
}
