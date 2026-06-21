import "server-only";

/* Single place that fires an n8n webhook with the shared secret header.
   Used by the agent route and the onboarding sync trigger. */
export async function fireAgentWebhook(
  webhookPath: string,
  payload: Record<string, unknown>
): Promise<{ ok: true } | { ok: false; error: string }> {
  const base = process.env.N8N_BASE_WEBHOOK_URL;
  const secret = process.env.N8N_WEBHOOK_SECRET;
  if (!base || !secret) return { ok: false, error: "n8n webhook is not configured" };

  try {
    const res = await fetch(`${base}/${webhookPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-N8N-Secret": secret },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, error: `Webhook ${res.status}: ${text.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Webhook request failed" };
  }
}
