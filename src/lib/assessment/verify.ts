import type { AssessmentResult, VerifiedAssessmentResult } from "./schema";

/**
 * The model is instructed never to fabricate quotes, but LLMs can still
 * drift (minor rewording, smart-quote normalization, etc.). Rather than
 * silently trusting every quote, we verify each one is actually a substring
 * of the source report and surface the result so teachers can see at a
 * glance which excerpts are confirmed verbatim.
 */
function normalize(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function verifyQuote(quote: string, sourceText: string): boolean {
  if (!quote.trim()) return false;
  return normalize(sourceText).includes(normalize(quote));
}

export function attachQuoteVerification(
  result: AssessmentResult,
  sourceText: string
): VerifiedAssessmentResult {
  function verifyList<T extends { quote: string }>(items: T[]): (T & { verified: boolean })[] {
    return items.map((item) => ({
      ...item,
      verified: verifyQuote(item.quote, sourceText),
    }));
  }

  return {
    ...result,
    criteria: result.criteria.map((criterion) => ({
      ...criterion,
      strengths: verifyList(criterion.strengths),
      weaknesses: verifyList(criterion.weaknesses),
    })),
  };
}
