export class LLMError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LLMError";
  }
}

/** The active provider is missing required configuration (e.g. an API key). */
export class LLMNotConfiguredError extends LLMError {
  constructor(message: string) {
    super(message);
    this.name = "LLMNotConfiguredError";
  }
}
