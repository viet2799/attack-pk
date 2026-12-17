import { stopTicks, type Impact, type Weight } from "./hitstop";
export * from "./hitstop";
import { createRival, type Difficulty } from "./rival";
export { difficulties, type Difficulty } from "./rival";
import { covers, type Strike } from "./strikes";
import { defaultTeams, kits, styles, continues } from "@vd/game-data";
import {
  fire,
  ice,
  gold,
  ivory,
  ink,
  names,
  colors,
  specials,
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
  action: "idle" as Action,
  actionAt: -999,
  combo: "",
  actionFace: 0,
  face: x < 640 ? 0 : PI,
  evadeStart: -999,
  perfectAt: -999,
  fromX: x,
  fromY: y,
  launchEnd: 0,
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
  damage: number;
  reflect: boolean;
  color: string;
};

export type Settings = {
  bot: number;
  immortal: boolean;
  fast: boolean;
  quick?: boolean;
};
export const normal: Settings = { bot: 0, immortal: false, fast: false };
// Real-time ticks stay synchronized for collision, input and network snapshots.
export const FOCUS_TICKS = 24;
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
  let dodgeQueued = -999,
    dodgeAngle = 0,
    isEvading = false;

  let seed = 44,
    rumble = 0,
    disabled = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let p = unit(400, 0),
    e = unit(880, 0),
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

  if (side === 1 && online) {
    p = unit(880, 0);
    e = unit(400, 0);
  }
  const cooldowns = team.map(() => Array<number>(6).fill(0));
  let path = "",
    chain = 0,
    chainEnd = 0,
    recovery = 0,
    chargeStart = -1,
    route = "",
    routeEnd = 0;
  const buffer: { key: string; expires: number }[] = [];
  let shield = 0,
    shieldEnd = 0,
    haste = 0,
    hasteEnd = 0;
  let strikes: Strike[] = [],
    foeStrikes: Strike[] = [],
    enemyShield = 0,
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
  function cancelChain() {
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
        kind === "slash" ? styles[current()].moves[p.combo]?.motion : undefined,
    });
  }
  // Animation cues describe accepted actions, including attacks that miss.
  function animate(u: typeof p, action: Action, facing = u.face) {
    if (u === p && u.combo) {
      // An interrupted windup cannot leave delayed contact frames behind.
      strikes = strikes.filter((h) => h.kind !== "slash" || h.spent);
    }
    u.combo = "";
    u.action = action;
    u.actionFace = facing;
    u.actionAt = f;
  }
  function meleeAttack(heavy: boolean, charged = false) {
    const style = styles[current()];
    const key = heavy ? "H" : "L";
    const sequence = style.moves[path + key] ? path + key : key;
    const move = style.moves[sequence],
      finish = charged || !continues(style, sequence);
    animate(p, move.clip);
    p.combo = sequence;
    route =
      sequence.split("").join(" › ") +
      "  ·  " +
      (charged ? "Tích lực" : move.name);
    routeEnd = f + 43;
    const step = min(heavy ? 38 : 23, max(0, hypot(e.x - p.x, e.y - p.y) - 75));
    p.x += cos(p.face) * step;
    p.y += sin(p.face) * step;
    boundary(p);
    const total = round(
      (move.power + (charged ? 10 : 0)) * (bonus > f ? 1.2 : 1),
    );
    for (const [i, delay] of move.hits.entries()) {
      const last = i === move.hits.length - 1;
      const power =
        floor(total / move.hits.length) +
        (i < total % move.hits.length ? 1 : 0);
      strike(
        current() === 8 ? "beam" : "slash",
        power,
        move.range,
        delay,
        !last ? 0 : move.effect === "launch" ? 26 : finish ? 12 : 0,
        !last ? 0 : move.effect === "push" ? 90 : finish ? 32 : 0,
        charged || move.effect === "break",
        move.effect === "drain",
        !last ? "rapid" : charged ? "charged" : heavy ? "heavy" : "light",
      );
    }
    recovery = f + move.ticks;
    path = finish ? "" : sequence;
    chain = path.length;
    chainEnd = finish ? 0 : f + 38;
    bonus = 0;
    chargeStart = -1;
  }
  function cast(index: number) {
    const k = kits[current()][index],
      readyAt = cooldowns[slot][index];
    if (readyAt > f) {
      message(
        k.name,
        "Hồi sau " + ((readyAt - f) / 60).toFixed(1) + "s",
        ivory,
        20,
      );
      return;
    }
    animate(p, index === 5 ? "ultimate" : k.kind === "dash" ? "alt" : "cast");
    cooldowns[slot][index] = f + (settings.quick ? 60 : k.cooldown * 60);
    cancelChain();
    recovery = f + 14;
    let power = k.power;
    if (!["heal", "shield", "haste"].includes(k.kind) && bonus > f) {
      power = round(power * 1.2);
      bonus = 0;
    }
    switch (k.kind) {
      case "bolt":
        shot(p, p.face, false, k.range, 15, power);
        break;
      case "fan":
        for (let i = 0; i < k.extra; i++)
          shot(
            p,
            p.face + (i - (k.extra - 1) / 2) * 0.15,
            false,
            k.range,
            13,
            power,
          );
        break;
      case "dash": {
        strike("dash", power, k.range, 1, k.extra, 22);
        dx = cos(p.face);
        dy = sin(p.face);
        isEvading = false;
        dash = k.range / 965;
        dodgeAt = -999;
        break;
      }
      case "heal":
        p.hp = team[slot] = min(100, p.hp + power);
        break;
      case "shield":
        shield = power;
        shieldEnd = f + k.extra;
        break;
      case "haste":
        haste = power;
        hasteEnd = f + k.extra;
        break;
      case "drain":
        strike("cone", power, k.range, 6, 0, 0, false, true);
        break;
      default:
        strike(
          k.kind,
          power,
          k.range,
          k.kind === "zone"
            ? 32
            : k.kind === "trap"
              ? 20
              : k.kind === "beam"
                ? 14
                : 7,
          k.extra,
          k.kind === "nova" ? 60 : 0,
        );
    }
    spark(p.x, Y + p.y * S - 25, colors[current()], 22);
    route = k.name;
    routeEnd = f + 36;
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
    const next = input.skill
      ? "S" + input.skill
      : input.heavy
        ? "H"
        : input.light
          ? "L"
          : "";
    while (buffer.length && buffer[0].expires < f) buffer.shift();
    // Preserve a rapid light-light-heavy input across recovery. Defense always cancels it.
    if (next && buffer.length < 3)
      buffer.push({ key: next, expires: f + 19 + 18 * buffer.length });
    if (chargeStart >= 0) {
      if (!input.charging || f - chargeStart >= 60) {
        const charged = f - chargeStart >= 30;
        meleeAttack(true, charged);
        if (charged) buffer.length = 0;
      }
      return;
    }
    if (f < recovery || cd > 0) return;
    const action = buffer.shift()?.key;
    if (action === "H") {
      if (input.charging) {
        chargeStart = f;
        p.combo = path + "H";
      } else meleeAttack(true);
    } else if (action === "L") meleeAttack(false);
    else if (action) cast(Number(action[1]) - 1);
    else if (input.shoot) {
      animate(p, "cast");
      shot(p, p.face, false, 720, 10, bonus > f ? 6 : 5);
      cd = 0.29;
      bonus = 0;
    }
  }
  function pushUnit(u: typeof p, h: Strike) {
    if (h.kind === "slash" && h.stagger === 26) u.launchEnd = f + 26;
    const a = atan2(u.y - h.y, u.x - h.x);
    u.x += cos(a) * h.push;
    u.y += sin(a) * h.push;
    boundary(u);
  }
  function receiveStrike(h: Strike) {
    if (f - dodgeAt < 11 && covers(h, ghostX, ghostY)) {
      perfectDodge();
      return -1;
    }
    if (!covers(h, p.x, p.y)) return 0;
    if (dash > 0) return -1;
    if (f - switchAt < 9) {
      incoming();
      return -24;
    }
    if (guard && f - guardAt < 9) {
      incoming();
      return -60;
    }
    if (guard && !h.breakGuard) {
      incoming();
      return -1;
    }
    if (h.breakGuard && guard) {
      guardTime = 0;
      guard = false;
      disabled = f + 30;
      message("Vỡ thủ", "", fire);
    }
    const before = p.hp;
    damage(true, h.power);
    if (p.hp < before) {
      pushUnit(p, h);
      disabled = max(disabled, f + h.stagger);
      hitUntil = f + 5;
      chargeStart = -1;
    }
    return 1;
  }
  function resolveStrikes(opponent?: typeof receiveStrike) {
    strikes = strikes.filter((h) => h.end > f);
    for (const h of strikes) {
      if (h.spent || ending) continue;
      if (h.kind === "slash") {
        h.x = p.x;
        h.y = p.y;
      }
      if (f < h.impact) continue;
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
      if (result < -1) {
        disabled = f - result;
        cancelChain();
        if (h.kind === "slash") {
          animate(p, "hurt");
          break;
        }
      }
      if (result === 1) {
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

  function view() {
    return {
      impact,
      focus: max(0, focusUntil - f),
      enemyGuard,
      shield,
      enemyShield,
      haste,
      route,
      routeEnd,
      chain,
      path,
      chainEnd,
      charge: chargeStart < 0 ? 0 : f - chargeStart + 1,
      enemyCharge,
      cooldowns: cooldowns[slot],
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
    shield = haste = recovery = cd = disabled = 0;
    team[slot] = p.hp;
    slot = next;
    p.hp = team[slot];
    animate(p, "idle");
    p.launchEnd = 0;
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
    rivals[foe] = e.hp;
    foe = next;
    e.hp = rivals[next];
    animate(e, "idle");
    e.launchEnd = 0;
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
    if (bad && shield > 0) {
      const absorbed = min(shield, value);
      shield -= absorbed;
      value -= absorbed;
    }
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
  function incoming(b?: Bullet) {
    if (f - switchAt < 9) {
      switchAt = -999;
      counterUntil = f + 30;
      ready = f + (settings.fast ? 60 : 300);
      if (!b) stun(24);
      success("PERFECT SWITCH", "Chọn đòn phản công", gold);
    } else if (guard && f - guardAt < 9) {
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
    } else if (guard) {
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
      damage(true, b?.damage ?? 10);
    }
  }
  function counter(choice: number) {
    let a = atan2(e.y - p.y, e.x - p.x);
    p.face = a;
    animate(p, "ultimate");
    counterUntil = 0;
    ready = f + (settings.fast ? 60 : 360);
    cd = 0.32;
    if (choice === 1) shot(p, a, false, 1250, 11, 14);
    else if (choice === 2) shot(p, a, false, 610, 28, 26);
    else if (current() % 3 === 0) {
      for (let i = -2; i <= 2; i++) shot(p, a + i * 0.11, false, 780, 14, 8);
    } else if (current() % 3 === 1) {
      shot(p, a, false, 1550, 16, 18, true);
    } else {
      for (let i = -1; i <= 1; i++) shot(p, a + i * 0.08, false, 860, 19, 9);
    }
    message(
      ["", "Phản nhanh", "Phản mạnh", specials[current() % 3]][choice],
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
    let { x, y, dodge, heavy, block, shoot, request, choice } = input;
    lock = input.lock;
    if (online) active = true;
    if (f < disabled) {
      x = y = 0;
      request = -1;
      choice = 0;
      dodge = block = shoot = heavy = false;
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
    if (
      input.light ||
      input.skill ||
      request >= 0 ||
      move ||
      shoot ||
      heavy ||
      block ||
      dodge ||
      lock
    )
      active = true;
    if (!active) return;
    f++;
    if (f >= shieldEnd) shield = 0;
    if (f >= hasteEnd) haste = 0;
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
      if (choice) counter(choice);
      shoot = heavy = dodge = block = false;
      request = -1;
    } else if (counterUntil) {
      counterUntil = 0;
      message("Đã hóa giải", "Hết 500 ms · Không phản công", ivory, 36);
    }
    if (f < hitUntil && (request >= 0 || dodge || block))
      message("Quá muộn", "Đòn đã chạm mục tiêu", fire, 32);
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
    if (age < 27 || f < hitUntil) shoot = heavy = block = dodge = false;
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
      animate(p, "evade", dodgeAngle);
      p.evadeStart = f;

      cancelChain();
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
      guardTime = 0.5;
      gcd = 0.65;
    }
    guard = guardTime > 0;
    let speed =
      age < 18 || f < hitUntil
        ? 0
        : guard
          ? 135
          : (chargeStart >= 0 ? 115 : 285) * (1 + haste / 100);
    // A deliberate follow-up can cancel the remaining dodge, never a skill dash.
    if (
      allowFocus &&
      isEvading &&
      !dodge &&
      f - p.perfectAt <= 10 &&
      p.perfectAt >= p.evadeStart &&
      (input.light ||
        heavy ||
        shoot ||
        (input.skill && cooldowns[slot][input.skill - 1] <= f))
    ) {
      dash = 0;
      isEvading = false;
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
    p.move = move;
    p.step += dt * move * 16;
    boundary(p);
    attack(
      input,
      !choosing &&
        f >= disabled &&
        age >= 27 &&
        f >= hitUntil &&
        dash <= 0 &&
        !guard &&
        request < 0,
    );
    if (online) return;
    let dist = hypot(p.x - e.x, p.y - e.y),
      a = atan2(p.y - e.y, p.x - e.x);
    e.face = wind > 0 ? target : a;
    e.move = 0;
    if (settings.bot === 2 && settings.quick && f >= stunUntil && dist > 170) {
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
          animate(e, melee ? "heavy" : "cast", target);
          if (melee) {
            slash = f + 11;
            slashAngle = target;
            const inArc = (u: number, v: number) =>
              hypot(u - e.x, v - e.y) < 214 &&
              (u - e.x) * cos(target) + (v - e.y) * sin(target) >
                0.34 * hypot(u - e.x, v - e.y);
            if (f - dodgeAt < 11 && inArc(ghostX, ghostY)) perfectDodge();
            else if (inArc(p.x, p.y) && dash <= 0) incoming();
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
            wind = 0.7;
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
  function intercept(b: Bullet) {
    if (f - dodgeAt < 11 && hypot(b.x - ghostX, b.y - ghostY) < b.r + 29) {
      perfectDodge();
      return true;
    }
    if (hypot(b.x - p.x, b.y - p.y) >= b.r + 29) return false;
    if (dash <= 0) incoming(b);
    return true;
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

      if (b.bad ? intercept(b) : opponent ? opponent(b) : false) continue;
      if (!b.bad && !opponent && hypot(b.x - e.x, b.y - e.y) < b.r + 29) {
        if (b.reflect) stun(60);
        contact(1 - side, e.x, e.y, b.a, "spark", b.color);
        damage(false, b.damage);
      } else if (hypot((b.x - 640) / 540, b.y / 420) < 1) bullets.push(b);
    }
    fx = fx.filter((v) => {
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.life -= dt;
      return v.life > 0;
    });
  }

  function sync(other: ReturnType<typeof view>) {
    foeStrikes = other.strikes;
    enemyShield = other.shield;
    enemyCharge = other.charge;
    enemyGuard = other.guard;
    e = other.p;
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
  };
}
export type Snapshot = ReturnType<ReturnType<typeof createSide>["view"]>;
export function createDuel(
  settings: Settings = { ...normal },
  local = false,
  player = 0,
  teams = defaultTeams,
) {
  const sides = [0, 1].map((i) =>
    createSide(settings, i, true, local && i === player, teams),
  );
  function sync() {
    for (const i of [0, 1]) sides[i].sync(sides[1 - i].view());
  }
  sync();
  function step(inputs: Input[]) {
    if (sides[0].view().ending) return;
    const speed = focusSpeed(sides[player].view().focus);
    for (let i = 0; i < 2; i++)
      sides[i].advance(inputs[i], i === player ? 1 : speed);
    const [{ p: a, dash: da }, { p: b, dash: db }] = sides.map((s) => s.view());
    const dist = hypot(a.x - b.x, a.y - b.y);
    if (!da && !db && dist < 65) {
      const angle = atan2(a.y - b.y, a.x - b.x),
        push = (65 - dist) / 2;
      a.x += cos(angle) * push;
      a.y += sin(angle) * push;
      b.x -= cos(angle) * push;
      b.y -= sin(angle) * push;
    }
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
  return { step, snapshot };
}

// Bot matches use two real player simulations. The drills retain their fixed patterns.
export function createBotMatch(
  settings: Settings,
  side: number,
  level: Difficulty,
  random = Math.random,
  teams = defaultTeams,
) {
  const duel = createDuel(settings, true, side, teams),
    decide = createRival(level, random);
  let started = false,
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
        cmd.skill ||
        cmd.shoot ||
        cmd.lock ||
        cmd.request >= 0
      );
      if (!started) return;
    }
    // Maintain momentum during the player's opening. Do not queue fresh actions.
    const focused = duel.snapshot(side).focus > 0;
    const decision = decide(duel.snapshot(1 - side), focused);
    const ai = focused ? drift : decision;
    drift = { ...neutral, x: ai.x, y: ai.y, aim: ai.aim, orbit: false };
    duel.step(side === 0 ? [cmd, ai] : [ai, cmd]);
  }
  return { advance, view: () => duel.snapshot(side) };
}
