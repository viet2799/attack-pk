import type { createDuel } from "@vd/battle-core";
import { styles } from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";

export const comboLessons = ["air", "cancel", "switch"] as const;
type Snapshot = ReturnType<ReturnType<typeof createDuel>["snapshot"]>;
const air = ["light", "light", "heavy", "dodge", "light", "heavy"] as const;
const routes = {
  air,
  cancel: ["light", "dodge", "light"],
  switch: [...air, "tag", "heavy"],
} as const;
const hints = [
  "Mở đầu bằng đòn nhẹ",
  "Nối đòn nhẹ",
  "Đánh nặng để hất tung",
  "Đuổi theo trên không",
  "Đánh nhẹ trên không",
  "Đánh nặng trên không",
  "Chọn một đồng đội",
  "Đập đối thủ xuống",
];
const cancelHints = [
  "Đánh nhẹ trúng đối thủ",
  "Lướt để hủy thu đòn",
  "Nối đòn nhẹ ngay sau khi lướt",
];

export function comboGuide(id: (typeof comboLessons)[number]) {
  const route = routes[id],
    cancel = id === "cancel";
  let index = 0,
    opened = -1,
    lastInput = 0;
  function progress(s: Snapshot) {
    const { p, f, chainEnd, canDashCancel, strikes } = s;
    const hint = (cancel ? cancelHints : hints)[index] ?? "Chờ đòn kết thúc";
    let end = Infinity,
      wait = "";
    if (index === route.length) wait = "Chờ đòn trúng";
    else if (index === 0)
      end = Infinity; // Let the player start at any time.
    else if (cancel && index === 1) {
      if (!canDashCancel) wait = "Chờ đòn nhẹ trúng";
      else end = p.actionAt + styles[s.roster[s.slot]].moves.L.ticks;
    } else if (cancel || index <= 2) {
      const path = cancel ? "L" : index === 1 ? "L" : "LL";
      if (!cancel && p.combo !== path) wait = "Chờ đòn nhẹ thứ hai";
      else end = chainEnd - 1;
    } else {
      const stage = ["", "", "", "launch", "chase", "light", "relay", "tag"][
        index
      ];
      const pending = strikes.find((h) => h.air && !h.spent);
      if (p.air === stage) end = p.airUntil - 1;
      else if (
        (index === 5 && pending?.air === "light") ||
        (index === 6 && pending?.air === "heavy")
      ) {
        // Both aerial inputs can be buffered before the previous impact.
        end = pending.impact + (index === 5 ? 27 : 26) - 1;
      } else
        wait =
          index === 3
            ? "Chờ hất tung"
            : index === 7
              ? "Chờ đồng đội vào sân"
              : "Chờ đòn trước";
    }
    return { route, index, hint, wait, end, opened, remaining: end - f };
  }
  function read(
    s: Snapshot,
    i: Input,
    finish: (msg: string, pass?: boolean) => void,
  ) {
    const g = progress(s);
    const keys = [
      i.light && "light",
      i.heavy && "heavy",
      i.dodge && "dodge",
      i.request >= 0 && "tag",
      i.block && "block",
    ].filter(Boolean);
    if (!keys.length || index === route.length) return neutral;
    if (keys.length !== 1 || keys[0] !== route[index])
      finish("Sai nút · " + g.hint);
    else if (g.wait) finish("Quá sớm · " + g.wait);
    else {
      lastInput = s.f + 1;
      index++;
      opened = -1;
      return {
        ...neutral,
        light: i.light,
        heavy: i.heavy,
        dodge: i.dodge,
        request: i.request,
        lock: true,
      };
    }
    return neutral;
  }
  function check(s: Snapshot, finish: (msg: string, pass?: boolean) => void) {
    const g = progress(s);
    if (index === route.length) {
      const success = cancel
        ? s.p.combo === "LL" && s.p.cancelAt > 0 && s.impact?.f === s.f
        : id === "air"
          ? s.p.air === "relay"
          : s.slot !== 0 && s.e.slamAt === s.f;
      if (success) return finish("Nối đòn thành công", true);
    }
    if (!g.wait && opened < 0) opened = s.f;
    if (
      index &&
      ((g.wait && opened >= 0) || g.remaining <= 0 || s.f - lastInput > 110)
    )
      finish("Quá muộn · " + g.hint);
  }
  return { progress, read, check };
}
