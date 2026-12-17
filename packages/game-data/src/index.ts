import { legends } from "./legends";
export * from "./legends";
export * from "./arts";
export const ink = "#102333",
  ivory = "#fff3d5",
  gold = "#ffd487",
  fire = "#ff9155",
  ice = "#60eff0";
export const S = 0.57,
  Y = 376;
export const names = legends.map((h) => h.name);
export const colors = legends.map((h) => h.color);
export function bench(hp: number[], current: number) {
  return hp.map((_, i) => i).filter((i) => i !== current);
}

export const defaultTeams = [
  [0, 1, 2],
  [3, 4, 5],
];
export * from "./combos";
export * from "./skills";
export * from "./arenas";
