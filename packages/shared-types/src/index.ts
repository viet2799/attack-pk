export const neutral = {
  x: 0,
  y: 0,
  aim: null as number | null,
  lock: false,
  orbit: true,
  dodge: false,
  block: false,
  shoot: false,
  heavy: false,
  light: false,
  charging: false,
  skill: 0,
  choice: 0,
  request: -1,
};
export type Input = typeof neutral;
export function readInput(value: unknown): Input {
  const cmd = { ...neutral };
  if (!value || typeof value !== "object") return cmd;
  const v = value as Record<string, unknown>;
  for (const k of [
    "lock",
    "orbit",
    "dodge",
    "block",
    "shoot",
    "heavy",
    "light",
    "charging",
  ] as const)
    cmd[k] = v[k] === true;
  for (const k of ["x", "y", "aim"] as const) {
    const n = v[k];
    if (typeof n === "number" && Number.isFinite(n))
      cmd[k] = k === "aim" ? n : Math.max(-1, Math.min(1, n));
  }
  if (
    typeof v.skill === "number" &&
    Number.isInteger(v.skill) &&
    v.skill >= 1 &&
    v.skill <= 6
  )
    cmd.skill = v.skill;
  if (v.request === 0 || v.request === 1) cmd.request = v.request;
  if (v.choice === 1 || v.choice === 2 || v.choice === 3) cmd.choice = v.choice;
  return cmd;
}
