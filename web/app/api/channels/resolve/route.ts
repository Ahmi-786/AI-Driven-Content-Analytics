import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveChannel } from "@/lib/youtube";

/* POST /api/channels/resolve { input } → public channel preview.
   Auth-gated so the YouTube key is only spent for signed-in users. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let input = "";
  try {
    const body = (await req.json()) as { input?: string };
    input = (body.input ?? "").trim();
  } catch {
    /* ignore */
  }
  if (!input) return NextResponse.json({ error: "Enter a channel URL or @handle" }, { status: 400 });

  try {
    const channel = await resolveChannel(input);
    if (!channel) {
      return NextResponse.json({ error: "No channel found for that link or handle" }, { status: 404 });
    }
    return NextResponse.json({ channel });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not resolve channel";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
