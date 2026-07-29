export interface Scene {
  id: string;
  start: number;
  end: number;
  title: string;
  colours: [string, string];
}

export const scenes: Scene[] = [
  { id: "intro", start: 0, end: 15, title: "Introduction", colours: ["#CADCFC", "#A0B9D1"] },
  { id: "uk", start: 15, end: 32, title: "United Kingdom", colours: ["#90CAF9", "#5C6BC0"] },
];

export function getSceneAtTime(time: number): Scene {
  return scenes.find((s) => time >= s.start && time < s.end) ?? scenes[0];
}
