import { bossPhases, bosses, type StoryFight } from "./bosses";
export * from "./bosses";
import {
  airInputs,
  airWindow,
  aerialHits,
  dashCancel,
  launcher,
} from "./aerial";
export * from "./aerial";
import {
  fullRage,
  recoverRage,
  spendRage,
  skillCost,
  ultimateCost,
  comboStep,
  confirmedRoute,
  endingDecision,
  skillTiming,
  ultimateTiming,
} from "./combo";
export * from "./combo";
export { covers } from "./strikes";
import { floorOf } from "./floor";
import type { ArenaId } from "@vd/game-data";
import { stopTicks, type Impact, type Weight } from "./hitstop";
export * from "./hitstop";
import { createRival, type Difficulty } from "./rival";
export { difficulties, type Difficulty } from "./rival";
import { covers, type Strike } from "./strikes";
import {
  closeWeapon,
  weaponOf,
  rangedAttack,
  finishers,
  poseFor,
  finishRoutes,
  comboWindow,
  type ComboSkill,
  defaultTeams,
  styles,
} from "@vd/game-data";
import {
  fire,
  ice,
  gold,
  ivory,
  ink,
  names,
  colors,
  bench,
  Y,
  S,
} from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";
const { sin, cos, PI, hypot, atan2, floor, round, min, max, abs } = Math,
  T = PI * 2;
type Action =
  | "idle"
  | "light"
  | "alt"
  | "heavy"
  | "cast"
  | "ultimate"
  | "evade"
  | "guard"
  | "parry"
  | "hurt"
  | "die";
const unit = (x: number, y: number) => ({
  x,
  y,
  hp: 100,
  shield: 0,
  shieldUntil: 0,
  haste: 0,
  hasteUntil: 0,
  hits: 0,
  cleanPath: "",
  expires: 0,
  ko: null as null | {
    tick: number;
    x: number;
    y: number;
    id: number;
    face: number;
    effect: number;
  },
  action: "idle" as Action,
  actionAt: -999,
  cue: null as null | {
    route?: string;
    frames: number;
    contact: number;
    impact: number;
    ticks: number;
  },
  combo: "",
  actionFace: 0,
  face: x < 640 ? 0 : PI,
  evadeStart: -999,
  perfectAt: -999,
  fromX: x,
  fromY: y,
  launchEnd: 0,
  liftAt: -999,
  liftEnd: 0,
  air: "" as "" | "launch" | "chase" | "light" | "relay" | "tag" | "reversal",
  escapeAt: -999,
  reversed: false,
  escapedAt: -999,
  recoveredAt: -999,
  clashAt: -999,
  airUntil: 0,
  slamAt: -999,
  cancelAt: -999,
  flash: 0,
  move: 0,
  step: 0,
});
type Bullet = {
  x: number;
  y: number;
  a: number;
  bad: boolean;
  s: number;
  r: number;
  gun?: boolean;
  damage: number;
  push?: number;
  breakGuard?: boolean;
  drain?: boolean;
  origin?: number;
  reflect: boolean;
  firedAt?: number;
  color: string;
};

export type Settings = {
  bot: number;
  immortal: boolean;
  fast: boolean;
  approachDummy?: boolean;
  rageSide?: number;
  story?: StoryFight;
  airDrill?: { botSide: number; windup: number };
  arena?: ArenaId;
};
export const normal: Settings = { bot: 0, immortal: false, fast: false };
// Real-time ticks stay synchronized for collision, input and network snapshots.
export const FOCUS_TICKS = 24;
export const PERFECT_TICKS = 12,
  EARLY_TICKS = 6;
export function defenseTiming(pressed: number, start: number, impact: number) {
  if (pressed > impact || pressed < start - EARLY_TICKS) return "miss";
  return impact - pressed <= PERFECT_TICKS ? "perfect" : "normal";
}
function focusSpeed(remaining: number) {
  return 1 - 0.75 * min(1, max(0, remaining / 6));
}
export function createSide(
  settings = { ...normal },
  side = 0,
  online = false,
  allowFocus = !online,
  teams = defaultTeams,
) {
  let focusUntil = 0,
    focusReady = 0,
    motionScale = 1;
  const dt = 1 / 60;
  let enemyGuard = false;
  const story = settings.story;
  const bossAI =
    story && settings.rageSide !== side ? bosses[story.region] : undefined;
  let specialAt = 88,
    specialIndex = 0;
  const meter = settings.rageSide === side ? fullRage() : undefined;
  function pay(cost: number) {
    if (!meter || spendRage(meter, cost)) return true;
    cancelChain();
    message("Không đủ nộ", "Cần " + cost + " nộ để tung chiêu", gold, 42);
    return false;
  }
  let dodgeQueued = -999,
    dodgeAngle = 0,
    isEvading = false;

  let seed = 44,
    rumble = 0,
    disabled = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const platform = floorOf(settings.arena);
  const center = platform?.center ?? { x: 640, y: 0 };
  const distanceFromCenter =
    settings.arena === "sky" ? 179 : settings.arena === "grove" ? 182 : 240;
  const offset =
    side === 1 && online ? -distanceFromCenter : distanceFromCenter;
  let p = unit(center.x - offset, center.y),
    e = unit(center.x + offset, center.y),
    active = false,
    lock = false,
    toggle = false,
    guard = false,
    clock = 0,
    t = 0,
    dash = 0,
    dx = 0,
    dy = 0,
    dc = 0,
    cd = 0,
    guardTime = 0,
    gcd = 0,
    wind = 0,
    windAt = -999,
    wait = 1.25,
    target = 0,
    n = 0,
    shake = 0,
    ending = 0;
  let bullets: Bullet[] = [],
    fx: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      c: string;
    }[] = [];
  let team = [100, 100, 100],
    rivals = [100, 100, 100],
    slot = 0,
    foe = 0;
  let f = 0,
    switchAt = -999,
    ready = 0,
    counterUntil = 0,
    stunUntil = 0,
    hitUntil = 0,
    guardAt = -999,
    dodgeAt = -999,
    ghostX = 0,
    ghostY = 0,
    bonus = 0;
  let feedback = "",
    detail = "",
    until = 0,
    tint = gold,
    botSwap = 0,
    melee = false,
    slash = 0,
    slashAngle = 0;

  let path = "",
    chain = 0,
    chainEnd = 0,
    recovery = 0,
    chargeStart = -1,
    route = "",
    routeEnd = 0;
  const buffer: { key: string; expires: number }[] = [];
  let strikes: Strike[] = [],
    foeStrikes: Strike[] = [],
    enemyCharge = 0;
  let impact: Impact | null = null;
  function contact(
    target: number,
    x: number,
    y: number,
    a: number,
    weight: Weight,
    color: string,
  ) {
    if (!impact || stopTicks[weight] > stopTicks[impact.weight])
      impact = { f, target, x, y, a, weight, color };
  }
  const roster = teams[side],
    enemies = teams[1 - side];
  const current = () => roster[slot];
  let pending: ComboSkill | undefined;
  let release: { beats: number[]; fire: () => void } | undefined;
  let brokenSwing = false;
  let lunge = 0,
    lungeAngle = 0;
  function resetStreak() {
    p.hits = p.expires = 0;
    p.cleanPath = "";
  }
  let cancelUntil = 0;
  const keys = airInputs();
  function clearAir() {
    if (p.air && p.air !== "launch") {
      p.liftEnd = min(p.liftEnd, f + 8);
      e.liftEnd = min(e.liftEnd, f + 8);
    }
    p.air = "";
    p.airUntil = 0;
    keys.clear();
  }
  function cancelChain() {
    clearAir();
    cancelUntil = 0;
    p.cancelAt = -999;
    resetStreak();
    pending = undefined;
    lunge = 0;
    path = "";
    chain = 0;
    chainEnd = 0;
    chargeStart = -1;
    buffer.length = 0;
    routeEnd = 0;
  }
  function strike(
    kind: Strike["kind"],
    power: number,
    radius: number,
    delay: number,
    stagger = 0,
    push = 0,
    breakGuard = false,
    drain = false,
    weight: Weight = "spark",
  ) {
    const a = p.face;
    const dist =
      kind === "zone" || kind === "trap"
        ? lock
          ? min(530, hypot(e.x - p.x, e.y - p.y))
          : 330
        : 0;
    strikes.push({
      x: p.x + dist * cos(a),
      y: p.y + dist * sin(a),
      a,
      radius,
      kind,
      power,
      stagger,
      push,
      breakGuard,
      drain,
      start: f,
      impact: f + delay,
      end: f + delay + (kind === "trap" ? 210 : 11),
      spent: false,
      color: colors[current()],
      origin: slot,
      weight,
      motion:
        kind === "slash"
          ? weaponOf(current()) === "power"
            ? "punch"
            : styles[current()].moves[p.combo]?.motion
          : undefined,
    });
  }
  // Animation cues describe accepted actions, including attacks that miss.

  function animate(u: typeof p, action: Action, facing = u.face) {
    if (u === p) {
      pending = undefined;
      release = undefined;
      // An interrupted windup cannot leave delayed contact frames behind.
      strikes = strikes.filter(
        (h) =>
          !(
            h.kind === "slash" ||
            h.kind === "thrust" ||
            (h.skill && !["zone", "trap"].includes(h.kind)) ||
            h.basic ||
            h.finisher
          ) || h.spent,
      );
    }
    u.cue = null;
    u.combo = "";
    u.action = action;
    u.actionFace = facing;
    u.actionAt = f;
  }
  function meleeAttack(heavy: boolean, charged = false) {
    clearAir();
    cancelUntil = 0;
    const key = heavy ? "H" : "L";
    const { sequence, move, finish, window } = comboStep(
      current(),
      path,
      key,
      charged,
    );
    if (sequence.length === 1 || charged) resetStreak();

    animate(p, move.clip);
    p.combo = sequence;
    if (p.hits) p.expires = f + comboWindow;
    route =
      sequence.split("").join(" › ") +
      "  ·  " +
      (charged ? "Tích lực" : move.name);
    routeEnd = f + 43;
    brokenSwing = false;
    const melee = closeWeapon(current());
    const sixth =
      !charged &&
      finishRoutes.includes(sequence) &&
      (!meter || meter.rage >= ultimateCost)
        ? move.skill
        : undefined;
    const distance = max(0, hypot(e.x - p.x, e.y - p.y) - 75);
    lunge = melee ? min(heavy ? 66 : 102, distance) : 0;
    if (sixth?.kind === "dash") lunge = min(sixth.range, distance);
    lungeAngle = p.face;

    const total = round(
      (move.power + (charged ? 10 : 0)) * (bonus > f ? 1.2 : 1),
    );
    for (const [i, delay] of move.hits.entries()) {
      const last = i === move.hits.length - 1;
      const power =
        floor(total / move.hits.length) +
        (i < total % move.hits.length ? 1 : 0);
      strike(
        rangedAttack(current())
          ? "beam"
          : weaponOf(current()) === "pole" && move.clip === "light"
            ? "thrust"
            : "slash",
        power,
        move.range,
        delay,
        !last ? 0 : move.effect === "launch" ? 26 : finish ? 12 : 0,
        !last ? 0 : move.effect === "push" ? 90 : finish ? 32 : 0,
        charged || move.effect === "break",
        move.effect === "drain",
        !last ? "rapid" : charged ? "charged" : heavy ? "heavy" : "light",
      );
      const swing = strikes[strikes.length - 1];
      swing.basic = key;
      swing.lastHit = last;
      if (sixth) {
        // The sixth button already has a dedicated animation before the ultimate.
        swing.skill = sixth.name;
        swing.motif = finishers[current()].motif;
        const shape = sixth.shape;
        if (shape === "trap") swing.kind = "zone";
        else if (
          shape !== "shield" &&
          shape !== "heal" &&
          shape !== "haste" &&
          shape !== "bolt" &&
          shape !== "fan"
        )
          swing.kind = shape;
        swing.radius = sixth.kind === "dash" ? move.range : sixth.range;
        if (swing.kind === "zone") {
          const reach = min(530, distance + 75);
          swing.x = p.x + cos(swing.a) * reach;
          swing.y = p.y + sin(swing.a) * reach;
        }
        swing.breakGuard ||= sixth.breakGuard;
        swing.stagger = sixth.stagger;
      }
      if (charged) brokenSwing = true;
      if ((heavy && (finish || melee)) || move.effect !== "none")
        swing.motif = finishers[current()].motif;
      swing.electric = swing.motif === "bolt";
    }
    recovery = f + move.ticks;
    path = finish ? "" : sequence;
    chain = path.length;
    chainEnd = window ? f + window : 0;
    bonus = 0;
    chargeStart = -1;
  }
  function perform(
    cue: ReturnType<typeof poseFor>,
    impact: number,
    ticks: number,
  ) {
    animate(p, cue.clip);
    p.cue = { frames: cue.frames, contact: cue.contact, impact, ticks };
  }
  function unleash() {
    const total = 30,
      id = current(),
      art = finishers[id];
    cancelChain();
    p.face = atan2(e.y - p.y, e.x - p.x);
    const distance = hypot(e.x - p.x, e.y - p.y);
    lungeAngle = p.face;
    lunge = min(art.travel, max(0, distance - 85));
    const { beats, duration, cue } = ultimateTiming(id);
    perform(cue, art.impact, duration);
    for (const [i, beat] of beats.entries()) {
      const last = i === beats.length - 1;
      const amount =
        floor(total / beats.length) + Number(i < total % beats.length);
      const stun =
        art.effect === "stun"
          ? 42
          : art.effect === "launch"
            ? 26
            : art.effect === "shock"
              ? 33
              : 18;
      strike(
        art.shape,
        amount,
        art.range,
        art.impact + beat,
        last ? stun : 3,
        last ? (art.effect === "push" ? 142 : 54) : 0,
        art.effect === "break" && last,
        art.effect === "drain",
        last ? "charged" : "rapid",
      );
      const h = strikes[strikes.length - 1];
      h.finisher = true;
      h.motif = art.motif;
      h.electric = art.motif === "bolt";
      if (art.shape === "zone") {
        h.x = e.x;
        h.y = e.y;
      }
    }
    recovery = f + duration;
    route = "TẤT SÁT · " + art.name;
    routeEnd = f + 48;
    success("TẤT SÁT", art.name, colors[id]);
  }
  // A short route can be the start of a longer one. Resolve its ending only
  // once the player stops extending it, and only on a confirmed last hit.
  function castEnding(k: ComboSkill) {
    const seq = p.combo;
    cancelChain();
    const id = current();
    const distance = hypot(e.x - p.x, e.y - p.y);
    p.face = lock ? atan2(e.y - p.y, e.x - p.x) : p.actionFace;
    const { impact, beats, duration } = skillTiming(k);
    perform(k.cue, impact, duration);
    if (p.cue) p.cue.route = seq;
    route = seq.split("").join(" › ") + "  · " + k.name;
    routeEnd = f + 44;
    recovery = f + duration;
    if (k.kind === "dash") {
      lungeAngle = p.face;
      lunge = min(k.range, max(0, distance - 75));
    }
    const shape = k.shape;
    if (shape === "bolt" || shape === "fan") {
      const count = shape === "fan" ? k.extra : 1;
      let volley = 0;
      release = {
        beats,
        fire: () => {
          const amount =
            floor(k.power / beats.length) +
            Number(volley++ < k.power % beats.length);
          for (let i = 0; i < count; i++) {
            shot(
              p,
              p.actionFace + (i - (count - 1) / 2) * 0.16,
              false,
              k.range,
              count > 1 ? 12 : 15,
              amount,
            );
            Object.assign(bullets.at(-1)!, {
              gun: weaponOf(id) === "gun",
              push: k.push,
              breakGuard: k.breakGuard,
              drain: k.drain,
              origin: slot,
            });
          }
          spark(p.x, Y + p.y * S - 40, colors[id], 10);
        },
      };
      return;
    }
    const support = shape === "shield" || shape === "haste" || shape === "heal";
    if (support) {
      release = {
        beats: [0],
        fire: () => {
          if (shape === "shield") {
            p.shield = k.power;
            p.shieldUntil = f + k.extra;
          } else if (shape === "haste") {
            p.haste = k.power;
            p.hasteUntil = f + k.extra;
          } else p.hp = team[slot] = min(100, p.hp + k.power);
          spark(p.x, Y + p.y * S - 40, colors[id], 20);
        },
      };
      if (k.variant !== "Phản chấn") return;
    }
    const kind = support ? "nova" : shape;
    const radius = support
      ? 192
      : k.kind === "dash" && closeWeapon(id)
        ? 175
        : k.range;
    for (const [i, delay] of beats.entries()) {
      const last = i === beats.length - 1;
      const power = support
        ? 7
        : floor(k.power / beats.length) + Number(i < k.power % beats.length);
      strike(
        kind,
        power,
        radius,
        impact + delay,
        last ? k.stagger : 3,
        last ? (k.variant === "Phản chấn" ? 75 : k.push) : 0,
        k.breakGuard,
        k.drain,
        last ? "heavy" : "rapid",
      );
      const hit = strikes.at(-1)!;
      hit.skill = k.name;
      hit.motif = finishers[id].motif;
      hit.electric = hit.motif === "bolt";
      if (k.kind === "upper") hit.motion = "upper";
      if (kind === "zone" || kind === "trap") {
        const reach = min(distance, 530);
        hit.x = p.x + cos(hit.a) * reach;
        hit.y = p.y + sin(hit.a) * reach;
      }
    }
  }
  // A confirmed launcher opens one bounded branch. Both duel views share the
  // same unit objects; the victim's own simulation enforces the lift lock.
  function suspend(until: number) {
    if (e.liftEnd <= f) e.liftAt = f;
    e.liftEnd = until;
    if (!online) stun(until - f);
  }
  function link(stage: typeof p.air, ticks: number) {
    if (stage === "launch") {
      e.escapeAt = -999;
      e.reversed = false;
    }
    p.air = stage;
    p.airUntil = f + ticks;
    if (stage !== "launch") p.liftEnd = p.airUntil + 8;
    suspend(p.airUntil + 8);
  }
  function chase() {
    cancelChain();
    p.face = atan2(e.y - p.y, e.x - p.x);
    animate(p, "evade");
    p.evadeStart = p.liftAt = f;
    link("chase", airWindow.chase);
    recovery = f + 6;
    dc = max(dc, 1.15);
    guardTime = 0;
    dodgeQueued = -999;
    lungeAngle = p.face;
    lunge = max(0, hypot(e.x - p.x, e.y - p.y) - 78);
    spark(p.x, Y + p.y * S, colors[current()], 18);
  }
  function aerial(input: Input) {
    let stage = p.air;
    // Buffer the next edge during windup, but only spend it after contact.
    const windup = strikes.find((h) => h.air && !h.spent);
    if (stage === "reversal") {
      if (input.dodge) {
        const a =
          hypot(input.x, input.y) > 0.1
            ? atan2(input.y, input.x)
            : atan2(p.y - e.y, p.x - e.x);
        clearAir();
        p.liftEnd = f + 6;
        p.evadeStart = f;
        animate(p, "evade", a);
        lunge = 135;
        lungeAngle = a;
        return;
      }
      if (input.request >= 0) {
        if (f < ready || !team[bench(team, slot)[input.request]]) return;
        stage = "relay";
      } else if (input.light || input.heavy) {
        stage = p.air = input.heavy ? "tag" : "chase";
      } else return;
    }
    if (!stage) return;
    const action = keys.read(stage, windup?.air, input, f >= recovery);
    if (action === undefined) return;
    if (typeof action === "number") {
      const next = bench(team, slot)[action];
      if (f < ready || !team[next]) {
        message(f < ready ? "Đang hồi đổi" : "Đã gục", "", fire, 18);
        return;
      }
      const liftAt = p.liftAt;
      switchPlayer(next);
      // Offensive tags have neither defensive switch frames nor entry lag.
      switchAt = -999;
      p.liftAt = liftAt;
      link("tag", airWindow.tag);
      recovery = f + 3;
      route = "SWITCH COMBO";
      routeEnd = f + 24;
      return;
    }
    const hit = aerialHits[action],
      light = action === "light",
      slam = action === "slam";
    const delay =
      light && settings.airDrill?.botSide === side
        ? settings.airDrill.windup
        : hit.delay;
    p.face = atan2(e.y - p.y, e.x - p.x);
    perform(poseFor(current(), hit.pose), delay, delay + 7);
    const kind = rangedAttack(current())
      ? "beam"
      : weaponOf(current()) === "pole"
        ? "thrust"
        : "slash";
    strike(
      kind,
      hit.power,
      145,
      delay,
      slam ? 16 : 5,
      slam ? 95 : 0,
      false,
      false,
      slam ? "charged" : light ? "light" : "heavy",
    );
    const h = strikes.at(-1)!;
    h.air = slam ? "slam" : light ? "light" : "heavy";
    h.motif = finishers[current()].motif;
    recovery = f + delay + 4;
    p.airUntil = recovery + 1;
    p.liftEnd = e.liftEnd = recovery + 6;
    if (!online) stun(recovery + 6 - f);
    route = slam ? "GIÁNG ĐỊA" : light ? "KHÔNG KÍCH I" : "KHÔNG KÍCH II";
    routeEnd = f + 26;
  }
  function special() {
    if (
      !bossAI ||
      f < specialAt ||
      f < recovery ||
      cd > 0 ||
      pending ||
      chargeStart >= 0 ||
      p.air ||
      dash > 0
    )
      return false;
    const arts = bossPhases[story!.region][slot].arts;
    const art = arts[specialIndex % arts.length];
    const distance = hypot(e.x - p.x, e.y - p.y);
    if (!["trap", "zone"].includes(art.kind) && distance > art.radius + 45)
      return false;
    if (distance > 530 && art.kind !== "beam") return false;
    cancelChain();
    p.face = atan2(e.y - p.y, e.x - p.x);
    const delay = art.delay - 2 * slot;
    perform(poseFor(current(), 3), delay, delay + 17);
    strike(
      art.kind,
      art.power + slot,
      art.radius,
      delay,
      14,
      art.push,
      art.breakGuard,
      art.drain,
      "charged",
    );
    const h = strikes.at(-1)!;
    h.skill = h.signature = art.name;
    if (art.kind === "zone" || art.kind === "trap") {
      h.x = e.x;
      h.y = e.y;
    }
    recovery = f + delay + 17;
    specialAt = f + bossAI.tempo - slot * 18;
    specialIndex++;
    return true;
  }
  function attack(input: Input, allowed: boolean) {
    if (f >= chainEnd && chargeStart < 0) {
      chain = 0;
      path = "";
    }
    if (!allowed) {
      buffer.length = 0;
      chargeStart = -1;
      return;
    }
    if (finishRoutes.includes(p.cleanPath)) {
      if (f >= recovery && pay(ultimateCost)) unleash();
      return;
    }
    if (special()) return;
    const next = input.heavy ? "H" : input.light ? "L" : "";
    while (buffer.length && buffer[0].expires < f) buffer.shift();
    // Buffer only one follow-up so a flurry of taps cannot queue an ultimate.
    if (next && !buffer.length)
      buffer.push({ key: next, expires: max(f + 26, recovery) });
    if (chargeStart >= 0) {
      if (!input.charging || f - chargeStart >= 60) {
        const charged = f - chargeStart >= 30;
        meleeAttack(true, charged);
        if (charged) buffer.length = 0;
      }
      return;
    }
    if (f < recovery || cd > 0) return;
    if (pending) {
      if (p.air === "launch" && !buffer.length && f < p.airUntil) return;
      const key = buffer[0]?.key;
      const decision = endingDecision(current(), path, key, f - recovery);
      if (decision === "extend") pending = undefined;
      else if (decision === "cast") {
        if (pay(skillCost)) castEnding(pending);
        return;
      } else return;
    }
    const action = buffer.shift()?.key;
    if (action === "H") {
      if (input.charging) {
        chargeStart = f;
        p.combo = styles[current()].moves[path + "H"] ? path + "H" : "H";
      } else meleeAttack(true);
    } else if (action === "L") meleeAttack(false);
  }
  function pushUnit(u: typeof p, h: Strike) {
    if (h.stagger === 26) u.launchEnd = f + 26;
    const a = atan2(u.y - h.y, u.x - h.x);
    const push = max(h.push, -max(0, hypot(u.x - h.x, u.y - h.y) - 70));
    u.x += cos(a) * push;
    u.y += sin(a) * push;
    boundary(u);
  }
  function dodgeStrike(start: number, atOrigin: boolean, atPlayer: boolean) {
    const timing = defenseTiming(dodgeAt, start, f);
    if (timing === "miss" || (!atOrigin && !atPlayer)) return false;
    if (timing === "perfect") perfectDodge();
    else {
      dodgeAt = -999;
      message("Né thường", "Canh sát lúc chạm để phản công", ice, 23);
    }
    return true;
  }
  function receiveStrike(h: Strike) {
    if (
      !h.air &&
      dodgeStrike(h.start, covers(h, ghostX, ghostY), covers(h, p.x, p.y))
    )
      return -1;
    if (!covers(h, p.x, p.y)) return 0;
    if (dash > 0) return -1;
    if (f - switchAt < 9) {
      incoming();
      return -24;
    }
    if (guard && defenseTiming(guardAt, h.start, f) === "perfect") {
      incoming(undefined, h.start);
      return -60;
    }
    if (guard && !h.breakGuard && guardAt >= h.start - EARLY_TICKS) {
      incoming(undefined, h.start);
      return -1;
    }
    const defended = guard || p.shield >= h.power;
    if (h.breakGuard && guard) {
      guardTime = 0;
      guard = false;
      disabled = f + 30;
      message("Vỡ thủ", "", fire);
    }
    const before = p.hp;
    damage(true, h.power);
    if (
      (p.hp < before || (settings.immortal && !defended)) &&
      p.hp > 0 &&
      p.ko?.tick !== f
    ) {
      pushUnit(p, h);
      disabled = max(disabled, f + h.stagger);
      hitUntil = f + 5;
      chargeStart = -1;
    }
    return defended ? 2 : 1;
  }
  function resolveStrikes(opponent?: typeof receiveStrike) {
    strikes = strikes.filter((h) => h.end > f);
    for (const h of strikes) {
      if (h.spent || ending) continue;
      if (
        h.kind === "slash" ||
        h.kind === "thrust" ||
        ((h.finisher || h.skill) && (h.kind === "nova" || h.kind === "dash"))
      ) {
        h.x = p.x;
        h.y = p.y;
      }
      if (f < h.impact) continue;
      const targetSlot = foe;
      const hitX = e.x,
        hitY = e.y;
      let result = 0;
      if (opponent) result = opponent(h);
      else if (covers(h, e.x, e.y)) {
        result = 1;
        if (h.stagger) stun(h.stagger);
        pushUnit(e, h);
        damage(false, h.power);
      }
      if (!result && h.kind === "trap") continue;
      h.spent = true;
      h.end = f + 10;
      // One press can generate several contacts. Credit it only on the last, clean hit.
      if (h.basic && foe === targetSlot) {
        if (result !== 1) {
          brokenSwing = true;
          resetStreak();
        } else if (h.lastHit && !brokenSwing && h.origin === slot && !ending) {
          const seq = p.combo;
          if (!finishRoutes.includes(seq) && e.ko?.tick !== f) {
            pending = styles[current()].moves[seq]?.skill;
            if (pending && path) chainEnd = min(chainEnd, recovery + 9);
          }
          // A multi-contact attack contributes once, only after all contacts land.
          if (confirmedRoute(p.cleanPath, seq, h.basic)) {
            p.cleanPath = seq;
            p.hits = seq.length;
            p.expires = max(p.actionAt + comboWindow, chainEnd);
          } else resetStreak();
        }
      }
      if (
        result === 1 &&
        h.origin === slot &&
        e.hp > 0 &&
        e.ko?.tick !== f &&
        !ending
      ) {
        if (
          h.basic &&
          h.lastHit &&
          !brokenSwing &&
          !finishRoutes.includes(p.combo)
        ) {
          cancelUntil = recovery + 1;
          if (p.combo === launcher) {
            link("launch", airWindow.launch);
            route = "HẤT TUNG";
            routeEnd = p.airUntil;
          }
        }
        if (h.air === "light") link("light", airWindow.light);
        if (h.air === "heavy") link("relay", airWindow.relay);
        if (h.air === "slam") {
          clearAir();
          p.liftEnd = f + 6;
          e.liftEnd = e.launchEnd = 0;
          e.slamAt = f;
          spark(e.x, Y + e.y * S, colors[current()], 30);
          shake = 8;
          recovery = f + 15;
        }
      } else if (h.air) clearAir();
      if (result < -1) {
        disabled = f - result;
        cancelChain();
        if (
          h.kind === "slash" ||
          h.kind === "thrust" ||
          h.finisher ||
          h.skill ||
          h.basic
        ) {
          animate(p, "hurt");
          break;
        }
      }
      if (
        h.finisher &&
        (result !== 1 || foe !== targetSlot || e.ko?.tick === f)
      ) {
        strikes = strikes.filter((other) => !other.finisher || other.spent);
        if (result <= 0) break;
      }
      if (result > 0) {
        if (h.drain && team[h.origin] > 0) {
          team[h.origin] = min(100, team[h.origin] + round(h.power / 2));
          p.hp = team[slot];
        }
        contact(1 - side, hitX, hitY, h.a, h.weight, h.color);
        shake = h.kind === "slash" ? 0 : h.power >= 14 ? 5 : 2;
        rumble++;
      }
    }
  }

  function canCancel(tick: number) {
    return tick < cancelUntil && !!path && !finishRoutes.includes(p.cleanPath);
  }
  function view() {
    return {
      impact,

      arena: settings.arena,
      pendingSkill: pending?.name,
      rage: meter?.rage,
      canDashCancel:
        meter?.rage !== 0 && canCancel(f + 1) && dc <= 1 / 60 && dash <= 0,
      focus: max(0, focusUntil - f),
      enemyGuard,

      route,
      routeEnd,
      chain,
      path,
      chainEnd,
      charge: chargeStart < 0 ? 0 : f - chargeStart + 1,
      enemyCharge,

      strikes,
      foeStrikes,
      p,
      e,
      active,
      lock,
      guard,
      t,
      dash,
      dc,
      cd,

      gcd,
      wind,
      target,
      n,
      shake,
      ending,
      bullets,
      fx,
      roster,
      enemies,
      team,
      rivals,
      slot,
      foe,
      f,
      ready,
      counterUntil,
      stunUntil,
      feedback,
      detail,
      until,
      tint,
      melee,
      slash,
      slashAngle,
      rumble,
      side,
      disabled,
    };
  }
  function message(title: string, sub: string, c = gold, duration = 57) {
    feedback = title;
    detail = sub;
    tint = c;
    until = f + duration;
  }
  function success(title: string, sub: string, c: string) {
    message(title, sub, c, 68);
    shake = 4;
    spark(p.x, Y + p.y * S - 30, c, 38);

    rumble++;
  }
  function switchPlayer(next: number, forced = false) {
    if (!team[next]) {
      message("Đã gục", "Chọn thành viên còn lại", fire);
      return;
    }
    cancelChain();
    recovery = cd = disabled = 0;
    p.shield = p.haste = 0;
    team[slot] = p.hp;
    if (bossAI && forced) {
      strikes = [];
      bullets = [];
      specialAt = f + 54;
      specialIndex = 0;
    }
    slot = next;
    p.hp = team[slot];
    animate(p, "idle");
    p.launchEnd = p.liftEnd = 0;
    p.slamAt = p.escapedAt = p.recoveredAt = p.clashAt = -999;
    focusUntil = 0;
    p.evadeStart = p.perfectAt = dodgeQueued = -999;
    isEvading = false;
    p.flash = 0.12;
    guard = false;
    guardTime = dash = counterUntil = bonus = 0;
    guardAt = dodgeAt = -999;
    switchAt = forced ? -999 : f;
    ready = f + (settings.fast ? 60 : 480);
    spark(p.x, Y + p.y * S - 32, colors[current()], 36);
    message(
      names[current()] + " vào sân",
      forced ? "Đổi tự động" : "",
      colors[current()],
      27,
    );
  }
  function switchEnemy(next: number) {
    resetStreak();
    pending = undefined;
    rivals[foe] = e.hp;
    foe = next;
    e.hp = rivals[next];
    animate(e, "idle");
    clearAir();
    e.launchEnd = e.liftEnd = 0;
    e.slamAt = -999;
    e.flash = 0.12;
    spark(e.x, Y + e.y * S - 30, colors[enemies[foe]], 38);
    wind = 0;
    wait = 0.85;
    melee = false;
    botSwap = f + 480;
    stunUntil = 0;
  }
  function damage(bad: boolean, value: number) {
    const u = bad ? p : e;
    if (bad && p.shield > 0) {
      const absorbed = min(p.shield, value);
      p.shield -= absorbed;
      value -= absorbed;
      if (!value) return;
    }
    if (story && bad && value > 0)
      value = max(
        1,
        round(value * (1 + (bossAI ? story.attack : -story.armor) / 100)),
      );
    if (!settings.immortal) u.hp = max(0, u.hp - value);
    if (bad && value > 0 && !guard) cancelChain();
    animate(u, !u.hp ? "die" : bad && guard ? "guard" : "hurt");
    u.flash = 0.1;
    shake = bad ? 4 : 2;
    spark(u.x, Y + u.y * S - 30, bad ? ice : fire, 20);
    const hp = bad ? team : rivals,
      i = bad ? slot : foe;
    hp[i] = u.hp;
    if (!u.hp) {
      u.ko = {
        tick: f,
        x: u.x,
        y: u.y,
        face: u.face,
        id: bad ? current() : enemies[foe],
        effect: floor(Math.random() * 7),
      };
      let replacement = hp.findIndex((v) => v > 0);
      if (replacement < 0) ending = bad ? -1 : 1;
      else if (bad) switchPlayer(replacement, true);
      else switchEnemy(replacement);
    }
  }
  function stun(frames: number) {
    stunUntil = f + frames;
    wind = 0;
    wait = 0.65;
    melee = false;
  }
  function perfectDodge() {
    dodgeAt = -999;
    dc = 0;
    bonus = f + 120;
    p.perfectAt = f;
    p.fromX = ghostX;
    p.fromY = ghostY;
    if (allowFocus) {
      recovery = cd = 0;
      if (f >= focusReady) {
        focusUntil = f + FOCUS_TICKS;
        focusReady = f + 90;
      }
    }
    success(
      "PERFECT DODGE",
      focusUntil > f ? "Phản công  ·  Đòn kế +20%" : "Hồi né  ·  Đòn kế +20%",
      ice,
    );
    shake = 1.4;
  }
  function incoming(b?: Bullet, start = b?.firedAt ?? windAt) {
    if (f - switchAt < 9) {
      switchAt = -999;
      counterUntil = f + 30;
      ready = f + (settings.fast ? 60 : 300);
      if (!b) stun(24);
      success("PERFECT SWITCH", "Chọn đòn phản công", gold);
    } else if (guard && defenseTiming(guardAt, start, f) === "perfect") {
      guardAt = -999;
      animate(p, "parry");
      guardTime = gcd = 0;
      guard = false;
      if (b) {
        shot(p, atan2(e.y - p.y, e.x - p.x), false, 910, 14, 12, true);
        success("PERFECT PARRY", "Phản đạn  ·  Trúng đích gây choáng", gold);
      } else {
        stun(60);
        success("PERFECT PARRY", "Đối thủ choáng 1 giây", gold);
      }
    } else if (guard && !b?.breakGuard && guardAt >= start - EARLY_TICKS) {
      damage(true, 1);
      message(
        "Đỡ thường",
        "Bấm sớm " + round(((f - guardAt) * 1000) / 60) + " ms",
        ivory,
      );
    } else {
      if (f - switchAt < 48)
        message(
          "Đổi sớm",
          "Đòn tới sau " + round(((f - switchAt) * 1000) / 60) + " ms",
          fire,
        );
      else message("Trúng đòn", "", fire, 22);
      hitUntil = f + 11;
      if (online && b?.reflect) disabled = f + 60;
      contact(
        side,
        p.x,
        p.y,
        b?.a ?? target,
        b ? "spark" : "heavy",
        b?.color ?? colors[enemies[foe]],
      );
      if (b?.breakGuard && guard) {
        guard = false;
        guardTime = 0;
        disabled = f + 30;
      }
      damage(true, b?.damage ?? 10);
      if (b?.push) {
        p.x += cos(b.a) * b.push;
        p.y += sin(b.a) * b.push;
        boundary(p);
      }
    }
  }
  function counter(choice: number) {
    let a = atan2(e.y - p.y, e.x - p.x);
    p.face = a;
    animate(p, "ultimate");
    counterUntil = 0;
    ready = f + (settings.fast ? 60 : 360);
    cd = 0.32;
    if (closeWeapon(current())) {
      strike(
        "slash",
        choice === 1 ? 14 : 26,
        choice === 1 ? 210 : 270,
        choice === 1 ? 3 : 7,
        16,
        65,
        false,
        false,
        choice === 1 ? "light" : "heavy",
      );
      if (choice !== 1) {
        const hit = strikes[strikes.length - 1];
        hit.motif = finishers[current()].motif;
        hit.electric = hit.motif === "bolt";
      }
      lungeAngle = a;
      lunge = min(155, max(0, hypot(e.x - p.x, e.y - p.y) - 75));
    } else if (choice === 1) shot(p, a, false, 1250, 11, 14);
    else shot(p, a, false, 610, 28, 26);
    message(
      choice === 1 ? "Phản nhanh" : "Phản mạnh",
      names[current()],
      colors[current()],
      38,
    );
    spark(p.x, Y + p.y * S - 32, colors[current()], 28);
  }
  function spark(x: number, y: number, c: string, count = 12) {
    for (let i = 0; i < count; i++) {
      let a = rnd() * T,
        s = 40 + rnd() * 250;
      fx.push({
        x,
        y,
        vx: cos(a) * s,
        vy: sin(a) * s,
        life: 0.13 + rnd() * 0.27,
        c,
      });
    }
  }
  function boundary(u: typeof p) {
    if (platform) return platform.constrain(u);
    let r = hypot((u.x - 640) / 481, u.y / 363);
    if (r > 1) {
      u.x = 640 + (u.x - 640) / r;
      u.y /= r;
    }
  }
  function shot(
    u: typeof p,
    a: number,
    bad: boolean,
    s: number,
    r: number,
    damage = 10,
    reflect = false,
  ) {
    bullets.push({
      x: u.x,
      y: u.y,
      a,
      bad,
      s,
      r,
      firedAt: f,
      damage,
      reflect,
      color: colors[bad ? enemies[foe] : current()],
    });
  }

  function advance(input: Input, scale = 1) {
    impact = null;
    motionScale = scale;
    if (scale < 1) {
      p.actionAt += 1 - scale;
      if (recovery > f) recovery += 1 - scale;
    }
    const dt = scale / 60;
    const enemyDt = focusSpeed(focusUntil - f) / 60;
    // Delay pending attacks along with movement, without stretching hit stun.
    if (scale < 1)
      for (const h of strikes) {
        if (!h.spent && h.impact > f) {
          h.start += 1 - scale;
          h.impact += 1 - scale;
          h.end += 1 - scale;
        }
      }
    t += dt;
    if (ending) return;
    if (bossAI) {
      const cast = strikes.find((h) => h.signature && !h.spent && h.impact > f);
      if (cast) input = { ...neutral, aim: cast.a };
      if (cast?.kind === "dash" && cast.impact - f <= 7 && !lunge) {
        lungeAngle = cast.a;
        lunge = min(172, max(0, hypot(e.x - p.x, e.y - p.y) - 75));
      }
    }
    if (meter) {
      recoverRage(meter, f + 1);
      if (!meter.rage) {
        dodgeQueued = -999;
        if (input.dodge) {
          input = { ...input, dodge: false };
          message("Cạn nộ", "Chờ hồi nộ để né", gold, 32);
        }
      }
    }
    let { x, y, dodge, heavy, block, request, choice } = input;
    lock = input.lock;
    if (online) active = true;
    // Record the first edge even during hit stun. The impact tick decides
    // whether it was early, regular or perfect, after both sides have moved.
    if (
      input.dodge &&
      !p.air &&
      p.liftEnd > f &&
      e.air &&
      p.escapeAt < p.liftAt
    )
      p.escapeAt = f + 1;
    if (f < disabled || (f < p.liftEnd && !p.air)) {
      x = y = 0;
      request = -1;
      choice = 0;
      dodge = block = heavy = false;
    }
    let len = max(1, hypot(x, y));
    x /= len;
    y /= len;
    let toward = atan2(e.y - p.y, e.x - p.x);
    if (lock && input.orbit)
      [x, y] = [
        -y * cos(toward) - x * sin(toward),
        -y * sin(toward) + x * cos(toward),
      ];
    let move = hypot(x, y);
    if (lock) p.face = toward;
    else if (input.aim !== null) p.face = input.aim;
    else if (move > 0.01) p.face = atan2(y, x);
    if (input.light || request >= 0 || move || heavy || block || dodge || lock)
      active = true;
    if (!active) return;
    f++;
    if (f >= p.shieldUntil) p.shield = 0;
    if (f >= p.hasteUntil) p.haste = 0;
    if (p.hits && f >= p.expires) resetStreak();

    const choosing = f < counterUntil;
    clock += enemyDt;
    dc -= dt;
    cd -= dt;

    gcd -= dt;
    guardTime -= dt;
    shake = max(0, shake - dt * 50);
    p.flash -= dt;
    if (!online) e.flash -= dt;
    if (f < counterUntil) {
      if (choice === 1 || choice === 2) counter(choice);
      heavy = dodge = block = false;
      request = -1;
    } else if (counterUntil) {
      counterUntil = 0;
      message("Đã hóa giải", "Hết 500 ms · Không phản công", ivory, 36);
    }
    if (f < hitUntil && (request >= 0 || dodge || block))
      message("Quá muộn", "Đòn đã chạm mục tiêu", fire, 32);
    if (p.air && (f >= p.airUntil || e.liftEnd <= f || ending)) clearAir();
    if (
      p.air === "launch" &&
      dodge &&
      !block &&
      request < 0 &&
      f >= disabled &&
      f >= hitUntil
    ) {
      chase();
    }
    const flying = !!p.air && p.air !== "launch";
    if (flying) {
      if (f >= disabled && f >= hitUntil) aerial(input);
      request = -1;
      dodge = block = heavy = false;
      x = y = move = 0;
    }
    if (request >= 0 && f >= hitUntil) {
      if (f < ready)
        message(
          "Đang hồi đổi",
          ((ready - f) / 60).toFixed(1) + " giây",
          ivory,
          24,
        );
      else if (dash <= 0) switchPlayer(bench(team, slot)[request]);
    }
    let age = f - switchAt;
    if (age === 9) message("Đổi thường", "Đang vào sân", ivory, 22);
    if (age < 27 || f < hitUntil) heavy = block = dodge = false;
    // Keep a tap through the last 100 ms of cooldown or an ongoing dash.
    if (dodge && dc <= 0.1 && !choosing && f >= disabled) {
      dodgeQueued = f + 6;
      dodgeAngle = move > 0.01 ? atan2(y, x) : lock ? toward + PI : p.face;
    }
    if (f < hitUntil || f < disabled || choosing || age < 27 || block)
      dodgeQueued = -999;
    if (f <= dodgeQueued && dc <= 1e-8 && dash <= 0) {
      isEvading = true;
      dodgeQueued = -999;
      const cancel = canCancel(f);
      const keep = path;
      animate(p, "evade", dodgeAngle);
      p.evadeStart = f;

      cancelChain();
      if (cancel) {
        p.cancelAt = f;
        path = keep;
        chain = path.length;
        chainEnd = f + dashCancel.window;
        recovery = f + dashCancel.recovery;
        route = "DASH CANCEL";
        routeEnd = f + 24;
        if (move < 0.01) dodgeAngle = toward;
      }
      dodgeAt = f;
      ghostX = p.x;
      ghostY = p.y;
      dash = 0.155;
      dc = 1.15;
      let a = dodgeAngle;
      dx = cos(a);
      dy = sin(a);
      guardTime = 0;
    }
    if (block && gcd <= 0 && dash <= 0) {
      cancelChain();
      animate(p, "guard");
      guardAt = f;
      guardTime = (42 + EARLY_TICKS + 1) / 60;
      gcd = guardTime + 0.15;
    }
    guard = guardTime > 0;
    let speed =
      age < 18 || f < hitUntil
        ? 0
        : guard
          ? 135
          : chargeStart >= 0
            ? 115
            : 285 * (1 + p.haste / 100);
    // A deliberate follow-up can cancel the remaining dodge, only during perfect dodge.
    if (
      allowFocus &&
      isEvading &&
      !dodge &&
      f - p.perfectAt <= 10 &&
      p.perfectAt >= p.evadeStart &&
      (input.light || heavy)
    ) {
      dash = 0;
      isEvading = false;
    }
    const cancelling = isEvading && f - p.cancelAt < 11;
    if (
      cancelling &&
      f - p.cancelAt >= dashCancel.recovery &&
      (input.light || heavy || buffer.length)
    ) {
      dash = 0;
      isEvading = false;
      dodgeAt = -999;
      p.face = toward;
    }
    if (dash > 0) {
      let s = min(dt, dash) * 965;
      if (isEvading) {
        // Ease out at running speed. Preserve the previous total distance and time.
        const duration = 0.155;
        const ease = (v: number) => v + 0.68 * v * (1 - v);
        const start = 1 - dash / duration,
          end = 1 - max(0, dash - dt) / duration;
        s = 965 * duration * (ease(end) - ease(start));
        if (move > 0.2 && start > 0.32) {
          const diff = atan2(dy * x - dx * y, dx * x + dy * y);
          const a = atan2(dy, dx) - max(-0.085, min(0.085, diff));
          dx = cos(a);
          dy = sin(a);
        }
      }
      if (cancelling && move < 0.01)
        s = min(s, max(0, hypot(e.x - p.x, e.y - p.y) - dashCancel.distance));
      p.x += dx * s;
      p.y += dy * s;
      const leftover = max(0, dt - dash);
      if (isEvading) {
        p.x += x * speed * leftover;
        p.y += y * speed * leftover;
      }
      dash = max(0, dash - dt);
      spark(p.x, p.y * S + Y - 18, gold, 2);
    } else {
      p.x += x * dt * speed;
      p.y += y * dt * speed;
    }
    if (lunge > 0) {
      const travel = min(
        lunge,
        flying ? lunge / max(1, recovery - f) : dt * 1580,
      );
      p.x += cos(lungeAngle) * travel;
      p.y += sin(lungeAngle) * travel;
      lunge -= travel;
      spark(p.x, Y + p.y * S - 12, colors[current()], 3);
    }
    p.move = move;
    p.step += dt * move * 16;
    boundary(p);
    attack(
      input,
      !choosing &&
        !flying &&
        f >= p.liftEnd &&
        f >= disabled &&
        age >= 27 &&
        f >= hitUntil &&
        (dash <= 0 || cancelling) &&
        !guard &&
        request < 0,
    );
    if (release && p.cue && f - p.actionAt >= p.cue.impact + release.beats[0]) {
      release.fire();
      release.beats.shift();
      if (!release.beats.length) release = undefined;
    }
    if (online) return;
    let dist = hypot(p.x - e.x, p.y - e.y),
      a = atan2(p.y - e.y, p.x - e.x);
    e.face = wind > 0 ? target : a;
    e.move = 0;
    if (
      settings.bot === 2 &&
      settings.approachDummy &&
      f >= stunUntil &&
      dist > 170
    ) {
      const shift = min(6, dist - 150);
      e.x += cos(a) * shift;
      e.y += sin(a) * shift;
    }
    if (settings.bot !== 2 && f >= stunUntil) {
      let better = rivals.findIndex((h) => h > e.hp + 15);
      if (
        settings.bot === 0 &&
        e.hp <= 30 &&
        f >= botSwap &&
        better >= 0 &&
        wind <= 0
      )
        switchEnemy(better);
      if (wind > 0) {
        wind -= enemyDt;
        if (wind <= 0.00001) {
          wind = 0;
          // The windup cue reaches its contact frame now.
          if (melee) {
            slash = f + 11;
            slashAngle = target;
            const inArc = (u: number, v: number) =>
              hypot(u - e.x, v - e.y) < 214 &&
              (u - e.x) * cos(target) + (v - e.y) * sin(target) >
                0.34 * hypot(u - e.x, v - e.y);
            if (
              !dodgeStrike(windAt, inArc(ghostX, ghostY), inArc(p.x, p.y)) &&
              inArc(p.x, p.y) &&
              dash <= 0
            )
              incoming();
          } else {
            let spread = n % 3 === 2 && settings.bot === 0 ? 1 : 0;
            for (let j = -spread; j <= spread; j++)
              shot(e, target + j * 0.28, true, 470, 14);
          }
          n++;
          wait = settings.bot === 0 ? 0.95 : 1.35;
        }
      } else {
        let close =
          settings.bot === 3 ||
          (settings.bot === 0 && (n % 3 === 1 || dist < 170));
        if (close && dist > 150) {
          e.x += cos(a) * enemyDt * 260;
          e.y += sin(a) * enemyDt * 260;
          e.move = 1;
          e.step += enemyDt * 14;
        } else {
          wait -= enemyDt;
          if (wait <= 0) {
            windAt = f;
            wind = 0.7;
            const cue = poseFor(enemies[foe], 2);
            animate(e, close ? "heavy" : "cast", a);
            e.cue = {
              frames: cue.frames,
              contact: cue.contact,
              impact: 42,
              ticks: 51,
            };
            target = a;
            melee = close;
          }
          if (settings.bot === 0 && !close) {
            let d = max(-100, min(100, dist - 365)),
              r = sin(clock * 1.8) * 145;
            e.x += (cos(a) * d - sin(a) * r) * enemyDt;
            e.y += (sin(a) * d + cos(a) * r) * enemyDt;
            e.move = 1;
            e.step += enemyDt * 10;
          }
        }
      }
    }
    if (dist < 65 && dash <= 0 && f >= stunUntil) {
      let push = (65 - dist) * 0.5;
      p.x += cos(a) * push;
      p.y += sin(a) * push;
      e.x -= cos(a) * push;
      e.y -= sin(a) * push;
    }
    boundary(e);
    boundary(p);

    resolveStrikes();
    resolve();
  }
  function absorb(b: Bullet) {
    if (b.origin === undefined || team[b.origin] <= 0) return;
    team[b.origin] = min(100, team[b.origin] + round(b.damage / 2));
    p.hp = team[slot];
  }
  function intercept(b: Bullet) {
    const start = max(f - 42, b.firedAt ?? f - 42);
    if (
      dodgeStrike(
        start,
        hypot(b.x - ghostX, b.y - ghostY) < b.r + 29,
        hypot(b.x - p.x, b.y - p.y) < b.r + 29,
      )
    )
      return true;
    if (hypot(b.x - p.x, b.y - p.y) >= b.r + 29) return false;
    const hp = p.hp;
    if (dash <= 0) incoming(b, start);
    return b.drain && p.hp < hp ? "drain" : true;
  }
  function resolve(opponent?: typeof intercept) {
    // Newly reflected shots enter the next simulation tick.
    const moving = bullets;
    bullets = [];
    for (const b of moving) {
      if (ending) break;
      const travel =
        dt * b.s * (b.bad ? focusSpeed(focusUntil - f) : motionScale);
      b.x += cos(b.a) * travel;
      b.y += sin(b.a) * travel;

      const result = b.bad ? intercept(b) : opponent?.(b);
      if (result === "drain") absorb(b);
      if (result) continue;
      if (!b.bad && !opponent && hypot(b.x - e.x, b.y - e.y) < b.r + 29) {
        if (b.reflect) stun(60);
        contact(1 - side, e.x, e.y, b.a, "spark", b.color);
        damage(false, b.damage);
        if (b.drain) absorb(b);
        if (b.push) {
          e.x += cos(b.a) * b.push;
          e.y += sin(b.a) * b.push;
          boundary(e);
        }
      } else if (
        platform
          ? platform.pressure(b) < 1.18
          : hypot((b.x - 640) / 540, b.y / 420) < 1
      )
        bullets.push(b);
    }
    fx = fx.filter((v) => {
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.life -= dt;
      return v.life > 0;
    });
  }

  function interruptAir() {
    cancelChain();
    strikes = strikes.filter((h) => !h.air);
    guard = false;
    isEvading = false;
    dodgeQueued = dodgeAt = switchAt = -999;
    p.launchEnd = guardTime = dash = hitUntil = disabled = cd = recovery = 0;
    routeEnd = until = 0;
    animate(p, "hurt");
  }
  function rebound(angle: number, clash: boolean) {
    p.liftEnd = f + 10;
    p.face = angle + PI;
    lungeAngle = angle;
    lunge = clash ? 136 : 100;
    disabled = f + (clash ? 15 : 10);
    if (clash) {
      p.clashAt = f;
      animate(p, "parry");
      contact(side, p.x, p.y, angle, "charged", gold);
      rumble++;
    } else {
      p.evadeStart = f;
      animate(p, "evade", angle);
    }
  }
  function reverseAir() {
    const a = atan2(e.y - p.y, e.x - p.x);
    p.fromX = p.x;
    p.fromY = p.y;
    p.x = e.x + cos(a) * 82;
    p.y = e.y + sin(a) * 82;
    boundary(p);
    // At the rim move the opponent inward to leave room for the counter.
    if (hypot(e.x - p.x, e.y - p.y) < 65) {
      e.x = p.x - cos(a) * 78;
      e.y = p.y - sin(a) * 78;
      boundary(e);
    }
    p.face = atan2(e.y - p.y, e.x - p.x);
    e.face = p.face + PI;
    p.recoveredAt = p.evadeStart = f;
    p.flash = 0.14;
    animate(p, "evade");
    link("reversal", 30);
    e.liftAt = f - 8;
    e.escapeAt = -999;
    e.reversed = true;
    e.liftEnd = f + 30;
    spark(p.x, Y + p.y * S - 100, ice, 28);
    rumble++;
  }
  function sync(other: ReturnType<typeof view>) {
    foeStrikes = other.strikes;

    enemyCharge = other.charge;
    enemyGuard = other.guard;
    e = other.p;
    if (foe !== other.slot) {
      clearAir();
      cancelUntil = 0;
      resetStreak();
      pending = undefined;
    }
    foe = other.slot;
    rivals = other.team;
    stunUntil = other.disabled;
    if (other.ending === -1 && !ending) ending = 1;
  }
  return {
    view,
    advance,
    resolve,
    intercept,
    sync,
    resolveStrikes,
    receiveStrike,
    interruptAir,
    rebound,
    reverseAir,
    previewNext() {
      if (!bossAI || slot >= 2 || ending) return;
      p.hp = 0;
      switchPlayer(slot + 1, true);
    },
  };
}
export type Snapshot = ReturnType<ReturnType<typeof createSide>["view"]>;
export function createDuel(
  settings: Settings = { ...normal },
  local = false,
  player = 0,
  teams = defaultTeams,
) {
  const platform = floorOf(settings.arena);
  const sides = [0, 1].map((i) =>
    createSide(settings, i, true, local && i === player, teams),
  );
  function sync() {
    for (const i of [0, 1]) sides[i].sync(sides[1 - i].view());
  }
  sync();
  // Resolve on the common clock so P1 and P2 can both dodge on impact.
  function airRecovery(defender: number) {
    const victim = sides[defender],
      attacker = sides[1 - defender];
    const { p, e, f } = victim.view();
    if (!e.air || p.air || p.liftEnd <= f || p.escapeAt < p.liftAt) return;

    const hit = attacker
      .view()
      .strikes.find(
        (h) => h.air && !h.spent && h.impact <= f && covers(h, p.x, p.y),
      );
    if (!hit) return;
    const angle = atan2(p.y - e.y, p.x - e.x);
    const timing = defenseTiming(p.escapeAt, hit.start, f);
    if (timing === "miss") return;
    const perfect = timing === "perfect",
      clash = perfect && p.reversed;
    attacker.interruptAir();
    victim.interruptAir();
    if (perfect && !clash) victim.reverseAir();
    else {
      if (!clash) p.escapedAt = f;
      victim.rebound(angle, clash);
      attacker.rebound(angle + PI, clash);
    }
  }
  function step(inputs: Input[]) {
    if (sides[0].view().ending) return;
    const speed = focusSpeed(sides[player].view().focus);
    const slow = sides.some((side) => {
      const { p, f } = side.view();
      return p.air === "reversal" && f - p.recoveredAt < 21;
    });
    for (let i = 0; i < 2; i++)
      sides[i].advance(inputs[i], slow ? 0.3 : i === player ? 1 : speed);
    const [{ p: a, dash: da }, { p: b, dash: db }] = sides.map((s) => s.view());
    const dist = hypot(a.x - b.x, a.y - b.y);
    if (!da && !db && dist < 65) {
      const angle = atan2(a.y - b.y, a.x - b.x),
        push = (65 - dist) / 2;
      a.x += cos(angle) * push;
      a.y += sin(angle) * push;
      b.x -= cos(angle) * push;
      b.y -= sin(angle) * push;
      platform?.constrain(a);
      platform?.constrain(b);
    }
    for (let i = 0; i < 2; i++) airRecovery(i);
    for (let i = 0; i < 2; i++)
      sides[i].resolveStrikes(sides[1 - i].receiveStrike);
    for (let i = 0; i < 2; i++) sides[i].resolve(sides[1 - i].intercept);
    sync();
  }
  function snapshot(i: number) {
    const v = sides[i].view(),
      other = sides[1 - i].view();
    return {
      ...v,
      impact:
        [v.impact, other.impact]
          .filter((h): h is Impact => !!h)
          .sort(
            (a, b) =>
              stopTicks[b.weight] - stopTicks[a.weight] || a.target - b.target,
          )[0] ?? null,
      bullets: [
        ...v.bullets,
        ...other.bullets.map((b) => ({ ...b, bad: true })),
      ],
      fx: local ? [...v.fx, ...other.fx] : [],
    };
  }
  return {
    step,
    snapshot,
    previewNext() {
      sides[1 - player].previewNext();
      sync();
    },
  };
}

// Bot matches use two real player simulations. The drills retain their fixed patterns.
export function createBotMatch(
  settings: Settings,
  side: number,
  level: Difficulty,
  random = Math.random,
  teams = defaultTeams,
  autoStart = false,
  boss = false,
) {
  const duel = createDuel(
      boss ? { ...settings, rageSide: side } : settings,
      true,
      side,
      teams,
    ),
    decide = createRival(level, random);
  const phases = boss
    ? (["easy", "hard", "expert"] as const).map((l) =>
        createRival(
          l,
          random,
          settings.story ? bosses[settings.story.region] : undefined,
        ),
      )
    : null;

  let started = autoStart,
    drift = { ...neutral };
  function advance(cmd: Input) {
    if (!started) {
      started = !!(
        cmd.x ||
        cmd.y ||
        cmd.dodge ||
        cmd.block ||
        cmd.light ||
        cmd.heavy ||
        cmd.lock ||
        cmd.request >= 0
      );
      if (!started) return;
    }
    // Maintain momentum during the player's opening. Do not queue fresh actions.
    const focused = duel.snapshot(side).focus > 0;
    const opponent = duel.snapshot(1 - side);
    const decision = (phases?.[opponent.slot] ?? decide)(opponent, focused);
    if (boss) decision.request = -1;
    const ai = focused ? drift : decision;
    drift = { ...neutral, x: ai.x, y: ai.y, aim: ai.aim, orbit: false };
    duel.step(side === 0 ? [cmd, ai] : [ai, cmd]);
  }
  return {
    advance,
    view: () => duel.snapshot(side),
    previewNext: duel.previewNext,
  };
}
