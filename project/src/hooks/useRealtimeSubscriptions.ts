/**
 * Realtime Subscriptions Hook
 * Feature #4 — Supabase Realtime for live messages, notifications, and data.
 * Drop <RealtimeProvider> anywhere under <DataProvider> to activate.
 */
import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/context/ToastContext";

type TableName =
  | "submissions"
  | "assignments"
  | "study_materials"
  | "mentorship_logs"
  | "placement_drives"
  | "applications";

interface RealtimeEvent {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  table: TableName;
  new: Record<string, unknown>;
  old: Record<string, unknown>;
}

function humanizeEvent(event: RealtimeEvent): string | null {
  const { eventType, table } = event;
  if (table === "submissions" && eventType === "INSERT")
    return "📥 New assignment submission received.";
  if (table === "submissions" && eventType === "UPDATE")
    return "✅ A submission has been graded.";
  if (table === "assignments" && eventType === "INSERT")
    return "📋 A new assignment has been published.";
  if (table === "study_materials" && eventType === "INSERT")
    return "📚 New study material uploaded.";
  if (table === "placement_drives" && eventType === "INSERT")
    return "🏢 New placement drive added — check eligibility!";
  if (table === "applications" && eventType === "UPDATE")
    return "📬 Your placement application status has been updated.";
  if (table === "mentorship_logs" && eventType === "INSERT")
    return "🗒️ A new mentorship session has been logged.";
  return null;
}

export function useRealtimeSubscriptions(onRefresh: () => void) {
  const { notify } = useToast();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    const tables: TableName[] = [
      "submissions",
      "assignments",
      "study_materials",
      "mentorship_logs",
      "placement_drives",
      "applications",
    ];

    const channel = supabase.channel("erp-realtime");

    tables.forEach((table) => {
      channel.on(
        "postgres_changes" as Parameters<typeof channel.on>[0],
        { event: "*", schema: "public", table },
        (payload: unknown) => {
          const event = payload as RealtimeEvent;
          const message = humanizeEvent(event);
          if (message) notify(message);
          // Refresh data so views stay in sync
          onRefresh();
        }
      );
    });

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log("[Realtime] Subscribed to ERP channels.");
      }
    });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [notify, onRefresh]);
}
