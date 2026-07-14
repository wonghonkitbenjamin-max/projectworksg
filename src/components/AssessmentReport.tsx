"use client";

import type { VerifiedAssessmentResult } from "@/lib/assessment/schema";
import { assessmentToMarkdown, downloadTextFile } from "@/lib/export/toMarkdown";
import { CriterionSection } from "./CriterionSection";

export function AssessmentReport({
  result,
  fileName,
  label,
  onReset,
}: {
  result: VerifiedAssessmentResult;
  fileName: string;
  label?: string;
  onReset: () => void;
}) {
  const generatedAt = new Date();

  function handleDownload() {
    const md = assessmentToMarkdown(result, { fileName, label });
    const base = fileName.replace(/\.[^./]+$/, "");
    downloadTextFile(md, `assessment-${base}.md`, "text/markdown");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          ← Assess another report
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Download Markdown
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Print / Save as PDF
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-500/10 dark:text-amber-300">
        AI-assisted first-pass analysis for teacher reference only — not a final grade. Please review
        before giving feedback to the student, and verify quotes marked{" "}
        <span className="whitespace-nowrap">⚠ unverified</span>.
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {result.documentTitleGuess || fileName}
        </h2>
        <dl className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-500 dark:text-slate-400">
          {label && (
            <div className="flex gap-1">
              <dt className="font-medium">Reference:</dt>
              <dd>{label}</dd>
            </div>
          )}
          <div className="flex gap-1">
            <dt className="font-medium">File:</dt>
            <dd>{fileName}</dd>
          </div>
          <div className="flex gap-1">
            <dt className="font-medium">Generated:</dt>
            <dd>{generatedAt.toLocaleString()}</dd>
          </div>
        </dl>
        <p className="mt-4 text-slate-700 dark:text-slate-300">{result.overallSummary}</p>
      </div>

      <div className="space-y-5">
        {result.criteria.map((criterion) => (
          <CriterionSection key={criterion.criterion} criterion={criterion} />
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:break-inside-avoid">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Suggested Discussion Questions
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          {result.suggestedDiscussionQuestions.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
