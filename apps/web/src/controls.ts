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
  mouse: boolean,
  down: (i: number) => boolean,
  hit: (i: number) => boolean,
) {
  const rt = down(7),
    lb = down(4),
    mod = rt || lb;
  const binds = ["KeyQ", "KeyU", "KeyO", "KeyZ", "KeyC", "KeyV"];
  const keySkill = binds.findIndex((k) => keys.has(k)) + 1;
  const chord = rt ? [2, 3, 1, 5, 4].findIndex(hit) : -1;
  const skill = keySkill || (chord >= 0 ? chord + 2 : !rt && hit(1) ? 1 : 0);
  const request =
    keys.has("Digit1") || hit(14) || (!rt && lb && hit(2))
      ? 0
      : keys.has("Digit2") || hit(15) || (!rt && lb && hit(3))
        ? 1
        : -1;
  const choice =
    keys.has("KeyJ") || hit(2)
      ? 1
      : keys.has("KeyK") || hit(3)
        ? 2
        : keys.has("KeyI") || hit(1)
          ? 3
          : 0;
  return {
    dodge: keys.has("Space") || hit(0),
    block: keys.has("KeyE") || (!rt && hit(5)),
    swap: keys.has("KeyL") || hit(11),
    shoot: mouse || held.has("KeyH") || keys.has("KeyH"),
    light: keys.has("KeyJ") || (!mod && hit(2)),
    heavy: keys.has("KeyK") || (!mod && hit(3)),
    charging: held.has("KeyK") || (!mod && down(3)),
    skill,
    choice,
    request,
  };
}
