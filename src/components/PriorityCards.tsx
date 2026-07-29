import type { PriorityArea } from "@/lib/assessment/schema";
import { CRITERION_LABELS } from "@/lib/rubrics/types";

export function PriorityCards({ priorities }: { priorities: PriorityArea[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {priorities.map((p, i) => (
        <article
          key={i}
          className="flex flex-col rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-500/10 print:break-inside-avoid"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white dark:bg-indigo-500">
              {i + 1}
            </span>
            <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
              {CRITERION_LABELS[p.criterion]}
            </span>
          </div>
          <h4 className="mt-2 font-semibold text-slate-900 dark:text-slate-100">{p.title}</h4>
          <p className="mt-1 flex-1 text-sm text-slate-700 dark:text-slate-300">{p.description}</p>
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">Next step: </span>
            {p.suggested_action}
          </p>
        </article>
      ))}
    </div>
  );
}
