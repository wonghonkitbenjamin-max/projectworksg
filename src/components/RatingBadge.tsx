import type { RatingBand } from "@/lib/assessment/schema";

const STYLES: Record<RatingBand, string> = {
  "Exceeds Expectations": "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/30",
  "Meets Expectations": "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-400/30",
  "Below Expectations": "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/30",
};

export function RatingBadge({ rating }: { rating: RatingBand }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${STYLES[rating]}`}
    >
      {rating}
    </span>
  );
}
