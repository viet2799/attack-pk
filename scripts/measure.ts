import { createBotMatch, createSide, normal } from "@vd/battle-core";
import { neutral } from "@vd/shared-types";
for (const mode of ["normal", "hard", "expert"]) {
  for (const player of ["idle", "spam", "strafe"]) {
    let wins = 0,
      dmg = 0,
      received = 0,
      duration = 0,
      evades = 0,
      blocks = 0,
      switches = 0,
      perfect = 0;
    for (let seed = 1; seed <= 8; seed++) {
      let k = seed * 197;
      const random = () => (k = (k * 16807) % 2147483647) / 2147483647;
      const game =
        mode === "normal"
          ? createSide({ ...normal })
          : createBotMatch({ ...normal }, 0, mode === "expert", random);
      let v = game.view();
      for (let i = 0; i < 3600 && !v.ending; i++) {
        const prev = v;
        game.advance({
          ...neutral,
          lock: true,
          shoot: player !== "idle",
          x: player === "strafe" ? Math.sign(Math.sin(i / 55)) : 0,
        });
        v = game.view();
        evades += Number(v.f === v.e.evadeStart);
        perfect += Number(v.f === v.e.perfectAt);
        blocks += Number(v.enemyGuard && !prev.enemyGuard);
        switches += Number(v.foe !== prev.foe);
      }
      wins += Number(v.ending === -1);
      duration += v.f / 60;
      dmg += 300 - v.team.reduce((x, y) => x + y);
      received += 300 - v.rivals.reduce((x, y) => x + y);
    }
    console.log(mode, player, {
      wins,
      dmg: dmg / 8,
      received: received / 8,
      duration: duration / 8,
      evades,
      perfect,
      blocks,
      switches,
    });
  }
}
