import type { Weight } from "./hitstop";
import type { Finisher, Motion } from "@vd/game-data";
export type Strike = {
  x: number;
  y: number;
  a: number;
  radius: number;
  kind:
    | "slash"
    | "thrust"
    | "beam"
    | "cone"
    | "nova"
    | "zone"
    | "trap"
    | "dash";
  power: number;
  weight: Weight;
  stagger: number;
  push: number;
  breakGuard: boolean;
  drain: boolean;
  start: number;
  impact: number;
  end: number;
  spent: boolean;
  color: string;
  origin: number;
  motion?: Motion;
  air?: "light" | "heavy" | "slam";
  basic?: "L" | "H";
  lastHit?: boolean;
  electric?: boolean;

  skill?: string;
  signature?: string;
  finisher?: boolean;
  motif?: Finisher["motif"];
};
export function covers(
  h: Pick<Strike, "x" | "y" | "a" | "radius" | "kind">,
  x: number,
  y: number,
) {
  const dx = x - h.x,
    dy = y - h.y,
    forward = dx * Math.cos(h.a) + dy * Math.sin(h.a),
    cross = Math.abs(dy * Math.cos(h.a) - dx * Math.sin(h.a));
  if (h.kind === "thrust")
    return forward >= -12 && forward <= h.radius + 20 && cross < 42;
  if (h.kind === "beam" || h.kind === "dash")
    return forward >= -24 && forward < h.radius + 24 && cross < 52;
  const distance = Math.hypot(dx, dy);
  if (distance > h.radius + 20) return false;
  if (h.kind === "slash" || h.kind === "cone")
    return forward >= distance * (h.kind === "slash" ? 0.25 : 0.6);
  return true;
}
