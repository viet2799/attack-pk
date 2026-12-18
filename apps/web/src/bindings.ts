export const commands = {
  light: "Đánh nhẹ",
  heavy: "Đánh nặng",
  dodge: "Né / đuổi theo",
  block: "Đỡ",
  first: "Đồng đội 1",
  second: "Đồng đội 2",
  lock: "Giữ khóa",
  swap: "Bật/tắt khóa",
};
export type Command = keyof typeof commands;
export const commandList = Object.keys(commands) as Command[];
export type Bindings = {
  pad: Record<Command, number>;
  key: Record<Command, string>;
};
export const defaults: Bindings = {
  pad: {
    light: 2,
    heavy: 3,
    dodge: 0,
    block: 5,
    first: 14,
    second: 15,
    lock: 6,
    swap: 11,
  },
  key: {
    light: "KeyJ",
    heavy: "KeyK",
    dodge: "Space",
    block: "KeyE",
    first: "Digit1",
    second: "Digit2",
    lock: "ShiftLeft",
    swap: "KeyL",
  },
};
const xbox = [
  "A",
  "B",
  "X",
  "Y",
  "LB",
  "RB",
  "LT",
  "RT",
  "",
  "",
  "L3",
  "R3",
  "↑",
  "↓",
  "←",
  "→",
];
const sony = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", ...xbox.slice(8)];
export const buttons = xbox.flatMap((label, i) => (label ? [i] : []));
export const codes = [
  "Space",
  "ShiftLeft",
  ..."BCEGHIJKLMNOQTUVXYZ".split("").map((k) => "Key" + k),
  ...Array.from("1234567890", (i) => "Digit" + i),
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
];
export function label(code: string | number, ps = false) {
  if (typeof code === "number") return (ps ? sony : xbox)[code];
  return code
    .replace(/^(Key|Digit)/, "")
    .replace("ShiftLeft", "Shift")
    .replace("ArrowUp", "↑")
    .replace("ArrowDown", "↓")
    .replace("ArrowRight", "→")
    .replace("ArrowLeft", "←");
}
export function rebind<T extends string | number>(
  map: Record<Command, T>,
  cmd: Command,
  value: T,
) {
  const other = commandList.find((k) => map[k] === value);
  return { ...map, ...(other ? { [other]: map[cmd] } : {}), [cmd]: value };
}
const storageKey = "vandai.controls.v1";
function load(): Bindings {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      commandList.every(
        (k) => buttons.includes(saved.pad[k]) && codes.includes(saved.key[k]),
      ) &&
      ["key", "pad"].every(
        (type) =>
          new Set(commandList.map((k) => saved[type][k])).size ===
          commandList.length,
      )
    )
      return saved;
  } catch {}
  return defaults;
}
export let bindings = load();
export function saveBindings(next: Bindings) {
  bindings = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
export function labels(gamepad: boolean, ps = false) {
  const result = {} as Record<Command, string>;
  for (const k of commandList)
    result[k] = label(gamepad ? bindings.pad[k] : bindings.key[k], ps);
  return result;
}
