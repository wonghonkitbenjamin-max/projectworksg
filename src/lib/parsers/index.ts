import { extractDocxDocument } from "./docx";
import { extractPdfDocument } from "./pdf";
import { DocumentParseError } from "./errors";
import { segmentsToFullText, type ExtractedDocument } from "./types";

export { DocumentParseError } from "./errors";
export {
  formatSegmentLocation,
  segmentsToFullText,
  type DocumentSegment,
  type ExtractedDocument,
} from "./types";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function extractReportDocument(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<ExtractedDocument> {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf" || mimeType === "application/pdf") {
    return extractPdfDocument(buffer);
  }
  if (ext === "docx" || mimeType === DOCX_MIME) {
    return extractDocxDocument(buffer);
  }
  if (ext === "doc") {
    throw new DocumentParseError(
      "Legacy .doc files aren't supported. Please save the report as .docx or PDF and try again."
    );
  }
  throw new DocumentParseError(
    `Unsupported file type "${ext ?? mimeType}". Please upload a PDF or Word (.docx) file.`
  );
}

/** Convenience for callers that only need the plain text (e.g. rubric drafting). */
export async function extractReportText(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<string> {
  const doc = await extractReportDocument(fileName, mimeType, buffer);
  return segmentsToFullText(doc.segments);
}
