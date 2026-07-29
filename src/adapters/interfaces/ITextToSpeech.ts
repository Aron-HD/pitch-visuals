export interface ITextToSpeech {
  /** Generate speech audio from text */
  synthesize(text: string, options?: TTSOptions): Promise<ArrayBuffer>;

  /** Stream speech audio (lower latency) */
  synthesizeStream(text: string, options?: TTSOptions): ReadableStream<Uint8Array>;

  /** List available voices */
  listVoices(): Promise<Voice[]>;
}

export type TTSOptions = {
  voice?: string;
  speed?: number;
  format?: "pcm" | "mp3" | "opus";
};

export type Voice = {
  id: string;
  name: string;
  preview_url?: string;
};
