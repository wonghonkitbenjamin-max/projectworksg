import { getRubricConfig } from "@/lib/rubrics/store";
import { RubricManager } from "@/components/RubricManager";

// This reads data/rubrics.json from disk on every request. Without this,
// Next.js would prerender the page once at build time and keep serving that
// snapshot, so teacher edits would never show up on reload.
export const dynamic = "force-dynamic";

export default async function RubricsPage() {
  const rubric = await getRubricConfig();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <RubricManager initialRubric={rubric} />
    </main>
  );
}
