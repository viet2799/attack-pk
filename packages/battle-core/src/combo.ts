import {
  comboWindow,
  continues,
  finishRoutes,
  finishers,
  poseFor,
  styles,
  type ComboSkill,
} from "@vd/game-data";

export function comboStep(
  id: number,
  path: string,
  key: string,
  charged = false,
) {
  const style = styles[id];
  const sequence = style.moves[path + key] ? path + key : key;
  const move = style.moves[sequence];
  const finish = charged || !continues(style, sequence);
  return {
    sequence,
    move,
    finish,
    window: finish ? 0 : Math.max(comboWindow, move.ticks + 9),
  };
}
export function confirmedRoute(
  previous: string,
  sequence: string,
  key: string,
) {
  return (
    sequence === previous + key &&
    finishRoutes.some((route) => route.startsWith(sequence))
  );
}
// A mixed sequence may be either a full skill or a prefix of a longer one.
export function endingDecision(
  id: number,
  path: string,
  key: string | undefined,
  afterRecovery: number,
) {
  if (key && path && styles[id].moves[path + key]) return "extend";
  return !path || key || afterRecovery >= 8 ? "cast" : "wait";
}
export function skillTiming(k: ComboSkill) {
  const impact = Math.max(k.kind === "dash" ? 9 : 4, k.cue.contact + 2);
  const beats = [0, ...k.echoes];
  const duration =
    impact + Math.max(k.cue.frames - k.cue.contact, beats.at(-1)! + 5);
  return { impact, beats, duration, cue: k.cue };
}
export function ultimateTiming(id: number) {
  const art = finishers[id],
    beats = [0, ...art.follow];
  return {
    impact: art.impact,
    beats,
    duration: art.impact + beats[beats.length - 1] + 15,
    cue: poseFor(id, 3),
  };
}

export const skillCost = 25,
  ultimateCost = 50;
export const fullRage = () => ({ rage: 100, regenDelay: 0 });
type Meter = ReturnType<typeof fullRage>;
export function spendRage(meter: Meter, cost: number) {
  if (meter.rage < cost) return false;
  meter.rage -= cost;
  meter.regenDelay = 120;
  return true;
}
export function recoverRage(meter: Meter, tick: number) {
  if (meter.regenDelay > 0) meter.regenDelay--;
  else if (tick % 6 === 0 && meter.rage < 100) meter.rage++;
}
