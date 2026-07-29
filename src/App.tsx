import { useState, useCallback, useEffect } from "react";
import { OrbPlayer } from "./components/OrbPlayer";
import { Controls } from "./components/Controls";
import { SceneOverlay } from "./components/SceneOverlay";
import { Scene, scenes } from "./lib/analyser";
import "./styles/globals.css";

export default function App() {
  const [presentationMode, setPresentationMode] = useState(false);
  const [scene, setScene] = useState<Scene>(scenes[0]);

  const onSceneChange = useCallback((s: Scene) => setScene(s), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPresentationMode(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className={`app${presentationMode ? " presentation" : ""}`}>
      <OrbPlayer presentationMode={presentationMode} onSceneChange={onSceneChange} />
      <SceneOverlay scene={scene} hidden={presentationMode} />
      <Controls
        presentationMode={presentationMode}
        onTogglePresentation={() => setPresentationMode(true)}
      />
    </div>
  );
}
