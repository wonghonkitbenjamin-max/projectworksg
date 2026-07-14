import type { VerifiedCriterionAssessment } from "@/lib/assessment/schema";
import { CRITERION_LABELS } from "@/lib/rubrics/types";
import { RatingBadge } from "./RatingBadge";
import { EvidenceList } from "./EvidenceList";

export function CriterionSection({ criterion }: { criterion: VerifiedCriterionAssessment }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {CRITERION_LABELS[criterion.criterion]}
        </h3>
        <RatingBadge rating={criterion.rating} />
      </div>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{criterion.ratingRationale}</p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <EvidenceList
          title="Strengths"
          items={criterion.strengths}
          variant="strength"
          emptyText="No clear strengths identified for this criterion."
        />
        <EvidenceList
          title="Areas to Develop"
          items={criterion.weaknesses}
          variant="weakness"
          emptyText="No notable weaknesses identified for this criterion."
        />
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
        <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
          Suggestions for Advising the Student
        </h4>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          {criterion.teacherAdvice.map((advice, i) => (
            <li key={i}>{advice}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
