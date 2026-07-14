import { getLLMProvider, LLMError } from "@/lib/llm";
import { CRITERION_ORDER, type RubricConfig } from "@/lib/rubrics/types";
import { buildSystemPrompt, buildUserPrompt, type ReportType } from "./prompt";
import { AssessmentResultSchema, type VerifiedAssessmentResult } from "./schema";
import { attachQuoteVerification } from "./verify";

export const MAX_REPORT_CHARS = 60_000;
export const MIN_REPORT_CHARS = 100;

export class ReportTooLongError extends Error {}
export class ReportTooShortError extends Error {}

export async function assessReport(params: {
  reportText: string;
  fileName: string;
  reportType: ReportType;
  rubric: RubricConfig;
}): Promise<VerifiedAssessmentResult> {
  const { reportText, fileName, reportType, rubric } = params;

  const trimmedLength = reportText.trim().length;
  if (trimmedLength < MIN_REPORT_CHARS) {
    throw new ReportTooShortError(
      "The extracted text is too short to assess meaningfully. Please check the file uploaded correctly."
    );
  }
  if (reportText.length > MAX_REPORT_CHARS) {
    throw new ReportTooLongError(
      `This document (${reportText.length.toLocaleString()} characters) is much longer than a typical Project Work report (max supported: ${MAX_REPORT_CHARS.toLocaleString()}). Please confirm you uploaded the correct file.`
    );
  }

  const llm = getLLMProvider();
  const system = buildSystemPrompt(rubric);
  const prompt = buildUserPrompt(reportText, fileName, reportType);

  const raw = await llm.generateStructured({
    system,
    prompt,
    schema: AssessmentResultSchema,
    effort: "high",
    maxTokens: 8000,
  });

  const byId = new Map(raw.criteria.map((c) => [c.criterion, c]));
  const missing = CRITERION_ORDER.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    throw new LLMError(
      `The assessment result is missing analysis for: ${missing.join(", ")}. Please try again.`
    );
  }

  const orderedCriteria = CRITERION_ORDER.map((id) => byId.get(id)!);
  const normalized = { ...raw, criteria: orderedCriteria };
  return attachQuoteVerification(normalized, reportText);
}
