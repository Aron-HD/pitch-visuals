import { Scene } from "../lib/analyser";

export function SceneOverlay({ scene, hidden }: { scene: Scene; hidden: boolean }) {
  return <div className={`overlay${hidden ? " hidden" : ""}`}>{scene.title}</div>;
}
