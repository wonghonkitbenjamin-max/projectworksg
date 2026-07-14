import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 no-print">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            PW Assessment Assistant
          </span>
          <span className="hidden text-sm text-slate-500 sm:inline dark:text-slate-400">
            A-Level Project Work · first-pass analysis
          </span>
        </Link>
        <nav className="flex gap-1 text-sm font-medium">
          <Link
            href="/"
            className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Assess a Report
          </Link>
          <Link
            href="/rubrics"
            className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reference Criteria
          </Link>
        </nav>
      </div>
    </header>
  );
}
