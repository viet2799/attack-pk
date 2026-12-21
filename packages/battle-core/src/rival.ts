import { floorOf } from "./floor";
import {
  closeWeapon,
  rangedAttack,
  bench,
  finishRoutes,
  styles,
} from "@vd/game-data";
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
    air: s.e.air,
    swing: s.e.combo ? s.e.actionAt : -1,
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
export function createRival(
  level: Difficulty,
  random = Math.random,
  profile?: { spacing: number; orbit: number },
) {
  const expert = level === "expert",
    easy = level === "easy";
  const { delay, defense, spread, interval, jitter } = profiles[level];
  // Commit once per opening, not once per tick. Lower levels leave more
  // openings and take longer to enter each confirmed follow-up.
  const tempo = expert ? 5 : easy ? 16 : 10;
  let launcher = false,
    lastCancelCheck = -1,
    planning = false;
  let stage: Snapshot["p"]["air"] = "",
    followAt = 0;
  let lift = -999,
    tryEscape = false,
    escapeTick = Infinity;
  const history: ReturnType<typeof observe>[] = [];
  let previous = -1,
    period = 0,
    repeat = 0;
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
      switched = p.air === "tag" ? -100 : f;
      launcher = planning = false;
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
    // Estimate the next attack from visible starts. Light attacks can be
    // faster than the bot's observation delay, so react to repeated timing.
    if (foe.swing > previous) {
      const gap = foe.swing - previous;
      repeat = gap <= 35 && Math.abs(period - gap) <= 3 ? repeat + 1 : 0;
      period = gap;
      previous = foe.swing;
    }
    if (observingOnly) return cmd;
    if (s.counterUntil > f) {
      if (!answerAt) answerAt = f + delay;
      if (f >= answerAt) {
        cmd.choice = dist < 330 ? 2 : 1;
        answerAt = 0;
      }
      return cmd;
    }
    answerAt = 0;
    if (stage !== p.air) {
      stage = p.air;
      followAt = f + tempo;
      if (expert && (stage === "chase" || stage === "light" || stage === "tag"))
        followAt += Math.floor(random() * 9);
      if (stage === "launch") {
        launcher = false;
        if (!expert && random() > (easy ? 0.35 : 0.8)) followAt = Infinity;
      }
    }
    if (!stage && p.liftEnd > f) {
      // Roll once for the whole launch. Predict from the delayed animation;
      // a feint or late attack can waste the attempt.
      if (lift !== p.liftAt) {
        lift = p.liftAt;
        tryEscape = random() < (expert ? 0.75 : easy ? 0.1 : 0.4);
        escapeTick = Infinity;
      }
      if (tryEscape && p.escapeAt < lift) {
        const hit = foe.zones.find((h) => h.air && h.impact >= f + 1);
        if (escapeTick === Infinity) {
          if (expert && hit)
            escapeTick = Math.max(
              f,
              hit.impact - 3 - Math.floor(random() * 14),
            );
          else if (!expert && hit) escapeTick = f + Math.floor(random() * 7);
        }
        if (f >= escapeTick) {
          cmd.dodge = true;
          tryEscape = false;
        }
      }
      return cmd;
    }
    if (s.disabled > f) return cmd;
    const reserves = bench(s.team, slot);
    const best = reserves.reduce((a, b) => (s.team[a] >= s.team[b] ? a : b));
    const canSwitch = s.ready <= f && s.team[best] > 0;
    if (stage) {
      if (f < followAt || f + 1 >= p.airUntil) return cmd;
      if (stage === "reversal") {
        if (canSwitch && random() < 0.28) cmd.request = reserves.indexOf(best);
        else if (random() < 0.55) cmd.heavy = true;
        else cmd.light = true;
      } else if (stage === "relay") {
        if (!canSwitch) return cmd;
        cmd.request = reserves.indexOf(best);
      } else if (stage === "launch") cmd.dodge = true;
      else if (stage === "chase") cmd.light = true;
      else cmd.heavy = true;
      // Send one edge. The battle engine validates contact, landing and cooldown.
      followAt = Infinity;
      attackAt = f + (stage === "tag" ? 24 : tempo);
      return cmd;
    }
    if (s.dash > 0) {
      if (
        launcher &&
        f - p.cancelAt >= 3 &&
        f - p.cancelAt < 10 &&
        (s.path === "L" || s.path === "LL")
      ) {
        cmd.light = s.path === "L";
        cmd.heavy = !cmd.light;
        attackAt =
          f +
          styles[s.roster[slot]].moves[s.path + (cmd.light ? "L" : "H")].ticks;
      }
      return cmd;
    }
    if (f - switched < 27) return cmd;
    const id = s.roster[slot],
      style = styles[id];
    const vulnerable = f < afterDodge || s.stunUntil > f || foe.charge > 8;
    if (f >= turn) {
      turn = f + 24 + Math.floor(random() * 38);
      strafe = random() < 0.7 ? -strafe : strafe;
      strafeWeight = 0.52 + random() * 0.56;
      aimError = (random() - 0.5) * spread;
      if (random() < (easy ? 0.18 : 0.45)) closeUntil = f + 70;
    }
    const wantsClose = closeWeapon(id) || (easy && closeUntil > f);
    const spacing = profile
      ? min(profile.spacing, style.moves.L.range - 12)
      : wantsClose
        ? 95
        : easy
          ? 260
          : min(style.moves.L.range - 38, 406);
    const radial = max(-1, min(1, (dist - spacing) / 85));
    function steer(a: number, forward: number, side: number) {
      cmd.x = cos(a) * forward - sin(a) * side;
      cmd.y = sin(a) * forward + cos(a) * side;
      const floor = floorOf(s.arena);
      const edge = floor?.pressure(p) ?? hypot((p.x - 640) / 481, p.y / 363);
      if (edge > 0.76) {
        const pull = (edge - 0.76) * 7;
        cmd.x += (((floor?.center.x ?? 640) - p.x) / 481) * pull;
        cmd.y -= ((p.y - (floor?.center.y ?? 0)) / 363) * pull;
      }
    }
    steer(
      angle,
      radial,
      strafe * strafeWeight * (profile?.orbit ?? (wantsClose ? 0.35 : 1)),
    );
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
        h.kind === "beam" || h.kind === "thrust"
          ? h.a + (strafe * Math.PI) / 2
          : atan2(p.y - h.y, p.x - h.x);
    }
    if (
      expert &&
      repeat >= 1 &&
      f === previous + period &&
      dist < styles[s.enemies[s.foe]].moves.L.range + 55 &&
      random() < defense
    ) {
      if (s.gcd <= 0) {
        cmd.block = true;
        attackAt = f + 5;
        return cmd;
      }
      if (s.dc <= 0) {
        cmd.dodge = true;
        steer(angle, 0, strafe);
        return cmd;
      }
    }
    const low = p.hp < 36 && s.team[best] > p.hp + 20;
    if (f >= defendAt && impact <= (expert ? 7 : 10) && !s.guard) {
      defendAt = f + 16;
      if (random() < defense) {
        if (canSwitch && (low || (expert && dist < 200 && random() < 0.18)))
          cmd.request = reserves.indexOf(best);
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
    if (!easy && impact < (expert ? 28 : 19) && !area) steer(escape, 1, 0);
    if (low && canSwitch && dist > 230 && impact > 32) {
      cmd.request = reserves.indexOf(best);
      return cmd;
    }
    if (s.guard) return cmd;
    if (
      launcher &&
      s.canDashCancel &&
      (s.path === "L" || s.path === "LL") &&
      lastCancelCheck !== p.actionAt &&
      impact > 10
    ) {
      lastCancelCheck = p.actionAt;
      if (expert || random() < (easy ? 0.18 : 0.62)) {
        cmd.x = cmd.y = 0;
        cmd.dodge = true;
        return cmd;
      }
    }
    if (f < attackAt) return cmd;
    const route = finishRoutes.find((r) => p.hits && r.startsWith(p.cleanPath));
    if (!s.path && !planning) {
      planning = true;
      launcher =
        !foe.guard &&
        (expert
          ? canSwitch || random() < 0.28
          : random() < (easy ? 0.16 : 0.5));
    }
    if (foe.guard || (s.path && s.path !== "L" && s.path !== "LL"))
      launcher = false;
    const plan = launcher ? "LLH" : expert && route ? route : style.signature;
    // Stop at the selected signature to let its closing skill resolve.
    if (s.pendingSkill && s.path === plan) return cmd;
    const next = plan.startsWith(s.path) ? plan[s.chain] : undefined;
    const key =
      foe.guard || (!launcher && vulnerable && !s.chain)
        ? "H"
        : (next ?? (random() < 0.5 ? "H" : "L"));
    const move = style.moves[s.path + key] ?? style.moves[key];
    if (dist > move.range + (closeWeapon(id) ? 55 : 5)) {
      closeUntil = f + 35;
      return cmd;
    }
    if (expert && rangedAttack(id)) {
      const lead = delay + move.impact;
      cmd.aim = atan2(dy + vy * lead, dx + vx * lead) + aimError;
    }
    planning = false;
    cmd.heavy = key === "H";
    cmd.light = !cmd.heavy;
    attackAt =
      f +
      (launcher
        ? move.ticks + (expert ? 0 : easy ? 6 : 3)
        : (easy
            ? interval
            : expert
              ? move.ticks
              : Math.max(move.ticks, interval)) +
          Math.floor(random() * jitter));
    return cmd;
  };
}
