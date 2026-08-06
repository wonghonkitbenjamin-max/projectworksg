"use client";

import { useState } from "react";
import type { VerifiedAnalysisResult } from "@/lib/assessment/schema";
import {
  CRITERION_LABELS,
  CRITERION_ORDER,
  describeRubricMeta,
  type CriterionId,
  type RubricMeta,
} from "@/lib/rubrics/types";
import { analysisToDocxBlob, downloadBlob } from "@/lib/export/toDocx";
import { EvidenceTable } from "./EvidenceTable";
import { FindingCard } from "./FindingCard";
import { JudgementBadge } from "./JudgementBadge";
import { PriorityCards } from "./PriorityCards";

export function AssessmentReport({
  result,
  fileName,
  label,
  criteriaMeta,
  onReset,
}: {
  result: VerifiedAnalysisResult;
  fileName: string;
  label?: string;
  criteriaMeta: RubricMeta;
  onReset: () => void;
}) {
  const [activeTab, setActiveTab] = useState<CriterionId>("critical_thinking");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  // Captured once when the report first renders. Computing this inline would
  // re-run on every re-render (switching tabs, toggling export state), so the
  // displayed time would drift and disagree with the exported document.
  const [generatedAt] = useState(() => new Date());

  const unverifiedCount = result.findings.filter((f) => f.quote_verified === false).length;

  async function handleDownloadWord() {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await analysisToDocxBlob(result, {
        fileName,
        label,
        criteriaMeta,
        generatedAt,
      });
      const base = fileName.replace(/\.[^./]+$/, "");
      downloadBlob(blob, `diagnostic-${base}.docx`);
    } catch {
      setExportError("Could not generate the Word document. You can still use Print / Save as PDF.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          ← Analyse another report
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {exportError && (
            <span className="text-xs text-red-600 dark:text-red-400">{exportError}</span>
          )}
          <button
            type="button"
            onClick={handleDownloadWord}
            disabled={exporting}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {exporting ? "Preparing…" : "Download Word (.docx)"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Print / Save as PDF
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-500/10 dark:text-amber-300">
        <p className="font-semibold">Initial diagnostic only — not a mark or assessment decision.</p>
        <p className="mt-1">
          All AI-generated findings must be checked by a qualified teacher against the original
          report and the official assessment requirements before being used or shared.
          {unverifiedCount > 0 && (
            <>
              {" "}
              {unverifiedCount} quote{unverifiedCount === 1 ? "" : "s"} could not be verified against
              the extracted text and {unverifiedCount === 1 ? "is" : "are"} marked{" "}
              <span className="whitespace-nowrap">⚠</span> — double-check{" "}
              {unverifiedCount === 1 ? "it" : "them"} in particular.
            </>
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {result.document_title_guess || fileName}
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
          <div className="flex gap-1">
            <dt className="font-medium">Analysed against:</dt>
            <dd>{describeRubricMeta(criteriaMeta)}</dd>
          </div>
        </dl>
        <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Overall summary
        </h3>
        <p className="mt-1 text-slate-700 dark:text-slate-300">{result.overall_summary}</p>
      </div>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Top 3 Priorities for Improvement
        </h3>
        <PriorityCards priorities={result.priority_areas} />
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Findings by Lens
        </h3>
        <div
          role="tablist"
          aria-label="Assessment lenses"
          className="flex flex-wrap gap-1 border-b border-slate-200 no-print dark:border-slate-800"
        >
          {CRITERION_ORDER.map((id) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={activeTab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setActiveTab(id)}
              className={`-mb-px rounded-t-md border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === id
                  ? "border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {CRITERION_LABELS[id]}
            </button>
          ))}
        </div>

        {CRITERION_ORDER.map((id) => {
          const summary = result.criterion_summaries.find((c) => c.criterion === id);
          const findings = result.findings.filter((f) => f.criterion === id);
          const active = activeTab === id;
          return (
            // Inactive tabs stay in the DOM so Print / Save as PDF captures all three lenses.
            <div
              key={id}
              role="tabpanel"
              id={`panel-${id}`}
              aria-labelledby={`tab-${id}`}
              className={active ? "pt-4" : "hidden pt-4 print:block"}
            >
              <h4 className="hidden text-base font-semibold text-slate-900 print:block dark:text-slate-100">
                {CRITERION_LABELS[id]}
              </h4>
              {summary && (
                <div className="mb-4 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/60">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Overall for this lens:
                    </span>
                    <JudgementBadge judgement={summary.overall_judgement} />
                  </div>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{summary.summary}</p>
                </div>
              )}
              <div className="space-y-4">
                {findings.map((f, i) => (
                  <FindingCard key={i} finding={f} />
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="print:break-inside-avoid">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Evidence Table
        </h3>
        <EvidenceTable findings={result.findings} />
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        AI-generated initial diagnostic. Not a mark, grade, or official assessment decision. Verify
        every finding — especially quotes marked ⚠ — against the original report and the official
        assessment requirements. Uploaded reports and generated analyses are not stored; closing or
        resetting this page discards them.
      </p>
    </div>
  );
}
