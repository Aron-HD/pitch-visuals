import type { ITextToSpeech, TTSOptions, Voice } from "../interfaces/ITextToSpeech";

export type KokoroTTSConfig = {
  baseUrl?: string;
  defaultVoice?: string;
};

/**
 * Kokoro TTS adapter.
 * Kokoro exposes an OpenAI-compatible API at /v1/audio/speech.
 * Run locally: pip install kokoro-onnx && kokoro-serve
 * Or Docker: ghcr.io/hexgrad/kokoro
 * Default port: 8880
 */
export class KokoroTTSAdapter implements ITextToSpeech {
  private config: Required<KokoroTTSConfig>;

  constructor(config?: KokoroTTSConfig) {
    this.config = {
      baseUrl: config?.baseUrl ?? "http://localhost:8880",
      defaultVoice: config?.defaultVoice ?? "af_heart",
    };
  }

  async synthesize(text: string, options?: TTSOptions): Promise<ArrayBuffer> {
    const response = await fetch(`${this.config.baseUrl}/v1/audio/speech`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "kokoro",
        input: text,
        voice: options?.voice ?? this.config.defaultVoice,
        speed: options?.speed ?? 1.0,
        response_format: options?.format ?? "mp3",
      }),
    });

    if (!response.ok) {
      throw new Error(`Kokoro TTS error: ${response.status} ${response.statusText}`);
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "kokoro",
            input: text,
            voice,
            speed,
            response_format: "pcm",
            stream: true,
          }),
        });

        if (!response.ok || !response.body) {
          controller.error(new Error(`Kokoro TTS stream error: ${response.status}`));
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
    // Kokoro voices — subset of available options
    return [
      { id: "af_heart", name: "Heart (American Female)" },
      { id: "af_bella", name: "Bella (American Female)" },
      { id: "am_adam", name: "Adam (American Male)" },
      { id: "am_michael", name: "Michael (American Male)" },
      { id: "bf_emma", name: "Emma (British Female)" },
      { id: "bm_george", name: "George (British Male)" },
    ];
  }
}
