import {
  size,
  createWorld,
  initial,
  legal,
  spots,
  chests,
  gate,
  shrine,
  party,
  forms,
} from "../apps/web/src/adventure/world";
import { neutral } from "@vd/shared-types";
import assert from "node:assert/strict";
import { normal, createBotMatch } from "@vd/battle-core";
const game = createWorld({ ...initial(), intro: true }),
  { step, w } = game;
const { p, s } = w;
function go(x: number, y: number) {
  for (let i = 0; i < 2200; i++) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < 7) return;
    step({ ...neutral, x: (x - p.x) / d, y: (y - p.y) / d, sprint: true });
  }
  assert.fail(JSON.stringify([x, y, p, s]));
}
function clear() {
  for (let i = 0; i < 600; i++)
    step({ ...neutral, heavy: i % 19 === 0, lock: true });
}
for (const o of spots) assert(legal(o.x, o.y));
for (const e of w.enemies) assert(legal(e.x, e.y));
step({ ...neutral, use: true });
assert(s.met);
step({ ...neutral, use: true });
go(1970, 3100);
clear();
go(2130, 2690);
clear();
go(1980, 2370);
clear();
go(2048, 2240);
go(2048, 1710);
step({ ...neutral, use: true });
assert(s.checkpoint);
go(2170, 1400);
clear();
go(2048, 980);
clear();
go(2048, 500);
step({ ...neutral, use: true });
assert(w.enter);

const session = () => ({ ...initial(), intro: true });
const locked = createWorld({ ...session(), ...gate });
locked.step({ ...neutral, use: true });
assert(!locked.w.enter);
assert(!legal(1800, 2100) && legal(2048, 2100));
for (const [i, o] of chests.entries()) {
  let restored = session();
  const ch = createWorld(
    { ...session(), ...o, hp: [30, 30, 30] },
    (data) => (restored = structuredClone(data)),
  );
  ch.step({ ...neutral, use: true });
  ch.step({ ...neutral, use: true });
  assert(restored.loot[i]);
  assert.equal(restored.hp[0], 75);
  assert.equal(createWorld(restored).w.p.x, o.x);
}
const reset = createWorld({
  ...session(),
  checkpoint: true,
  x: 1970,
  y: 3100,
  hp: [1, 0, 0],
});
for (let i = 0; i < 200; i++) reset.step();
assert.equal(reset.w.p.x, shrine.x);
assert.deepEqual(reset.w.s.hp, [100, 100, 100]);
const ranged = createWorld(session());
ranged.step({ ...neutral, request: 0 });
assert.equal(ranged.w.s.slot, 1);
ranged.step({ ...neutral, light: true });
for (let i = 0; i < 25; i++) ranged.step();
assert(ranged.w.shots.length);
const battle = createBotMatch(
  { ...normal, arena: "grove" },
  0,
  "hard",
  () => 0.3,
  [party, forms],
  true,
  true,
);
for (let i = 0; i < 250; i++) battle.advance(neutral);
assert.equal(battle.view().foe, 0);
assert.deepEqual(battle.view().enemies, forms);
console.log("PASS Làng Tro Tàn • map, combat, loot, checkpoint, gate, boss");

import { followCamera } from "../apps/web/src/adventure/depth";
{
  const { w } = createWorld({ ...initial(), intro: true });
  const camera = followCamera(w.p);
  const ctx = { setTransform() {} } as unknown as CanvasRenderingContext2D;
  const first = camera(ctx, w, 0);
  for (let i = 1; i <= 150; i++) {
    w.enemies[0].y = w.p.y - 390 + Math.sin(i) * 27;
    assert.deepEqual(camera(ctx, w, i / 60), first);
  }
  w.enemies[0].y = w.p.y - 204;
  const battle = camera(ctx, w, 3);
  assert(battle.width > first.width);
  for (const edge of [100, 4000, size - 100]) {
    w.p.x = w.p.y = edge;
    const { x0, y0, width, height } = camera(ctx, w, edge);
    assert(x0 >= 0 && y0 >= 0 && x0 + width <= size && y0 + height <= size);
  }
  console.log("PASS stable idle camera, combat zoom and world bounds");
}

import { styles, finishers } from "../packages/game-data/src/index";
import { createDuel } from "@vd/battle-core";

function drill(slot = 0, rage = 100, range = 80) {
  const d = createWorld({ ...session(), slot, rage, regenDelay: 120 });
  const { p, enemies } = d.w;
  for (const e of enemies) e.hp = 0;
  for (const [j, e] of enemies.slice(0, 2).entries()) {
    Object.assign(e, { hp: 1000, x: p.x + range, y: p.y + j * 8, stun: 3000 });
  }
  function input(key = "") {
    d.step({
      ...neutral,
      light: key === "L",
      heavy: key === "H",
      dodge: key === "A",
      block: key === "B",
      request: key === "1" ? 0 : key === "2" ? 1 : -1,
    });
  }
  function route(seq: string) {
    for (const key of seq) {
      const prev = d.w.combo.path;
      input(key);
      for (let i = 0; i < 100 && d.w.combo.path === prev; i++) input();
      assert.equal(d.w.combo.path, prev + key, seq);
    }
  }
  return { ...d, input, route };
}
for (const slot of [0, 1, 2]) {
  for (const seq of ["LH", "LLH", "HL", "HLL", "LLLHHH", "HHHLLL"]) {
    const d = drill(slot);
    d.route(seq);
    for (let i = 0; i < 120 && !d.w.combo.cast; i++) d.input();
    const cast = d.w.combo.cast;
    assert(cast, "Missing ending " + slot + " / " + seq);
    assert.equal(
      cast.name,
      seq.length === 6
        ? finishers[party[slot]].name
        : styles[party[slot]].moves[seq].skill!.name,
    );
    assert.equal(d.w.s.rage, seq.length === 6 ? 50 : 75);
    for (let i = 0; i < 50; i++) d.input();
    assert.equal(d.w.s.rage, seq.length === 6 ? 50 : 75);
  }
}
{
  const d = drill(0, 25);
  d.route("LH");
  for (let i = 0; i < 80 && d.w.s.rage; i++) d.input();
  assert.equal(d.w.s.rage, 0);
  assert(d.w.enemies.slice(0, 2).every((e) => e.hp < 1000));
  d.input("A");
  assert.equal(d.w.dash, 0);
  for (let i = 0; i < 30; i++) d.input();
  d.route("LH");
  for (let i = 0; i < 35; i++) d.input();
  assert.equal(d.w.s.rage, 0);
  assert(!d.w.combo.cast);
  d.input("B");
  assert(d.w.guard);
  for (let i = 0; i < 50; i++) d.input();
  assert(d.w.s.rage > 0);
  d.input("A");
  assert(d.w.dash);
}
for (const [slot, range, rage] of [
  [0, 510, 100],
  [1, 390, 75],
]) {
  const d = drill(slot, 100, range);
  d.route("LH");
  for (let i = 0; i < 86; i++) d.input();
  assert.equal(d.w.s.rage, rage);
}
{
  const d = drill();
  d.route("LH");
  d.input("A");
  for (let i = 0; i < 70; i++) d.input();
  assert.equal(d.w.s.rage, 100);
}
{
  const d = createDuel({ ...normal, rageSide: 0, immortal: true });
  const v = () => d.snapshot(0);
  const tick = (key = "") =>
    d.step([
      {
        ...neutral,
        lock: true,
        light: key === "L",
        heavy: key === "H",
        dodge: key === "A",
      },
      neutral,
    ]);
  for (let i = 0; i < 4; i++) {
    v().p.x = v().e.x - 90;
    tick("L");
    tick("H");
    for (let j = 0; j < 90 && v().rage! > 75 - i * 25; j++) tick();
    assert.equal(v().rage, 75 - i * 25);
    for (let j = 0; j < 20; j++) tick();
  }
  tick("A");
  assert.equal(v().dash, 0);
  assert.equal(d.snapshot(1).rage, undefined);
  assert.equal(createDuel().snapshot(0).rage, undefined);
}
console.log(
  "PASS party skill endings, clean ultimates, ranged contact, misses, interrupts, depletion and boss meter",
);

function waitUntil(d: ReturnType<typeof drill>, condition: () => boolean) {
  for (let i = 0; i < 150 && !condition(); i++) d.input();
  assert(
    condition(),
    JSON.stringify([
      d.w.f,
      d.w.combo.path,
      d.w.air.stage,
      d.w.air.windup,
      d.w.s.slot,
    ]),
  );
}
for (const slot of [0, 1, 2]) {
  const d = drill(slot);
  const { air, s } = d.w;
  d.route("LLH");
  waitUntil(d, () => air.stage === "launch");
  const victim = air.target!;
  d.input("A");
  waitUntil(d, () => air.stage === "chase");
  d.input("L");
  waitUntil(d, () => air.windup === "light");
  d.input("H");
  waitUntil(d, () => air.windup === "heavy");
  assert(air.lift > 0 && air.enemyLift > 0);
  d.input("2");
  waitUntil(d, () => air.stage === "tag");
  assert.equal(s.slot, slot === 2 ? 1 : 2);
  assert.equal(air.target, victim);
  const hp = victim.hp;
  d.input("H");
  waitUntil(d, () => !air.stage);
  assert.equal(victim.hp, hp - 16);
  assert.equal(s.rage, 100);
  waitUntil(d, () => !air.lift && !air.enemyLift);
}
{
  const d = drill();
  d.input("L");
  waitUntil(d, () => d.w.enemies[0].hp < 1000);
  d.input("A");
  waitUntil(d, () => d.w.dash > 0);
  d.input("L");
  waitUntil(d, () => d.w.combo.path === "LL");
  assert.equal(d.w.f - d.w.cancelAt, 4);
}
{
  const d = drill(0, 0);
  d.route("LLH");
  waitUntil(d, () => d.w.air.stage === "launch");
  d.input("A");
  waitUntil(d, () => !d.w.air.stage);
  assert.equal(d.w.air.lift, 0);
  assert(!d.w.dash);
}
console.log(
  "PASS forest launches, air buffer, tags, slam, dash cancel and empty rage",
);
{
  const d = drill();
  d.w.s.hp[1] = 0;
  d.route("LLH");
  waitUntil(d, () => d.w.air.stage === "launch");
  d.input("A");
  waitUntil(d, () => d.w.air.stage === "chase");
  d.input("L");
  waitUntil(d, () => d.w.air.windup === "light");
  d.input("H");
  waitUntil(d, () => d.w.air.stage === "relay");
  d.input("1");
  for (let i = 0; i < 10; i++) d.input();
  assert.equal(d.w.s.slot, 0);
  assert.equal(d.w.air.stage, "relay");
  waitUntil(d, () => !d.w.air.stage);
  waitUntil(d, () => !d.w.air.target && !d.w.air.lift);
  assert.equal(d.w.s.rage, 100);
}
console.log(
  "PASS fallen teammate rejected and air timeout releases both fighters",
);

for (const slot of [0, 1, 2]) {
  const d = drill(slot),
    { air, enemies, p, impact } = d.w;
  d.route("LLH");
  waitUntil(d, () => air.stage === "launch");
  assert.equal(air.group.length, 2);
  const before = air.group.map((e) => e.hp);
  d.input("A");
  waitUntil(d, () => air.stage === "chase");
  d.input("L");
  waitUntil(d, () => air.windup === "light");
  d.input("H");
  waitUntil(d, () => air.stage === "relay");
  assert.deepEqual(
    air.group.map((e) => e.hp),
    before.map((h) => h - 10),
  );
  d.input("1");
  waitUntil(d, () => air.stage === "tag");
  d.input("H");
  waitUntil(d, () => air.windup === "slam");
  for (const [i, e] of enemies.slice(2, 4).entries()) {
    Object.assign(e, {
      x: p.x + 80,
      y: p.y + (i ? 300 : 140),
      hp: 100,
      stun: 300,
    });
  }
  waitUntil(d, () => !air.stage);
  assert.equal(impact.count, 3);
  assert.deepEqual(
    enemies.slice(0, 4).map((e) => e.hp),
    [...before.map((h) => h - 26), 90, 100],
  );
  assert.equal(air.group.length, 0);
  assert.equal(air.enemyLift, 0);
}
{
  const d = drill(),
    { air } = d.w;
  d.route("LLH");
  waitUntil(d, () => air.stage === "launch");
  const [first, other] = air.group;
  first.hp = 1;
  d.input("A");
  waitUntil(d, () => air.stage === "chase");
  d.input("L");
  waitUntil(d, () => air.stage === "light");
  assert.equal(air.target, other);
  assert.equal(first.hp, 0);
  waitUntil(d, () => !air.group.length);
}
console.log(
  "PASS group launch, air hits, survivor retarget, non-stacking splash and range",
);

import { beacons, roads, zone, wet } from "../apps/web/src/adventure/atlas";
{
  const d = createWorld(session());
  assert.equal(size, 16384);
  assert.equal(d.w.enemies.length, 99);
  assert.equal(d.w.enemies.filter((e) => e.elite).length, 16);
  assert.deepEqual(
    d.w.enemies.map((e) => e.id),
    Array.from({ length: 99 }, (_, i) => i),
  );
  for (const line of roads)
    for (let i = 1; i < line.length; i++) {
      for (let n = 0; n <= 200; n++) {
        const [x, y] = line[i].map(
          (v, j) => (v * n) / 200 + line[i - 1][j] * (1 - n / 200),
        );
        assert(legal(x, y), "Road blocked " + [x, y]);
      }
    }
  assert(wet(4280, 12090));
  assert(!legal(4600, 12100));
  assert(legal(3950, 12100));
  d.worldMap("toggle");
  d.worldMap("next");
  d.worldMap("travel");
  assert(d.w.atlas && d.w.mapHint);
  d.worldMap("toggle");
  for (const [i, b] of beacons.entries()) {
    assert(legal(b.x, b.y));
    d.w.p.x = b.x;
    d.w.p.y = b.y;
    if (i) d.step({ ...neutral, use: true });
    assert(d.w.s.lamps.includes(i));
  }
  d.worldMap("toggle");
  d.worldMap("prev");
  d.worldMap("travel");
  assert.equal(d.w.p.x, beacons[0].x);
  assert(!d.w.atlas);
  assert.equal(zone(d.w.p.x, d.w.p.y), 0);
  for (let i = 1; i < 5; i++) {
    d.worldMap("toggle");
    d.worldMap("next");
    d.worldMap("travel");
    assert.equal(d.w.p.x, beacons[i].x);
    assert(!d.w.atlas);
  }
  console.log(
    "PASS 4 regions, connected roads, 99 enemies, locked and unlocked fast travel",
  );
}

import { bosses, bossPhases } from "@vd/battle-core";
import {
  owned,
  stats,
  levelInfo,
  migrate,
  requirement,
  reward,
  bounty,
} from "../apps/web/src/adventure/progression";
{
  const old = {
    ...session(),
    dead: [0, 1, 2, 3, 4, 5, 18, 38],
    lamps: [0, 1, 2],
    checkpoint: true,
    won: true,
  };
  migrate(old, false);
  assert.equal(old.xp, 545);
  assert.equal(levelInfo(old.xp).level, 5);
  assert(owned(old, 4, false) && owned(old, 2, false));
  assert.equal(requirement(old, 1, false), "");
  assert(requirement(old, 2, false));
  const d = createWorld(old);
  d.worldMap("toggle");
  d.worldMap("left");
  d.worldMap("travel");
  assert.equal(stats(old).attack, 16);
  d.worldMap("travel");
  assert.equal(stats(old).attack, 8);
  d.worldMap("next");
  d.worldMap("travel");
  assert.equal(stats(old).armor, 13);
  d.worldMap("right");
  d.worldMap("right");
  d.worldMap("next");
  d.worldMap("travel");
  assert(d.w.enter);
  assert.equal(d.w.bossId, 1);
  assert(reward(old, 1));
  assert(!reward(old, 1));
  assert.equal(old.xp, 795);
  migrate(old, false);
  assert.equal(old.xp, 795);
  assert(owned(old, 5, false));
  assert.equal(stats(old).armor, 14);
  const trial = session();
  migrate(trial, true);
  assert(owned(trial, 0, true) && !owned(trial, 0, false));
  assert(!owned(trial, 5, true));
  assert(!requirement(trial, 3, true));
}
{
  const d = drill();
  d.w.enemies[0].hp = 1;
  d.w.enemies[1].hp = 1;
  d.input("L");
  waitUntil(d, () => d.w.s.dead.length === 2);
  assert.equal(d.w.s.xp, bounty(0) + bounty(1));
}
for (const [region, b] of bosses.entries()) {
  const d = createBotMatch(
    {
      ...normal,
      arena: b.arena,
      immortal: true,
      story: { region, attack: 0, armor: 0 },
    },
    0,
    "hard",
    () => 0.45,
    [party, b.forms],
    true,
    true,
  );
  for (const [phase, form] of bossPhases[region].entries()) {
    if (phase) d.previewNext();
    assert.equal(d.view().foe, phase);
    const seen = new Set<string>();
    for (let i = 0; i < 1600 && seen.size < 2; i++) {
      d.advance(neutral);
      for (const h of d.view().foeStrikes)
        if (h.signature && h.impact > d.view().f) seen.add(h.signature);
    }
    assert.deepEqual(
      [...seen],
      form.arts.map((a) => a.name),
    );
  }
}
console.log(
  "PASS legacy EXP, regional unlocks, equipment, first rewards and all 24 boss attacks",
);

import { comboPose, spriteCell } from "../apps/web/src/fighters";
for (const id of party) {
  const pose = (path: string) =>
    comboPose(id, path, styles[id].moves[path].impact);
  assert.notEqual(pose("LH").name, pose("LLH").name);
  for (const seq of [
    ["L", "LL", "LLL"],
    ["H", "HH", "HHH"],
  ]) {
    assert.equal(
      new Set(seq.map((path) => spriteCell({ ...pose(path), angle: 0 }))).size,
      3,
    );
  }
}
console.log("PASS distinct combo poses on contact for all story heroes");

for (const slot of [0, 1, 2]) {
  for (const seq of ["LH", "LLH", "HHL", "LLLHHH", "HHHLLL"]) {
    const d = drill(slot);
    for (const press of seq) d.input(press);
    for (let i = 0; i < 250 && !d.w.combo.cast; i++) d.input();
    assert.equal(d.w.combo.cast?.path, seq, "rapid input " + slot + " " + seq);
  }
  const interrupted = drill(slot);
  for (const key of "LLLHHH") interrupted.input(key);
  interrupted.input("B");
  for (let i = 0; i < 100; i++) interrupted.input();
  assert.equal(interrupted.w.combo.path, "");
  assert.equal(interrupted.w.combo.buffered, "");
  assert.equal(interrupted.w.s.rage, 100);
}
console.log("PASS rapid forest combos and block interruption");

import { partyPose } from "../apps/web/src/partyMoves";
for (const id of party) {
  const seen = new Set<string>();
  for (const [seq, m] of Object.entries(styles[id].moves)) {
    if (seq.length < 2) continue;
    const frames = [0, 4, 8, 13, 15]
      .map((age) => partyPose(id, seq, age, 8, 16)!.name)
      .join();
    assert(!seen.has(frames), id + " repeated animation " + seq);
    seen.add(frames);
    const contact = comboPose(id, seq, m.impact);
    assert.equal(spriteCell({ ...contact, angle: 0 }) % 4, 2);
  }
}
console.log("PASS unique party animation sequences and contact frames");
