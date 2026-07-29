import type { ITextToSpeech, TTSOptions, Voice } from "../interfaces/ITextToSpeech";

export type OpenAITTSConfig = {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  defaultVoice?: string;
};

/**
 * OpenAI TTS adapter.
 * Uses the /v1/audio/speech endpoint.
 * Supports streaming PCM for real-time Orb playback.
 */
export class OpenAITTSAdapter implements ITextToSpeech {
  private config: Required<OpenAITTSConfig>;

  constructor(config: OpenAITTSConfig) {
    this.config = {
      apiKey: config.apiKey,
      baseUrl: config.baseUrl ?? "https://api.openai.com",
      model: config.model ?? "tts-1",
      defaultVoice: config.defaultVoice ?? "alloy",
    };
  }

  async synthesize(text: string, options?: TTSOptions): Promise<ArrayBuffer> {
    const response = await fetch(`${this.config.baseUrl}/v1/audio/speech`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.config.model,
        input: text,
        voice: options?.voice ?? this.config.defaultVoice,
        speed: options?.speed ?? 1.0,
        response_format: options?.format ?? "mp3",
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI TTS error: ${response.status} ${response.statusText}`);
    }

    return response.arrayBuffer();
  }

  synthesizeStream(text: string, options?: TTSOptions): ReadableStream<Uint8Array> {
    const config = this.config;
    const voice = options?.voice ?? config.defaultVoice;
    const speed = options?.speed ?? 1.0;

    return new ReadableStream({
      async start(controller) {
        const response = await fetch(`${config.baseUrl}/v1/audio/speech`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: config.model,
            input: text,
            voice,
            speed,
            response_format: "pcm",
          }),
        });

        if (!response.ok || !response.body) {
          controller.error(new Error(`OpenAI TTS stream error: ${response.status}`));
          return;
        }

        const reader = response.body.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }
        } finally {
          controller.close();
          reader.releaseLock();
        }
      },
    });
  }

  async listVoices(): Promise<Voice[]> {
    return [
      { id: "alloy", name: "Alloy" },
      { id: "echo", name: "Echo" },
      { id: "fable", name: "Fable" },
      { id: "onyx", name: "Onyx" },
      { id: "nova", name: "Nova" },
      { id: "shimmer", name: "Shimmer" },
    ];
  }
}
