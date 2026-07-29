import { extractText, getDocumentProxy } from "unpdf";
import { DocumentParseError } from "./errors";
import { splitIntoParagraphs, type ExtractedDocument, type DocumentSegment } from "./types";

export async function extractPdfDocument(buffer: Buffer): Promise<ExtractedDocument> {
  let pages: string[];
  let totalPages: number;
  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const result = await extractText(pdf);
    pages = result.text;
    totalPages = result.totalPages;
  } catch {
    throw new DocumentParseError(
      "Could not read this PDF. It may be corrupted or password-protected."
    );
  }

  const segments: DocumentSegment[] = [];
  pages.forEach((pageText, pageIndex) => {
    splitIntoParagraphs(pageText).forEach((text, paragraphIndex) => {
      segments.push({ page: pageIndex + 1, paragraph: paragraphIndex + 1, text });
    });
  });

  if (segments.length === 0) {
    throw new DocumentParseError(
      "No selectable text was found in this PDF. It may be a scanned image — please upload a text-based PDF or the original Word file."
    );
  }
  return { segments, pageCount: totalPages };
}
