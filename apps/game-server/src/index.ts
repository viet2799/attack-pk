import { Server, Room, type Client } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { createDuel, HitStop } from "@vd/battle-core";
import { neutral, readInput } from "@vd/shared-types";
import { initDB, record } from "@vd/database";
class Arena extends Room {
  maxClients = 2;
  private stop = new HitStop();
  private game = createDuel();
  private commands = [{ ...neutral }, { ...neutral }];
  private seats: Client[] = [];
  private finished = false;
  private lastInput = [0, 0];
  onCreate() {
    this.onMessage("input", (client, value) => {
      const i = this.seats.indexOf(client);
      if (i < 0 || this.finished || this.seats.length < 2) return;
      const prev = this.commands[i],
        cmd = readInput(value);
      // Keep button edges until the next server tick.
      for (const k of ["block", "dodge", "heavy", "light"] as const)
        cmd[k] ||= prev[k];
      if (cmd.request < 0) cmd.request = prev.request;
      cmd.choice ||= prev.choice;
      cmd.skill ||= prev.skill;
      this.commands[i] = cmd;
      this.lastInput[i] = Date.now();
    });
  }
  onJoin(client: Client) {
    this.seats.push(client);
    if (this.seats.length < 2) return;
    this.lock();
    this.setSimulationInterval(() => {
      if (this.finished) return;
      const inputs = this.stop.next(
        this.commands.map((cmd, i) =>
          Date.now() - this.lastInput[i] > 300 ? neutral : cmd,
        ),
      );
      this.commands = this.commands.map((v) => ({
        ...v,
        dodge: false,
        block: false,
        heavy: false,
        light: false,
        skill: 0,
        request: -1,
        choice: 0,
      }));
      if (!inputs) return;
      this.game.step(inputs);
      const v = this.game.snapshot(0);
      this.stop.freeze(v.impact);
      if (v.impact || v.f % 2 === 0 || v.ending)
        this.seats.forEach((c, i) => c.send("snapshot", this.game.snapshot(i)));
      if (v.ending) void this.finish(v.ending === 1 ? 0 : 1, "ko");
    }, 1000 / 60);
  }
  async finish(winner: number, reason: string) {
    if (this.finished) return;
    this.finished = true;
    this.broadcast("result", { winner, reason });
    try {
      await record({
        id: this.roomId,
        winner,
        reason,
        frames: this.game.snapshot(0).f,
      });
    } catch (e) {
      console.error("Match write failed", e);
    }
  }
  async onLeave(client: Client) {
    if (this.seats.length === 2)
      await this.finish(1 - this.seats.indexOf(client), "left");
    else this.seats = [];
  }
}
await initDB();
const server = new Server({ transport: new WebSocketTransport() });
server.define("arena", Arena);
await server.listen(2567, "127.0.0.1");
console.log("Arena listening on 2567");
