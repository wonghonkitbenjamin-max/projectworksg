import { extractDocxText } from "./docx";
import { extractPdfText } from "./pdf";
import { DocumentParseError } from "./errors";

export { DocumentParseError } from "./errors";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function extractReportText(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<string> {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf" || mimeType === "application/pdf") {
    return extractPdfText(buffer);
  }
  if (ext === "docx" || mimeType === DOCX_MIME) {
    return extractDocxText(buffer);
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
