import { z } from "zod";

export const CriterionIdSchema = z.enum([
  "critical_thinking",
  "inventive_thinking",
  "information_skills",
]);
export type CriterionId = z.infer<typeof CriterionIdSchema>;

export const CRITERION_ORDER: CriterionId[] = [
  "critical_thinking",
  "inventive_thinking",
  "information_skills",
];

export const CRITERION_LABELS: Record<CriterionId, string> = {
  critical_thinking: "Critical Thinking",
  inventive_thinking: "Inventive Thinking",
  information_skills: "Information Skills",
};

export const KeyComponentSchema = z.object({
  title: z.string().min(1).describe("Short name of the sub-skill, e.g. 'Sound Reasoning'."),
  description: z.string().min(1).describe("1 sentence explaining what this sub-skill means in practice."),
});
export type KeyComponent = z.infer<typeof KeyComponentSchema>;

export const CriterionRubricSchema = z.object({
  id: CriterionIdSchema.describe(
    "Which of the three fixed criteria this is: critical_thinking, inventive_thinking, or information_skills."
  ),
  name: z.string().min(1).describe("Display name, e.g. 'Critical Thinking'."),
  tagline: z.string().min(1).describe("A short 2-4 word tagline, e.g. 'Convergent Analysis'."),
  definition: z.string().min(1).describe("1-2 sentence definition of this criterion in the Project Work context."),
  keyComponents: z
    .array(KeyComponentSchema)
    .min(1)
    .max(8)
    .describe("3-5 named sub-skills that make up this criterion."),
  assessmentGuardrails: z
    .string()
    .min(1)
    .describe(
      "What distinguishes stronger vs weaker work on this criterion, in MOE Project Work grading language, ideally covering both the Project Summary (Paper 1a) and Individual Reflection (Paper 1b) where the source material discusses them differently."
    ),
  practicalWritingTips: z
    .string()
    .min(1)
    .describe("1-2 concrete techniques a student's writing can use to demonstrate this criterion."),
});
export type CriterionRubric = z.infer<typeof CriterionRubricSchema>;

export const RubricConfigSchema = z.object({
  version: z.number().int().min(1),
  updatedAt: z.string(),
  source: z.enum(["default", "custom"]),
  overview: z
    .string()
    .min(1)
    .describe("1-2 sentences framing how these three skills relate to Project Work / 21st Century Competencies."),
  teacherRole: z
    .string()
    .min(1)
    .describe("1-2 sentences on the teacher's role in assessing and giving feedback on these skills."),
  criteria: z
    .array(CriterionRubricSchema)
    .length(3)
    .describe("Exactly three entries, one each for critical_thinking, inventive_thinking, and information_skills."),
});
export type RubricConfig = z.infer<typeof RubricConfigSchema>;

/** Shape a teacher edits/uploads — the store fills in version/updatedAt/source. */
export const RubricConfigInputSchema = RubricConfigSchema.omit({
  version: true,
  updatedAt: true,
  source: true,
});
export type RubricConfigInput = z.infer<typeof RubricConfigInputSchema>;

/**
 * The identity of the criteria a report was analysed against. Surfaced in the
 * UI and in exports so a teacher can confirm their own uploaded reference
 * material — rather than the built-in default — was actually applied.
 */
export type RubricMeta = Pick<RubricConfig, "version" | "updatedAt" | "source">;

export function toRubricMeta(config: RubricConfig): RubricMeta {
  return { version: config.version, updatedAt: config.updatedAt, source: config.source };
}

/**
 * Deterministic timestamp formatting, deliberately not `toLocaleString()`.
 * This string is rendered during server-side rendering and then again on the
 * client, and Node and the browser disagree on locale formatting for the same
 * input ("16:39:34" vs "4:39:34 pm"), which trips React's hydration check.
 * Building it from date parts keeps both sides byte-identical.
 */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown date";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function describeRubricMeta(meta: RubricMeta): string {
  const label =
    meta.source === "custom"
      ? "Your saved reference criteria"
      : "Built-in default reference criteria";
  return `${label} (v${meta.version}, updated ${formatTimestamp(meta.updatedAt)})`;
}

export function sortCriteria<T extends { id: CriterionId }>(criteria: T[]): T[] {
  const byId = new Map(criteria.map((c) => [c.id, c]));
  return CRITERION_ORDER.map((id) => {
    const match = byId.get(id);
    if (!match) {
      throw new Error(`Rubric is missing the "${id}" criterion.`);
    }
    return match;
  });
}
