import type { Snapshot } from "@vd/battle-core";
type Unit = Snapshot["p"];
export type Pose = Pick<Unit, "x" | "y" | "face" | "step" | "move"> & {
  f: number;
  id: number;
  lean: number;
};
const { atan2, sin, cos, exp, hypot, min, max } = Math;
function turn(a: number, b: number) {
  return atan2(sin(b - a), cos(b - a));
}

// Before the first input there is no previous tick to interpolate from.
// Negative time would make an unset launchEnd (0) look like a knock-up.
export function renderFrame(tick: number, phase: number, interval: number) {
  return max(0, tick - (1 - phase) * interval);
}

// Copy the mutable simulation values once per tick. Never feed a drawn pose back into collision.
export function record(path: Pose[], u: Unit, id: number, f: number) {
  let prev = path.at(-1);
  if (
    prev &&
    (id !== prev.id ||
      f < prev.f ||
      f - prev.f > 5 ||
      hypot(u.x - prev.x, u.y - prev.y) > 125)
  ) {
    path.length = 0;
    prev = undefined;
  }
  if (prev?.f === f) return;
  const ticks = prev ? f - prev.f : 1;
  const blend = 1 - exp(-ticks * 0.46);
  const velocity = prev ? (u.x - prev.x) / ticks : 0;
  const goal = max(-0.24, min(0.24, velocity * 0.013));
  path.push({
    x: u.x,
    y: u.y,
    id,
    f,
    step: u.step,
    face: prev
      ? prev.face + turn(prev.face, u.face) * (1 - exp(-ticks * 0.68))
      : u.face,
    move: prev ? prev.move + (u.move - prev.move) * blend : u.move,
    lean: prev ? prev.lean + (goal - prev.lean) * blend : 0,
  });
  if (path.length > 18) path.shift();
}
export function sample(path: Pose[], phase: number) {
  const b = path.at(-1)!,
    a = path.at(-2) ?? b;
  const mix = (x: number, y: number) => x + (y - x) * phase;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    face: mix(a.face, b.face),
    stride: mix(a.move, b.move) * sin(mix(a.step, b.step)),
    lean: mix(a.lean, b.lean),
    frame: mix(a.f, b.f),
  };
}
