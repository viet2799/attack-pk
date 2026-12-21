import {
  dashCancel,
  skillCost,
  ultimateCost,
  comboStep,
  confirmedRoute,
  endingDecision,
  skillTiming,
  ultimateTiming,
} from "@vd/battle-core";
import { finishers, finishRoutes, styles } from "@vd/game-data";

export function ending(id: number, path: string) {
  const k = styles[id].moves[path]?.skill;
  if (!k) return;
  const ultimate = finishRoutes.includes(path);
  const art = finishers[id];
  const timing = ultimate ? ultimateTiming(id) : skillTiming(k);
  return {
    ...timing,
    path,
    ultimate,
    cost: ultimate ? ultimateCost : skillCost,
    name: ultimate ? art.name : k.name,
    shape: ultimate ? art.shape : k.shape,
    range: ultimate ? art.range : k.range,
    power: ultimate ? 30 : k.power,
    travel: ultimate ? art.travel : k.kind === "dash" ? k.range : 0,
    drain: ultimate ? art.effect === "drain" : k.drain,
    stagger: ultimate ? 32 : k.stagger,
    push: ultimate ? 54 : k.push,
    skill: k,
  };
}
export type Cast = NonNullable<ReturnType<typeof ending>>;

// Keep a separate confirmation for each press. Projectiles from a previous
// chain may still hit, but must never unlock a skill in the new one.
export function createCombo() {
  let contacts: { hit: boolean; inFlight: number }[] = [];
  let queued = "",
    deadline = 0;
  const state = {
    get buffered() {
      return queued;
    },
    path: "",
    age: 0,
    cast: undefined as Cast | undefined,
    confirmed: false,
    route: "",
    label: "",
    until: 0,
  };
  function clear() {
    contacts = [];
    queued = "";
    deadline = 0;
    state.path = "";
    state.age = 0;
    state.cast = undefined;
    state.confirmed = false;
  }
  function queue(key: string, id: number) {
    // Allow one restart. Additional buffered inputs must extend a legal route.
    if (!queued || styles[id].moves[state.path + queued + key]) queued += key;
  }
  function projectile() {
    const press = contacts.at(-1)!;
    press.inFlight++;
    return (hit: boolean) => {
      press.inFlight--;
      press.hit ||= hit;
      return hit && contacts.at(-1) === press;
    };
  }
  function confirm() {
    contacts.at(-1)!.hit = true;
  }
  function cancel(id: number, f: number) {
    const m = styles[id].moves[state.path];
    if (
      !m ||
      !deadline ||
      state.age >= m.ticks ||
      !contacts.at(-1)?.hit ||
      finishRoutes.includes(state.path)
    )
      return false;
    contacts = contacts.map(() => ({ hit: false, inFlight: 0 }));
    queued = "";
    state.confirmed = false;
    state.age = m.ticks;
    deadline = f + dashCancel.window;
    state.label = "Dash Cancel";
    state.until = f + 24;
    return true;
  }
  function tick(
    id: number,
    f: number,
    spend: (cost: number) => boolean,
    launching = false,
  ) {
    if (state.cast) {
      if (++state.age < state.cast.duration) return;
      state.cast = undefined;
      state.age = 0;
    }
    const path = state.path;
    if (path) {
      const m = styles[id].moves[path];
      state.age++;
      const last = contacts.at(-1)!;
      state.confirmed = last.hit;
      if (state.age < m.ticks || (launching && !queued)) return;
      const ready = ending(id, path);
      const branch = f < deadline ? path : "";
      const decision = endingDecision(
        id,
        branch,
        queued[0],
        state.age - m.ticks,
      );
      if (ready && decision !== "extend") {
        // At range, the last projectile can land after the animation has ended.
        if (!last.hit && last.inFlight && !queued) return;
        const clean =
          !ready.ultimate ||
          contacts.every(
            (press, i) =>
              press.hit &&
              confirmedRoute(path.slice(0, i), path.slice(0, i + 1), path[i]),
          );
        if (last.hit && clean) {
          if (decision === "wait") return;
          if (spend(ready.cost)) {
            clear();
            state.cast = ready;
            state.route = path;
            state.label = ready.name;
            state.until = f + 65;
            return;
          }
          const next = queued;
          clear();
          queued = next;
        }
      }
      if (!queued) {
        if (f >= deadline) clear();
        return;
      }
    }
    if (!queued) return;
    const key = queued[0];
    queued = queued.slice(1);
    const step = comboStep(id, f < deadline ? state.path : "", key);
    if (step.sequence.length === 1) contacts = [];
    contacts.push({ hit: false, inFlight: 0 });
    state.path = state.route = step.sequence;
    state.label = step.move.name;
    state.until = f + 49;
    state.age = 0;
    state.confirmed = false;
    deadline = step.window
      ? f + Math.max(step.window, step.move.ticks + 15)
      : 0;
    return step.move;
  }
  return {
    state,
    clear,
    queue,
    tick,
    confirm,
    projectile,
    cancel,
    buffered: () => !!queued,
  };
}
