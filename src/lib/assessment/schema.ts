import { z } from "zod";
import { CriterionIdSchema } from "@/lib/rubrics/types";

export const RatingBandSchema = z.enum([
  "Exceeds Expectations",
  "Meets Expectations",
  "Below Expectations",
]);
export type RatingBand = z.infer<typeof RatingBandSchema>;

export const EvidenceItemSchema = z.object({
  point: z
    .string()
    .describe(
      "A short label (max ~10 words) naming the specific observation, e.g. 'Clear rationale for target audience'."
    ),
  quote: z
    .string()
    .describe(
      "A short verbatim excerpt (under 40 words) copied EXACTLY from the student's report text that supports this observation. Never paraphrase or invent this — it must be a real substring of the report."
    ),
  location: z
    .string()
    .describe(
      "A brief hint for where this appears in the report, e.g. 'Introduction, para 2' or 'Section: Research Methodology'."
    ),
  explanation: z
    .string()
    .describe(
      "2-3 sentences explaining why this excerpt demonstrates the strength or weakness, tied to the specific rubric component it relates to."
    ),
});
export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;

export const CriterionAssessmentSchema = z.object({
  criterion: CriterionIdSchema,
  rating: RatingBandSchema,
  ratingRationale: z
    .string()
    .describe(
      "1-2 sentences justifying the rating band against this criterion's assessment guardrails."
    ),
  strengths: z
    .array(EvidenceItemSchema)
    .max(4)
    .describe(
      "Genuine strengths grounded in real quotes. Leave empty if none are genuinely present — do not fabricate."
    ),
  weaknesses: z
    .array(EvidenceItemSchema)
    .max(4)
    .describe(
      "Genuine weaknesses or gaps grounded in real quotes (or the absence of expected evidence). Leave empty only if there truly are none."
    ),
  teacherAdvice: z
    .array(z.string())
    .min(1)
    .max(5)
    .describe(
      "Concrete, actionable coaching suggestions for how the teacher could advise the student to strengthen this criterion — specific next steps, not generic praise or criticism."
    ),
});
export type CriterionAssessment = z.infer<typeof CriterionAssessmentSchema>;

export const AssessmentResultSchema = z.object({
  documentTitleGuess: z
    .string()
    .describe("Your best guess at the report's title/topic based on its content, for display purposes only."),
  overallSummary: z
    .string()
    .describe(
      "A 3-5 sentence holistic overview of the report across all three lenses, written for a teacher audience."
    ),
  criteria: z
    .array(CriterionAssessmentSchema)
    .length(3)
    .describe(
      "Exactly one entry per criterion — critical_thinking, inventive_thinking, information_skills — each with a unique 'criterion' value."
    ),
  suggestedDiscussionQuestions: z
    .array(z.string())
    .min(2)
    .max(5)
    .describe(
      "Open-ended questions the teacher could pose to the student face-to-face to prompt deeper thinking."
    ),
});
export type AssessmentResult = z.infer<typeof AssessmentResultSchema>;

/** Client-facing shape: each evidence item is annotated with whether its quote was verified against the source text. */
export type VerifiedEvidenceItem = EvidenceItem & { verified: boolean };
export type VerifiedCriterionAssessment = Omit<CriterionAssessment, "strengths" | "weaknesses"> & {
  strengths: VerifiedEvidenceItem[];
  weaknesses: VerifiedEvidenceItem[];
};
export type VerifiedAssessmentResult = Omit<AssessmentResult, "criteria"> & {
  criteria: VerifiedCriterionAssessment[];
};
