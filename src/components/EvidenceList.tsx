import type { VerifiedEvidenceItem } from "@/lib/assessment/schema";

const ACCENTS = {
  strength: "border-emerald-300 dark:border-emerald-700",
  weakness: "border-amber-300 dark:border-amber-700",
} as const;

export function EvidenceList({
  title,
  items,
  variant,
  emptyText,
}: {
  title: string;
  items: VerifiedEvidenceItem[];
  variant: "strength" | "weakness";
  emptyText: string;
}) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500 italic dark:text-slate-400">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li
              key={i}
              className={`border-l-2 pl-3 ${ACCENTS[variant]}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.point}</p>
                <span className="text-xs text-slate-500 dark:text-slate-400">{item.location}</span>
              </div>
              <blockquote className="mt-1 text-sm text-slate-600 italic dark:text-slate-400">
                &ldquo;{item.quote}&rdquo;
                {!item.verified && (
                  <span
                    title="This quote could not be verified verbatim against the source document — double-check it before relying on it."
                    className="ml-2 not-italic text-amber-600 dark:text-amber-400"
                  >
                    ⚠ unverified
                  </span>
                )}
              </blockquote>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{item.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
