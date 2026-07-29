export interface ISpeechToText {
  /** Transcribe audio to text */
  transcribe(
    audio: ArrayBuffer | string,
    options?: STTOptions
  ): Promise<string>;

  /** Stream transcription for real-time input */
  transcribeStream?(
    stream: ReadableStream<Uint8Array>
  ): AsyncIterable<TranscriptChunk>;
}

export type STTOptions = {
  language?: string;
  prompt?: string;
};

export type TranscriptChunk = {
  text: string;
  isFinal: boolean;
  confidence?: number;
};
