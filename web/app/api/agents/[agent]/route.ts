import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AGENTS, isAgentName } from "@/lib/agents";
import { fireAgentWebhook } from "@/lib/n8n";

/* POST /api/agents/[agent]
   1. Validate the Supabase session + that the channel belongs to the user.
   2. Insert an agent_runs row (status "queued").
   3. Fire the matching n8n webhook with { runId, channelId, ...inputs }.
   The UI then watches agent_runs + result tables over Supabase Realtime —
   n8n flips the status to running → succeeded/failed and writes results. */

export async function POST(req: NextRequest, ctx: { params: Promise<{ agent: string }> }) {
  const { agent } = await ctx.params;
  if (!isAgentName(agent)) {
    return NextResponse.json({ error: "Unknown agent" }, { status: 404 });
  }
  const meta = AGENTS[agent];

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const channelId = typeof body.channelId === "string" ? body.channelId : undefined;
  if (!channelId) {
    return NextResponse.json({ error: "channelId is required" }, { status: 400 });
  }

  // Ownership check — RLS only returns channels owned by this user.
  const { data: channel } = await supabase
    .from("channels")
    .select("id")
    .eq("id", channelId)
    .maybeSingle();
  if (!channel) {
    return NextResponse.json({ error: "Channel not found" }, { status: 403 });
  }

  // Strip routing keys; everything else is the agent's input payload.
  const { channelId: _c, agent: _a, ...inputs } = body;
  void _c;
  void _a;

  const { data: run, error: insertError } = await supabase
    .from("agent_runs")
    .insert({ channel_id: channelId, agent, status: "queued", input: inputs })
    .select("id")
    .single();
  if (insertError || !run) {
    return NextResponse.json({ error: insertError?.message ?? "Could not create run" }, { status: 500 });
  }
  const runId = run.id as string;

  const fired = await fireAgentWebhook(meta.webhookPath, { runId, channelId, ...inputs });
  if (!fired.ok) {
    await failRun(runId, fired.error);
    return NextResponse.json({ error: "Could not reach the agent" }, { status: 502 });
  }

  return NextResponse.json({ runId, status: "queued" }, { status: 202 });
}

/** Mark a run failed with the service role (bypasses RLS, mirrors n8n). */
async function failRun(runId: string, error: string) {
  try {
    const admin = createAdminClient();
    await admin
      .from("agent_runs")
      .update({ status: "failed", error: error.slice(0, 500), finished_at: new Date().toISOString() })
      .eq("id", runId);
  } catch {
    /* best-effort */
  }
}
