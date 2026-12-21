import {
  gear,
  owned,
  initialStats,
  migrate,
  stats,
  bounty,
  levelInfo,
  requirement,
} from "./progression";
import { bosses } from "@vd/battle-core";
import {
  size,
  zone,
  beacons,
  nearRoad,
  wet,
  buckets,
  outposts,
  lakes,
} from "./atlas";
export { size } from "./atlas";
import {
  fullRage,
  recoverRage,
  spendRage,
  covers,
  HitStop,
  airInputs,
  airWindow,
  aerialHits,
  launcher,
  dashCancel,
  type AirHit,
  type AirStage,
} from "@vd/battle-core";
import { createCombo, type Cast } from "./combat";
import { styles, colors, closeWeapon } from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";
export const party = [1, 0, 2],
  forms = bosses[0].forms,
  center = 2048;
export const tour =
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).get("tour") === "1";
export const saveKey = tour ? "vandai.ash.tour" : "vandai.ash.1";
export const start = { x: center, y: 3520 },
  shrine = { x: 1910, y: 1710 },
  gate = { x: center, y: 480 },
  npc = { x: 2160, y: 3450 };
export const chests = [
  { x: 980, y: 2730 },
  { x: 3130, y: 1310 },
];
export const spots = [npc, shrine, gate, ...chests];
export type Point = { x: number; y: number };
export type Control = Input & {
  use?: boolean;
  swap?: boolean;
  sprint?: boolean;
};
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
export function dice(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export const river = 2100;
export const paths = [
  [
    [2048, 3960],
    [2048, 3520],
    [1950, 3200],
    [2100, 2810],
    [1960, 2470],
    [2048, 2210],
    [2048, 1920],
    [2050, 1710],
    [2190, 1440],
    [2048, 1030],
    [2048, 480],
  ],
  [
    [2100, 2810],
    [1670, 2850],
    [1330, 2660],
    [980, 2730],
  ],
  [
    [2190, 1440],
    [2580, 1350],
    [2830, 1450],
    [3130, 1310],
  ],
];
export const camps = [
  [1970, 3100],
  [2130, 2690],
  [1360, 2670],
  [1980, 2370],
  [2170, 1400],
  [2780, 1400],
  [2048, 980],
  ...outposts,
];
export const props = (() => {
  const list: {
    x: number;
    y: number;
    r: number;
    kind: string;
    variant: number;
  }[] = [];
  const rand = dice(992);
  function add(x: number, y: number, r: number, kind: string) {
    list.push({ x, y, r, kind, variant: Math.floor(rand() * 6) });
  }
  for (const [x, y] of [
    [1670, 3440],
    [2450, 3400],
    [2550, 3770],
    [1540, 3800],
  ])
    add(x, y, 130, "house");
  for (const [x, y] of [
    [1810, 3520],
    [2290, 3490],
    [1860, 2220],
    [2236, 2220],
    [1860, 1970],
    [2236, 1970],
    [1890, 540],
    [2206, 540],
  ])
    add(x, y, 22, "lamp");
  for (let i = 0; i < 580; i++) {
    const x = 100 + rand() * 3896,
      y = 100 + rand() * 3896,
      p = { x, y };
    if (
      Math.abs(y - river) < 150 ||
      list.some((a) => dist(a, p) < a.r + 94) ||
      [...spots, start].some((a) => dist(a, p) < 205) ||
      camps.some(([u, v]) => dist(p, { x: u, y: v }) < 200)
    )
      continue;
    if (
      paths.some((line) =>
        line.some(([u, v], j) => {
          const [a, b] = line[j + 1] ?? [u, v],
            dx = a - u,
            dy = b - v,
            t = Math.min(
              1,
              Math.max(
                0,
                ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy || 1),
              ),
            );
          return Math.hypot(x - u - dx * t, y - v - dy * t) < 155;
        }),
      )
    )
      continue;
    const rock = rand() < 0.24;
    add(x, y, rock ? 42 : 33, rock ? "rock" : "tree");
  }
  // Keep the original village layout and open only the new exits.
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    if ((o.kind === "tree" || o.kind === "rock") && nearRoad(o.x, o.y, 150))
      list.splice(i, 1);
  }
  for (const { x, y } of beacons.slice(2))
    add(x === 11300 ? x - 58 : x, y - 110, 32, "lamp");
  for (const [x, y] of [
    [3890, 11600],
    [4660, 11530],
    [3180, 11150],
    [5270, 11870],
    [5820, 11110],
    [2520, 10400],
  ])
    add(x, y, 119, "inn");
  for (const [x, y] of [
    [12050, 11880],
    [12580, 11940],
    [13320, 10610],
    [14500, 9430],
  ])
    add(x, y, 62, "spire");
  for (const [x, y] of outposts) {
    add(x - 240, y + 110, 22, "lamp");
    add(x + 240, y + 110, 22, "lamp");
  }
  const landmarks = list.length;
  const fixed = list.slice(0, landmarks);
  for (let x = 160; x < size - 120; x += 183)
    for (let y = 250; y < size - 140; y += 182) {
      const u = x + rand() * 80,
        v = y + rand() * 80;
      if (
        (u < 4170 && v < 4170) ||
        rand() < [0.32, 0.1, 0.4, 0.2][zone(u, v)] ||
        nearRoad(u, v, 158) ||
        lakes.some(
          ([a, b, w, h]) =>
            ((u - a) / (w + 120)) ** 2 + ((v - b) / (h + 140)) ** 2 < 1,
        ) ||
        outposts.some(([a, b]) => Math.hypot(u - a, v - b) < 430) ||
        beacons.some((o) => dist(o, { x: u, y: v }) < 385) ||
        fixed.some((o) => Math.abs(o.x - u) < 230 && Math.abs(o.y - v) < 225)
      )
        continue;
      const rock = rand() < 0.13;
      add(u, v, rock ? 42 : 33, rock ? "rock" : "tree");
    }
  return list;
})();
const nearby = buckets(props);
export function legal(x: number, y: number) {
  return (
    x > 90 &&
    x < size - 90 &&
    y > 180 &&
    y < size - 90 &&
    (!wet(x, y) || nearRoad(x, y, 76)) &&
    (x >= 4096 || Math.abs(y - river) > 103 || Math.abs(x - center) < 126) &&
    !nearby(x - 140, y - 140, 280, 280).some(
      (o) =>
        Math.abs(x - o.x) < o.r && Math.hypot(x - o.x, (y - o.y) * 1.25) < o.r,
    )
  );
}
function move(p: Point, a: number, s: number) {
  const x = p.x + Math.cos(a) * s,
    y = p.y + Math.sin(a) * s;
  if (legal(x, p.y)) p.x = x;
  if (legal(p.x, y)) p.y = y;
}
export const initial = () => ({
  ...initialStats(),
  dead: [] as number[],
  lamps: [0],
  loot: [false, false],
  checkpoint: false,
  met: false,
  won: false,
  intro: false,
  slot: 0,
  x: start.x,
  y: start.y,
  hp: [100, 100, 100],
  ...fullRage(),
});
export type Save = ReturnType<typeof initial>;
export function readSave(): Save {
  try {
    const s = JSON.parse(localStorage.getItem(saveKey) ?? "null");
    if (
      s &&
      Array.isArray(s.dead) &&
      s.hp?.length === 3 &&
      s.loot?.length === 2 &&
      legal(s.x, s.y) &&
      party[s.slot] != null
    ) {
      // Older save files predate the shared party meter.
      s.rage = Number.isFinite(s.rage)
        ? Math.max(0, Math.min(100, s.rage))
        : 100;
      s.regenDelay = Number.isFinite(s.regenDelay)
        ? Math.max(0, Math.min(120, s.regenDelay))
        : 0;
      s.lamps = beacons
        .map((_, i) => i)
        .filter(
          (i) =>
            i === 0 ||
            (i === 1
              ? s.checkpoint
              : Array.isArray(s.lamps) && s.lamps.includes(i)),
        );
      migrate(s, tour);
      return s;
    }
  } catch {}
  if (tour)
    return {
      ...initial(),
      intro: true,
      met: true,
      checkpoint: true,
      x: beacons[2].x,
      y: beacons[2].y,
      lamps: beacons.map((_, i) => i),
    };
  return initial();
}
export function storeSave(s: Save) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export const entryLevel = 6;
export function createWorld(
  s = initial(),
  save: (data: Save) => void = () => {},
) {
  const p = { x: s.x, y: s.y, face: -Math.PI / 2, walk: 0, step: 0 };
  const enemies = camps.flatMap(([x, y], i) =>
    Array.from({ length: i === 6 ? 1 : i > 6 ? 5 : 3 }, (_, j) => {
      const elite = i > 6 && j === 4;
      const k = i === 6 || elite ? 3 : (j + i) % 3,
        max = [60, 72, 58, 260][k],
        id = i > 6 ? 19 + (i - 7) * 5 + j : i * 3 + j;
      const home = {
        x:
          i > 6
            ? x + [-130, 0, 130, -89, 90][j]
            : x + (i === 6 ? 0 : (j - 1) * 100),
        y: i > 6 ? y + [0, -65, 0, 115, 115][j] : y + (j === 1 ? -45 : 30),
      };
      return {
        ...home,
        home,
        elite,
        k,
        id,
        max,
        skin: elite ? [10, 16, 22, 31][zone(x, y)] : [19, 20, 30, 11][k],
        hp: s.dead.includes(id) ? 0 : max,
        face: 1.57,
        walk: 0,
        flash: -90,
        die: -90,
        wind: 0,
        cd: 0,
        stun: 0,
      };
    }),
  );
  type Enemy = (typeof enemies)[number];
  const shots: (Point & {
    a: number;
    life: number;
    bad: boolean;
    power: number;
    color: string;
    resolve?: (hit: boolean) => boolean;
    drain?: boolean;
    origin?: number;
    speed?: number;
  })[] = [];
  const effects: (Point & {
    life: number;
    max: number;
    c: string;
    label: string;
    radius: number;
  })[] = [];
  const combo = createCombo(),
    stop = new HitStop();
  const waves: (Point & {
    a: number;
    kind: Cast["shape"];
    radius: number;
    life: number;
    color: string;
  })[] = [];
  const keys = airInputs();
  const air = {
    stage: "" as AirStage | "",
    group: [] as Enemy[],
    get target() {
      return this.group[0];
    },
    until: 0,
    ready: 0,
    windup: undefined as AirHit | undefined,
    start: 0,
    lift: 0,
    enemyLift: 0,
  };
  const w = {
    air,
    atlas: false,
    page: 0,
    bossId: 0,
    selected: 0,
    mapHint: "",
    impact: { x: 0, y: 0, at: -999, radius: 205, count: 0 },
    cancelAt: -999,
    waves,
    combo: combo.state,
    shield: 0,
    shieldUntil: 0,
    blocked: 0,
    p,
    s,
    enemies,
    shots,
    effects,
    f: 0,
    dialog: s.intro
      ? ""
      : "Làng Tro Tàn • Đêm Huyết Nguyệt|Ngôi làng đã cháy suốt ba ngày. Giữa tro tàn, một giọng nói gọi tên ngươi…|Tìm Hải Nguyệt bên đèn làng.",
    msg: "",
    until: 0,
    enter: false,
    dash: 0,
    guard: 0,
    hurt: 0,
    lock: false,
    focus: -1,

    shake: 0,
    slow: 0,
    swap: 0,
    inv: 0,
  };
  let blockCd = 0,
    dashCd = 0,
    locked = false,
    aimHeld = false;
  const count = () => s.dead.filter((i) => i !== 18).length;
  const unlocked = () => count() >= entryLevel && s.dead.includes(18);
  const objective = () =>
    !s.met && !s.dead.length
      ? "Gặp Hải Nguyệt"
      : s.won
        ? "Đã hóa giải lời nguyền"
        : count() < entryLevel
          ? "Diệt yêu binh   " + count() + " / " + entryLevel
          : !s.checkpoint
            ? "Thắp đèn bên kia cầu"
            : !s.dead.includes(18)
              ? "Hạ Hắc Kiếm"
              : "Vào cổng Vạn Linh";
  const target = () =>
    !s.met && !s.dead.length
      ? npc
      : count() < entryLevel
        ? (enemies
            .filter((e) => e.hp && e.k !== 3 && e.y > river)
            .sort((a, b) => dist(a, p) - dist(b, p))[0] ?? shrine)
        : !s.checkpoint
          ? shrine
          : !s.dead.includes(18)
            ? enemies[18]
            : gate;
  function persist() {
    s.x = p.x;
    s.y = p.y;
    save(s);
  }
  function notify(msg: string) {
    w.msg = msg;
    w.until = w.f + 108;
  }
  function burst(a: Point, c: string, r: number, label = "") {
    effects.push({ x: a.x, y: a.y, c, label, radius: r, life: 26, max: 26 });
  }
  function heal(n: number) {
    s.hp = s.hp.map((h) => Math.min(100, h + n));
  }
  function interact() {
    const at = spots.findIndex((o) => dist(o, p) < 146);
    if (at === 0) {
      s.met = true;
      w.dialog =
        "Hải Nguyệt|Bọn yêu binh mang mặt nạ của dân làng. Hạ sáu tên để phá ấn.|Qua cầu phía bắc, thắp đèn rồi tìm Hắc Kiếm. Hắn giữ chìa khóa vào rừng.";
    } else if (at === 1) {
      s.checkpoint = true;
      if (!s.lamps.includes(1)) s.lamps.push(1);
      Object.assign(s, fullRage());
      heal(100);
      notify("Đã thắp đèn • Hồi máu toàn đội");
      burst(shrine, "#99ffe3", 135);
    } else if (at === 2) {
      if (!unlocked() || !s.checkpoint) notify("Cổng đóng • " + objective());
      else {
        heal(100);
        Object.assign(s, fullRage());
        w.enter = true;
      }
    } else if (at >= 3 && !s.loot[at - 3]) {
      s.loot[at - 3] = true;
      heal(45);
      burst(p, "#ffda82", 90);
      notify("Ngọc tro • +15% sát thương trong rừng • Hồi 45 HP");
    } else {
      const i = beacons.findIndex((o, i) => i >= 2 && dist(o, p) < 146);
      if (i < 0) return;
      if (!s.lamps.includes(i)) s.lamps.push(i);
      notify("Đã thắp đèn • " + beacons[i].name);
      burst(p, "#99ffe3", 128);
      heal(100);
      Object.assign(s, fullRage());
    }
    persist();
  }
  function hit(e: Enemy, power: number, a: number) {
    if (!e.hp) return;
    const dmg = Math.round(
      power *
        (1 + stats(s).attack / 100 + s.loot.filter(Boolean).length * 0.15),
    );
    e.hp = Math.max(0, e.hp - dmg);
    e.flash = w.f;
    if (e.k !== 3) {
      e.stun = 10;
      e.wind = 0;
      e.cd = 20;
      move(e, a, 8);
    }
    const lift =
      air.stage && air.group.includes(e) && !air.windup && w.impact.at !== w.f
        ? air.enemyLift
        : 0;
    burst({ x: e.x, y: e.y - lift }, "#ffe3a3", 32, "−" + dmg);
    stop.remaining = Math.max(stop.remaining, power >= 16 ? 5 : 2);
    w.shake = power > 20 ? 5 : 2;
    if (!e.hp) {
      e.die = w.f;
      const was = levelInfo(s.xp).level;
      const newItem = gear.map((_, i) => !owned(s, i, tour));
      s.dead.push(e.id);
      const gain = bounty(e.id);
      s.xp += gain;
      const level = levelInfo(s.xp).level;
      const drop = gear.find((_, i) => newItem[i] && owned(s, i, tour));
      burst({ x: e.x, y: e.y - 44 }, "#8af2dc", 52, "+" + gain + " EXP");
      burst(e, "#ff935a", 92);
      heal(e.k === 3 ? 45 : 4);
      if (e.elite) notify("Đã hạ tinh anh • Hồi 45 HP");
      else if (e.k === 3) notify("Đã lấy chìa khóa Vạn Linh");
      else if (count() === entryLevel)
        notify("Phong ấn đã tan • Qua cầu phía bắc");
      if (level > was || drop)
        notify(
          [
            level > was ? "Lên cấp " + level : "",
            drop ? "Nhận " + drop.name : "",
          ]
            .filter(Boolean)
            .join("  ·  "),
        );
      persist();
    }
  }
  function restore(value: number) {
    s.hp[s.slot] = Math.min(100, s.hp[s.slot] + Math.ceil(value));
  }
  function release(
    c: Cast,
    beat: number,
    focus: Enemy | undefined,
    id: number,
  ) {
    const { shape, skill, beats } = c,
      color = colors[id],
      a = p.face;
    const power = Math.round((c.power * 2.5) / beats.length);
    if (shape === "bolt" || shape === "fan") {
      const count = shape === "fan" ? skill.extra : 1;
      for (let j = 0; j < count; j++)
        shots.push({
          x: p.x,
          y: p.y,
          a: a + (j - (count - 1) / 2) * 0.16,
          color,
          life: Math.ceil(c.range / 18),
          speed: 18,
          bad: false,
          power,
          drain: c.drain,
          origin: s.slot,
        });
      burst(p, color, 51);
      return;
    }
    if (shape === "heal" || shape === "shield" || shape === "haste") {
      if (beat) return;
      if (shape === "heal") restore(c.power);
      if (shape === "shield") {
        w.shield = c.power;
        w.shieldUntil = w.f + skill.extra;
      }
      burst(p, color, 93, shape === "shield" ? "Khiên +" + c.power : "Hồi máu");
      if (skill.variant !== "Phản chấn") return;
    }
    const support = shape === "shield" || shape === "heal" || shape === "haste";
    const kind = support ? "nova" : shape;
    const origin = (shape === "zone" || shape === "trap") && focus ? focus : p;
    const radius = support
      ? 192
      : skill.kind === "dash" && !c.ultimate && closeWeapon(id)
        ? 175
        : c.range;
    const area = { x: origin.x, y: origin.y, a, kind, radius };
    waves.push({ ...area, life: 15, color });
    burst(origin, color, Math.min(146, radius));
    for (const enemy of enemies) {
      if (!enemy.hp || !covers(area, enemy.x, enemy.y)) continue;
      const dir = angle(p, enemy);
      hit(enemy, support ? 7 : power, dir);
      if (c.drain) restore(power / 2);
      if (beat !== beats.length - 1) continue;
      if (c.stagger) {
        enemy.wind = 0;
        enemy.stun = Math.max(enemy.stun, c.stagger);
      }
      const push = Math.max(c.push, -Math.max(0, dist(p, enemy) - 58));
      for (let n = 0; n < Math.abs(push); n += 6)
        move(enemy, dir, Math.sign(push) * Math.min(6, Math.abs(push) - n));
    }
  }
  function hurt(dmg: number, e?: Enemy) {
    if (
      (air.stage && air.stage !== "launch") ||
      w.inv > 0 ||
      (s.checkpoint && dist(p, shrine) < 148)
    )
      return;
    if (w.dash || w.guard) {
      if (w.guard > 15 || w.dash > 3) {
        if (e) {
          e.stun = 64;
          e.wind = 0;
        }
        w.slow = 22;
        burst(p, "#99ffff", 87, w.guard ? "PHẢN ĐÒN" : "NÉ HOÀN HẢO");
      }
      return;
    }
    dmg = Math.max(1, Math.round(dmg * (1 - stats(s).armor / 100)));
    const absorbed = Math.min(w.shield, dmg);
    w.shield -= absorbed;
    dmg -= absorbed;
    if (!dmg) return;
    land();
    combo.clear();
    s.hp[s.slot] = Math.max(0, s.hp[s.slot] - dmg);
    w.hurt = 14;
    w.inv = 34;
    w.shake = 6;
    burst(p, "#ff9071", 44, "−" + dmg);
    if (!s.hp[s.slot]) {
      s.slot = s.hp.findIndex((h) => h > 0);
      combo.clear();
      if (s.slot < 0) {
        s.slot = 0;
        Object.assign(s, fullRage());
        heal(100);
        Object.assign(p, s.checkpoint ? shrine : start);
        shots.length = 0;
        w.inv = 120;
        w.dash = w.guard = 0;
        enemies.forEach((e) => {
          if (e.hp) {
            Object.assign(e, e.home);
            e.hp = e.max;
            e.wind = 0;
          }
        });
        notify("Cả đội hồi sinh tại đèn");
        persist();
      } else notify("Đồng đội vào thay");
    }
  }
  function land() {
    air.stage = "";
    air.windup = undefined;
    keys.clear();
  }
  function link(stage: AirStage, recovery: number) {
    air.stage = stage;
    air.until = w.f + airWindow[stage];
    air.ready = w.f + recovery;
  }
  function launch(victims: Enemy[]) {
    if (air.stage || w.combo.path !== launcher) return;
    const group = victims.filter((e) => e.hp > 0);
    if (!group.length) return;
    air.group = group;
    for (const e of group) {
      e.wind = e.walk = 0;
      e.cd = 20;
      burst(e, "#8af2dc", 55);
    }
    link("launch", 0);
    burst(air.target, "#8af2dc", 72, "HẤT TUNG");
  }
  function midpoint(group: Enemy[]) {
    let x = 0,
      y = 0;
    for (const e of group) {
      x += e.x;
      y += e.y;
    }
    return { x: x / group.length, y: y / group.length };
  }
  function slam(group: Enemy[]) {
    const center = midpoint(group);
    const impact = w.impact;
    Object.assign(impact, center, { at: w.f, count: 0 });
    // One shockwave per landing, including when several bodies overlap.
    for (const e of enemies) {
      if (!e.hp) continue;
      const direct = group.includes(e);
      if (!direct && dist(center, e) > impact.radius) continue;
      const direction = dist(center, e) > 8 ? angle(center, e) : p.face;
      hit(e, direct ? aerialHits.slam.power : 10, direction);
      impact.count++;
      e.wind = 0;
      e.stun = Math.max(e.stun, direct ? 24 : 16);
      for (let i = 0; i < (direct ? 5 : 8); i++) move(e, direction, 8);
    }
    air.enemyLift = 0;
    burst(center, "#ffb446", impact.radius, "ĐẬP ĐẤT");
    w.shake = 12;
    stop.remaining = 8;
    land();
  }
  function change(request: number, relay: boolean) {
    const n = [0, 1, 2].filter((i) => i !== s.slot)[request];
    if (w.swap || !s.hp[n]) {
      if (relay) notify(w.swap ? "Đang hồi đổi" : "Tướng đã gục");
      return false;
    }
    s.slot = n;
    combo.clear();
    w.shield = 0;
    w.swap = 50;
    if (!relay) {
      land();
      w.inv = 17;
    }
    burst(p, colors[party[n]], 86);
    return true;
  }
  function fly(input: Control) {
    if (!air.stage) return;
    const target = midpoint(air.group);
    // Draw spread-out targets into a loose cluster over the chase.
    for (const e of air.group) {
      const d = dist(e, target);
      if (d > 54) move(e, angle(e, target), Math.min(6, d - 54));
    }
    p.face = angle(p, target);
    p.walk = 0;
    if (air.stage === "chase") {
      const distance = dist(p, target) - 78;
      // Move in short steps so a ranged chase can't cross walls.
      for (let left = Math.min(80, distance); left > 0; left -= 8)
        move(p, p.face, Math.min(8, left));
    }
    const action = keys.read(air.stage, air.windup, input, w.f >= air.ready);
    if (typeof action === "number") {
      if (change(action, true)) {
        link("tag", 3);
        burst(p, "#ffda90", 68, "SWITCH COMBO");
      }
    } else if (action) {
      air.windup = action;
      air.start = w.f;
      air.ready = w.f + aerialHits[action].delay + 4;
      air.until = air.ready + 1;
    }
    const kind = air.windup;
    if (!kind || w.f - air.start < aerialHits[kind].delay) return;
    air.windup = undefined;
    if (dist(p, target) > 145) {
      land();
      return;
    }
    if (kind === "slam") {
      slam(air.group);
      return;
    }
    for (const e of air.group) {
      hit(e, aerialHits[kind].power, p.face);
      burst(
        { x: e.x, y: e.y - air.enemyLift },
        colors[party[s.slot]],
        kind === "light" ? 42 : 69,
      );
    }
    air.group = air.group.filter((e) => e.hp);
    if (!air.group.length) land();
    else link(kind === "light" ? "light" : "relay", 4);
  }
  function step(cmd: Control = neutral) {
    if (w.atlas) return;
    if (w.dialog) {
      if (cmd.use || cmd.light) {
        w.dialog = "";
        s.intro = true;
        persist();
      }
      return;
    }
    if (w.enter) return;
    const replay = stop.next([cmd]);
    if (!replay) return;
    cmd = replay[0] as Control;
    w.f++;
    recoverRage(s, w.f);
    if (w.f >= w.shieldUntil) w.shield = 0;
    for (const key of [
      "dash",
      "guard",
      "hurt",
      "inv",
      "swap",
      "shake",
      "slow",
    ] as const)
      if (w[key]) w[key]--;
    if (blockCd) blockCd--;
    if (dashCd) dashCd--;
    if (cmd.use && !air.stage) {
      interact();
      if (w.dialog || w.enter) return;
    }
    if (air.stage && air.group.some((e) => !e.hp))
      air.group = air.group.filter((e) => e.hp);
    if (air.stage && (!air.target?.hp || w.f >= air.until)) land();
    if (cmd.dodge && !s.rage) w.blocked = w.f + 36;
    if (
      air.stage === "launch" &&
      cmd.dodge &&
      s.rage &&
      !cmd.block &&
      cmd.request < 0
    ) {
      combo.clear();
      w.combo.until = 0;
      dashCd = 69;
      w.dash = w.guard = 0;
      link("chase", 6);
    }
    const flying = !!air.stage && air.stage !== "launch";
    if (flying) fly(cmd);
    else if (cmd.request >= 0) change(cmd.request, false);
    air.lift = Math.max(
      0,
      Math.min(96, air.lift + (air.stage && air.stage !== "launch" ? 16 : -16)),
    );
    air.enemyLift = Math.max(
      0,
      Math.min(112, air.enemyLift + (air.stage ? 19 : -16)),
    );
    if (air.windup === "slam") {
      const remaining = aerialHits.slam.delay - (w.f - air.start);
      // Brief lift before the group accelerates into the ground.
      if (remaining <= 12) {
        air.enemyLift =
          remaining > 6
            ? 112 + (12 - remaining) * 4
            : 136 * (1 - (1 - remaining / 6) ** 2);
        air.lift =
          remaining > 6
            ? 96 + (12 - remaining) * 3
            : 114 - 72 * (1 - remaining / 6) ** 2;
      }
    }
    if (!air.stage && !air.enemyLift) air.group.length = 0;
    const magnitude = Math.min(1, Math.hypot(cmd.x, cmd.y)),
      dir = magnitude ? Math.atan2(cmd.y, cmd.x) : p.face;
    const alive = enemies.filter((e) => e.hp > 0 && dist(e, p) < 560);
    const priority = (e: Enemy) =>
      dist(p, e) + (magnitude ? 90 * (1 - Math.cos(angle(p, e) - dir)) : 0);
    const nearest = alive.sort((a, b) => priority(a) - priority(b))[0];
    if (cmd.swap) locked = !locked;
    w.lock = cmd.lock || locked;
    if (w.lock && cmd.aim !== null && !aimHeld && alive.length) {
      const facing = cmd.aim;
      const rank = (e: Enemy) =>
        Math.cos(angle(p, e) - facing) - dist(p, e) / 2000;
      w.focus = alive.reduce((a, b) => (rank(a) > rank(b) ? a : b)).id;
    }
    aimHeld = cmd.aim !== null;
    const focus = w.lock
      ? (alive.find((e) => e.id === w.focus) ?? nearest)
      : nearest;
    w.focus = w.lock && focus ? focus.id : -1;
    const id = party[s.slot];
    if (!flying) {
      if (cmd.dodge && !dashCd && s.rage > 0) {
        const cancel = combo.cancel(id, w.f);
        w.cancelAt = cancel ? w.f : -999;
        w.dash = cancel ? 10 : 15;
        dashCd = 39;
        p.face = cancel && !magnitude && focus ? angle(p, focus) : dir;
        w.guard = 0;
        if (!cancel) combo.clear();
        land();
      } else if (cmd.block && !blockCd && !w.dash) {
        land();
        w.guard = 27;
        blockCd = 34;
        combo.clear();
      }
      if (cmd.light || cmd.heavy) combo.queue(cmd.heavy ? "H" : "L", id);
      if (
        w.dash &&
        w.f - w.cancelAt >= dashCancel.recovery &&
        w.f - w.cancelAt < 10 &&
        combo.buffered()
      )
        w.dash = 0;
      if (!w.dash && !w.guard) {
        const started = combo.tick(
          id,
          w.f,
          (cost) => {
            if (!spendRage(s, cost)) {
              w.blocked = w.f + 48;
              notify("Cần " + cost + " nộ để tung chiêu");
              return false;
            }
            persist();
            return true;
          },
          air.stage === "launch",
        );
        if (air.stage === "launch" && w.combo.path !== launcher) land();
        const { cast, path, age } = w.combo;
        const action = styles[id].moves[path];
        if (started || (cast && age === 0))
          p.face =
            focus && dist(p, focus) < (closeWeapon(id) ? 240 : 540)
              ? angle(p, focus)
              : dir;
        else if (!cast && (!action || age >= action.ticks))
          p.face = w.lock && focus ? angle(p, focus) : dir;
        if (cast) {
          if (age < cast.impact && cast.travel && focus)
            move(
              p,
              p.face,
              Math.min(
                cast.travel / cast.impact,
                Math.max(0, dist(p, focus) - 70),
              ),
            );
          const beat = cast.beats.indexOf(age - cast.impact);
          if (beat >= 0) release(cast, beat, focus, id);
        } else if (action && action.hits.includes(age)) {
          const heavy = path.endsWith("H");
          const power = Math.max(
            1,
            Math.round(
              ((action.power + (closeWeapon(id) ? 0 : 3)) * 1.65) /
                action.hits.length,
            ),
          );
          if (closeWeapon(id)) {
            const victims: Enemy[] = [];
            for (const e of alive)
              if (
                dist(p, e) < (heavy ? 182 : 148) &&
                Math.cos(angle(p, e) - p.face) > (heavy ? -0.48 : 0.02)
              ) {
                combo.confirm();
                hit(e, power, p.face);
                victims.push(e);
              }
            if (age === action.hits.at(-1)) launch(victims);
          } else {
            for (const da of heavy && path !== launcher
              ? [-0.23, 0, 0.23]
              : [0])
              shots.push({
                x: p.x,
                y: p.y,
                a: p.face + da,
                bad: false,
                power: heavy ? Math.ceil(power * 0.7) : power,
                color: colors[id],
                life: 35,
                speed: 16,
                resolve: combo.projectile(),
              });
          }
        }
      }
      const action = styles[id].moves[w.combo.path];
      const swinging = action && w.combo.age < action.ticks;
      if (w.dash) {
        const close = w.f - w.cancelAt < 10 && !magnitude && focus;
        move(
          p,
          p.face,
          close
            ? Math.min(16, Math.max(0, dist(p, close) - dashCancel.distance))
            : 10,
        );
        if (w.dash % 3 === 0) burst(p, "#a1efe8", 22);
      } else {
        const speed =
          magnitude *
          (swinging || w.combo.cast
            ? 1.8
            : w.guard
              ? 2
              : cmd.sprint
                ? 6.4
                : 4.4);
        if (speed) move(p, dir, speed);
        p.walk = speed;
        p.step += speed / 47;
        if (
          swinging &&
          closeWeapon(id) &&
          w.combo.age < action.impact &&
          focus &&
          dist(p, focus) > 74
        )
          move(p, p.face, 2.9);
      }
    }
    if (!w.slow || w.f % 3 === 0) {
      let winders = alive.filter((e) => e.wind).length;
      for (const e of enemies) {
        if (Math.abs(e.x - p.x) > 1250 || Math.abs(e.y - p.y) > 1250) continue;
        if (!e.hp || (air.stage && air.group.includes(e))) continue;
        if (dist(p, e) < 43 && !w.dash) move(e, angle(p, e), 2.7);
        if (e.cd) e.cd--;
        e.walk = 0;
        if (e.stun) {
          e.stun--;
          continue;
        }
        const d = dist(p, e),
          range = e.k === 2 ? 327 : e.k === 3 ? 145 : 93;
        if (e.wind) {
          if (--e.wind === 0) {
            if (e.k === 3 && e.hp < 130)
              for (const a of [-0.6, 0, 0.6])
                shots.push({
                  ...e,
                  a: e.face + a,
                  bad: true,
                  color: "#ff925b",
                  power: 15,
                  life: 62,
                });
            if (e.k === 2)
              shots.push({
                ...e,
                a: e.face,
                bad: true,
                color: "#ff8050",
                power: 11,
                life: 98,
              });
            else if (d < range + 35 && Math.cos(angle(e, p) - e.face) > -0.5)
              hurt(e.k === 3 ? 30 : 12, e);
            e.cd = e.k === 3 ? 36 : 73;
          }
          continue;
        }
        if (d > 770) continue;
        const chase =
          !(s.checkpoint && dist(p, shrine) < 148) &&
          dist(p, start) > 115 &&
          d < (e.k === 3 ? 330 : 390) &&
          dist(p, e.home) < 585;
        const goal = chase
          ? p
          : {
              x: e.home.x + 57 * Math.sin(w.f / 110 + e.id),
              y: e.home.y + 35 * Math.cos(w.f / 90 + e.id),
            };
        e.face = angle(e, goal);
        if (chase && d <= range) {
          if (!e.cd && winders < 2) {
            e.wind = e.k === 3 ? 39 : 32;
            winders++;
          }
        } else if (dist(e, goal) > 6) {
          e.walk = chase ? 2.05 : 0.64;
          move(e, e.face, e.walk);
        }
        for (const other of alive)
          if (other !== e && dist(e, other) < 44) move(e, angle(other, e), 1.4);
      }
    }
    for (const b of shots) {
      const v = b.speed ?? (b.bad ? 4.6 : 11);
      b.x += Math.cos(b.a) * v;
      b.y += Math.sin(b.a) * v;
      if (b.bad && dist(b, p) < 33) {
        hurt(b.power);
        b.life = 0;
      } else if (!b.bad) {
        const e = enemies.find((o) => o.hp && dist(b, o) < 36);
        if (e) {
          const current = b.resolve?.(true);
          if (current && w.combo.path === launcher) {
            const victims = enemies.filter((o) => o.hp && dist(o, e) <= 138);
            for (const victim of victims) hit(victim, b.power, b.a);
            launch(victims);
          } else hit(e, b.power, b.a);
          if (b.drain && b.origin === s.slot) restore(b.power / 2);
          b.life = 0;
        } else if (b.life === 1) b.resolve?.(false);
      }
    }
    for (const pool of [shots, effects, waves])
      for (let i = pool.length - 1; i >= 0; i--)
        if (--pool[i].life <= 0) pool.splice(i, 1);
    if (w.f % 180 === 0) persist();
  }
  function worldMap(
    action: "toggle" | "travel" | "next" | "prev" | "right" | "left",
  ) {
    if (w.dialog || w.enter) return;
    if (action === "toggle") {
      w.atlas = !w.atlas;
      w.mapHint = "";
      return;
    }
    if (!w.atlas) return;
    if (action === "right" || action === "left") {
      w.page = (w.page + (action === "right" ? 1 : 2)) % 3;
      w.selected = w.page === 1 ? zone(p.x, p.y) : 0;
      w.mapHint = "";
      return;
    }
    const length =
      w.page === 1
        ? bosses.length
        : w.page === 2
          ? gear.length
          : beacons.length;
    if (action !== "travel") {
      w.selected =
        (w.selected + length + (action === "next" ? 1 : -1)) % length;
      w.mapHint = "";
      return;
    }
    if (w.page === 1) {
      w.mapHint = requirement(s, w.selected, tour);
      if (w.mapHint) return;
    }
    if (w.page === 2 && !owned(s, w.selected, tour)) {
      w.mapHint = gear[w.selected].source;
      return;
    }
    if (!w.page && !s.lamps.includes(w.selected)) {
      w.mapHint = "Hãy đến thắp đèn trước";
      return;
    }
    const dangerRadius =
      dist(p, start) < 115 || (s.checkpoint && dist(p, shrine) < 148)
        ? 300
        : 395;
    if (
      air.stage ||
      w.hurt ||
      w.dash ||
      w.combo.cast ||
      w.combo.path ||
      enemies.some((e) => e.hp && dist(p, e) < (e.wind ? 560 : dangerRadius)) ||
      shots.some((b) => b.bad && dist(b, p) < 460)
    ) {
      w.mapHint = "Hãy rời giao tranh trước";
      return;
    }
    if (w.page === 2) {
      const item = gear[w.selected];
      const remove = s.equipped[item.slot] === w.selected;
      s.equipped[item.slot] = remove ? -1 : w.selected;
      w.mapHint = (remove ? "Đã tháo " : "Đã trang bị ") + item.name;
      persist();
      return;
    }
    if (w.page === 1) {
      w.bossId = w.selected;
      w.atlas = false;
      heal(100);
      Object.assign(s, fullRage());
      w.enter = true;
      persist();
      return;
    }
    const dest = beacons[w.selected];
    p.x = dest.x;
    p.y = dest.y;
    p.walk = 0;
    w.atlas = false;
    w.inv = 60;
    locked = w.lock = false;
    w.focus = -1;
    shots.length = effects.length = waves.length = 0;
    combo.clear();
    stop.remaining = 0;
    burst(p, "#8af2dc", 130);
    notify(dest.name);
    persist();
  }
  return { w, step, objective, target, persist, worldMap };
}
