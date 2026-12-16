import assert from "node:assert/strict";
import { Client } from "colyseus.js";
import type { Snapshot } from "@vd/battle-core";
import { neutral } from "@vd/shared-types";
import { setTimeout as sleep } from "node:timers/promises";
const url = "ws://127.0.0.1:2567";
const a = await new Client(url).create("arena");
const b = await new Client(url).joinById(a.roomId);
let left: Snapshot | undefined, right: Snapshot | undefined;
a.onMessage("snapshot", (s: Snapshot) => (left = s));
b.onMessage("snapshot", (s: Snapshot) => (right = s));
a.onMessage("result", () => {});
b.onMessage("result", () => {});
async function wait(check: () => boolean) {
  for (let i = 0; i < 350; i++) {
    if (check()) return;
    await sleep(100);
  }
  throw Error("Room timeout");
}
let timer: ReturnType<typeof setInterval> | undefined;
try {
  await wait(() => !!left && !!right);
  assert.equal(left!.side, 0);
  assert.equal(right!.side, 1);
  b.send("input", { ...neutral, request: 0 });
  await wait(() => left?.foe === 1 && right?.slot === 1);
  a.send("input", { ...neutral, light: true, lock: true });
  await wait(() => left?.chain === 1 && (right?.f ?? 0) > 34);
  b.send("input", { ...neutral, skill: 5 });
  await wait(() => !!right?.shield && !!left?.enemyShield);
  a.send("input", { ...neutral, skill: 1, lock: true });
  await wait(() => !!left?.cooldowns[0]);
  timer = setInterval(
    () => a.send("input", { ...neutral, shoot: true, lock: true }),
    70,
  );
  await wait(() => left?.ending === 1 && right?.ending === -1);
  assert.deepEqual(left!.rivals, [0, 0, 0]);
  let saved = false;
  for (let i = 0; i < 40 && !saved; i++) {
    await sleep(150);
    const rows = (await (
      await fetch("http://127.0.0.1:3010/api/matches")
    ).json()) as { id: string; winner: number; reason: string }[];
    saved = rows.some(
      (r) => r.id === a.roomId && r.winner === 0 && r.reason === "ko",
    );
  }
  assert(saved, "Missing result for " + a.roomId);
  console.log("PASS", a.roomId, "team switch, 3 KO, result and database");
} finally {
  clearInterval(timer);
  await Promise.all([a.leave(), b.leave()]);
}
