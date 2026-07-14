import { CRITERION_LABELS } from "@/lib/rubrics/types";
import type { VerifiedAssessmentResult } from "@/lib/assessment/schema";

export function assessmentToMarkdown(
  result: VerifiedAssessmentResult,
  meta: { fileName: string; label?: string }
): string {
  const lines: string[] = [];

  lines.push(`# Project Work Assessment — ${result.documentTitleGuess || meta.fileName}`);
  if (meta.label) lines.push(`**Reference:** ${meta.label}`);
  lines.push(`**File:** ${meta.fileName}`);
  lines.push(`**Generated:** ${new Date().toLocaleString()}`);
  lines.push("");
  lines.push(
    "> AI-assisted first-pass analysis for teacher reference only. Review before giving feedback to students."
  );
  lines.push("");
  lines.push("## Overall Summary");
  lines.push(result.overallSummary);
  lines.push("");

  for (const c of result.criteria) {
    lines.push(`## ${CRITERION_LABELS[c.criterion]} — ${c.rating}`);
    lines.push(c.ratingRationale);
    lines.push("");

    if (c.strengths.length > 0) {
      lines.push("**Strengths:**");
      lines.push("");
      for (const s of c.strengths) {
        lines.push(`- **${s.point}** _(${s.location})_${s.verified ? "" : " ⚠️ quote unverified"}`);
        lines.push(`  > "${s.quote}"`);
        lines.push(`  ${s.explanation}`);
      }
      lines.push("");
    }

    if (c.weaknesses.length > 0) {
      lines.push("**Weaknesses:**");
      lines.push("");
      for (const w of c.weaknesses) {
        lines.push(`- **${w.point}** _(${w.location})_${w.verified ? "" : " ⚠️ quote unverified"}`);
        lines.push(`  > "${w.quote}"`);
        lines.push(`  ${w.explanation}`);
      }
      lines.push("");
    }

    lines.push("**Suggestions for advising the student:**");
    for (const advice of c.teacherAdvice) lines.push(`- ${advice}`);
    lines.push("");
  }

  lines.push("## Suggested Discussion Questions");
  for (const q of result.suggestedDiscussionQuestions) lines.push(`- ${q}`);
  lines.push("");

  return lines.join("\n");
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
