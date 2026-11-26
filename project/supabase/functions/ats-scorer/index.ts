/**
 * Supabase Edge Function: ats-scorer
 * Scores a student's resume text using Gemini AI.
 * Deploy: supabase functions deploy ats-scorer
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

serve(async (req) => {
  const { student_id, resume_text, job_role, skills } = await req.json();

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  const prompt = `
You are an ATS (Applicant Tracking System) expert.
Analyze this resume for the role: "${job_role ?? "Software Engineer"}"
Candidate skills: ${(skills ?? []).join(", ") || "Not provided"}
Resume: ${resume_text}

Respond ONLY with valid JSON:
{
  "score": <number 0-100>,
  "matchedKeywords": ["k1","k2"],
  "missingKeywords": ["k3","k4"],
  "suggestions": ["s1","s2","s3"],
  "summary": "<2-sentence assessment>"
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 512 },
      }),
    }
  );

  const json = await res.json();
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return new Response(JSON.stringify({ error: "Parse error" }), { status: 500 });
  }

  const result = JSON.parse(jsonMatch[0]);

  // Write ATS score back to the student profile
  if (student_id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("student_data")
      .eq("id", student_id)
      .single();

    if (profile?.student_data) {
      await supabase
        .from("profiles")
        .update({
          student_data: {
            ...profile.student_data,
            resumeAtsScore: result.score,
            resumeAtsLastUpdated: new Date().toISOString(),
          },
        })
        .eq("id", student_id);
    }
  }

  return new Response(JSON.stringify({ success: true, ...result }), {
    headers: { "Content-Type": "application/json" },
  });
});
