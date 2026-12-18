import { bindings } from "./bindings";
export function stick(
  pad: Pick<Gamepad, "axes"> | undefined,
  i: number,
  deadZone: number,
) {
  let x = pad?.axes[i] || 0,
    y = pad?.axes[i + 1] || 0,
    r = Math.hypot(x, y),
    d = deadZone,
    f = r > d ? Math.min(1, (r - d) / (1 - d)) / r : 0;
  return [x * f, y * f];
}

export function actions(
  keys: Set<string>,
  held: Set<string>,
  down: (i: number) => boolean,
  hit: (i: number) => boolean,
) {
  const { key, pad } = bindings;
  const light = keys.has(key.light) || hit(pad.light),
    heavy = keys.has(key.heavy) || hit(pad.heavy);
  return {
    light,
    heavy,
    charging: held.has(key.heavy) || down(pad.heavy),
    dodge: keys.has(key.dodge) || hit(pad.dodge),
    block: keys.has(key.block) || hit(pad.block),
    swap: keys.has(key.swap) || hit(pad.swap),
    request:
      keys.has(key.first) || hit(pad.first)
        ? 0
        : keys.has(key.second) || hit(pad.second)
          ? 1
          : -1,
    choice: heavy ? 2 : light ? 1 : 0,
  };
}
