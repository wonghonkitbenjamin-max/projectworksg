import { getLLMProvider, LLMError } from "@/lib/llm";
import { CRITERION_ORDER, type RubricConfig } from "@/lib/rubrics/types";
import { segmentsToFullText, type DocumentSegment } from "@/lib/parsers";
import { buildSystemPrompt, buildUserPrompt, type ReportType } from "./prompt";
import { AnalysisResultSchema, type VerifiedAnalysisResult } from "./schema";
import { attachQuoteVerification } from "./verify";

export const MAX_REPORT_CHARS = 60_000;
export const MIN_REPORT_CHARS = 100;

export class ReportTooLongError extends Error {}
export class ReportTooShortError extends Error {}

export function checkReportLength(segments: DocumentSegment[]): void {
  const fullText = segmentsToFullText(segments);
  if (fullText.trim().length < MIN_REPORT_CHARS) {
    throw new ReportTooShortError(
      "The extracted text is too short to analyse meaningfully. Please check the file uploaded correctly."
    );
  }
  if (fullText.length > MAX_REPORT_CHARS) {
    throw new ReportTooLongError(
      `This document (${fullText.length.toLocaleString()} characters) is much longer than a typical Project Work report (max supported: ${MAX_REPORT_CHARS.toLocaleString()}). Please confirm you uploaded the correct file.`
    );
  }
}

export async function analyseReport(params: {
  segments: DocumentSegment[];
  fileName: string;
  reportType: ReportType;
  rubric: RubricConfig;
}): Promise<VerifiedAnalysisResult> {
  const { segments, fileName, reportType, rubric } = params;

  checkReportLength(segments);

  const llm = getLLMProvider();
  const system = buildSystemPrompt(rubric);
  const prompt = buildUserPrompt(segments, fileName, reportType);

  const raw = await llm.generateStructured({
    system,
    prompt,
    schema: AnalysisResultSchema,
    // "medium" keeps analysis quality suitable for a teacher-reviewed first
    // pass while cutting reasoning tokens, which dominate the per-report cost.
    // Raise to "high" if findings look shallow on longer reports.
    effort: "medium",
    maxTokens: 16_000,
  });

  const summarised = new Set(raw.criterion_summaries.map((c) => c.criterion));
  const covered = new Set(raw.findings.map((f) => f.criterion));
  const missing = CRITERION_ORDER.filter((id) => !summarised.has(id) || !covered.has(id));
  if (missing.length > 0) {
    throw new LLMError(
      `The analysis is missing coverage for: ${missing.join(", ")}. Please try again.`
    );
  }

  // Present lenses and their findings in the canonical order regardless of
  // the order the model emitted them.
  const orderIndex = new Map(CRITERION_ORDER.map((id, i) => [id, i] as const));
  const normalized = {
    ...raw,
    criterion_summaries: [...raw.criterion_summaries].sort(
      (a, b) => orderIndex.get(a.criterion)! - orderIndex.get(b.criterion)!
    ),
    findings: [...raw.findings].sort(
      (a, b) => orderIndex.get(a.criterion)! - orderIndex.get(b.criterion)!
    ),
  };

  return attachQuoteVerification(normalized, segments);
}
