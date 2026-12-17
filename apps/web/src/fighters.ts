import { styles, type Move } from "@vd/game-data";
import type { Snapshot } from "@vd/battle-core";
import type { Pose } from "./motion";

type Unit = Snapshot["p"];
type Frame = [number, number, number, number, number, number];
type Atlas = { image: HTMLImageElement; clips: Record<string, Frame[][]> };
const roster = ["knight", "boxer", "mage", "mage", "knight", "boxer"] as const;
const scale = { knight: 1.38, boxer: 1.8, mage: 0.95 };
const assets = new Map<string, Atlas>();
let loading: Promise<void> | undefined;
export function loadFighters() {
  return (loading ??= loadAtlases());
}
async function loadAtlases() {
  await Promise.all(
    [...new Set(roster)].map(async (hero) => {
      const url = "/fighters/" + hero;
      const image = new Image();
      image.src = url + ".png";
      const [res] = await Promise.all([fetch(url + ".json"), image.decode()]);
      if (!res.ok) throw Error("Missing atlas " + hero);
      assets.set(hero, { image, clips: await res.json() });
    }),
  );
}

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
      progress: Math.min(1, age / 7) * (roster[id] === "boxer" ? 0.52 : 1),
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
      name: move.clip,
      angle: u.actionFace,
      progress: comboProgress(move, age),
    };
  }
  if (!move && name && name !== "guard" && age < durations[name]) {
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
    let motion = u.move < 0.55 ? "walk" : "run";
    const last = path.at(-1),
      prev = path.at(-2);
    if (roster[id] === "knight" && last && prev) {
      const x = last.x - prev.x,
        y = last.y - prev.y;
      if (Math.hypot(x, y) > 0.1) {
        const dir = direction(Math.atan2(y, x) - u.face);
        if (dir === 4) motion = "back";
        else if (dir === 2 || dir === 6) motion = dir === 2 ? "right" : "left";
      }
    }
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
  if (id >= 6) return drawDuck(ctx, id, x, y, pose, size);
  const hero = roster[id],
    atlas = assets.get(hero);
  if (!atlas) return false;
  const { clips, image } = atlas;
  const fallback: Record<string, string> = {
    heavy: "light",
    alt: "light",
    ultimate: "cast",
    cast: "alt",
    parry: "guard",
  };
  const frames = (clips[pose.name] ?? clips[fallback[pose.name]] ?? clips.idle)[
    direction(pose.angle)
  ];
  const [sx, sy, w, h, ox, oy] =
    frames[
      Math.min(
        frames.length - 1,
        Math.floor(Math.max(0, pose.progress) * frames.length),
      )
    ];
  const zoom = scale[hero] * size;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (id >= 3)
    ctx.filter =
      (ctx.filter === "none" ? "" : ctx.filter + " ") +
      "hue-rotate(155deg) saturate(1.4)";
  ctx.drawImage(
    image,
    sx,
    sy,
    w,
    h,
    x + ox * zoom,
    y + oy * zoom,
    w * zoom,
    h * zoom,
  );
  ctx.restore();
  return true;
}

const ducks = ["Sword", "Cleaver", "Blaster"];
const frames: Record<string, number> = {
  Idle: 8,
  Walk: 8,
  Run: 8,
  Block: 5,
  Dodge: 8,
  Hurt: 6,
  Death: 9,
  Attack1: 8,
  Attack2: 9,
  Attack3: 11,
  Shoot: 7,
  Burst: 12,
  ChargedShot: 10,
};
const sheets = new Map<string, Promise<void>>();
const duckImages = new Map<string, HTMLCanvasElement>();
export function loadDucks(ids: number[], idleOnly = false) {
  return Promise.all(
    [...new Set(ids)]
      .filter((id) => id >= 6)
      .flatMap((id) =>
        Object.keys(frames)
          .filter((name) =>
            idleOnly
              ? name === "Idle"
              : name.startsWith("Attack")
                ? id !== 8
                : ["Shoot", "Burst", "ChargedShot"].includes(name)
                  ? id === 8
                  : true,
          )
          .map((name) => {
            const key = ducks[id - 6] + "_" + name;
            if (!sheets.has(key)) {
              const img = new Image();
              img.src = "/fighters/ducks/" + key + ".png";
              sheets.set(
                key,
                img.decode().then(() => {
                  // Keep a half-size sheet for the arena instead of retaining full decoded PNGs.
                  const c = document.createElement("canvas");
                  c.width = img.width / 2;
                  c.height = img.height / 2;
                  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
                  duckImages.set(key, c);
                }),
              );
            }
            return sheets.get(key)!;
          }),
      ),
  );
}
function drawDuck(
  ctx: CanvasRenderingContext2D,
  id: number,
  x: number,
  y: number,
  pose: Animation,
  size: number,
) {
  const ranged = id === 8;
  const clips: Record<string, string> = {
    walk: "Walk",
    run: "Run",
    guard: "Block",
    parry: "Block",
    hurt: "Hurt",
    die: "Death",
    evade: "Dodge",
    light: ranged ? "Shoot" : "Attack1",
    alt: ranged ? "Burst" : "Attack2",
    heavy: ranged ? "ChargedShot" : "Attack3",
  };
  const name =
    clips[
      pose.name === "cast"
        ? "alt"
        : pose.name === "ultimate"
          ? "heavy"
          : pose.name
    ] ?? "Idle";
  const img = duckImages.get(ducks[id - 6] + "_" + name);
  if (!img) return false;
  const frame = Math.max(
    0,
    Math.min(frames[name] - 1, Math.floor(pose.progress * frames[name])),
  );
  ctx.save();
  ctx.translate(x, y);
  const z = size * 0.79;
  ctx.scale(Math.cos(pose.angle) < 0 ? -z : z, z);
  ctx.drawImage(
    img,
    (frame % 6) * 224,
    Math.floor(frame / 6) * 224,
    224,
    224,
    -112,
    -182,
    224,
    224,
  );
  ctx.restore();
  return true;
}
