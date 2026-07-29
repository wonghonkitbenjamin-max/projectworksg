import { formatSegmentLocation, type DocumentSegment } from "@/lib/parsers";
import type { AnalysisResult, VerifiedAnalysisResult, VerifiedFinding } from "./schema";

/**
 * The model is instructed never to fabricate quotes or locations, but LLMs
 * can still drift (minor rewording, smart-quote normalization, wrong page).
 * Rather than silently trusting the output, every quote is checked against
 * the extracted text: a quote found verbatim gets its location replaced by
 * the location of the paragraph it was actually found in; a quote that can't
 * be matched is flagged so the teacher sees at a glance it is unconfirmed.
 */
function normalize(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function verifyQuote(
  quote: string,
  segments: DocumentSegment[]
): { verified: boolean; location: string | null } {
  const needle = normalize(quote);
  if (!needle) return { verified: false, location: null };

  const container = segments.find((s) => normalize(s.text).includes(needle));
  if (container) {
    return { verified: true, location: formatSegmentLocation(container) };
  }

  // Quotes can legitimately straddle two adjacent paragraphs (our paragraph
  // splitting is heuristic), so also check each adjacent pair.
  for (let i = 0; i < segments.length - 1; i++) {
    const joined = normalize(`${segments[i].text} ${segments[i + 1].text}`);
    if (joined.includes(needle)) {
      return {
        verified: true,
        location: `${formatSegmentLocation(segments[i])}–${formatSegmentLocation(segments[i + 1])}`,
      };
    }
  }
  return { verified: false, location: null };
}

export function attachQuoteVerification(
  result: AnalysisResult,
  segments: DocumentSegment[]
): VerifiedAnalysisResult {
  const findings: VerifiedFinding[] = result.findings.map((finding) => {
    if (!finding.evidence_quote.trim()) {
      // No quote claimed (e.g. "Not evidenced") — nothing to verify.
      return { ...finding, evidence_quote: "", location: "", quote_verified: null };
    }
    const { verified, location } = verifyQuote(finding.evidence_quote, segments);
    return {
      ...finding,
      location: verified && location ? location : finding.location,
      quote_verified: verified,
    };
  });

  return { ...result, findings };
}
