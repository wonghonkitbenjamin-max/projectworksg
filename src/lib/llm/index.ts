import { ClaudeProvider } from "./claude";
import { GeminiProvider } from "./gemini";
import { LLMError } from "./errors";
import type { LLMProvider } from "./types";

export { LLMError, LLMNotConfiguredError } from "./errors";
export type { LLMProvider, StructuredRequest } from "./types";

let cachedProvider: LLMProvider | null = null;
let cachedProviderId: string | null = null;

/** Selected via LLM_PROVIDER env var (defaults to "gemini"). */
export function getLLMProvider(): LLMProvider {
  const providerId = process.env.LLM_PROVIDER || "gemini";

  if (cachedProvider && cachedProviderId === providerId) {
    return cachedProvider;
  }

  switch (providerId) {
    case "claude":
      cachedProvider = new ClaudeProvider();
      break;
    case "gemini":
      cachedProvider = new GeminiProvider();
      break;
    default:
      throw new LLMError(
        `Unsupported LLM_PROVIDER "${providerId}". Add a new adapter in src/lib/llm to support it.`
      );
  }
  cachedProviderId = providerId;
  return cachedProvider;
}
