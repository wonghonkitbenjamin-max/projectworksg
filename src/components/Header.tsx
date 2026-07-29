import Link from "next/link";

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8">
      <rect x="4" y="2" width="24" height="28" rx="5" className="fill-indigo-600 dark:fill-indigo-500" />
      <rect x="10" y="0" width="12" height="6" rx="3" className="fill-indigo-400" />
      <rect x="9" y="10" width="14" height="2.5" rx="1.25" className="fill-white/85" />
      <rect x="9" y="15" width="10" height="2.5" rx="1.25" className="fill-white/60" />
      <path d="M10 23 l4 4 l8 -9" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-emerald-300" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark />
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              PW Diagnostic Assistant
            </span>
            <span className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              A-Level Project Work · initial diagnostic
            </span>
          </span>
        </Link>
        <nav className="flex gap-1 text-sm font-medium">
          <Link
            href="/"
            className="rounded-md px-3 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
          >
            Analyse a Report
          </Link>
          <Link
            href="/rubrics"
            className="rounded-md px-3 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
          >
            Reference Criteria
          </Link>
        </nav>
      </div>
    </header>
  );
}
