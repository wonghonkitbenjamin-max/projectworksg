import { NextResponse } from "next/server";
import { DocumentParseError, extractReportText } from "@/lib/parsers";
import { getLLMProvider, LLMError, LLMNotConfiguredError } from "@/lib/llm";
import { RubricConfigInputSchema, sortCriteria } from "@/lib/rubrics/types";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB

const DRAFT_SYSTEM_PROMPT = `You convert a teacher-supplied reference document about Singapore MOE Project Work assessment criteria (critical thinking, inventive thinking, information skills) into a structured rubric.

Extract definitions, key components, assessment guardrails, and practical writing tips as faithfully as possible from the source text — do not invent content that isn't grounded in it. If the document doesn't clearly cover a criterion, do your best to summarize what little is there and keep that section brief rather than fabricating detail. This draft will be reviewed and edited by the teacher before use, so prioritize fidelity to the source over completeness.`;

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data with a 'file' field." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No reference document was uploaded." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The uploaded file is empty." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File is too large (max 15MB)." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractReportText(file.name, file.type, buffer);
    const llm = getLLMProvider();

    const draft = await llm.generateStructured({
      system: DRAFT_SYSTEM_PROMPT,
      prompt: `Reference document ("${file.name}"):\n\n${text}\n\nProduce a structured rubric with exactly three criteria in this order: critical_thinking, inventive_thinking, information_skills.`,
      schema: RubricConfigInputSchema,
      effort: "high",
      maxTokens: 4000,
    });

    const normalizedDraft = { ...draft, criteria: sortCriteria(draft.criteria) };
    return NextResponse.json({ draft: normalizedDraft });
  } catch (err) {
    return handleDraftError(err);
  }
}

function handleDraftError(err: unknown): NextResponse {
  if (err instanceof DocumentParseError) {
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
  if (err instanceof LLMNotConfiguredError) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }
  if (err instanceof LLMError) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
  if (err instanceof Error && err.message.includes("Rubric is missing")) {
    return NextResponse.json(
      {
        error:
          "The reference document didn't clearly map to all three criteria. Try a document that explicitly discusses critical thinking, inventive thinking, and information skills, or edit the fields manually instead.",
      },
      { status: 422 }
    );
  }
  console.error("Unexpected error in /api/rubrics/draft:", err);
  return NextResponse.json(
    { error: "Could not draft a rubric from this document." },
    { status: 500 }
  );
}
