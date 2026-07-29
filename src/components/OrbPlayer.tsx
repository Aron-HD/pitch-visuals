import { useRef, useEffect, useState, useCallback } from "react";
import { Orb } from "./ui/orb";
import { useAudioAnalyser } from "../hooks/useAudioAnalyser";
import { getSceneAtTime, Scene, scenes } from "../lib/analyser";

export function OrbPlayer({
  presentationMode,
  onSceneChange,
  onTogglePresentation,
}: {
  presentationMode: boolean;
  onSceneChange: (scene: Scene) => void;
  onTogglePresentation: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState(scenes[0]);
  const { getVolume, init } = useAudioAnalyser(audioEl);

  useEffect(() => {
    setAudioEl(audioRef.current);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      const s = getSceneAtTime(audio.currentTime);
      if (s.id !== scene.id) {
        setScene(s);
        onSceneChange(s);
      }
    };
    audio.addEventListener("timeupdate", onTime);
    return () => audio.removeEventListener("timeupdate", onTime);
  }, [scene.id, onSceneChange]);

  const play = () => {
    init();
    audioRef.current?.play();
    setPlaying(true);
  };
  const pause = () => {
    audioRef.current?.pause();
    setPlaying(false);
  };
  const restart = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      play();
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/voiceover.mp3" preload="auto" />
      <div className="orb-wrapper">
        <div className="orb-container">
          <Orb
            volumeMode="manual"
            getInputVolume={getVolume}
            getOutputVolume={getVolume}
            agentState="talking"
            colors={[scene.colours[0], scene.colours[1]]}
          />
        </div>
      </div>
      {!presentationMode && (
        <div className="controls-bar">
          {playing ? (
            <button onClick={pause}>Pause</button>
          ) : (
            <button onClick={play}>Play</button>
          )}
          <button onClick={restart}>Restart</button>
          <div className="separator" />
          <button onClick={onTogglePresentation}>Present</button>
        </div>
      )}
    </>
  );
}
