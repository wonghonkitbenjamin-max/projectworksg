import { AssessmentWorkspace } from "@/components/AssessmentWorkspace";

export default function Home() {
  return (
    <main className="relative flex-1 overflow-hidden">
      {/* decorative background washes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 no-print">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-100/50 blur-3xl dark:bg-amber-500/5" />
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <AssessmentWorkspace />
      </div>
    </main>
  );
}
