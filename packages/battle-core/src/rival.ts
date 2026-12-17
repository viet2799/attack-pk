import { bench, kits, styles } from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";
import { covers } from "./strikes";
import type { Snapshot } from "./index";

const { atan2, cos, sin, hypot, min, max, abs } = Math;
// Delay observations, not the bot's own cooldowns. No access to player commands.
function observe(s: Snapshot) {
  return {
    x: s.e.x,
    y: s.e.y,
    guard: s.enemyGuard,
    charge: s.enemyCharge,
    shots: s.bullets.filter((b) => b.bad).map((b) => ({ ...b })),
    zones: s.foeStrikes.filter((h) => !h.spent).map((h) => ({ ...h })),
  };
}
export const difficulties = ["easy", "hard", "expert"] as const;
export type Difficulty = (typeof difficulties)[number];
const profiles = {
  easy: { delay: 22, defense: 0.24, spread: 0.42, interval: 48, jitter: 15 },
  hard: { delay: 12, defense: 0.69, spread: 0.18, interval: 25, jitter: 8 },
  expert: { delay: 7, defense: 0.91, spread: 0.09, interval: 17, jitter: 4 },
};
export function createRival(level: Difficulty, random = Math.random) {
  const expert = level === "expert",
    easy = level === "easy";
  const { delay, defense, spread, interval, jitter } = profiles[level];
  const history: ReturnType<typeof observe>[] = [];
  let lastX = 0,
    lastY = 0,
    vx = 0,
    vy = 0,
    strafe = 1,
    turn = 0,
    attackAt = easy ? 75 : 32,
    defendAt = 0,
    switched = -100,
    lastSlot = 0,
    answerAt = 0;
  let closeUntil = 0,
    afterDodge = 0,
    strafeWeight = 0,
    aimError = 0;
  return function decide(s: Snapshot, observingOnly = false): Input {
    const cmd = { ...neutral, orbit: false },
      { p, f, slot } = s;
    history.push(observe(s));
    if (history.length <= delay) return cmd;
    const foe = history.shift()!;
    if (slot !== lastSlot) {
      switched = f;
      lastSlot = slot;
    }
    const dx = foe.x - p.x,
      dy = foe.y - p.y,
      dist = hypot(dx, dy),
      angle = atan2(dy, dx);
    const speed = hypot(foe.x - lastX, foe.y - lastY);
    if (f > delay && speed > 9) {
      afterDodge = f + 40;
      vx = vy = 0;
    } else if (f > delay) {
      vx = 0.72 * vx + 0.28 * (foe.x - lastX);
      vy = 0.72 * vy + 0.28 * (foe.y - lastY);
    }
    lastX = foe.x;
    lastY = foe.y;
    if (observingOnly) return cmd;
    if (s.counterUntil > f) {
      if (!answerAt) answerAt = f + delay;
      if (f >= answerAt) {
        cmd.choice = dist < 170 ? 3 : dist < 330 ? 2 : 1;
        answerAt = 0;
      }
      return cmd;
    }
    answerAt = 0;
    if (s.disabled > f || s.dash > 0 || f - switched < 27) return cmd;
    const id = s.roster[slot],
      kit = kits[id];
    const available = (i: number) => s.cooldowns[i - 1] <= f;
    const vulnerable = f < afterDodge || s.stunUntil > f || foe.charge > 8;
    if (f >= turn) {
      turn = f + 24 + Math.floor(random() * 38);
      strafe = random() < 0.7 ? -strafe : strafe;
      strafeWeight = 0.52 + random() * 0.56;
      aimError = (random() - 0.5) * spread;
      if (random() < (easy ? 0.18 : 0.45)) closeUntil = f + 70;
    }
    const wantsClose =
      (!easy && vulnerable) ||
      closeUntil > f ||
      id === 4 ||
      id === 1 ||
      (kit[0].kind === "fan" && available(1));
    const spacing = wantsClose ? 95 : available(3) ? 260 : 345;
    const radial = max(-1, min(1, (dist - spacing) / 85));
    function steer(a: number, forward: number, side: number) {
      cmd.x = cos(a) * forward - sin(a) * side;
      cmd.y = sin(a) * forward + cos(a) * side;
      const edge = hypot((p.x - 640) / 481, p.y / 363);
      if (edge > 0.76) {
        const pull = (edge - 0.76) * 7;
        cmd.x += ((640 - p.x) / 481) * pull;
        cmd.y -= (p.y / 363) * pull;
      }
    }
    steer(angle, radial, strafe * strafeWeight * (wantsClose ? 0.35 : 1));
    if (easy) {
      cmd.x *= 0.65;
      cmd.y *= 0.65;
    }
    cmd.aim = angle;
    // Predict where an observed bolt will cross our body, including observation lag.
    let impact = Infinity,
      escape = angle + (strafe * Math.PI) / 2,
      area = false;
    for (const b of foe.shots) {
      const x = p.x - b.x,
        y = p.y - b.y,
        along = x * cos(b.a) + y * sin(b.a),
        cross = y * cos(b.a) - x * sin(b.a);
      const radius = 29 + b.r;
      if (abs(cross) >= radius || along < 0) continue;
      const ticks =
        ((along - Math.sqrt(radius * radius - cross * cross)) * 60) / b.s -
        delay;
      if (ticks >= -1 && ticks < impact) {
        impact = ticks;
        escape = b.a + ((cross >= 0 ? 1 : -1) * Math.PI) / 2;
      }
    }
    for (const h of foe.zones) {
      const ticks = h.impact - f;
      if (
        (ticks < 0 && h.kind !== "trap") ||
        ticks >= impact ||
        !covers(h, p.x, p.y)
      )
        continue;
      impact = max(0, ticks);
      area = true;
      escape =
        h.kind === "beam"
          ? h.a + (strafe * Math.PI) / 2
          : atan2(p.y - h.y, p.x - h.x);
    }
    const reserves = bench(s.team, slot);
    const best = reserves.sort((a, b) => s.team[b] - s.team[a])[0];
    const canSwitch = s.ready <= f && s.team[best] > 0;
    const low = p.hp < 36 && s.team[best] > p.hp + 20;
    if (f >= defendAt && impact <= (expert ? 7 : 10) && !s.guard) {
      defendAt = f + 16;
      if (random() < defense) {
        if (canSwitch && (low || (expert && random() < 0.18)))
          cmd.request = bench(s.team, slot).indexOf(best);
        else if (s.dc <= 0 && (area || s.gcd > 0 || random() < 0.58)) {
          steer(escape, 1, 0);
          cmd.dodge = true;
          closeUntil = f + 48;
        } else if (s.gcd <= 0) cmd.block = true;
        if (cmd.dodge || cmd.block || cmd.request >= 0) {
          attackAt = f + 10;
          return cmd;
        }
      }
    }
    if (!easy && impact < 19 && !area) steer(escape, 1, 0);
    if (low && canSwitch && dist > 230 && impact > 32) {
      cmd.request = bench(s.team, slot).indexOf(best);
      return cmd;
    }
    if (f < attackAt || s.guard) return cmd;
    const lead = (projectileSpeed: number) => {
      if (easy) return angle + aimError;
      const ticks = min(44, delay + (dist / projectileSpeed) * 60);
      return atan2(dy + vy * ticks, dx + vx * ticks) + aimError;
    };
    const signature = styles[id].signature;
    if (
      dist < (id === 8 ? 460 : 165) &&
      (!s.chain || signature.startsWith(s.path)) &&
      (s.chain || random() < 0.65)
    ) {
      if (signature[s.chain] === "H") cmd.heavy = true;
      else cmd.light = true;
    } else if (
      available(5) &&
      !s.shield &&
      (kit[4].kind === "heal"
        ? p.hp < 75
        : kit[4].kind === "haste"
          ? dist > 210
          : p.hp < 80 || dist < 270)
    ) {
      cmd.skill = 5;
    } else if (
      (!easy || f > 600) &&
      available(6) &&
      (vulnerable || dist < 190 || f > 200) &&
      (kit[5].kind === "fan"
        ? dist < 175
        : kit[5].kind === "beam" || dist < 490)
    ) {
      cmd.skill = 6;
    } else if (
      available(4) &&
      dist < (kit[3].kind === "nova" ? kit[3].range : 470) &&
      !foe.guard
    ) {
      cmd.skill = 4;
    } else if (
      available(2) &&
      dist > 135 &&
      dist <= kit[1].range + 10 &&
      wantsClose
    ) {
      cmd.skill = 2;
      closeUntil = f + 55;
    } else if (s.chain && dist < 190) {
      if (s.chain >= 2) cmd.heavy = true;
      else cmd.light = true;
    } else if (
      available(3) &&
      dist < (kit[2].kind === "trap" ? 440 : kit[2].range - 10)
    ) {
      cmd.skill = 3;
    } else if (dist < 158) {
      cmd.light = true;
      closeUntil = f + 55;
    } else if (available(1) && (!foe.guard || dist < 200)) cmd.skill = 1;
    else if (!foe.guard) cmd.shoot = true;
    else closeUntil = f + 52;
    if (cmd.skill) {
      const k = kit[cmd.skill - 1];
      if (k.kind === "zone" || k.kind === "trap") cmd.lock = true;
      else if (k.kind === "bolt" || k.kind === "fan") cmd.aim = lead(k.range);
      else if (k.kind === "beam") cmd.aim = lead(1500);
    } else if (cmd.shoot) cmd.aim = lead(720);
    attackAt =
      f +
      (easy ? interval : cmd.light ? 14 : cmd.heavy ? 29 : interval) +
      Math.floor(random() * jitter);
    return cmd;
  };
}
