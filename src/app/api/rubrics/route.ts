import { NextResponse } from "next/server";
import {
  getRubricConfig,
  saveRubricConfig,
  resetRubricConfig,
} from "@/lib/rubrics/store";
import { RubricConfigInputSchema } from "@/lib/rubrics/types";

export const runtime = "nodejs";

export async function GET() {
  const rubric = await getRubricConfig();
  return NextResponse.json({ rubric });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RubricConfigInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid rubric data.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const saved = await saveRubricConfig(parsed.data);
    return NextResponse.json({ rubric: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not save the rubric.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE() {
  const rubric = await resetRubricConfig();
  return NextResponse.json({ rubric });
}
