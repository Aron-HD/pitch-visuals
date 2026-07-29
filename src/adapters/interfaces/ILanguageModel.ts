export interface ILanguageModel {
  /** Single completion */
  complete(messages: Message[], options?: CompletionOptions): Promise<LLMResponse>;

  /** Streaming completion */
  stream(messages: Message[], options?: CompletionOptions): AsyncIterable<LLMChunk>;
}

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LLMResponse = {
  voice: string;
  visual?: string;
};

export type LLMChunk = {
  delta: string;
  channel: "voice" | "visual";
  done: boolean;
};

export type CompletionOptions = {
  model?: string;
  temperature?: number;
  maxTokens?: number;
};
