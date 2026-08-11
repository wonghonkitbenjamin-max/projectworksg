import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { LLMError, LLMNotConfiguredError } from "./errors";
import type { LLMProvider, StructuredRequest } from "./types";

// An alias that tracks the current Flash model — Google retires pinned
// versions for new API users (e.g. gemini-2.5-flash), so a moving alias is
// the more durable default. Pin via GEMINI_MODEL if you need reproducibility.
const DEFAULT_MODEL = "gemini-flash-latest";

const BLOCKED_FINISH_REASONS = new Set([
  "SAFETY",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII",
  "RECITATION",
]);

export class GeminiProvider implements LLMProvider {
  readonly id = "gemini";
  private client: GoogleGenAI;
  private model: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new LLMNotConfiguredError(
        "Gemini is the active provider but GEMINI_API_KEY is not set. Add the key to .env.local " +
          "(get a free one from https://aistudio.google.com/apikey). You must stop the app (Ctrl+C) " +
          "and run npm run dev again after editing .env.local — it is only read at startup."
      );
    }
    this.client = new GoogleGenAI({ apiKey });
    this.model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  }

  async generateStructured<T>(request: StructuredRequest<T>): Promise<T> {
    // Gemini's responseJsonSchema supports a documented subset of JSON Schema
    // keywords, which doesn't include the top-level "$schema" marker zod emits.
    const jsonSchema = z.toJSONSchema(request.schema, { reused: "ref" }) as Record<
      string,
      unknown
    >;
    delete jsonSchema.$schema;

    let response;
    try {
      response = await this.client.models.generateContent({
        model: this.model,
        contents: request.prompt,
        config: {
          systemInstruction: request.system,
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          maxOutputTokens: request.maxTokens ?? 8000,
        },
      });
    } catch (err) {
      throw new LLMError(describeGeminiError(err));
    }

    const candidate = response.candidates?.[0];
    const finishReason = candidate?.finishReason as string | undefined;

    if (finishReason && BLOCKED_FINISH_REASONS.has(finishReason)) {
      throw new LLMError("The assessment model declined to process this report.");
    }
    if (finishReason === "MAX_TOKENS") {
      throw new LLMError(
        "The assessment model ran out of output space before finishing. Try again — if this keeps happening, the report may be unusually long."
      );
    }

    const text = response.text;
    if (!text) {
      throw new LLMError(
        `The assessment model did not return a result (finish reason: ${finishReason ?? "unknown"}).`
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new LLMError("The assessment model returned output that could not be parsed as JSON.");
    }

    const result = request.schema.safeParse(parsed);
    if (!result.success) {
      throw new LLMError(
        `The assessment model's output did not match the expected structure: ${result.error.message}`
      );
    }
    return result.data;
  }
}

function describeGeminiError(err: unknown): string {
  if (err instanceof ApiError) {
    // Gemini reports bad keys as 400 API_KEY_INVALID rather than 401/403.
    if (err.status === 401 || err.status === 403 || err.message.includes("API_KEY_INVALID")) {
      return "The assessment model rejected the configured GEMINI_API_KEY. Check that it's valid.";
    }
    if (err.status === 429) {
      return "The assessment model is rate-limited right now. Please wait a moment and try again.";
    }
    return `The assessment model returned an error: ${err.message}`;
  }
  if (err instanceof Error) {
    return `Assessment failed: ${err.message}`;
  }
  return "Assessment failed due to an unknown error.";
}
