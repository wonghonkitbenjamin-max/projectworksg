import type { VerifiedFinding } from "@/lib/assessment/schema";
import { CRITERION_LABELS } from "@/lib/rubrics/types";
import { JudgementBadge } from "./JudgementBadge";

export function EvidenceTable({ findings }: { findings: VerifiedFinding[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-3">Lens</th>
            <th scope="col" className="px-4 py-3">Indicator</th>
            <th scope="col" className="px-4 py-3">Judgement</th>
            <th scope="col" className="px-4 py-3">Evidence quote</th>
            <th scope="col" className="px-4 py-3">Location</th>
            <th scope="col" className="px-4 py-3">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {findings.map((f, i) => (
            <tr key={i} className="align-top">
              <td className="whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-300">
                {CRITERION_LABELS[f.criterion]}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                {f.indicator}
              </td>
              <td className="px-4 py-3">
                <JudgementBadge judgement={f.judgement} />
              </td>
              <td className="max-w-md px-4 py-3 text-slate-600 italic dark:text-slate-400">
                {f.evidence_quote ? (
                  <>
                    &ldquo;{f.evidence_quote}&rdquo;
                    {f.quote_verified === false && (
                      <span
                        title="This quote could not be found verbatim in the extracted report text — check it against the original document."
                        className="ml-1 not-italic text-xs font-medium text-amber-600 dark:text-amber-400"
                      >
                        ⚠
                      </span>
                    )}
                  </>
                ) : (
                  <span className="not-italic text-slate-400 dark:text-slate-500">—</span>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                {f.location || "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                {f.confidence}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
