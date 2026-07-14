import mammoth from "mammoth";
import { DocumentParseError } from "./errors";

export async function extractDocxText(buffer: Buffer): Promise<string> {
  let value: string;
  try {
    const result = await mammoth.extractRawText({ buffer });
    value = result.value;
  } catch {
    throw new DocumentParseError(
      "Could not read this Word document. It may be corrupted or password-protected."
    );
  }

  if (!value.trim()) {
    throw new DocumentParseError("No readable text was found in this Word document.");
  }
  return value;
}
