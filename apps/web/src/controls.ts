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
  const light = keys.has("KeyJ") || hit(2),
    heavy = keys.has("KeyK") || hit(3);
  return {
    light,
    heavy,
    charging: held.has("KeyK") || down(3),
    dodge: keys.has("Space") || hit(0),
    block: keys.has("KeyE") || hit(5),
    swap: keys.has("KeyL") || hit(11),
    request:
      keys.has("Digit1") || hit(14)
        ? 0
        : keys.has("Digit2") || hit(15)
          ? 1
          : -1,
    choice: heavy ? 2 : light ? 1 : 0,
  };
}
