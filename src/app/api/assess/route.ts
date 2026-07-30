import { NextResponse } from "next/server";
import { z } from "zod";
import { getRubricConfig } from "@/lib/rubrics/store";
import { toRubricMeta } from "@/lib/rubrics/types";
import {
  analyseReport,
  MAX_REPORT_CHARS,
  ReportTooLongError,
  ReportTooShortError,
} from "@/lib/assessment/engine";
import { LLMError, LLMNotConfiguredError } from "@/lib/llm";

export const runtime = "nodejs";
// Structured analysis of a full report can take a while on slower models.
export const maxDuration = 300;

const AssessRequestSchema = z.object({
  fileName: z.string().min(1).max(300),
  reportType: z.enum(["project_summary", "individual_reflection"]),
  segments: z
    .array(
      z.object({
        page: z.number().int().min(1).nullable(),
        paragraph: z.number().int().min(1),
        text: z.string(),
      })
    )
    .min(1)
    .max(2000),
});

/**
 * Stage 2 of the analysis flow: the browser sends back the extracted
 * segments from /api/extract and receives the structured, quote-verified
 * diagnostic analysis. Stateless by design — the report text lives only in
 * this request and the LLM call; nothing is stored server-side.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON request body." }, { status: 400 });
  }

  const parsed = AssessRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request. Please re-upload the report and try again." },
      { status: 400 }
    );
  }

  const { fileName, reportType, segments } = parsed.data;
  const totalChars = segments.reduce((sum, s) => sum + s.text.length, 0);
  if (totalChars > MAX_REPORT_CHARS + 10_000) {
    return NextResponse.json(
      { error: "The extracted text is too large to analyse." },
      { status: 413 }
    );
  }

  try {
    const rubric = await getRubricConfig();
    const result = await analyseReport({ segments, fileName, reportType, rubric });
    // Echo back which criteria were actually applied, so the report and its
    // exports can state it rather than the teacher having to take it on trust.
    return NextResponse.json({ result, criteria: toRubricMeta(rubric) });
  } catch (err) {
    return handleAssessError(err);
  }
}

function handleAssessError(err: unknown): NextResponse {
  if (err instanceof ReportTooLongError || err instanceof ReportTooShortError) {
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
  if (err instanceof LLMNotConfiguredError) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }
  if (err instanceof LLMError) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
  console.error("Unexpected error in /api/assess:", err);
  return NextResponse.json(
    { error: "An unexpected error occurred while analysing the report." },
    { status: 500 }
  );
}
