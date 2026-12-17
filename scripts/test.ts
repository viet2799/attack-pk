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
assert(step({ shoot: true }).bullets.length);
const buttons = (...pressed: number[]) => {
  const down = (i: number) => pressed.includes(i);
  return actions(new Set(), new Set(), false, down, down);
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
  [1, 18],
]) {
  fresh();
  arrive();
  const state = step(buttons(4, 2));
  assert.equal(state.slot, 1);
  assert.equal(state.p.hp, 100);
  assert.equal(state.counterUntil, state.f + 30);
  const held = actions(
    new Set(),
    new Set(),
    false,
    (i) => i === 4 || i === 2,
    () => false,
  );
  assert.equal(step(held).bullets.length, 0);
  assert.equal(step(buttons(button)).bullets[0].damage, dmg);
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
assert.equal(step({ shoot: true, lock: true }, 1300).ending, 1);
fresh();
for (let i = 0; i < 30; i++) {
  arrive();
  step();
}
assert.equal(battle.view().ending, -1);
const d = createDuel();
for (let i = 0; i < 1300; i++)
  d.step([neutral, { ...neutral, shoot: true, lock: true }]);
assert.equal(d.snapshot(1).ending, 1);
console.log(
  "PASS analog, lock-on, dodge, parry, switch ±1 tick, counters, timeout, 3v3 and duel",
);

const combinations = [[1], [7, 2], [7, 3], [7, 1], [7, 5], [7, 4]];
for (const [i, padKeys] of combinations.entries()) {
  const action = buttons(...padKeys);
  assert.equal(action.skill, i + 1);
  assert.equal(action.request, -1);
  assert(!action.block && !action.light && !action.heavy && !action.dodge);
}
assert(buttons(7, 0).dodge);
assert(!buttons(4, 2).light && !buttons(4, 3).heavy);
for (const side of [0, 1])
  for (const slot of [0, 1, 2])
    for (let skill = 1; skill <= 6; skill++) {
      battle = createSide({ ...normal, bot: 2 }, side);
      if (slot) {
        step({ request: slot - 1 });
        step({}, 30);
      }
      const before = battle.view();
      before.e.x = before.p.x + 95;
      before.p.hp = before.team[slot] = 50;
      const start = step({
        ...buttons(...combinations[skill - 1]),
        lock: true,
      });
      assert.equal(start.slot, slot);
      assert(start.cooldowns[skill - 1] > start.f);
      const expiry = start.cooldowns[skill - 1];
      step({}, 20);
      assert.equal(step({ skill }).cooldowns[skill - 1], expiry);
      const after = step({}, 18);
      assert(
        after.e.hp < 100 || after.shield || after.haste || after.p.hp > 50,
        "No effect for " + [side, slot, skill],
      );
    }
for (const [path, label] of [
  ["LH", "Hất tung"],
  ["LLH", "Phá thủ"],
  ["LLLH", "Kết liễu"],
  ["LLLL", "Đẩy lùi"],
]) {
  fresh();
  battle.view().e.x = 530;
  for (const key of path) step(key === "L" ? buttons(2) : buttons(3));
  const v = step({}, path.length * 13);
  assert(v.route.includes(label), path + " " + v.route);
  assert(v.e.hp < 90);
}
fresh();
step(buttons(3));
step({ charging: true }, 32);
assert(step().route.includes("Tích lực"));
fresh();
step(buttons(2));
step(buttons(2));
step(buttons(0));
assert.equal(step({}, 15).chain, 0);
fresh();
step({ skill: 1 });
const until = stageCooldown();
step({ request: 0 });
step({}, 29);
assert.equal(stageCooldown(), 0);
function stageCooldown() {
  return battle.view().cooldowns[0];
}
assert(until > 0);
const duel = createDuel();
duel.snapshot(0).p.x = 760;
duel.step([{ ...neutral, light: true }, neutral]);
for (let n = 0; n < 4; n++)
  duel.step([neutral, { ...neutral, block: n === 1 }]);
assert(duel.snapshot(0).disabled > 50);
assert.equal(duel.snapshot(1).p.hp, 100);
console.log(
  "PASS all 36 moves, individual cooldowns, controller chords, branching combos, charge, cancel, PvP melee parry",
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
for (let i = 0; i < 1800 && !match.view().ending; i++) {
  match.advance({ ...neutral, lock: true, shoot: true });
  const v = match.view();
  defended ||= v.enemyGuard || v.e.evadeStart > 0 || v.foe !== 0;
}
assert(defended);
assert.equal(match.view().ending, -1);
console.log(
  "PASS dodge easing, distance, input buffer, perfect dodge and expert bot vs repeated fire",
);

// Perfect dodge opens a real-time attack window while the opponent slows down.
fresh();
arrive();
assert.equal(step(buttons(0)).focus, 24);
const follow = step(buttons(2));
assert.equal(follow.chain, 1);
assert.equal(follow.strikes[0].power, 6);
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
    play({}, {});
    play({}, {});
    const v = play({ dodge: true, y: 1 }, {});
    assert.equal(v.p.perfectAt, v.f);
    assert.equal(v.focus, local ? 24 : 0);
    const x = v.e.x;
    const next = play({ skill: 1, lock: true }, { x: dir });
    assert(
      Math.abs((next.e.x - x) * dir - (285 / 60) * (local ? 0.25 : 1)) < 1e-6,
    );
    assert.equal(next.cooldowns[0] > 0, local);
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

import { record, sample, type Pose } from "../apps/web/src/motion";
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
for (const hero of ["knight", "boxer", "mage"]) {
  const base = new URL(
    "../apps/web/public/fighters/" + hero + ".json",
    import.meta.url,
  );
  const clips = JSON.parse(readFileSync(base, "utf8")) as Record<
    string,
    number[][][]
  >;
  const png = readFileSync(new URL(hero + ".png", base));
  for (const name of [
    "idle",
    "walk",
    "run",
    "light",
    "guard",
    "evade",
    "hurt",
    "die",
  ])
    assert(clips[name]);
  for (const dirs of Object.values(clips)) {
    assert.equal(dirs.length, 8);
    for (const frames of dirs) {
      assert(frames.length > 0);
      assert.equal(frames.length, dirs[0].length);
      for (const [x, y, w, h] of frames) {
        assert(
          x >= 0 &&
            y >= 0 &&
            w > 0 &&
            h > 0 &&
            x + w <= png.readUInt32BE(16) &&
            y + h <= png.readUInt32BE(20),
        );
      }
    }
  }
}
fresh();
arrive();
assert.equal(step(buttons(0)).p.action, "evade");
assert.equal(step(buttons(2)).p.action, "light");
fresh();
arrive();
assert.equal(step(buttons(5)).p.action, "parry");
fresh();
const castAt = step({ skill: 1 }).p.actionAt;
step({}, 22);
const blockedCast = step({ skill: 1 });
assert.equal(blockedCast.p.actionAt, castAt);
assert.equal(
  animation(blockedCast.p, 0, blockedCast.f, 0, false, 0, [], 0).name,
  "idle",
);
console.log(
  "PASS 8 directions, sprite atlas bounds, parry, evade cancel and cooldown cues",
);

import { styles, continues } from "../packages/game-data/src/combos";
import { comboProgress } from "../apps/web/src/fighters";
assert.equal(new Set(styles.map((s) => s.signature)).size, 9);
let routes = 0;
for (const [id, style] of styles.entries()) {
  const hero = ["knight", "boxer", "mage", "mage", "knight", "boxer"][id];
  const clips = !hero
    ? null
    : JSON.parse(
        readFileSync(
          new URL(
            "../apps/web/public/fighters/" + hero + ".json",
            import.meta.url,
          ),
          "utf8",
        ),
      );
  for (const [seq, m] of Object.entries(style.moves)) {
    if (clips) {
      for (const dir of clips[m.clip]) assert.equal(dir.length, m.frames);
    } else {
      const weapon = ["Sword", "Cleaver", "Blaster"][id - 6];
      const idx = ["light", "alt", "heavy"].indexOf(m.clip);
      const clip =
        id === 8
          ? ["Shoot", "Burst", "ChargedShot"][idx]
          : "Attack" + (idx + 1);
      const png = readFileSync(
        new URL(
          "../apps/web/public/fighters/ducks/" + weapon + "_" + clip + ".png",
          import.meta.url,
        ),
      );
      assert.equal(png.readUInt32BE(16), 448 * 6);
      assert.equal(png.readUInt32BE(20), 448 * Math.ceil(m.frames / 6));
    }
    m.hits.forEach((tick, i) =>
      assert.equal(
        Math.floor(comboProgress(m, tick) * m.frames),
        m.contact + 3 * i,
      ),
    );
    if (continues(style, seq)) {
      assert(style.moves[seq + "H"] && style.moves[seq + "L"]);
      continue;
    }
    routes++;
    battle =
      id < 6
        ? createSide({ ...normal, bot: 2 }, Math.floor(id / 3))
        : createSide({ ...normal, bot: 2 }, 0, false, true, [
            [6, 7, 8],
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
    let elapsed = seq.startsWith("H") ? 1 : 0;
    for (let j = 1; j <= seq.length; j++) {
      const move = style.moves[seq.slice(0, j)];
      dmg += move.power;
      hits.push(...move.hits.map((h) => h + elapsed));
      elapsed += move.ticks;
    }
    const actual: number[] = [];
    for (let i = 0; i < elapsed; i++) {
      const hp = battle.view().e.hp;
      const v = step(
        i % 2 === 0 && i / 2 < seq.length
          ? buttons(seq[i / 2] === "L" ? 2 : 3)
          : {},
      );
      if (v.e.hp < hp) actual.push(i);
    }
    assert.deepEqual(actual, hits, namesForTest(id, seq));
    assert.equal(battle.view().e.hp, 100 - dmg);
    assert.equal(battle.view().chain, 0);
    assert.equal(battle.view().p.combo, seq);
  }
}
function namesForTest(id: number, seq: string) {
  return "Fighter " + id + " / " + seq;
}
console.log("PASS", routes, "combo routes, contact frames, timing and damage");

// Perfect parry on the first punch interrupts all remaining contacts.
{
  const fight = createDuel();
  fight.step([neutral, { ...neutral, request: 1 }]);
  for (let i = 0; i < 30; i++) fight.step([neutral, neutral]);
  fight.snapshot(1).p.x = 490;
  fight.step([neutral, { ...neutral, heavy: true, lock: true }]);
  assert.equal(fight.snapshot(1).strikes.length, 4);
  for (let i = 1; i <= 26; i++)
    fight.step([{ ...neutral, block: i === 6 }, neutral]);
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
  for (let i = 0; i < 20 && !game.view().impact; i++) advance();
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
    assert.equal(game.view().p.combo, "LLH");
  }
}
fresh();
step({ light: true });
assert.equal(step({}, 3).impact, null);
for (const defense of ["block", "dodge"] as const) {
  const fight = createDuel();
  fight.snapshot(1).p.x = 500;
  fight.step([{ ...neutral, light: true }, neutral]);
  for (let i = 0; i < 3; i++)
    fight.step([neutral, { ...neutral, [defense]: i === 2 }]);
  assert.equal(fight.snapshot(0).impact, null);
  assert.equal(fight.snapshot(1).impact, null);
}
{
  const game = createDuel();
  game.snapshot(1).p.x = 500;
  game.step([{ ...neutral, heavy: true }, neutral]);
  for (let i = 0; i < 9; i++) game.step([neutral, neutral]);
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
  for (let i = 0; i < 22; i++) duel.step([neutral, neutral]);
  assert.equal(duel.snapshot(1).p.hp, 96);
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
