import mammoth from "mammoth";
import { DocumentParseError } from "./errors";
import { splitIntoParagraphs, type ExtractedDocument } from "./types";

export async function extractDocxDocument(buffer: Buffer): Promise<ExtractedDocument> {
  let value: string;
  try {
    // mammoth separates source paragraphs with blank lines in its raw-text output.
    const result = await mammoth.extractRawText({ buffer });
    value = result.value;
  } catch {
    throw new DocumentParseError(
      "Could not read this Word document. It may be corrupted or password-protected."
    );
  }

  // Word files carry no reliable page information at parse time (pagination
  // depends on rendering), so segments are numbered by paragraph only.
  const segments = splitIntoParagraphs(value).map((text, i) => ({
    page: null,
    paragraph: i + 1,
    text,
  }));

  if (segments.length === 0) {
    throw new DocumentParseError("No readable text was found in this Word document.");
  }
  return { segments, pageCount: null };
}
