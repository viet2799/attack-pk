import type { Input } from "@vd/shared-types";

export const stopTicks = { spark: 0, rapid: 1, light: 2, heavy: 6, charged: 8 };
export type Weight = keyof typeof stopTicks;
export type Impact = {
  f: number;
  target: number;
  x: number;
  y: number;
  a: number;
  weight: Weight;
  color: string;
};

// The real-time clock pauses both combatants together. Movement stays live at
// resume, while discrete button presses are replayed once, in order.
export class HitStop {
  remaining = 0;
  private queues: Input[][] = [];
  freeze(hit?: Impact | null) {
    if (hit) this.remaining = stopTicks[hit.weight];
  }
  next(inputs: Input[]) {
    const stopped = this.remaining > 0;
    if (stopped) this.remaining--;
    const commands = inputs.map((input, i) => {
      const queue = (this.queues[i] ??= []);
      if (!stopped && !queue.length) return input;
      const defense = input.dodge || input.block || input.request >= 0;
      const attack = input.light || input.heavy || input.skill || input.choice;
      if (defense || attack || (input.shoot && !queue.at(-1)?.shoot)) {
        if (defense) queue.length = 0;
        if (queue.length < 4) queue.push(input);
      }
      const edge = stopped ? undefined : queue.shift();
      return edge
        ? { ...edge, charging: input.charging, lock: input.lock }
        : input;
    });
    return stopped ? null : commands;
  }
}
