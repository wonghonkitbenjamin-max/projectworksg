import { NextResponse } from "next/server";
import { DocumentParseError, extractReportText } from "@/lib/parsers";
import { getRubricConfig } from "@/lib/rubrics/store";
import {
  assessReport,
  ReportTooLongError,
  ReportTooShortError,
} from "@/lib/assessment/engine";
import type { ReportType } from "@/lib/assessment/prompt";
import { LLMError, LLMNotConfiguredError } from "@/lib/llm";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB
const VALID_REPORT_TYPES: ReportType[] = ["project_summary", "individual_reflection"];

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data with a 'file' field." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The uploaded file is empty." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File is too large (max 15MB)." },
      { status: 400 }
    );
  }

  const reportTypeRaw = formData.get("reportType");
  const reportType: ReportType = VALID_REPORT_TYPES.includes(reportTypeRaw as ReportType)
    ? (reportTypeRaw as ReportType)
    : "project_summary";

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const reportText = await extractReportText(file.name, file.type, buffer);
    const rubric = await getRubricConfig();
    const result = await assessReport({ reportText, fileName: file.name, reportType, rubric });
    return NextResponse.json({ result, extractedChars: reportText.length });
  } catch (err) {
    return handleAssessError(err);
  }
}

function handleAssessError(err: unknown): NextResponse {
  if (err instanceof DocumentParseError) {
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
  if (err instanceof ReportTooLongError || err instanceof ReportTooShortError) {
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
  if (err instanceof LLMNotConfiguredError) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }
  if (err instanceof LLMError) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
  console.error("Unexpected error in /api/assess:", err);
  return NextResponse.json(
    { error: "An unexpected error occurred while assessing the report." },
    { status: 500 }
  );
}
