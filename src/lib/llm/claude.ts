import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { LLMError, LLMNotConfiguredError } from "./errors";
import type { LLMProvider, StructuredRequest } from "./types";

const DEFAULT_MODEL = "claude-sonnet-5";

function describeAnthropicError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) {
    return "The assessment model rejected the configured ANTHROPIC_API_KEY. Check that it's valid.";
  }
  if (err instanceof Anthropic.RateLimitError) {
    return "The assessment model is rate-limited right now. Please wait a moment and try again.";
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return "Could not reach the assessment model's API. Check network connectivity and try again.";
  }
  if (err instanceof Anthropic.APIError) {
    return `The assessment model returned an error: ${err.message}`;
  }
  if (err instanceof Error) {
    return `Assessment failed: ${err.message}`;
  }
  return "Assessment failed due to an unknown error.";
}

export class ClaudeProvider implements LLMProvider {
  readonly id = "claude";
  private client: Anthropic;
  private model: string;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new LLMNotConfiguredError(
        "Claude is the active provider but ANTHROPIC_API_KEY is not set. Either add the key to .env.local, " +
          "or add the line LLM_PROVIDER=gemini to .env.local to use Gemini's free tier instead. " +
          "You must stop the app (Ctrl+C) and run npm run dev again after editing .env.local — " +
          "it is only read at startup."
      );
    }
    this.client = new Anthropic({ apiKey });
    this.model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  }

  async generateStructured<T>(request: StructuredRequest<T>): Promise<T> {
    let message;
    try {
      message = await this.client.messages.parse({
        model: this.model,
        max_tokens: request.maxTokens ?? 8000,
        // The system prompt (reference criteria + instructions) is identical
        // for every report, so cache it: marking several reports in a row bills
        // this prefix at cache-read rates instead of full price. The report
        // text stays in the user turn, after the breakpoint, so each report
        // still gets its own uncached suffix.
        system: [
          { type: "text", text: request.system, cache_control: { type: "ephemeral" } },
        ],
        messages: [{ role: "user", content: request.prompt }],
        output_config: {
          effort: request.effort ?? "high",
          format: zodOutputFormat(request.schema),
        },
      });
    } catch (err) {
      throw new LLMError(describeAnthropicError(err));
    }

    if (message.stop_reason === "refusal") {
      throw new LLMError("The assessment model declined to process this report.");
    }
    if (!message.parsed_output) {
      throw new LLMError(
        `The assessment model did not return a structured result (stop reason: ${
          message.stop_reason ?? "unknown"
        }). Try again — if this keeps happening, the report may be unusually long.`
      );
    }
    return message.parsed_output;
  }
}
