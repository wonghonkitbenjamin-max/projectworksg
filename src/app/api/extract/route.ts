import { NextResponse } from "next/server";
import { DocumentParseError, extractReportDocument } from "@/lib/parsers";
import {
  checkReportLength,
  ReportTooLongError,
  ReportTooShortError,
} from "@/lib/assessment/engine";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB

/**
 * Stage 1 of the analysis flow: parse the uploaded report into page/paragraph
 * segments and return them to the browser. The file and its text are handled
 * entirely in memory for this one request — nothing is written to disk or
 * retained after the response is sent.
 */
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
    return NextResponse.json({ error: "File is too large (max 15MB)." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const doc = await extractReportDocument(file.name, file.type, buffer);
    checkReportLength(doc.segments);
    return NextResponse.json({
      segments: doc.segments,
      pageCount: doc.pageCount,
      paragraphCount: doc.segments.length,
    });
  } catch (err) {
    if (err instanceof DocumentParseError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    if (err instanceof ReportTooLongError || err instanceof ReportTooShortError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("Unexpected error in /api/extract:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while extracting the report." },
      { status: 500 }
    );
  }
}
