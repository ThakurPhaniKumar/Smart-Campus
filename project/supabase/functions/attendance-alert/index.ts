/**
 * Supabase Edge Function: attendance-alert
 * Feature #1 — Sends alert notifications when a student drops below 75%.
 * Schedule this via Supabase Cron: every day at 08:00.
 * Deploy: supabase functions deploy attendance-alert
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  // Fetch all student profiles
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, student_data")
    .eq("role", "student");

  const alerts: Array<{ student: string; email: string; deficits: string[] }> = [];

  for (const profile of profiles ?? []) {
    const attendance = profile.student_data?.subjectAttendance ?? [];
    const deficits: string[] = [];

    for (const att of attendance) {
      const pct = att.total > 0 ? (att.attended / att.total) * 100 : 100;
      if (pct < 75) {
        const needed = Math.ceil((0.75 * att.total - att.attended) / 0.25);
        deficits.push(
          `${att.code}: ${pct.toFixed(1)}% (attend ${needed} more consecutive classes to recover)`
        );
      }
    }

    if (deficits.length > 0) {
      alerts.push({ student: profile.full_name, email: profile.email, deficits });

      // Insert a notification row so it appears in the ERP notifications tab
      await supabase.from("notifications").upsert({
        user_id: profile.id,
        type: "attendance_alert",
        title: "Attendance Deficit Warning",
        body: `Your attendance is below 75% in: ${deficits.join("; ")}. Immediate action required.`,
        read: false,
        created_at: new Date().toISOString(),
      });
    }
  }

  return new Response(
    JSON.stringify({ processed: profiles?.length ?? 0, alertsSent: alerts.length, alerts }),
    { headers: { "Content-Type": "application/json" } }
  );
});
