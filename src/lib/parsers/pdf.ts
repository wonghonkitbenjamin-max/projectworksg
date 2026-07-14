import { extractText, getDocumentProxy } from "unpdf";
import { DocumentParseError } from "./errors";

export async function extractPdfText(buffer: Buffer): Promise<string> {
  let text: string;
  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const result = await extractText(pdf, { mergePages: true });
    text = result.text;
  } catch {
    throw new DocumentParseError(
      "Could not read this PDF. It may be corrupted or password-protected."
    );
  }

  if (!text.trim()) {
    throw new DocumentParseError(
      "No selectable text was found in this PDF. It may be a scanned image — please upload a text-based PDF or the original Word file."
    );
  }
  return text;
}
