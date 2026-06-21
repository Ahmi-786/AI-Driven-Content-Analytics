"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AgentRun } from "@/lib/types";

/* Live row subscriptions over Supabase Realtime. The publication +
   RLS were configured in Phase 1, so an authenticated user receives
   changes only for their own channels. */

interface HasId {
  id: string;
  created_at?: string;
}

function upsert<T extends HasId>(rows: T[], row: T, cap?: number): T[] {
  const next = rows.filter((r) => r.id !== row.id);
  next.unshift(row);
  next.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
  return cap ? next.slice(0, cap) : next;
}

/** Subscribe to a result/data table filtered to one channel. */
export function useRealtimeRows<T extends HasId>(
  table: string,
  channelId: string,
  initial: T[],
  cap?: number
): T[] {
  const [rows, setRows] = useState<T[]>(initial);
  // Keep state in sync when the server passes fresh initial data.
  const initialRef = useRef(initial);
  useEffect(() => {
    if (initialRef.current !== initial) {
      initialRef.current = initial;
      setRows(initial);
    }
  }, [initial]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`rt-${table}-${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `channel_id=eq.${channelId}` },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const oldId = (payload.old as HasId)?.id;
            setRows((cur) => cur.filter((r) => r.id !== oldId));
          } else {
            setRows((cur) => upsert(cur, payload.new as T, cap));
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, channelId, cap]);

  return rows;
}

/** Live agent runs for a channel (newest first). */
export function useRealtimeRuns(channelId: string, initial: AgentRun[], cap = 20): AgentRun[] {
  return useRealtimeRows<AgentRun>("agent_runs", channelId, initial, cap);
}
