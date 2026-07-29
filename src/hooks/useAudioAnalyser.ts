import { useEffect, useRef, useState, useCallback } from "react";

export function useAudioAnalyser(audioElement: HTMLAudioElement | null) {
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const smoothedRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [volume, setVolume] = useState(0);
  const [ready, setReady] = useState(false);

  const init = useCallback(() => {
    if (!audioElement || ctxRef.current) return;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    const source = ctx.createMediaElementSource(audioElement);
    source.connect(analyser);
    analyser.connect(ctx.destination);
    ctxRef.current = ctx;
    analyserRef.current = analyser;
    sourceRef.current = source;
    setReady(true);
  }, [audioElement]);

  useEffect(() => {
    if (!ready || !analyserRef.current) return;
    const analyser = analyserRef.current;
    const buffer = new Uint8Array(analyser.fftSize);

    const tick = () => {
      analyser.getByteTimeDomainData(buffer);
      let sum = 0;
      for (let i = 0; i < buffer.length; i++) {
        const v = (buffer[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.min(1, Math.sqrt(sum / buffer.length) * 3);
      smoothedRef.current = smoothedRef.current * 0.82 + rms * 0.18;
      setVolume(smoothedRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [ready]);

  return { volume, init };
}
