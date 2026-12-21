import { loadPartyMoves, partyPose, paintChain } from "./partyMoves";
import { detailedFrame } from "./spriteDetail";
import { poseFor, legendAt, styles, type Move } from "@vd/game-data";
import type { Snapshot } from "@vd/battle-core";
import type { Pose } from "./motion";

type Unit = Snapshot["p"];
export const direction = (angle: number) =>
  ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8;
export type Animation = { name: string; angle: number; progress: number };
const durations = {
  light: 13,
  alt: 14,
  heavy: 24,
  parry: 11,
  cast: 17,
  ultimate: 29,
  hurt: 11,
  evade: 10,
  guard: 8,
  die: 48,
  idle: 0,
};
// Map simulation ticks to the source frame where the fist, foot or spell connects.
export function comboProgress(move: Move, age: number) {
  const { contact, frames, impact, ticks, hits } = move;
  const last = hits[hits.length - 1];
  const finalFrame = contact + 3 * (hits.length - 1);
  const source =
    age <= impact
      ? (age / impact) * contact
      : age <= last
        ? contact + ((age - impact) * 3) / 4
        : finalFrame + ((frames - finalFrame) * (age - last)) / (ticks - last);
  return Math.min(1, (source + 0.001) / frames);
}
export function cueProgress(
  {
    impact,
    contact,
    frames,
    ticks,
  }: { impact: number; contact: number; frames: number; ticks: number },
  age: number,
) {
  const source =
    age <= impact
      ? (age * contact) / impact
      : contact + ((frames - contact) * (age - impact)) / (ticks - impact);
  return (source + 0.001) / frames;
}
// Re-time alternate follow-throughs to the original combat contact.
export function comboPose(id: number, path: string, age: number) {
  const move = styles[id].moves[path];
  const sequence = partyPose(id, path, age, move.impact, move.ticks);
  if (sequence) return sequence;
  const variant =
    path === "LLH" || path === "HHL" || path === "LLL" || path.endsWith("HHH")
      ? 3
      : path.endsWith("HH")
        ? 1
        : undefined;
  if (variant === undefined || move.hits.length > 1 || path.length >= 6)
    return { name: move.clip, progress: comboProgress(move, age) };
  const cue = poseFor(id, variant);
  return {
    name: cue.clip,
    progress: cueProgress(
      { ...cue, impact: move.impact, ticks: move.ticks },
      age,
    ),
  };
}
export function animation(
  u: Unit,
  id: number,
  frame: number,
  time: number,
  guard: boolean,
  charge: number,
  path: Pose[],
  endTicks: number,
): Animation {
  const age = Math.max(0, frame - u.actionAt);
  const name = u.action;
  if (u.hp === 0)
    return { name: "die", angle: u.face, progress: endTicks / 48 };
  if (guard)
    return {
      name: "guard",
      angle: u.face,
      progress: Math.min(1, age / 7),
    };
  const move = styles[id].moves[u.combo];
  if (charge)
    return {
      name: move?.clip ?? "heavy",
      angle: u.face,
      progress:
        Math.min(1, charge / 30) *
        (move ? (move.contact / move.frames) * 0.6 : 0.26),
    };
  if (move && age < move.ticks) {
    return {
      ...comboPose(id, u.combo, age),
      angle: u.actionFace,
    };
  }
  if (u.cue && age < u.cue.ticks) {
    const sequence =
      u.cue.route &&
      partyPose(id, u.cue.route, age, u.cue.impact, u.cue.ticks, true);
    if (sequence)
      return {
        name: sequence.name,
        progress: cueProgress(u.cue, age),
        angle: u.actionFace,
      };
    return { name, angle: u.actionFace, progress: cueProgress(u.cue, age) };
  }
  if (!u.cue && !move && name && name !== "guard" && age < durations[name]) {
    const progress = age / durations[name];
    // Accelerate the windup to meet the combat tick for the first light hit.
    return {
      name,
      angle: u.actionFace,
      progress:
        name === "light" || name === "alt" ? Math.sqrt(progress) : progress,
    };
  }
  if (u.move > 0.03) {
    const motion = u.move < 0.55 ? "walk" : "run";
    return {
      name: motion,
      angle: u.face,
      progress: ((u.step / (Math.PI * 2)) * 0.84) % 1,
    };
  }
  return {
    name: "idle",
    angle: u.face,
    progress: (time * 0.56 + id * 0.21) % 1,
  };
}
export function drawFighter(
  ctx: CanvasRenderingContext2D,
  id: number,
  x: number,
  y: number,
  pose: Animation,
  size = 1,
) {
  return drawLegend(ctx, id, x, y, pose, size);
}
const portraits = new Map<number, HTMLImageElement>(),
  animated = new Map<number, HTMLImageElement>();
export async function loadLegends(ids: number[], preview = false) {
  const images = preview ? portraits : animated;
  await Promise.all(
    [...new Set(ids)]
      .filter((id) => legendAt(id) && !images.has(id))
      .map(async (id) => {
        const img = new Image();
        img.src =
          "/fighters/legends/" +
          legendAt(id).asset +
          (preview ? "-face" : "") +
          ".webp";
        await Promise.all([
          img.decode(),
          preview ? undefined : loadPartyMoves(id),
        ]);
        images.set(id, img);
      }),
  );
}
const legendClips: Record<string, [number, number]> = {
  idle: [0, 10],
  walk: [10, 10],
  run: [10, 10],
  evade: [10, 10],
  guard: [20, 1],
  parry: [20, 5],
  hurt: [20, 5],
  die: [25, 10],
  light: [35, 10],
  alt: [45, 10],
  heavy: [55, 12],
  cast: [45, 10],
  ultimate: [67, 13],
};
export function spriteCell(pose: Animation) {
  if (pose.name.startsWith("chain")) return 80 + Number(pose.name.slice(5));
  const [first, count] = legendClips[pose.name] ?? legendClips.idle;
  return (
    first + Math.min(count - 1, Math.floor(Math.max(0, pose.progress) * count))
  );
}
function drawLegend(
  ctx: CanvasRenderingContext2D,
  id: number,
  x: number,
  y: number,
  pose: Animation,
  size: number,
) {
  const sheet = animated.get(id),
    img = sheet ?? portraits.get(id);
  if (!img) return false;
  const cell = sheet ? spriteCell(pose) : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.cos(pose.angle) < 0 ? -size : size, size);
  if (pose.name === "evade")
    ctx.rotate(0.27 * Math.sin(pose.progress * Math.PI));
  if (sheet && cell >= 80) paintChain(ctx, id, cell - 80);
  else if (sheet && size >= 1)
    ctx.drawImage(detailedFrame(sheet, id, cell), -160, -178, 320, 240);
  else
    ctx.drawImage(
      img,
      (cell % 8) * 320,
      Math.floor(cell / 8) * 240,
      320,
      240,
      -160,
      -178,
      320,
      240,
    );
  ctx.restore();
  return true;
}
