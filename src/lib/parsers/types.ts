/**
 * A citable unit of the uploaded document: one paragraph, tagged with where
 * it sits in the original file so analysis findings can point back to it.
 */
export interface DocumentSegment {
  /** 1-based page number, or null for formats without page info (.docx). */
  page: number | null;
  /** 1-based paragraph number — within the page for PDFs, within the whole document for .docx. */
  paragraph: number;
  text: string;
}

export interface ExtractedDocument {
  segments: DocumentSegment[];
  /** Total pages in the source file, or null when the format has no page concept (.docx). */
  pageCount: number | null;
}

/** Human-readable location label, e.g. "Page 2, para 3" or "Para 7". Used in prompts, verification, and the UI. */
export function formatSegmentLocation(segment: {
  page: number | null;
  paragraph: number;
}): string {
  return segment.page === null
    ? `Para ${segment.paragraph}`
    : `Page ${segment.page}, para ${segment.paragraph}`;
}

/** The document's plain text, reconstructed from its segments. */
export function segmentsToFullText(segments: DocumentSegment[]): string {
  return segments.map((s) => s.text).join("\n\n");
}

/**
 * Splits a block of extracted text into paragraph-sized pieces.
 *
 * PDF text extraction often loses paragraph breaks (everything comes out as
 * one run of lines), so after splitting on blank lines we further break any
 * oversized chunk at sentence boundaries. The goal is citable units a teacher
 * can find again, not perfect fidelity to the author's paragraphing.
 */
const MAX_PARAGRAPH_CHARS = 900;

export function splitIntoParagraphs(text: string): string[] {
  const rough = text
    .split(/\n\s*\n/)
    .map((chunk) => chunk.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  for (const chunk of rough) {
    if (chunk.length <= MAX_PARAGRAPH_CHARS) {
      paragraphs.push(chunk);
      continue;
    }
    const sentences = chunk.match(/[^.!?]+[.!?]+(?:['")\]]+)?\s*|[^.!?]+$/g) ?? [chunk];
    let current = "";
    for (const sentence of sentences) {
      if (current && current.length + sentence.length > MAX_PARAGRAPH_CHARS) {
        paragraphs.push(current.trim());
        current = "";
      }
      current += sentence;
    }
    if (current.trim()) paragraphs.push(current.trim());
  }
  return paragraphs;
}
