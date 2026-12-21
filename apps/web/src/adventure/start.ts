import { bossPortrait } from "../bossSprites";
import { bosses } from "@vd/battle-core";
import { gear, levelInfo } from "./progression";
import { loadForest } from "./forest";
import { neutral } from "@vd/shared-types";
import { legendAt } from "@vd/game-data";
import { actions, stick } from "../controls";
import { controllers } from "../picker";
import { bindings, buttons, label } from "../bindings";
import { loadLegends } from "../fighters";
import { loadAvatars } from "../portraits";
import {
  initial,
  createWorld,
  party,
  readSave,
  storeSave,
  saveKey,
  tour,
} from "./world";
import { makeRenderer } from "./render";

export async function start(status: (s: string) => void) {
  status("Đang vào Làng Tro Tàn…");
  const canvas = document.querySelector("canvas")!,
    menu = document.querySelector<HTMLDialogElement>("#settings")!,
    history = document.querySelector<HTMLDialogElement>("#history")!;
  const dead = menu.querySelector<HTMLInputElement>("input[type=range]")!;
  dead.oninput = () =>
    (menu.querySelector("output")!.textContent = dead.value + "%");
  const dojo = new URLSearchParams(location.search).get("dojo") === "1";
  const s = dojo
    ? { ...initial(), x: 1790, y: 2630, intro: true, met: true }
    : readSave();
  let saved = true;
  const game = createWorld(s, (data) => {
    if (!dojo) saved = storeSave(data);
  });
  if (dojo) {
    for (const e of game.w.enemies) e.hp = 0;
    Object.assign(game.w.enemies[0], {
      x: s.x + 100,
      y: s.y,
      max: 10000,
      hp: 10000,
      face: Math.PI,
    });
    game.w.p.face = 0;
  }
  const victory = new URLSearchParams(location.search).get("victory");
  const region = Number(victory);
  if (victory !== null && s.cleared.includes(region)) {
    const first = new URLSearchParams(location.search).has("first");
    game.w.dialog =
      bosses[region].name +
      " • Chiến thắng|" +
      (first
        ? "+250 EXP  ·  Nhận " +
          gear[4 + region].name +
          "  ·  Cấp " +
          levelInfo(s.xp).level
        : "Đấu lại thành công. Đã nhận thưởng lần đầu.") +
      "|Mở bản đồ → Trang bị để thay đồ cho cả đội.";
    window.history.replaceState(
      null,
      "",
      "?practice=story" + (tour ? "&tour=1" : ""),
    );
  }
  const [art] = await Promise.all([
    loadForest(),
    loadLegends([...party, 3, 11, 19, 20, 30, 10, 16, 22, 31]),
    loadAvatars(party),
  ]);
  const portraits = await Promise.all(
    [...party, ...bosses.map((b) => b.forms[2])].map(async (id, index) => {
      const img = new Image();
      img.src =
        index >= party.length
          ? bossPortrait(index - party.length)
          : "/fighters/vs/" + legendAt(id).asset + ".webp";
      await img.decode().catch(() => {});
      return img;
    }),
  );
  if (tour && new URLSearchParams(location.search).get("panel") === "boss") {
    game.worldMap("toggle");
    game.worldMap("right");
  }
  const g = canvas.getContext("2d")!,
    draw = makeRenderer(g, game, art, portraits.slice(3), dojo);
  const presses: string[] = [];
  const keys = new Set<string>(),
    held = new Set<string>();
  let old: boolean[] = [],
    keyboard = false,
    connected = false,
    leaving = false;
  const pause = () => {
    keys.clear();
    held.clear();
    presses.length = 0;
    if (menu.open) menu.close();
    else {
      game.persist();
      menu.showModal();
    }
  };
  document.querySelector<HTMLButtonElement>("#resume")!.onclick = pause;
  document.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
    if (dojo) {
      location.reload();
      return;
    }
    if (
      confirm(
        tour
          ? "Đặt lại bản chơi thử bốn vùng?"
          : "Chơi lại từ đầu và xóa tiến độ Làng Tro Tàn trên trình duyệt này?",
      )
    ) {
      try {
        localStorage.removeItem(saveKey);
      } catch {
        return;
      }
      leaving = true;
      location.href = "?practice=story" + (tour ? "&tour=1" : "");
    }
  };
  window.addEventListener("pagehide", () => {
    if (!leaving) game.persist();
  });
  window.onblur = () => {
    if (!menu.open && !history.open && !leaving) pause();
  };
  window.onkeydown = (e) => {
    if (e.repeat || history.open) return;
    if (!menu.open && game.w.atlas && e.code === "Escape") {
      game.worldMap("toggle");
      return;
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      e.preventDefault();
      pause();
      return;
    }
    if (menu.open) return;
    if (e.code === "Tab" || e.code === "Space" || e.code.startsWith("Arrow"))
      e.preventDefault();
    keyboard = true;
    if (e.code === bindings.key.light || e.code === bindings.key.heavy) {
      if (presses.length < 6) presses.push(e.code);
    } else keys.add(e.code);
    held.add(e.code);
  };
  window.onkeyup = (e) => held.delete(e.code);
  canvas.onclick = () => {
    keys.add("Enter");
  };
  let time = performance.now(),
    acc = 0,
    elapsed = 0;
  function frame(now: number) {
    acc += Math.min(0.1, (now - time) / 1000);
    time = now;
    const list = controllers();
    const pad = list.find((p) => p.buttons.some((b) => b.pressed)) ?? list[0];
    const ps = /dualshock|dualsense|playstation|054c|wireless controller/i.test(
      pad?.id ?? "",
    );
    const down = (i: number) => !!pad?.buttons[i]?.pressed,
      hit = (i: number) => down(i) && !old[i];
    const [x, y] = stick(pad, 0, +dead.value / 100),
      [rx, ry] = stick(pad, 2, +dead.value / 100);
    if (pad && (x || y || pad.buttons.some((b) => b.pressed))) keyboard = false;
    if (connected && !pad && !menu.open && !history.open) pause();
    connected = !!pad;
    const { key, pad: map } = bindings;
    const [use, run] = [...new Set([1, 7, ...buttons])].filter(
      (i) => !Object.values(map).includes(i),
    );
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      if (!history.open && hit(9)) pause();
      else if (!menu.open && !history.open) {
        if (
          !dojo &&
          (keys.has("Tab") ||
            (keys.has("KeyM") && !Object.values(key).includes("KeyM")) ||
            hit(8))
        )
          game.worldMap("toggle");
        else if (game.w.atlas) {
          if (keys.has("ArrowRight") || hit(15)) game.worldMap("right");
          if (keys.has("ArrowLeft") || hit(14)) game.worldMap("left");
          if (keys.has("ArrowDown") || keys.has("KeyS") || hit(13))
            game.worldMap("next");
          if (keys.has("ArrowUp") || keys.has("KeyW") || hit(12))
            game.worldMap("prev");
          if (keys.has("Enter") || hit(use)) game.worldMap("travel");
        } else {
          elapsed += 1 / 60;
          // Consume one keyboard edge per simulation tick, including duplicate
          // presses delivered before the next animation frame.
          if (presses.length) keys.add(presses.shift()!);
          const cmd = actions(keys, held, down, hit);
          if (cmd.block || cmd.dodge || cmd.request >= 0) presses.length = 0;
          if (dojo) {
            const { w } = game;
            const target = w.enemies[0];
            target.stun = 2;
            if (
              !w.air.stage &&
              !w.combo.path &&
              !w.combo.cast &&
              !w.combo.buffered
            ) {
              s.rage = 100;
              if (cmd.light || cmd.heavy) target.hp = target.max;
              if (Math.hypot(target.x - w.p.x, target.y - w.p.y) > 155)
                Object.assign(target, { x: w.p.x + 100, y: w.p.y });
            }
          }
          game.step({
            ...neutral,
            ...cmd,
            aim: Math.hypot(rx, ry) > 0.55 ? Math.atan2(ry, rx) : null,
            x: x + Number(held.has("KeyD")) - Number(held.has("KeyA")),
            y: y + Number(held.has("KeyS")) - Number(held.has("KeyW")),
            lock: held.has(key.lock) || down(map.lock),
            sprint: held.has("ControlLeft") || down(run),
            use: !dojo && (keys.has("Enter") || hit(use)),
          });
        }
      }
      if (game.w.atlas || menu.open || history.open) presses.length = 0;
      old = pad?.buttons.map((b) => b.pressed) ?? [];
      keys.clear();
    }
    if (game.w.enter) {
      leaving = true;
      game.persist();
      g.fillStyle = "#061624";
      g.fillRect(0, 0, 1280, 720);
      const region = game.w.bossId,
        boss = bosses[region];
      for (const [i, id] of [party[s.slot], boss.forms[2]].entries()) {
        const image = i ? portraits[3 + region] : portraits[s.slot];
        if (image.naturalWidth) g.drawImage(image, i ? 738 : 62, 92, 480, 480);
        g.fillStyle = "#ffdfa4";
        g.font = "bold 34px system-ui";
        g.textAlign = "center";
        g.fillText(i ? boss.name : legendAt(id).name, 302 + i * 676, 633);
      }
      g.font = "italic bold 80px Georgia";
      g.fillText("VS", 640, 360);
      status(boss.name + " • " + boss.tip);
      setTimeout(
        () =>
          (location.href =
            "?practice=boss&region=" + region + (tour ? "&tour=1" : "")),
        1550,
      );
      return;
    }
    draw(
      elapsed,
      !!pad && !keyboard,
      ps,
      pad && !keyboard ? label(use, ps) : "Enter",
      pad && !keyboard ? label(run, ps) : "Ctrl",
      saved,
    );
    requestAnimationFrame(frame);
  }
  status(
    dojo
      ? "Tập combo · J J K / K K J / J J J K K K · 1 / 2 đổi tướng · Tự hồi nộ · Không lưu"
      : (tour ? "Chơi thử 4 vùng • Lưu riêng" : "Vân Đài") +
          "  ·  M / Select · Bản đồ, Boss và trang bị   /   Đi theo mũi tên vàng    ·    P / Start để tạm dừng",
  );
  requestAnimationFrame(frame);
}
