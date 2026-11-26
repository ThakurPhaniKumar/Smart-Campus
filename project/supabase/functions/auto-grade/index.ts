/**
 * Supabase Edge Function: auto-grade
 * Triggered via supabase.functions.invoke('auto-grade', { body: {...} })
 * or from a database webhook on submissions INSERT.
 *
 * Deploy: supabase functions deploy auto-grade
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

async function callGemini(prompt: string): Promise<string> {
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
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

serve(async (req) => {
  const { submission_id, assignment_id, submission_content } = await req.json();

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  // Fetch assignment details
  const { data: assignment } = await supabase
    .from("assignments")
    .select("*")
    .eq("id", assignment_id)
    .single();

  if (!assignment) {
    return new Response(JSON.stringify({ error: "Assignment not found" }), { status: 404 });
  }

  const prompt = `
You are a university professor grading a student submission.
Assignment: "${assignment.title}"
Instructions: ${assignment.description}
Max Marks: ${assignment.max_marks}
Student Submission: ${submission_content}

Respond ONLY with valid JSON:
{
  "marks": <number>,
  "feedback": "<feedback>",
  "strengths": ["s1", "s2"],
  "improvements": ["i1", "i2"]
}`;

  const raw = await callGemini(prompt);
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return new Response(JSON.stringify({ error: "AI parse error" }), { status: 500 });
  }

  const result = JSON.parse(jsonMatch[0]);

  // Write AI grades back to submissions table
  await supabase
    .from("submissions")
    .update({
      marks_obtained: result.marks,
      feedback: `[AI] ${result.feedback} | Strengths: ${result.strengths.join(", ")} | Improve: ${result.improvements.join(", ")}`,
      ai_graded: true,
    })
    .eq("id", submission_id);

  return new Response(JSON.stringify({ success: true, result }), {
    headers: { "Content-Type": "application/json" },
  });
});
