import { z } from "zod";
import { CriterionIdSchema } from "@/lib/rubrics/types";

/**
 * Descriptive judgements only — deliberately not marks, bands, or grades.
 * This tool is an initial diagnostic aid; the teacher makes every assessment
 * decision against the official requirements.
 */
export const JudgementSchema = z.enum([
  "Clearly demonstrated",
  "Partially demonstrated",
  "Limited evidence",
  "Not evidenced",
  "Unable to determine",
]);
export type Judgement = z.infer<typeof JudgementSchema>;

export const ConfidenceSchema = z.enum(["High", "Medium", "Low"]);
export type Confidence = z.infer<typeof ConfidenceSchema>;

/** One diagnostic observation. Field names are the tool's public output contract — keep them stable. */
export const FindingSchema = z.object({
  criterion: CriterionIdSchema.describe(
    "Which assessment lens this finding belongs to: critical_thinking, inventive_thinking, or information_skills."
  ),
  indicator: z
    .string()
    .describe(
      "The specific sub-skill (key component) of the criterion being assessed, e.g. 'Sound Reasoning'. Use the component names from the reference criteria."
    ),
  judgement: JudgementSchema.describe(
    "How strongly the report evidences this indicator: 'Clearly demonstrated' (strong, explicit evidence), 'Partially demonstrated' (some evidence with clear gaps), 'Limited evidence' (only weak or incidental traces), 'Not evidenced' (the expected evidence is absent from the report), 'Unable to determine' (the text is too garbled, off-topic, or ambiguous to judge)."
  ),
  evidence_quote: z
    .string()
    .describe(
      "A short verbatim excerpt (under 40 words) copied EXACTLY, character for character, from the report text that this finding rests on. Never paraphrase or invent it. Use an empty string when the judgement is 'Not evidenced' or 'Unable to determine' and no passage applies."
    ),
  location: z
    .string()
    .describe(
      "Where the evidence_quote appears, copied from the bracketed marker of the paragraph it was taken from, e.g. 'Page 2, para 3' or 'Para 7'. Empty string when there is no evidence_quote."
    ),
  strength: z
    .string()
    .describe(
      "What the student does well on this indicator, in 1-2 sentences. Empty string if nothing is genuinely done well here."
    ),
  weakness: z
    .string()
    .describe(
      "The gap, flaw, or missing evidence on this indicator, in 1-2 sentences. For 'Not evidenced' findings, describe exactly what evidence a teacher would expect to see but could not find. Empty string if there is no genuine weakness."
    ),
  teacher_advice: z
    .string()
    .describe(
      "Concrete, actionable feedback the teacher could give the students to improve on this indicator — a specific next step, not generic praise or criticism."
    ),
  suggested_teacher_question: z
    .string()
    .describe(
      "One open-ended question the teacher could ask the students to probe or develop their thinking on this indicator."
    ),
  confidence: ConfidenceSchema.describe(
    "Your confidence in this finding: 'High' (direct, unambiguous evidence), 'Medium' (reasonable inference from the text), 'Low' (tentative — the teacher should double-check against the original report)."
  ),
});
export type Finding = z.infer<typeof FindingSchema>;

export const CriterionSummarySchema = z.object({
  criterion: CriterionIdSchema,
  overall_judgement: JudgementSchema.describe(
    "The single judgement that best characterises the report on this lens overall, consistent with the individual findings."
  ),
  summary: z
    .string()
    .describe("2-3 sentences summarising the report's performance on this lens, for a teacher audience."),
});
export type CriterionSummary = z.infer<typeof CriterionSummarySchema>;

export const PriorityAreaSchema = z.object({
  title: z.string().describe("A short name for this improvement priority (max ~8 words)."),
  criterion: CriterionIdSchema.describe("The lens this priority mainly relates to."),
  description: z
    .string()
    .describe(
      "2-3 sentences: what the issue is, why it matters for the report's quality, grounded in the findings."
    ),
  suggested_action: z
    .string()
    .describe("The single most useful concrete step the students could take to address it."),
});
export type PriorityArea = z.infer<typeof PriorityAreaSchema>;

export const AnalysisResultSchema = z.object({
  document_title_guess: z
    .string()
    .describe("Your best guess at the report's title/topic based on its content, for display purposes only."),
  overall_summary: z
    .string()
    .describe(
      "A 3-5 sentence holistic overview of the report across all three lenses, written for a teacher audience. Descriptive only — no marks or grades."
    ),
  criterion_summaries: z
    .array(CriterionSummarySchema)
    .length(3)
    .describe(
      "Exactly one entry per lens — critical_thinking, inventive_thinking, information_skills — each with a unique 'criterion' value."
    ),
  findings: z
    .array(FindingSchema)
    .min(6)
    // No .max(): Gemini's structured-output endpoint rejects large maxItems
    // on arrays of complex objects (400 INVALID_ARGUMENT). The prompt's
    // "one finding per indicator" instruction bounds the count instead.
    .describe(
      "One finding per indicator (key component) per lens, covering every indicator listed in the reference criteria for all three lenses."
    ),
  priority_areas: z
    .array(PriorityAreaSchema)
    .length(3)
    .describe(
      "Exactly the three most important areas for improvement across the whole report, most important first."
    ),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

/**
 * Client-facing shape: each finding is annotated with the server-side quote
 * check. quote_verified is null when the finding carries no quote (e.g.
 * 'Not evidenced'), true when the quote was found verbatim in the extracted
 * text (in which case location is replaced by the verified location), and
 * false when it could not be matched.
 */
export type VerifiedFinding = Finding & { quote_verified: boolean | null };
export type VerifiedAnalysisResult = Omit<AnalysisResult, "findings"> & {
  findings: VerifiedFinding[];
};
