import assert from "node:assert/strict";
import {
  createSide,
  normal,
  createDuel,
  createBotMatch,
} from "@vd/battle-core";
import { neutral, type Input } from "@vd/shared-types";
import { actions, stick } from "../apps/web/src/controls";
const settings = { ...normal, bot: 2 };
let battle = createSide(settings);
function step(cmd: Partial<Input> = {}, n = 1) {
  for (let i = 0; i < n; i++) battle.advance({ ...neutral, ...cmd });
  return battle.view();
}
const pad = { axes: [0.1, 0, 0.55, 0] };
assert.equal(stick(pad, 0, 0.15)[0], 0);
const half = stick(pad, 2, 0.15)[0];
assert(half > 0 && half < 1);
assert(!step().active);
assert(step({ x: half }).p.x > 400);
assert(step({ x: 1, lock: true }).p.y > 0);
assert(step({ dodge: true }).dash > 0);
step({}, 15);
assert(step({ light: true }).strikes.length);
const buttons = (...pressed: number[]) => {
  const down = (i: number) => pressed.includes(i);
  return actions(new Set(), new Set(), down, down);
};
function fresh() {
  battle = createSide(settings);
  step({ lock: true });
}
function arrive() {
  const { bullets, p } = battle.view();
  bullets.push({
    x: p.x + 46,
    y: p.y,
    bad: true,
    r: 14,
    s: 470,
    a: Math.PI,
    damage: 10,
    reflect: false,
    color: "#ffffff",
  });
}
for (const [button, dmg] of [
  [2, 14],
  [3, 26],
]) {
  fresh();
  arrive();
  const state = step(buttons(14));
  assert.equal(state.slot, 1);
  assert.equal(state.p.hp, 100);
  assert.equal(state.counterUntil, state.f + 30);
  const held = actions(
    new Set(),
    new Set(),
    (i) => i === 4 || i === 2,
    () => false,
  );
  assert.equal(step(held).bullets.length, 0);
  const counter = step(buttons(button));
  assert.equal(counter.bullets.length, 0);
  assert.equal(counter.strikes[0].power, dmg);
  assert.equal(battle.view().counterUntil, 0);
}
fresh();
arrive();
step(buttons(15));
assert.equal(step({}, 30).counterUntil, 0);
for (const [delay, hp] of [
  [8, 100],
  [9, 90],
]) {
  fresh();
  step(buttons(14));
  step({}, delay - 1);
  arrive();
  assert.equal(step().p.hp, hp);
}
fresh();
arrive();
step();
assert.equal(step(buttons(14)).slot, 0);
fresh();
arrive();
assert(step(buttons(5)).bullets[0].reflect);
assert.equal(step({}, 30).e.hp, 88);
for (const button of [5, 0]) {
  settings.bot = 3;
  fresh();
  for (
    let i = 0;
    i < 300 &&
    !(battle.view().wind > 0 && battle.view().wind <= 1 / 60 + 0.00001);
    i++
  )
    step();
  const v = step(buttons(button));
  assert.equal(v.p.hp, 100);
  if (button === 5) assert.equal(v.stunUntil, v.f + 60);
  else assert.equal(v.dc, 0);
}
settings.bot = 2;
fresh();
assert(step(buttons(0)).dc > 0);
fresh();
arrive();
assert.equal(step(buttons(0)).dc, 0);
fresh();
assert.equal(
  step({ heavy: true, lock: true, x: 1, orbit: false }, 1300).ending,
  1,
);
fresh();
for (let i = 0; i < 30; i++) {
  arrive();
  step();
}
assert.equal(battle.view().ending, -1);
const d = createDuel();
for (let i = 0; i < 1300; i++)
  d.step([
    neutral,
    { ...neutral, heavy: true, lock: true, x: -1, orbit: false },
  ]);
assert.equal(d.snapshot(1).ending, 1);
console.log(
  "PASS analog, lock-on, dodge, parry, switch ±1 tick, counters, timeout, 3v3 and duel",
);

import { readInput } from "@vd/shared-types";
assert.deepEqual(
  readInput({ ...neutral, skill: 1, shoot: true, choice: 3 }),
  neutral,
);
for (const code of ["Q", "U", "O", "Z", "C", "V", "H", "I"]) {
  const a = actions(
    new Set(["Key" + code]),
    new Set(),
    () => false,
    () => false,
  );
  assert.deepEqual(a, buttons());
}
assert.deepEqual(buttons(1), buttons());
assert(buttons(7, 5).block && buttons(7, 0).dodge);
assert(buttons(7, 2).light && buttons(7, 3).heavy);
fresh();
step(buttons(3));
step({ charging: true }, 32);
assert(step().route.includes("Tích lực"));
fresh();
step(buttons(2));
step(buttons(2));
step(buttons(0));
assert.equal(step({}, 15).chain, 0);
const duel = createDuel();
duel.snapshot(0).p.x = 760;
duel.step([{ ...neutral, light: true }, neutral]);
for (let n = 0; n < styles[0].moves.L.impact; n++)
  duel.step([
    neutral,
    { ...neutral, block: n === styles[0].moves.L.impact - 2 },
  ]);
assert(duel.snapshot(0).disabled > 50);
assert.equal(duel.snapshot(1).p.hp, 100);
console.log(
  "PASS two-button attacks, legacy inputs ignored, branching combos, charge, cancel, PvP melee parry",
);
fresh();
const startX = battle.view().p.x;
const firstX = step(buttons(0)).p.x;
const secondX = step().p.x;
assert(firstX - startX > secondX - firstX);
const finished = step({}, 8);
assert(Math.abs(finished.p.x - startX - 965 * 0.155) < 1e-6);
assert.equal(finished.dash, 0);
step({}, 55);
assert.equal(step(buttons(0)).dash, 0);
assert(step({}, 4).dash > 0);
fresh();
arrive();
const perfect = step(buttons(0));
assert.equal(perfect.p.perfectAt, perfect.f);
assert.equal(perfect.dc, 0);
assert.equal(perfect.p.hp, 100);
const origin = perfect.p.fromX;
step({}, 10);
assert(step(buttons(0)).dash > 0);
assert.equal(battle.view().p.fromX, origin);
let seed = 197;
const match = createBotMatch(
  { ...normal },
  0,
  "expert",
  () => (seed = (seed * 16807) % 2147483647) / 2147483647,
);
for (let i = 0; i < 120; i++) match.advance(neutral);
assert.equal(match.view().f, 0);
let defended = false;
for (let i = 0; i < 3600 && !match.view().ending; i++) {
  match.advance({ ...neutral, lock: true, light: i % 18 === 0 });
  const v = match.view();
  defended ||= v.enemyGuard || v.e.evadeStart > 0 || v.foe !== 0;
}
assert(defended);
assert.equal(match.view().ending, -1);
console.log(
  "PASS dodge easing, distance, input buffer, perfect dodge and expert bot vs repeated light attacks",
);

// Perfect dodge opens a real-time attack window while the opponent slows down.
fresh();
arrive();
assert.equal(step(buttons(0)).focus, 24);
const follow = step(buttons(2));
assert.equal(follow.chain, 1);
assert.equal(
  follow.strikes[0].power,
  Math.round(styles[0].moves.L.power * 1.2),
);
assert.equal(follow.dash, 0);
step({}, 9);
arrive();
assert.equal(step(buttons(0)).focus, 13);
assert.equal(step({}, 13).focus, 0);
for (const side of [0, 1]) {
  for (const local of [true, false]) {
    const game = createDuel({ ...normal }, local, side);
    const play = (a: Partial<Input>, b: Partial<Input>) => {
      const inputs = [
        { ...neutral, ...a },
        { ...neutral, ...b },
      ];
      game.step(side ? inputs.reverse() : inputs);
      return game.snapshot(side);
    };
    const me = game.snapshot(side).p;
    const dir = side ? -1 : 1;
    game.snapshot(1 - side).p.x = me.x + dir * 100;
    play({}, { light: true, lock: true });
    for (let t = 1; t < styles[side ? 0 : 3].moves.L.impact; t++) play({}, {});
    const v = play({ dodge: true, y: 1 }, {});
    assert.equal(v.p.perfectAt, v.f);
    assert.equal(v.focus, local ? 24 : 0);
    const x = v.e.x;
    const next = play({ light: true, lock: true }, { x: dir });
    assert(
      Math.abs((next.e.x - x) * dir - (285 / 60) * (local ? 0.25 : 1)) < 1e-6,
    );
    assert.equal(next.p.combo === "L", local);
  }
}
fresh();
arrive();
step(buttons(0));
const shot = {
  x: 800,
  y: 100,
  bad: true,
  r: 14,
  s: 600,
  a: Math.PI,
  damage: 10,
  reflect: false,
  color: "#ffffff",
};
battle.view().bullets.push(shot);
step();
assert.equal(shot.x, 797.5);
step({}, 24);
const beforeShot = shot.x;
step();
assert.equal(beforeShot - shot.x, 10);
console.log(
  "PASS slow motion, instant follow-up, repeat limit, projectiles, both teams and unchanged PvP",
);

import { record, renderFrame, sample, type Pose } from "../apps/web/src/motion";
{
  const path: Pose[] = [];
  const actor = createSide(settings).view().p;
  actor.face = Math.PI - 0.05;
  record(path, actor, 0, 1);
  actor.face = -Math.PI + 0.05;
  actor.x += 10;
  actor.move = 1;
  actor.step = 1;
  record(path, actor, 0, 3);
  const mid = sample(path, 0.5);
  assert.equal(mid.x, 405);
  assert.equal(mid.frame, 2);
  for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
    assert.equal(renderFrame(0, phase, 1), 0);
  }
  assert.equal(renderFrame(3, 0.5, 2), mid.frame);
  assert(Math.abs(mid.face - Math.PI) < 0.05);
  assert(mid.stride > 0 && mid.stride < Math.sin(1));
  assert.equal(actor.x, 410);
  actor.x += 40;
  record(path, actor, 1, 4);
  assert.equal(sample(path, 0).x, 450);
  assert.equal(path.length, 1);
  actor.x = 400;
  record(path, actor, 1, 0);
  assert.equal(sample(path, 0.5).x, 400);
  console.log("PASS interpolated motion, angle wrap, team switch and reset");
}

for (const side of [0, 1]) {
  for (const level of ["easy", "hard", "expert"] as const) {
    const game = createBotMatch({ ...normal }, side, level, () => 0.5);
    game.advance(neutral);
    assert.equal(game.view().f, 0);
    for (let i = 1; i <= 23; i++) {
      game.advance({ ...neutral, lock: true });
      const { e } = game.view();
      const delay = { easy: 22, hard: 12, expert: 7 }[level];
      assert.equal(e.move > 0, i > delay, level + " reaction on tick " + i);
    }
    assert.deepEqual(game.view().rivals, [100, 100, 100]);
  }
}
console.log("PASS bot reaction delays on both teams");

import { readFileSync } from "node:fs";
import { direction, animation } from "../apps/web/src/fighters";
for (let i = -8; i < 8; i++)
  assert.equal(direction((i * Math.PI) / 4), (i + 8) % 8);
fresh();
arrive();
assert.equal(step(buttons(0)).p.action, "evade");
assert.equal(step(buttons(2)).p.action, "light");
fresh();
arrive();
assert.equal(step(buttons(5)).p.action, "parry");
fresh();
assert.equal(
  animation(step({ light: true }).p, 0, battle.view().f, 0, false, 0, [], 0)
    .name,
  "light",
);
import { legends } from "../packages/game-data/src/legends";
import {
  styles,
  continues,
  pairs,
  finishRoutes,
} from "../packages/game-data/src/combos";
import { comboProgress } from "../apps/web/src/fighters";
assert.equal(new Set(styles.slice(0, 9).map((s) => s.signature)).size, 9);
let routes = 0;
for (const [id, style] of styles.entries()) {
  for (const suffix of ["", "-face"]) {
    const sheet = readFileSync(
      new URL(
        "../apps/web/public/fighters/legends/" +
          legends[id].asset +
          suffix +
          ".webp",
        import.meta.url,
      ),
    );
    assert.equal(sheet.toString("ascii", 8, 12), "WEBP");
    assert.equal(sheet.readUIntLE(24, 3) + 1, suffix ? 320 : 2560);
    assert.equal(sheet.readUIntLE(27, 3) + 1, suffix ? 240 : 2400);
  }
  for (const [seq, m] of Object.entries(style.moves)) {
    assert(m.contact >= 0 && m.contact + 3 * (m.hits.length - 1) < m.frames);
    m.hits.forEach((tick, i) =>
      assert.equal(
        Math.floor(comboProgress(m, tick) * m.frames),
        m.contact + 3 * i,
      ),
    );
    routes++;
    battle =
      id < 6
        ? createSide({ ...normal, bot: 2 }, Math.floor(id / 3))
        : createSide({ ...normal, bot: 2 }, 0, false, true, [
            [id - (id % 3), id - (id % 3) + 1, id - (id % 3) + 2],
            [0, 1, 2],
          ]);
    if (id % 3) {
      step({ request: (id % 3) - 1 });
      step({}, 30);
    }
    const before = battle.view();
    before.e.x = before.p.x + 100;
    let dmg = 0;
    const hits: number[] = [];
    let elapsed = 0;
    const presses = new Map<number, string>();
    for (let j = 1; j <= seq.length; j++) {
      const move = style.moves[seq.slice(0, j)];
      presses.set(elapsed, seq[j - 1]);
      dmg += move.power;
      hits.push(...move.hits.map((h) => h + elapsed));
      elapsed += move.ticks;
    }
    const actual: number[] = [];
    for (let i = 0; i < elapsed; i++) {
      const hp = battle.view().e.hp;
      const v = step({
        light: presses.get(i) === "L",
        heavy: presses.get(i) === "H",
        lock: true,
      });
      if (v.e.hp < hp) actual.push(i);
    }
    assert.deepEqual(actual, hits, namesForTest(id, seq));
    assert.equal(battle.view().e.hp, 100 - dmg);
    assert.equal(battle.view().chain, continues(style, seq) ? seq.length : 0);
    assert.equal(battle.view().p.combo, seq);
  }
}
function namesForTest(id: number, seq: string) {
  return "Fighter " + id + " / " + seq;
}
console.log("PASS", routes, "combo routes, contact frames, timing and damage");

// Perfect parry on the first pulse interrupts all remaining contacts.
{
  const fight = createDuel();
  fight.step([neutral, { ...neutral, request: 1 }]);
  for (let i = 0; i < 30; i++) fight.step([neutral, neutral]);
  fight.snapshot(1).p.x = 490;
  fight.step([neutral, { ...neutral, heavy: true, lock: true }]);
  assert.equal(fight.snapshot(1).strikes.length, 2);
  for (let i = 1; i <= 39; i++)
    fight.step([
      { ...neutral, block: i === styles[5].moves.H.impact - 4 },
      neutral,
    ]);
  assert.equal(fight.snapshot(0).p.hp, 100);
  assert(fight.snapshot(1).disabled > fight.snapshot(1).f);
  assert.equal(fight.snapshot(1).strikes.length, 0);
}

import { HitStop, stopTicks } from "@vd/battle-core";
for (const weight of ["light", "heavy", "charged"] as const) {
  const game = createSide({ ...normal, bot: 2, immortal: true });
  game.view().e.x = 530;
  const clock = new HitStop();
  function advance(cmd: Partial<Input> = {}) {
    const inputs = clock.next([{ ...neutral, ...cmd }]);
    if (inputs) {
      game.advance(inputs[0]);
      clock.freeze(game.view().impact);
    }
    return game.view();
  }
  advance(
    weight === "light"
      ? { light: true }
      : { heavy: true, charging: weight === "charged" },
  );
  if (weight === "charged")
    for (let i = 0; i < 31; i++) advance({ charging: true });
  for (let i = 0; i < 42 && !game.view().impact; i++) advance();
  const hit = game.view().impact!;
  assert.equal(hit.weight, weight);
  assert.equal(hit.target, 1);
  assert.equal(hit.x, 530);
  const frame = game.view().f;
  for (let i = 0; i < stopTicks[weight]; i++) {
    assert.equal(advance({ light: i === 0, heavy: i === 1 }).f, frame);
  }
  assert.equal(advance().f, frame + 1);
  if (weight === "light") {
    for (let i = 0; i < 35; i++) advance();
    assert.equal(game.view().p.combo, "LL");
  }
}
fresh();
step({ light: true });
assert.equal(step({}, 3).impact, null);
for (const defense of ["block", "dodge"] as const) {
  const fight = createDuel();
  fight.snapshot(1).p.x = 500;
  fight.step([{ ...neutral, light: true }, neutral]);
  for (let i = 0; i < styles[0].moves.L.impact; i++)
    fight.step([
      neutral,
      { ...neutral, [defense]: i === styles[0].moves.L.impact - 1 },
    ]);
  assert.equal(fight.snapshot(0).impact, null);
  assert.equal(fight.snapshot(1).impact, null);
}
{
  const game = createDuel();
  game.snapshot(1).p.x = 500;
  game.step([{ ...neutral, heavy: true }, neutral]);
  for (let i = 0; i < styles[0].moves.H.impact; i++)
    game.step([neutral, neutral]);
  const hit = game.snapshot(0).impact!;
  assert.equal(hit.weight, "heavy");
  assert.deepEqual(hit, game.snapshot(1).impact);
  assert.equal(hit.x, 500);
  const clock = new HitStop();
  clock.freeze(hit);
  for (let i = 0; i < 6; i++)
    assert.equal(
      clock.next([
        { ...neutral, light: i === 1 },
        { ...neutral, block: i === 0, dodge: i === 3 },
      ]),
      null,
    );
  const inputs = clock.next([neutral, neutral])!;
  assert(inputs[0].light && inputs[1].dodge && !inputs[1].block);
  assert.deepEqual(clock.next([neutral, neutral]), [neutral, neutral]);
}
console.log(
  "PASS hit stop, input replay, defense priority, misses, perfect defenses and shared PvP contact",
);

{
  const teams = [
    [8, 0, 4],
    [7, 6, 2],
  ];
  const duel = createDuel({ ...normal }, false, 0, teams);
  duel.step([
    { ...neutral, light: true, lock: true },
    { ...neutral, x: -1 },
  ]);
  assert.equal(duel.snapshot(0).strikes[0].kind, "beam");
  assert.equal(duel.snapshot(1).p.x < 880, true);
  assert.equal(duel.snapshot(1).lock, false);
  for (let i = 0; i < styles[8].moves.L.impact; i++)
    duel.step([neutral, neutral]);
  assert.equal(duel.snapshot(1).p.hp, 96);
  for (let i = 0; i < 10; i++) duel.step([neutral, neutral]);
  duel.step([
    { ...neutral, request: 1 },
    { ...neutral, request: 0 },
  ]);
  for (const i of [0, 1]) {
    const s = duel.snapshot(i);
    assert.equal(s.roster[s.slot], i === 0 ? 4 : 6);
    assert.equal(s.enemies[s.foe], i === 0 ? 6 : 4);
  }
  const bot = createBotMatch({ ...normal }, 0, "expert", () => 0.3, teams);
  for (let i = 0; i < 300; i++) bot.advance({ ...neutral, lock: true });
  assert.deepEqual(bot.view().enemies, teams[1]);
  console.log(
    "PASS mixed teams, independent inputs, ranged damage, simultaneous swaps and bot",
  );
}

// Use real collisions, not button counts, for automatic finishers.
{
  const setup = (id = 9) => {
    battle = createSide({ ...normal, bot: 2 }, 0, false, true, [
      [id, 1, 2],
      [3, 4, 5],
    ]);
    battle.view().e.x = 510;
  };
  for (const heavy of [false, true]) {
    setup();
    for (let i = 0; i < 3; i++) {
      const v = step({ heavy, light: !heavy, lock: true });
      const m = styles[9].moves[v.p.combo];
      step({}, m.ticks - 1);
      assert.equal(battle.view().p.hits, i + 1);
    }
    assert(!step({}, 10).strikes.some((h) => h.finisher));
    assert.equal(step({}, 40).p.hits, 0);
  }
  setup();
  step({ light: true });
  step({}, styles[9].moves.L.ticks - 1);
  step({ heavy: true });
  assert.equal(step({}, 12).p.hits, 0);
  setup();
  step({ light: true });
  step({}, styles[9].moves.L.ticks - 1);
  battle.view().e.x = 980;
  step({ light: true });
  assert.equal(step({}, 12).p.hits, 0);
  for (const interrupt of [{ dodge: true }, { block: true }, { request: 0 }]) {
    setup();
    step({ light: true });
    step({}, 9);
    assert.equal(step(interrupt).p.hits, 0);
  }
  setup();
  step({ heavy: true, charging: true });
  step({ charging: true }, 31);
  assert.equal(step({}, 15).p.hits, 0);
  setup(5);
  step(buttons(3));
  assert.equal(step({}, styles[5].moves.H.hits.at(-1)! + 1).p.hits, 1);
  setup();
  battle.view().e.x = 620;
  const start = battle.view().p.x;
  step({ light: true });
  const slash = step({}, styles[9].moves.L.impact);
  assert(slash.p.x > start + 80 && slash.e.hp < 100 && !slash.bullets.length);
  for (const defense of ["block", "dodge", "early"]) {
    const arena = createDuel({ ...normal }, false, 0, [
      [9, 6, 7],
      [10, 1, 2],
    ]);
    arena.snapshot(1).p.x = 510;
    const tick = (a: Partial<Input> = {}, b: Partial<Input> = {}) =>
      arena.step([
        { ...neutral, ...a },
        { ...neutral, ...b },
      ]);
    tick({ light: true });
    for (let i = 0; i < styles[9].moves.L.ticks - 1; i++)
      tick(
        {},
        i === styles[9].moves.L.ticks - 4
          ? defense === "early"
            ? { block: true }
            : {}
          : {},
      );
    assert.equal(arena.snapshot(0).p.hits, 1);
    tick({ light: true }, { [defense]: true });
    for (let i = 0; i < 8; i++) tick();
    assert.equal(arena.snapshot(0).p.hits, 0, defense);
  }
  setup();
  battle.view().e.hp = 1;
  step(buttons(2));
  const ko = step({}, styles[9].moves.L.impact);
  assert.equal(ko.foe, 1);
  assert.equal(ko.e.ko?.id, 3);
  assert.equal(ko.p.hits, 0);
  assert(ko.e.ko && ko.e.ko.effect >= 0 && ko.e.ko.effect < 7);
  console.log(
    "PASS XXX, YYY, multi-hit, mixed, timeout, miss, block, parry, dodge, slash lunge and forced KO",
  );
}
import { names, finishers, poseFor } from "../packages/game-data/src/index";
assert.equal(names.length, 36);
assert.equal(new Set(styles.map((s) => s.signature)).size, 36);
assert.equal(new Set(pairs).size, 18);
assert.equal(new Set(finishers.map((s) => s.name)).size, 36);
for (const [id, art] of finishers.entries()) {
  const create = () => {
    battle = createSide({ ...normal, bot: 2 }, 0, false, true, [
      [id, 1, 2],
      [3, 4, 5],
    ]);
    const { p, e } = battle.view();
    p.x = 940;
    e.x = 1030;
  };
  for (const path of pairs) assert(styles[id].moves[path]);
  for (const seq of finishRoutes) {
    create();
    for (const [i, key] of [...seq].entries()) {
      const v = step({ ...buttons(key === "H" ? 3 : 2), lock: true });
      if (key === "H") step({ lock: true });
      const m = styles[id].moves[v.p.combo];
      assert.equal(v.p.combo, seq.slice(0, i + 1));
      step({ lock: true }, m.ticks - 1);
      assert.equal(battle.view().p.hits, i + 1, names[id] + " " + seq);
    }
    const start = step({ lock: true });
    const label = names[id] + " " + art.name + seq;
    assert.equal(start.p.action, poseFor(id, 3).clip, label);
    const stages = start.strikes.filter((h) => h.finisher);
    assert.deepEqual(
      stages.map((h) => h.impact - start.f),
      [0, ...art.follow].map((t) => t + art.impact),
      label,
    );
    const hp = start.e.hp;
    const end = step({ lock: true }, art.impact + (art.follow.at(-1) ?? 0));
    assert.equal(hp - end.e.hp, 30, label);
  }
}
console.log(
  "PASS 36 signature routes, 18 shared combos per character and 72 finisher sequences",
);

// Every combo stops on exactly one skill. Pressing through a prefix must never
// fire the shorter route's skill, even when it uses a projectile or a buff.
import { closeWeapon } from "../packages/game-data/src/index";
let endingCount = 0;
for (const [id, style] of styles.entries()) {
  const keys = new Set([...pairs, style.signature]);
  const namesUsed = new Set<string>();
  const slotsUsed = new Set<number>();
  for (const seq of keys) {
    const label = names[id] + " " + seq;
    const k = style.moves[seq].skill!;
    assert(k, label);
    namesUsed.add(k.name);
    slotsUsed.add(k.slot);
    battle = createSide({ ...normal, bot: 2 }, 0, false, true, [
      [id, 1, 2],
      [3, 4, 5],
    ]);
    const { p, e, team } = battle.view();
    p.hp = team[0] = 45;
    e.x = p.x + 95;
    for (let i = 0; i < seq.length; i++) {
      const prefix = seq.slice(0, i + 1);
      const v = step({
        lock: true,
        light: seq[i] === "L",
        heavy: seq[i] === "H",
      });
      assert.equal(v.p.combo, prefix, label);
      assert.equal(v.bullets.length, 0, label);
      const m = style.moves[prefix];
      if (prefix.length === 6) {
        assert.equal(m.clip, k.cue.clip, label);
        assert.equal(m.contact, k.cue.contact, label);
        assert.equal(v.strikes.at(-1)?.skill, k.name, label);
      } else assert(!v.strikes.some((h) => h.skill), label);
      step({ lock: true }, m.ticks - 1);
    }
    endingCount++;
    if (seq.length === 6) continue;
    let v = battle.view();
    for (let i = 0; i < 12 && !v.p.cue; i++) v = step({ lock: true });
    const cue = v.p.cue;
    assert(cue && v.route.includes(k.name), label);
    assert.equal(v.p.action, k.cue.clip, label);
    assert.equal(
      Math.floor(
        animation(v.p, id, v.f + cue.impact, 0, false, 0, [], 0).progress *
          k.cue.frames,
      ),
      k.cue.contact,
      label,
    );
    const hp = e.hp;
    const before = step({}, cue.impact - 1);
    assert.equal(before.e.hp, hp, label);
    assert.equal(before.bullets.length, 0);
    const after = step();
    if (closeWeapon(id)) assert(!after.bullets.length, label);
    switch (k.kind) {
      case "fan":
      case "bolt":
        assert.equal(
          after.bullets.length,
          k.kind === "fan" ? k.extra : 1,
          label,
        );
        break;
      case "heal":
        assert(after.p.hp > 45, label);
        break;
      case "haste":
        assert(after.p.haste > 0, label);
        break;
      case "shield":
        assert(after.p.shield > 0, label);
        break;
      default:
        assert(after.e.hp < hp, label + " " + k.name);
    }
  }
  assert.equal(namesUsed.size, keys.size, names[id]);
  assert.equal(slotsUsed.size, 6, names[id]);
}
console.log(
  "PASS",
  endingCount,
  "combo endings, all 216 original skills and contact poses",
);

// Dropping the final hit or interrupting its windup cannot leave delayed shots.
for (const cancel of ["miss", "block", "dodge", "swap", "windup"]) {
  fresh();
  battle.view().e.x = 500;
  step({ light: true });
  step({}, styles[0].moves.L.ticks - 1);
  if (cancel === "miss") battle.view().e.x = 1030;
  step({ heavy: true });
  const state = step({}, styles[0].moves.LH.impact);
  assert.equal(!!state.pendingSkill, cancel !== "miss");
  if (cancel === "windup") {
    for (let i = 0; i < 30 && !battle.view().p.cue; i++) step();
    assert(battle.view().p.cue);
  }
  step({
    block: cancel === "block",
    dodge: cancel === "dodge" || cancel === "windup",
    request: cancel === "swap" ? 0 : -1,
  });
  for (let i = 0; i < 45; i++) assert.equal(step().bullets.length, 0, cancel);
}
console.log(
  "PASS miss, defense, swap and interrupted release cancel combo skills",
);

import { arenas, chooseArena } from "../packages/game-data/src/index";
import { floorOf } from "../packages/battle-core/src/floor";
assert.equal(
  chooseArena("sky", "sky", () => assert.fail()),
  "sky",
);
assert.equal(
  chooseArena("ember", "grove", () => 0.499),
  "ember",
);
assert.equal(
  chooseArena("ember", "grove", () => 0.5),
  "grove",
);
for (const { id } of arenas) {
  const f = floorOf(id)!;
  for (const p of f.vertices) assert(Math.abs(f.pressure(p) - 1) < 1e-6);
  const config = { ...normal, immortal: true, arena: id };
  const duel = createDuel(config);
  const bot = createBotMatch(config, 0, "expert", () => 0.5, undefined, true);
  bot.advance(neutral);
  assert.equal(bot.view().f, 1);
  const spawn = duel.snapshot(0);
  assert.equal(spawn.arena, id);
  assert(Math.abs((spawn.p.x + spawn.e.x) / 2 - f.center.x) < 1e-6);
  for (let i = 0; i < 1200; i++) {
    const t = (Math.floor(i / 100) * Math.PI) / 6;
    const move = {
      ...neutral,
      x: Math.cos(t),
      y: Math.sin(t),
      dodge: i % 74 === 0,
    };
    duel.step([move, move]);
    bot.advance({ ...move, lock: true, heavy: i % 51 === 0 });
    for (const { p, e } of [duel.snapshot(0), bot.view()]) {
      for (const actor of [p, e])
        assert(f.pressure(actor) <= 1 + 1e-6, id + " tick " + i);
    }
  }
  console.log("PASS floor, dash and bot movement", id);
}
for (let id = 0; id < 36; id++) {
  const side = id % 2;
  const subs = [(id + 1) % 36, (id + 2) % 36];
  const teams = [
    [id, ...subs],
    [id, ...subs],
  ];
  const duel = createDuel({ ...normal, arena: "sky" }, false, 0, teams);
  const snap = () => duel.snapshot(side);
  snap().p.x = snap().e.x + (side ? 100 : -100);
  const press = (cmd: Partial<Input> = {}) => {
    const commands = [neutral, neutral];
    commands[side] = { ...neutral, lock: true, ...cmd };
    duel.step(commands);
    return snap();
  };
  const waitFor = (stage: string) => {
    for (let i = 0; i < 50 && snap().p.air !== stage; i++) press();
    assert.equal(snap().p.air, stage, id + " " + stage + " " + snap().route);
  };
  for (const key of ["L", "LL", "LLH"]) {
    press({ light: key !== "LLH", heavy: key === "LLH" });
    for (let i = 1; i < styles[id].moves[key].ticks; i++) press();
  }
  waitFor("launch");
  press({ dodge: true });
  waitFor("chase");
  press({ light: true });
  waitFor("light");
  press({ heavy: true });
  waitFor("relay");
  const hp = snap().e.hp;
  press({ request: side });
  waitFor("tag");
  assert.equal(snap().slot, side + 1);
  press({ heavy: true });
  for (let i = 0; i < 42; i++) press();
  assert.equal(snap().e.hp, hp - 16, "slam " + id);
  assert(snap().e.slamAt > 0);
  assert(!snap().p.air && snap().ready > snap().f);
}
console.log("PASS aerial relay and slam, all fighters, both sides");

{
  const match = createDuel();
  match.snapshot(0).p.x = 790;
  const send = (input: Partial<Input> = {}) => {
    match.step([{ ...neutral, ...input }, neutral]);
    return match.snapshot(0);
  };
  send(buttons(2));
  for (let i = 0; i < styles[0].moves.L.impact; i++) send();
  const cancel = send(buttons(0));
  assert.equal(cancel.route, "DASH CANCEL");
  assert.equal(cancel.path, "L");
  assert(cancel.dc > 0);
  send(buttons(2));
  for (let i = 0; i < 3; i++) send();
  assert.equal(match.snapshot(0).p.combo, "LL");
  assert.equal(match.snapshot(0).dash, 0);
  const missed = createDuel();
  missed.snapshot(0).p.x = 200;
  missed.step([{ ...neutral, light: true }, neutral]);
  for (let i = 0; i < styles[0].moves.L.impact; i++)
    missed.step([neutral, neutral]);
  missed.step([{ ...neutral, dodge: true }, neutral]);
  assert.equal(missed.snapshot(0).path, "");
}
for (const scenario of ["block", "ko", "timeout", "cooldown"]) {
  const game = createDuel();
  const tick = (cmd: Partial<Input> = {}, other: Partial<Input> = {}) => {
    game.step([
      { ...neutral, ...cmd },
      { ...neutral, ...other },
    ]);
    return game.snapshot(0);
  };
  if (scenario === "cooldown") {
    tick({ request: 0 });
    for (let i = 0; i < 30; i++) tick();
  }
  const v = game.snapshot(0);
  v.p.x = v.e.x - 95;
  const id = v.roster[v.slot];
  for (const path of ["L", "LL"]) {
    tick({ light: true });
    for (let i = 1; i < styles[id].moves[path].ticks; i++) tick();
  }
  if (scenario === "ko") v.e.hp = 1;
  tick({ heavy: true }, { block: scenario === "block" });
  for (let i = 0; i < styles[id].moves.LLH.impact; i++) tick();
  if (scenario === "block" || scenario === "ko") {
    assert.equal(tick({ dodge: true }).p.air, "");
    continue;
  }
  assert.equal(tick({ dodge: true }).p.air, "chase");
  if (scenario === "cooldown") {
    tick({ light: true });
    for (let i = 0; i < 13; i++) tick();
    tick({ heavy: true });
    for (let i = 0; i < 70 && game.snapshot(0).p.air !== "relay"; i++) tick();
    const result = tick({ request: 0 });
    assert.equal(result.p.air, "relay");
    assert.equal(result.slot, 1);
  }
  for (let i = 0; i < 45; i++) tick();
  const end = tick({}, { dodge: true });
  assert.equal(end.p.air, "");
  assert(end.e.liftEnd <= end.f && game.snapshot(1).dash > 0);
}
console.log("PASS dash cancel, whiff, guard, KO, landing and relay cooldown");

// Exercise the bot through normal inputs and hit detection, with each fighter
// opening once. All three levels face the same stationary target and seeds.
const slams = { easy: 0, hard: 0, expert: 0 };
for (const level of ["easy", "hard", "expert"] as const) {
  for (let id = 0; id < styles.length; id++) {
    let seed = 231 + id;
    const game = createBotMatch(
      { ...normal, arena: arenas[id % 3].id },
      0,
      level,
      () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      [
        [5, 6, 7],
        [id, (id + 1) % 36, (id + 2) % 36],
      ],
      true,
    );
    const seen = new Set<string>();
    for (let n = 0; n < 420; n++) {
      game.advance(neutral);
      const { p, e, f, foe } = game.view();
      if (e.air) seen.add(e.air);
      if (e.cancelAt === f) seen.add("cancel");
      if (p.slamAt === f) {
        slams[level]++;
        if (level === "expert") {
          assert.notEqual(foe, 0);
          for (const action of [
            "cancel",
            "launch",
            "chase",
            "light",
            "relay",
            "tag",
          ])
            assert(seen.has(action), id + " " + action);
        }
        break;
      }
    }
  }
}
assert.equal(slams.expert, styles.length);
assert(slams.easy < slams.hard && slams.hard < slams.expert);
console.log("PASS rival combo trials", slams);
for (const hp of [0, 60]) {
  const game = createBotMatch(
    { ...normal },
    1,
    "expert",
    () => 0.5,
    undefined,
    true,
  );
  const { rivals } = game.view();
  rivals[1] = 0;
  rivals[2] = hp;
  let swaps = 0,
    slot = 0,
    relay = false;
  for (let i = 0; i < 275; i++) {
    game.advance(neutral);
    const { foe, e } = game.view();
    relay ||= e.air === "relay";
    if (foe !== slot) {
      assert.equal(foe, 2);
      assert.equal(e.air, "tag");
      swaps++;
      slot = foe;
    }
  }
  assert.equal(swaps, hp ? 1 : 0);
  if (hp) assert(relay);
}
console.log("PASS rival relay skips KO teammates and respects switch cooldown");

// Play the same real launcher from either seat. A press on the contact tick
// counts, but pressing early then tapping again cannot change the timestamp.
function airTrial(
  side: number,
  lead: number,
  retry = false,
  waitForSlam = false,
) {
  const game = createDuel({ ...normal, arena: "grove" });
  const view = () => game.snapshot(side);
  const tick = (a: Partial<Input> = {}, b: Partial<Input> = {}) => {
    const pair = [
      { ...neutral, ...a },
      { ...neutral, ...b },
    ];
    game.step(side ? pair.reverse() : pair);
    return view();
  };
  const until = (ok: () => boolean) => {
    for (let i = 0; i < 60 && !ok(); i++) tick();
    assert(ok(), "stage " + view().p.air + " " + view().e.air);
  };
  view().p.x = view().e.x + (side ? 95 : -95);
  const id = view().roster[0];
  for (const path of ["L", "LL"]) {
    tick({ light: true });
    for (let i = 1; i < styles[id].moves[path].ticks; i++) tick();
  }
  tick({ heavy: true });
  until(() => view().p.air === "launch");
  tick({ dodge: true });
  tick({ light: true });
  if (waitForSlam) {
    until(() => view().p.air === "light");
    tick({ heavy: true });
    until(() => view().p.air === "relay");
    tick({ request: 0 });
    until(() => view().p.air === "tag");
    tick({ heavy: true });
  }
  if (waitForSlam) until(() => view().strikes.some((h) => !!h.air && !h.spent));
  const at = !waitForSlam
    ? view().f + 29
    : view().strikes.find((h) => h.air && !h.spent)!.impact;
  const hp = view().e.hp;
  while (view().f < at)
    tick(
      {},
      { dodge: view().f + 1 === at - lead || (retry && view().f + 1 === at) },
    );
  assert.equal(view().e.hp === hp, lead >= 0 && lead <= 30);
  return { view, tick, until };
}
for (const side of [0, 1]) {
  for (const lead of [-1, 0, 12, 13, 24]) {
    const { view } = airTrial(side, lead, lead === 24);
    assert.equal(view().e.air === "reversal", lead >= 0 && lead <= 12);
  }
  for (const reply of ["clash", "slam", "retreat", "tag", "light", "wait"]) {
    const { tick, view, until } = airTrial(side, 3, false, true);
    const before = view().p.hp;
    assert.equal(view().e.air, "reversal");
    if (reply === "wait") {
      for (let i = 0; i < 41; i++) tick();
      assert(!view().e.air);
      continue;
    }
    if (reply === "retreat") {
      tick({}, { dodge: true, x: 1 });
      assert(!view().e.air);
      continue;
    }
    if (reply === "tag") {
      tick({}, { request: 0 });
      assert.equal(view().foe, 1);
      assert.equal(view().e.air, "tag");
    }
    tick({}, { heavy: reply !== "light", light: reply === "light" });
    until(() => view().foeStrikes.some((h) => !!h.air && !h.spent));
    const impact = view().foeStrikes.find((h) => h.air && !h.spent)!.impact;
    while (view().f < impact)
      tick({ dodge: reply === "clash" && view().f === impact - 4 });
    if (reply === "clash") {
      assert.equal(view().p.hp, before);
      assert.equal(view().p.clashAt, view().f);
      assert.equal(view().e.clashAt, view().f);
      assert(!view().p.air && !view().e.air);
      for (let j = 0; j < 16; j++) tick();
      assert(Math.abs(view().p.x - view().e.x) > 150);
    } else if (reply === "light") assert.equal(view().e.air, "light");
    else assert.equal(view().p.hp, before - 16);
  }
}
console.log(
  "PASS air recovery timing, single attempt, tag, counter and clash from both seats",
);

import { createRival } from "../packages/battle-core/src/rival";
for (const roll of [0.4, 0.9]) {
  const ai = createRival("expert", () => roll);
  const game = createDuel();
  game.snapshot(0).p.x = 790;
  let attempts = 0;
  function tick(cmd: Partial<Input> = {}) {
    const other = ai(game.snapshot(1));
    const airborne = game.snapshot(0).p.air;
    if (airborne && other.dodge) attempts++;
    game.step([
      { ...neutral, ...cmd },
      airborne || game.snapshot(1).p.air ? other : neutral,
    ]);
  }
  for (const path of ["L", "LL", "LLH"]) {
    tick({ light: path !== "LLH", heavy: path === "LLH" });
    for (let i = 1; i < styles[0].moves[path].ticks; i++) tick();
  }
  tick({ dodge: true });
  tick({ light: true });
  for (let i = 0; i < 95; i++) tick();
  const v = game.snapshot(0);
  assert.equal(attempts, roll < 0.75 ? 1 : 0);
  assert.equal(v.e.recoveredAt > 0, roll < 0.75);
  assert.equal(v.p.slamAt > 0, roll < 0.75);
}
console.log(
  "PASS expert attempts once, reverses and slams, or declines to dodge",
);

import { createAirDrill } from "../apps/web/src/airDrill";
for (const lesson of ["clash", "recovery"] as const) {
  for (const side of [0, 1]) {
    const d = createAirDrill(lesson, normal, side, undefined, () => 0);
    const cases = [
      [5, lesson === "clash" ? "Air Clash" : "Hoàn hảo"],
      [13, "Thoát thường"],
      [30, "Thoát thường"],
      [31, "Quá sớm"],
      [-3, "Quá muộn"],
      [-100, "Chưa bấm"],
      [0, lesson === "clash" ? "Air Clash" : "Hoàn hảo"],
    ] as const;
    for (const [lead, expected] of cases) {
      const round = d.score.round;
      let result = "";
      for (let n = 0; n < 340 && d.score.round === round; n++) {
        const { f, p } = d.view();
        const { launched, duration } = d.feedback();
        d.advance({
          ...neutral,
          dodge:
            launched > 0 &&
            (launched + duration - f - 1 === lead ||
              (lead === 31 && launched + duration - f === 2)),
          heavy: p.air === "reversal",
        });
        if (d.feedback().result) result = d.feedback().result;
      }
      assert.equal(result, expected);
      assert.equal(d.score.round, round + 1);
      assert.equal(d.view().p.hp, 100);
    }
    assert.equal(d.score.perfect, 2);
    assert.equal(d.score.streak, 1);
    assert.equal(d.score.clashes, lesson === "clash" ? 2 : 0);
  }
}
console.log("PASS looping air drills, both seats, timing feedback and score");

// Force both ends of the tempo range on consecutive rounds. The attack cue,
// timing bar and actual contact must agree even at the slowest windup.
for (const side of [0, 1]) {
  let roll = 0;
  const drill = createAirDrill("clash", normal, side, undefined, () => roll);
  for (const [duration, windup] of [
    [34, 24],
    [79, 42],
  ]) {
    const round = drill.score.round;
    roll = 0.9999;
    let checked = false;
    for (let i = 0; i < 340 && drill.score.round === round; i++) {
      const { contact, launched, duration: actual } = drill.feedback();
      const { e, f, p } = drill.view();
      if (contact && f < contact) {
        assert.equal(actual, duration);
        assert.equal(contact - launched, duration);
        assert.equal(e.cue?.impact, windup);
        assert.equal(e.actionAt + windup, contact);
        checked = true;
      }
      drill.advance({
        ...neutral,
        dodge: contact === f + 13,
        heavy: p.air === "reversal",
      });
    }
    assert(checked);
    assert.equal(drill.score.clashes, round);
    assert.equal(drill.score.round, round + 1);
  }
}
console.log(
  "PASS variable drill tempo, impact cues and unchanged perfect timing",
);

import { createLesson } from "../apps/web/src/lessons";
for (const side of [0, 1]) {
  for (const lesson of ["parry", "dodge", "defense"] as const) {
    for (const roll of [0, 0.95]) {
      const d = createLesson(lesson, normal, side, undefined, () => roll);
      for (const lead of [
        0,
        12,
        13,
        roll === 0 ? 34 : 30,
        roll === 0 ? 35 : 31,
        -1,
      ]) {
        const { contact, goal } = d.feedback();
        const button = goal === "dodge" ? "dodge" : "block";
        while (d.view().f <= contact)
          d.advance({
            ...neutral,
            [button]: d.view().f + 1 === contact - lead,
          });
        assert.equal(
          d.feedback().result,
          lead < 0
            ? "Quá muộn"
            : lead <= 12
              ? "Hoàn hảo"
              : lead > d.feedback().windup + 6
                ? "Quá sớm"
                : button === "dodge"
                  ? "Né thường"
                  : "Đỡ thường",
          [side, lesson, roll, lead, d.view().feedback].join(" "),
        );
        for (let i = 0; i < 80 && d.feedback().result; i++) d.advance(neutral);
      }
      assert.equal(d.score.passed, 4);
      assert.equal(d.score.perfect, 2);
    }
  }
  const d = createLesson("basics", normal, side);
  for (let i = 0; i < 6; i++) {
    const { goal } = d.feedback();
    let seq = "";
    for (const key of goal) {
      seq += key;
      d.advance({ ...neutral, light: key === "L", heavy: key === "H" });
      for (let j = 1; j < styles[d.view().roster[0]].moves[seq].ticks; j++)
        d.advance(neutral);
    }
    assert.equal(d.feedback().result, "Đúng đòn", goal);
    for (let j = 0; j < 80 && d.feedback().result; j++) d.advance(neutral);
  }
  assert.equal(d.score.passed, 6);
}
console.log(
  "PASS guided attacks, defense timing boundaries, both seats and repeat rounds",
);
for (const action of ["dodge", "block"] as const) {
  for (const lead of [12, 13, 48]) {
    fresh();
    const x = battle.view().p.x;
    step({ [action]: true, y: 1 });
    step({}, lead - 1);
    arrive();
    const bullet = battle.view().bullets.at(-1)!;
    bullet.x = x + 46;
    bullet.firedAt = battle.view().f + 1 - 42;
    const v = step();
    assert.equal(
      v.feedback,
      lead === 12
        ? action === "dodge"
          ? "PERFECT DODGE"
          : "PERFECT PARRY"
        : action === "dodge"
          ? "Né thường"
          : "Đỡ thường",
    );
  }
}

import { comboLessons } from "../apps/web/src/comboGuide";
import { defaults, rebind, saveBindings } from "../apps/web/src/bindings";
for (const lesson of comboLessons) {
  for (const side of [0, 1]) {
    for (const delay of [0, 4]) {
      const d = createLesson(lesson, normal, side);
      let f = 0;
      for (; f < 380 && !d.feedback().result; f++) {
        const g = d.feedback().guide!;
        const cmd = g.route[g.index];
        const ready =
          !g.wait && (g.index === 0 || d.view().f - g.opened >= delay);
        d.advance({
          ...neutral,
          light: ready && cmd === "light",
          heavy: ready && cmd === "heavy",
          dodge: ready && cmd === "dodge",
          request: ready && cmd === "tag" ? side : -1,
        });
      }
      assert.equal(
        d.score.passed,
        1,
        JSON.stringify([
          lesson,
          side,
          f,
          d.feedback(),
          d.view().p.air,
          d.view().p.combo,
        ]),
      );
      if (lesson === "switch") assert.equal(d.view().slot, side + 1);
    }
  }
}
const changed = {
  pad: rebind(defaults.pad, "light", 0),
  key: rebind(defaults.key, "heavy", "KeyE"),
};
saveBindings(changed);
assert(buttons(0).light && buttons(2).dodge);
assert(
  actions(
    new Set(["KeyE"]),
    new Set(["KeyE"]),
    () => false,
    () => false,
  ).charging,
);
saveBindings(defaults);
console.log("PASS Air Combo, Dash Cancel, Switch Combo, remapped inputs");
for (const outcome of ["Sai nút", "Quá sớm", "Quá muộn"]) {
  const drill = createLesson("cancel", normal);
  drill.advance({ ...neutral, light: true });
  if (outcome !== "Quá muộn")
    drill.advance({
      ...neutral,
      heavy: outcome === "Sai nút",
      dodge: outcome === "Quá sớm",
    });
  for (let f = 0; f < 50 && !drill.feedback().result; f++)
    drill.advance(neutral);
  assert(drill.feedback().result.startsWith(outcome), drill.feedback().result);
  for (let f = 0; f < 80; f++) drill.advance(neutral);
  assert.equal(drill.score.round, 2);
  assert.equal(drill.feedback().guide?.index, 0);
}
