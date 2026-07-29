import type { VerifiedFinding } from "@/lib/assessment/schema";
import { JudgementBadge } from "./JudgementBadge";

export function FindingCard({ finding }: { finding: VerifiedFinding }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium text-slate-900 dark:text-slate-100">{finding.indicator}</h4>
        <div className="flex items-center gap-2">
          <JudgementBadge judgement={finding.judgement} />
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Confidence: {finding.confidence}
          </span>
        </div>
      </div>

      {finding.evidence_quote ? (
        <blockquote className="mt-3 border-l-2 border-slate-300 pl-3 text-sm text-slate-600 italic dark:border-slate-600 dark:text-slate-400">
          &ldquo;{finding.evidence_quote}&rdquo;
          <span className="ml-2 not-italic text-xs text-slate-500 dark:text-slate-400">
            ({finding.location || "location unknown"})
          </span>
          {finding.quote_verified === false && (
            <span
              title="This quote could not be found verbatim in the extracted report text — check it against the original document before relying on it."
              className="ml-2 not-italic text-xs font-medium text-amber-600 dark:text-amber-400"
            >
              ⚠ not found in extracted text
            </span>
          )}
        </blockquote>
      ) : (
        <p className="mt-3 text-sm text-slate-500 italic dark:text-slate-400">
          No supporting passage found in the report for this indicator.
        </p>
      )}

      <dl className="mt-3 space-y-2 text-sm">
        {finding.strength && (
          <div>
            <dt className="font-semibold text-emerald-700 dark:text-emerald-400">Strength</dt>
            <dd className="text-slate-700 dark:text-slate-300">{finding.strength}</dd>
          </div>
        )}
        {finding.weakness && (
          <div>
            <dt className="font-semibold text-amber-700 dark:text-amber-400">
              Weakness / missing evidence
            </dt>
            <dd className="text-slate-700 dark:text-slate-300">{finding.weakness}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-slate-700 dark:text-slate-300">Feedback to give</dt>
          <dd className="text-slate-700 dark:text-slate-300">{finding.teacher_advice}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-700 dark:text-slate-300">Question to ask</dt>
          <dd className="text-slate-700 dark:text-slate-300">{finding.suggested_teacher_question}</dd>
        </div>
      </dl>
    </article>
  );
}
