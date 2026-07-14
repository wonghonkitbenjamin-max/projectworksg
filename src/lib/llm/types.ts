import type { z } from "zod";

export interface StructuredRequest<T> {
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
  effort?: "low" | "medium" | "high" | "xhigh" | "max";
}

/**
 * Provider-agnostic interface for the assessment engine. Add a new adapter
 * (e.g. lib/llm/openai.ts) and register it in lib/llm/index.ts to support a
 * different backend — nothing else in the app needs to change.
 */
export interface LLMProvider {
  readonly id: string;
  generateStructured<T>(request: StructuredRequest<T>): Promise<T>;
}
