import { comboFx } from "./comboFx";
import { transformation } from "./transformation";
import { loadMonster, bossPose, type Monster } from "./bossSprites";
import { bossArt, BossImpacts } from "./bossFx";
let monster: Monster | undefined;
import { bosses, bossPhases } from "@vd/battle-core";
import { stats, reward, requirement } from "./adventure/progression";
import { party, readSave, storeSave, tour } from "./adventure/world";
const chosen = Number(new URLSearchParams(location.search).get("region"));
const region = Number.isInteger(chosen) && bosses[chosen] ? chosen : 0;
const encounter = bosses[region];
const boss = new URLSearchParams(location.search).get("practice") === "boss";
import { bindings, labels } from "./bindings";
import { comboLessons } from "./comboGuide";
import { lessons, titles, createLesson } from "./lessons";
import { airLessons, createAirDrill } from "./airDrill";
import { drawAvatar, loadAvatars } from "./portraits";
import { atmosphere, loadArena } from "./environment";
import { Knockouts, lightning, drawArt } from "./finish";
import { controllers, type Match } from "./picker";
import { ImpactFX } from "./impact";
import { animation, drawFighter, loadLegends } from "./fighters";
import { record, renderFrame, sample, type Pose } from "./motion";
import { stick, actions } from "./controls";
import {
  arenas,
  fire,
  comboWindow,
  finishRoutes,
  styles,
  notation,
  ice,
  gold,
  ivory,
  ink,
  names,
  colors,
  bench,
  Y,
  S,
} from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";
import {
  HitStop,
  stopTicks,
  difficulties,
  FOCUS_TICKS,
  PERFECT_TICKS,
  EARLY_TICKS,
  createBotMatch,
  createDuel,
  createSide,
  normal,
  type Snapshot,
} from "@vd/battle-core";
import { initStage } from "./stage";
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const canvas = $<HTMLCanvasElement>("#arena"),
  ctx = canvas.getContext("2d")!,
  menu = $<HTMLDialogElement>("dialog");
const bg = document.createElement("canvas");
bg.width = 640;
bg.height = 360;
let g = bg.getContext("2d")!,
  seed = 49;
const { sin, cos, PI, hypot, atan2, floor, round, min, max, abs } = Math,
  T = PI * 2;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function rect(x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(round(x), round(y), round(w), round(h));
}
function poly(c: string, ...a: number[]) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < a.length; i += 2) g.lineTo(round(a[i]), round(a[i + 1]));
  g.closePath();
  g.fill();
}
function oval(x: number, y: number, w: number, h: number, c: string, line = 0) {
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, T);
  if (line) {
    g.lineWidth = line;
    g.strokeStyle = c;
    g.stroke();
  } else {
    g.fillStyle = c;
    g.fill();
  }
}
function glow(x: number, y: number, r: number, c: string) {
  let a = g.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, c);
  a.addColorStop(1, c.slice(0, 7) + "00");
  g.fillStyle = a;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function landscape() {
  let sky = g.createLinearGradient(0, 0, 0, 360);
  [
    "#243459",
    "#b26983",
    "#ffb579",
    "#76849b",
    "#315878",
    "#173a54",
    "#0e2538",
  ].forEach((c, i) => sky.addColorStop(i / 6, c));
  g.fillStyle = sky;
  g.fillRect(0, 0, 640, 360);
  glow(320, 67, 98, "#ffbb64bb");
  oval(320, 65, 26, 26, "#ffdf9b");
  for (let i = 0; i < 100; i++)
    rect(rnd() * 640, rnd() * 95, 5 + rnd() * 60, 1 + rnd() * 2, "#ffd3a335");
  for (let j = 0; j < 4; j++) {
    let y = 0;
    for (let x = 0; x < 640; x += 2) {
      y = y * 0.86 + (rnd() - 0.5) * 6;
      let v =
        93 +
        j * 26 +
        sin(x * 0.041 + j * 5) * 12 +
        sin(x * 0.013 + j) * 14 +
        y -
        abs(x - 320) * 0.14;
      rect(x, v, 2, 360 - v, ["#9b6177", "#735775", "#485578", "#26445c"][j]);
    }
  }
  function pine(x: number, y: number, h: number, c: string) {
    rect(x - 1, y - h, 3, h, c);
    for (let i = 1; i <= 6; i++) {
      let w = h * (0.05 + i * 0.026),
        z = y - h + i * h * 0.14;
      poly(
        c,
        x,
        z - h * 0.26,
        x - w,
        z,
        x - w * 0.45,
        z - 2,
        x - w * 0.64,
        z + 2,
        x + w,
        z,
      );
    }
  }
  for (let i = 0; i < 210; i++) {
    let x = rnd() * 640;
    pine(x, 159 - abs(320 - x) * 0.12 + rnd() * 28, 12 + rnd() * 53, "#203e54");
  }
  function rock(x: number, y: number, w: number, h: number) {
    for (let i = 0; i < w; ) {
      let s = 3 + rnd() * 10;
      rect(
        x + i,
        y + rnd() * 3,
        s,
        h,
        ["#102a3b", "#183347", "#244457", "#22384c"][floor(rnd() * 4)],
      );
      i += s - 0.25;
    }
    rect(x, y, w, 6, "#346064");
    rect(x, y, w, 2, "#82a276");
  }
  for (let x of [0, 525]) {
    rock(x, 133, 115, 230);
    for (let i = 0; i < 35; i++) {
      let u = x + 32 + rnd() * 46;
      rect(
        u,
        134,
        2 + rnd() * 5,
        226,
        ["#529ba4", "#438399", "#78c3be", "#326382"][i % 4],
      );
    }
  }
  for (let i = 0; i < 75; i++) {
    let x = rnd() * 640;
    if (abs(x - 320) > 250)
      pine(x, 184 + rnd() * 67, 50 + rnd() * 110, "#112d40");
  }
  for (let x = 52; x < 588; x += 5) {
    let d = Math.sqrt(max(0, 1 - ((x - 320) / 268) ** 2));
    rock(x, 189 + 119 * d, 6, 115);
  }
  for (let [r, h, y, c] of [
    [271, 126, 192, "#0e2939"],
    [271, 126, 189, "#40635d"],
    [267, 124, 188, "#b3a974"],
    [265, 122, 188, "#334e50"],
    [259, 119, 188, "#618079"],
  ] as const)
    oval(320, y, r, h, c);
  g.save();
  g.clip();
  for (let i = -14; i < 15; i++)
    for (let j = -14; j < 15; j++) {
      let x = 320 + (i - j) * 26,
        y = 188 + (i + j) * 13;
      poly(
        ["#547473", "#587b76", "#61817a", "#62817c", "#597777"][
          floor(rnd() * 5)
        ],
        x - 26,
        y,
        x,
        y - 13,
        x + 26,
        y,
        x,
        y + 13,
      );
      poly("#243f4838", x - 26, y, x, y + 12, x + 26, y, x, y + 13);
    }
  for (let i = 0; i < 2600; i++)
    rect(
      rnd() * 540 + 50,
      68 + rnd() * 240,
      1 + rnd() * 4,
      1,
      rnd() < 0.5 ? "#e4dfa119" : "#0d39402b",
    );
  for (let r of [253, 249, 221, 82, 76, 29])
    oval(320, 188, r, r * 0.46, "#d5c88b88", r == 249 ? 2 : 1);
  for (let i = 0; i < 32; i++) {
    let a = (T * i) / 32;
    g.save();
    g.translate(320, 188);
    g.scale(1, 0.46);
    g.rotate(a);
    let s = i % 4 ? 5 : 13;
    poly("#e4d28eab", 235 - s, 0, 235, -5, 235 + s, 0, 235, 5);
    g.restore();
  }
  for (let i = 0; i < 8; i++) {
    g.save();
    g.translate(320, 188);
    g.scale(1, 0.46);
    g.rotate((T * i) / 8);
    poly(
      "#e5cf8790",
      16,
      -2,
      39,
      -11,
      i % 2 ? 54 : 73,
      0,
      39,
      11,
      16,
      2,
      40,
      6,
      51,
      0,
      40,
      -6,
    );
    g.restore();
  }
  oval(320, 188, 10, 5, "#f1da98ae");
  g.restore();
  for (let i = 0; i < 1050; i++) {
    let a = rnd() * T,
      r = 259 + rnd() * 19,
      x = 320 + cos(a) * r,
      y = 188 + sin(a) * r * 0.46;
    if (abs(cos(a * 4)) < 0.46) continue;
    rect(
      x,
      y,
      2 + rnd() * 5,
      1 + rnd() * 3,
      ["#214b49", "#36645a", "#6f925c", "#94aa62", "#e0a664"][floor(rnd() * 4)],
    );
  }
  for (let x of [23, 617, 77, 563, 146, 494, 209, 431]) {
    let y = x === 23 || x === 617 ? 245 : x === 77 || x === 563 ? 317 : 104;
    if (x === 209 || x === 431) y = 79;
    rect(x - 10, y - 6, 20, 7, ink);
    rect(x - 6, y - 28, 12, 23, "#203442");
    rect(x - 4, y - 26, 5, 19, "#536064");
    rect(x - 9, y - 32, 18, 6, ink);
    rect(x - 6, y - 47, 12, 15, "#fb8146");
    rect(x - 4, y - 47, 8, 13, "#ffdf80");
    poly(
      ink,
      x - 14,
      y - 46,
      x - 5,
      y - 52,
      x,
      y - 58,
      x + 5,
      y - 52,
      x + 14,
      y - 46,
    );
    rect(x - 13, y - 47, 26, 2, "#896452");
    glow(x, y - 40, 29, "#ff9e3d99");
  }
  for (let i = 0; i < 90; i++) {
    let x = rnd() * 640;
    pine(
      x,
      390,
      42 + rnd() * 40 + max(0, abs(x - 320) - 180) * 0.87,
      i % 2 ? "#091e2d" : "#0f2a38",
    );
  }
}
landscape();
g = ctx;
g.imageSmoothingEnabled = false;
function creature(
  x: number,
  y: number,
  a: number,
  water: boolean,
  step: number,
  time: number,
  size = 3,
  id = 0,
) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  let h = cos(a) * 6,
    v = sin(a) * 4,
    b = sin(time * 3.6) * 0.72 + step * step * 1.75;
  if (h < 0) {
    g.scale(-1, 1);
    h = -h;
  }
  let dark = water ? "#244489" : "#a93342",
    mid = water ? "#218bb0" : "#ed5535",
    light = water ? "#49e5d6" : "#ff9b37",
    hi = water ? "#dbffed" : "#ffe595",
    edge = "#162338";
  if (id === 1)
    [dark, mid, light, hi] = ["#95522a", "#d08b32", "#ffe343", "#fffacf"];
  if (id === 2)
    [dark, mid, light, hi] = ["#12585c", "#25a262", "#91e868", "#feffc0"];
  if (id === 4)
    [dark, mid, light, hi] = ["#673e53", "#b85a43", "#ffae6c", "#ffe3bb"];
  if (id === 5)
    [dark, mid, light, hi] = ["#45336b", "#894bc0", "#e49aff", "#ffe2fd"];
  function gem(x: number, y: number, w: number, z: number, c: string) {
    poly(edge, x - w - 1, y, x - 1, y - z - 2, x + w + 1, y, x, y + 3);
    poly(c, x - w, y, x - 1, y - z, x + w, y, x, y + 2);
    poly(hi, x - w, y, x - 1, y - z, x, y - 2);
  }
  function head() {
    g.save();
    g.translate(h * 1.45, -20 + v + b);
    for (let k of [-1, 1]) {
      let u = k * 7 - h * 0.45;
      poly(edge, u - 5, -4, u - 3 + k * 4, -16, u + 5, -5, u + 4, 0);
      poly(
        water ? light : mid,
        u - 4,
        -4,
        u - 2 + k * 4,
        -13,
        u + 4,
        -4,
        u + 2,
        0,
      );
      poly(water ? hi : dark, u - 2, -4, u - 1 + k * 3, -10, u + 2, -4);
    }
    poly(
      edge,
      -11,
      -6,
      -6,
      -10,
      5,
      -10,
      10,
      -6,
      11,
      0,
      13,
      3,
      9,
      3,
      10,
      6,
      3,
      9,
      -5,
      9,
      -11,
      6,
      -10,
      4,
      -14,
      3,
      -10,
      -1,
    );
    poly(
      mid,
      -10,
      -5,
      -5,
      -9,
      5,
      -9,
      9,
      -5,
      10,
      1,
      11,
      2,
      7,
      2,
      9,
      5,
      3,
      8,
      -5,
      8,
      -9,
      5,
      -8,
      3,
      -12,
      2,
      -9,
      -1,
    );
    poly(
      light,
      -9,
      -5,
      -4,
      -9,
      4,
      -9,
      8,
      -5,
      8,
      -2,
      4,
      -4,
      0,
      0,
      -5,
      -4,
      -9,
      -2,
    );
    if (water) gem(0, -6, 4, 10, light);
    else poly(hi, -5, -6, 1, -8, -2, -12, 5, -9, 4, -5, 0, -1);
    if (v >= 0 || h >= 4) {
      let f = h * 0.74;
      poly(hi, -9, 2, f, 4, 9, 1, 8, 5, f, 8, -5, 6);
      for (let k of [-1, 1]) {
        let x = round(f + k * 5);
        if (x > 8) continue;
        rect(x - 2, -2, 4, 5, edge);
        rect(x - 1, -1, 2, 3, water ? "#ffe453" : "#6fffe9");
        rect(x - 1, -2, 2, 2, "#fff");
        rect(x - 2, -3, 4, 1, edge);
      }
      rect(f + 1, 4, 3, 2, edge);
    }
    g.restore();
  }
  function body() {
    for (let k of [-1, 1]) {
      let u = k * 7 - h * 0.6,
        l = step * k * 3;
      g.save();
      g.translate(step * k * 1.3, l);
      rect(u - 3, -9, 7, 9, edge);
      rect(u - 2, -9, 5, 8, dark);
      rect(u, -4, 4, 3, hi);
      g.restore();
    }
    oval(-h * 0.45, -11 + b, 12, 9, edge);
    oval(-h * 0.45, -11 + b, 11, 8, mid);
    if (water) {
      for (let j = -1; j <= 1; j++)
        gem(-h + j * 6, -12 + b, 5, j ? 8 : 12, light);
    } else
      poly(
        hi,
        -10,
        -13 + b,
        8,
        -14 + b,
        9,
        -8 + b,
        4,
        -5 + b,
        4,
        -7 + b,
        -2,
        -4 + b,
        -7,
        -7 + b,
      );
  }
  function tail() {
    g.save();
    g.translate(-h, -11 + b);
    // Foreshorten the tail as it turns toward the camera.
    const lateral = min(1, h / 4);
    g.scale(max(0.45, lateral), 1);
    if (lateral < 0.45) {
      g.rotate((1 - lateral / 0.45) * Math.sign(v) * 0.95);
    }
    g.rotate(sin(time * 4) * 0.14 - v * 0.13 + step * 0.09);
    if (water) {
      poly(
        edge,
        0,
        4,
        -12,
        5,
        -21,
        -1,
        -25,
        -11,
        -14,
        -7,
        -11,
        -10,
        -8,
        -3,
        0,
        -3,
      );
      poly(
        light,
        0,
        3,
        -12,
        3,
        -19,
        -2,
        -23,
        -9,
        -14,
        -5,
        -12,
        -8,
        -9,
        -2,
        0,
        -2,
      );
    } else {
      poly(
        edge,
        0,
        4,
        -13,
        6,
        -22,
        1,
        -26,
        -10,
        -22,
        -8,
        -22,
        -18,
        -12,
        -10,
        -8,
        -11,
        -5,
        -4,
        0,
        -3,
      );
      poly(
        mid,
        0,
        3,
        -13,
        4,
        -21,
        0,
        -24,
        -8,
        -20,
        -6,
        -21,
        -15,
        -13,
        -7,
        -9,
        -9,
        -6,
        -2,
        0,
        -2,
      );
      poly(
        light,
        -10,
        2,
        -19,
        -1,
        -22,
        -6,
        -18,
        -4,
        -20,
        -13,
        -14,
        -6,
        -11,
        -7,
      );
      poly(hi, -15, -3, -19, -11, -13, -6, -12, -8, -10, -4);
    }
    g.restore();
  }
  if (v < 0) {
    head();
    body();
    tail();
  } else {
    tail();
    body();
    head();
  }
  g.restore();
}
const keys = new Set<string>(),
  held = new Set<string>();
let mx = 0,
  my = 0,
  aimMouse = false,
  pad: Gamepad | undefined,
  old: boolean[] = [],
  usingPad = false;
const bot = $<HTMLSelectElement>("#bot"),
  orbit = $<HTMLSelectElement>("#orbit"),
  dead = $<HTMLInputElement>("input[type=range]"),
  immortal = $<HTMLInputElement>("#immortal");
dead.oninput = () => ($("output").textContent = dead.value + "%");
const teamPick = $<HTMLSelectElement>("#team");
const fast = $<HTMLInputElement>("#fast");
const airTiming = $<HTMLInputElement>("#airTiming");
try {
  airTiming.checked = localStorage.getItem("vandai.airTiming") === "on";
} catch {}
airTiming.onchange = () => {
  try {
    localStorage.setItem("vandai.airTiming", airTiming.checked ? "on" : "off");
  } catch {}
};
if (typeof location !== "undefined") {
  const practice = new URLSearchParams(location.search).get("practice");
  let saved = null;
  try {
    saved = localStorage.getItem("vandai.difficulty");
  } catch {}
  const requested =
    practice === "bot"
      ? new URLSearchParams(location.search).get("difficulty")
      : null;
  bot.value =
    difficulties.find((level) => level === requested) ??
    difficulties.find((level) => level === saved) ??
    "expert";
  if (boss) bot.value = "hard";
  if (practice && lessons.some((id) => id === practice)) bot.value = practice;
  if (practice === "recovery" || practice === "clash") bot.value = practice;
  if (practice === "combo") {
    if (new URLSearchParams(location.search).get("team") === "2")
      teamPick.selectedIndex = 1;
    bot.value = "combo";
    fast.checked = immortal.checked = true;
  }
  if (practice === "melee" || practice === "shots") {
    bot.value = practice;
    fast.checked = immortal.checked = true;
  }
}

let online = false,
  notify: (s: string) => void;
const settings = { ...normal };
let fighterScale = 1;
const levelDescriptions = {
  easy: "Bot ra đòn chậm, ít đỡ và chưa bắn đón đầu.",
  hard: "Bot canh cự ly, đôi lúc lướt nối đòn và truy kích trên không.",
  expert: "Bot hủy đòn bằng lướt, hất tung và đổi tướng đập xuống.",
};
const difficulty = () => difficulties.find((level) => level === bot.value);
let match: Match | undefined;
let duel: ReturnType<typeof createDuel> | undefined;
let second: Snapshot | undefined;
let pad2: Gamepad | undefined,
  old2: boolean[] = [],
  toggle2 = false;
let cmd2: Input = neutral;
const introMs = 3000,
  fightBannerMs = 500;
let countdown = -fightBannerMs;
let training: ReturnType<typeof createLesson> | undefined;
let drill: ReturnType<typeof createAirDrill> | undefined;
function newMatch() {
  training = undefined;
  drill = undefined;
  if (match?.local) {
    duel = createDuel(settings, false, 0, match.teams);
    second = duel.snapshot(1);
    return {
      advance: (cmd: Input) => {
        duel!.step([cmd, cmd2]);
        second = duel!.snapshot(1);
      },
      view: () => duel!.snapshot(0),
    };
  }
  const level = difficulty();
  const hint = document.getElementById("difficultyHint");
  if (hint)
    hint.textContent =
      (level ? levelDescriptions[level] + " " : "") +
      "D-pad ← / → chọn độ khó. Đổi lựa chọn sẽ bắt đầu trận mới.";
  const lesson = airLessons.find((id) => id === bot.value);
  const guided = lessons.find((id) => id === bot.value);
  $("#timingOption").style.display =
    lesson ||
    (guided && guided !== "basics" && !comboLessons.some((x) => x === guided))
      ? "flex"
      : "none";
  if (!online) immortal.disabled = fast.disabled = !!lesson || !!guided;
  if (guided) {
    if (hint)
      hint.textContent =
        "D-pad trái/phải chuyển bài. Mỗi lượt tự bắt đầu lại. Khi tập combo, bấm nút sáng lúc thanh xanh xuất hiện.";
    training = createLesson(
      guided,
      settings,
      teamPick.selectedIndex,
      match?.teams,
    );
    return training;
  }
  if (lesson) {
    if (hint)
      hint.textContent =
        "Bot đổi nhịp từng lượt. Nhấn RB / R1 để bật tắt gợi ý. D-pad trái/phải chuyển giữa Air Recovery và Air Clash khi tạm dừng. Máu vô hạn, hồi đổi nhanh.";
    drill = createAirDrill(
      lesson,
      settings,
      teamPick.selectedIndex,
      match?.teams,
    );
    return drill;
  }
  if (level)
    return createBotMatch(
      settings,
      teamPick.selectedIndex,
      level,
      Math.random,
      match?.teams,
      Boolean(match),
      boss,
    );
  settings.bot =
    bot.value === "shots"
      ? 1
      : bot.value === "combo"
        ? 2
        : bot.value === "melee"
          ? 3
          : 0;
  const game = createSide(
    settings,
    teamPick.selectedIndex,
    false,
    true,
    match?.teams,
  );
  if (bot.value === "combo") {
    game.view().p.x = 565;
    game.view().e.x = 715;
  }
  return game;
}
let local = newMatch(),
  state = local.view(),
  toggle = false,
  send: ((cmd: Input) => void) | undefined;
let stage: Awaited<ReturnType<typeof initStage>> = null;
let stop = new HitStop();
const impactFX = new ImpactFX();
let knockouts = new Knockouts();
let bossImpacts = new BossImpacts();
let morph = 0,
  preview = false,
  skip = false;
function reset() {
  morph = 0;
  if (boss && preview) notify(encounter.name + " · " + encounter.tip);
  preview = skip = false;
  if (online) {
    location.href = "?practice=bot";
    return;
  }
  completed = false;
  firstReward = false;
  endTicks = 0;
  stop = new HitStop();
  impactFX.hit = null;
  knockouts = new Knockouts();
  bossImpacts = new BossImpacts();
  countdown = match && (match.local || difficulty()) ? introMs : -fightBannerMs;
  local = newMatch();
  state = local.view();
  remember(state);
  toggle = toggle2 = false;
  keys.clear();
  held.clear();
}
function pause() {
  keys.clear();
  held.clear();

  if (menu.open) menu.close();
  else {
    $("#info").textContent =
      pad?.id || "Cắm tay cầm rồi nhấn một nút để kết nối.";
    menu.showModal();
  }
}
$("#resume").onclick = pause;
$("#reset").onclick = () => {
  reset();
  pause();
};
teamPick.onchange = reset;
let inDrill = !difficulty();
function changeOpponent() {
  const level = difficulty();
  if (level) {
    if (inDrill) {
      fast.checked = immortal.checked = false;
    }
    try {
      localStorage.setItem("vandai.difficulty", level);
    } catch {}
  }
  inDrill = !level;
  reset();
  fast.dispatchEvent(new Event("change"));
}
bot.onchange = changeOpponent;
function full() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen()?.catch(() => {});
}
window.onkeydown = (a) => {
  if (a.repeat || $("#history").hasAttribute("open")) return;
  if (boss && state.ending && a.code === "KeyP") {
    location.href = "?practice=story" + (tour ? "&tour=1" : "");
    return;
  }
  if (a.code === "KeyP" || a.code === "Escape") {
    a.preventDefault();
    pause();
    return;
  }
  if (menu.open || $("#history").hasAttribute("open")) return;
  if (boss && tour && a.code === "KeyN" && !morph && countdown <= 0) {
    skip = true;
    return;
  }
  if (a.code === "KeyF") {
    full();
    return;
  }
  if (a.code === "KeyR") {
    if (!online) reset();
    return;
  }
  if (a.code === "Space" || a.code.startsWith("Arrow")) a.preventDefault();
  usingPad = false;
  keyboardMode = true;
  held.add(a.code);
  keys.add(a.code);
};
window.onkeyup = (a) => held.delete(a.code);
window.onblur = () => {
  if ((state.active || countdown > 0) && !online && !menu.open) pause();
  if (online) send?.(neutral);
  held.clear();
  keys.clear();
};
function pointer(a: MouseEvent) {
  let r = canvas.getBoundingClientRect();
  mx = ((a.clientX - r.left) * 1280) / r.width;
  my = (((a.clientY - r.top) * 720) / r.height - Y) / S;
}
canvas.onmousemove = (a) => {
  pointer(a);
  if (!usingPad) aimMouse = true;
};
canvas.onpointerdown = (a) => {
  pointer(a);
  if (my * S + Y < 65 && mx > 1188) {
    pause();
    return;
  }
  if (my * S + Y < 65 && mx > 1120) {
    full();
    return;
  }
  usingPad = false;
  keyboardMode = true;
  aimMouse = true;
  if (a.button === 0) {
    keys.add(bindings.key.light);
  } else keys.add(bindings.key.block);
};

canvas.oncontextmenu = (a) => a.preventDefault();
let keyboardMode = false;
const emptyKeys = new Set<string>();
function input(): Input | undefined {
  const { active, ending, p } = state;
  const pads = controllers();
  if (match?.local) {
    pad = pads.find((p) => p.index === match!.pads[0]);
    pad2 = pads.find((p) => p.index === match!.pads[1]);
    if (!pad || !pad2) {
      if (!menu.open) pause();
      $("#info").textContent =
        "Mất tay cầm P" +
        (!pad ? 1 : 2) +
        ". Kết nối lại rồi nhấn Start, hoặc chọn lại đội.";
      return;
    }
    const down2 = (i: number) => !!pad2?.buttons[i]?.pressed;
    const hit2 = (i: number) => down2(i) && !old2[i];
    const buttons = actions(emptyKeys, emptyKeys, down2, hit2);
    const [x, y] = stick(pad2, 0, +dead.value / 100),
      [rx, ry] = stick(pad2, 2, +dead.value / 100);
    if (countdown <= 0 && !menu.open && buttons.swap) toggle2 = !toggle2;
    cmd2 = {
      ...buttons,
      x,
      y,
      aim: hypot(rx, ry) > 0.05 ? atan2(ry, rx) : null,
      lock: toggle2 || down2(bindings.pad.lock),
      orbit: orbit.selectedIndex === 0,
    };
    if ((menu.open || ending) && hit2(1)) {
      location.reload();
      return;
    }
    if (menu.open && hit2(3)) {
      reset();
      pause();
      cmd2 = neutral;
    } else if (hit2(9) && !$("#history").hasAttribute("open")) pause();
    else if (ending && hit2(0) && !menu.open) {
      reset();
      cmd2 = neutral;
    }
    old2 = pad2.buttons.map((b) => b.pressed);
  } else {
    const next =
      pads.find((v) => v.buttons.some((b) => b.pressed)) ||
      pads.find((v) => v.index === pad?.index) ||
      pads[0];
    if (pad && !next && (active || countdown > 0) && !menu.open) pause();
    pad = next;
  }
  let down = (i: number) => !!pad?.buttons[i]?.pressed,
    hit = (i: number) => down(i) && !old[i];
  const [lx, ly] = stick(pad, 0, +dead.value / 100),
    [rx, ry] = stick(pad, 2, +dead.value / 100);
  if (
    pad &&
    (hypot(lx, ly) + hypot(rx, ry) > 0.01 || pad.buttons.some((v) => v.pressed))
  )
    usingPad = true;
  if (boss && tour && !menu.open && !morph && countdown <= 0 && hit(8))
    skip = true;
  if (boss && (menu.open || ending) && hit(1)) {
    location.href = "?practice=story" + (tour ? "&tour=1" : "");
    return;
  }
  if (match && (menu.open || ending) && hit(1)) {
    location.reload();
    return;
  }
  if (hit(9) && !$("#history").hasAttribute("open")) pause();
  else if (
    (drill ||
      (training &&
        training.lesson !== "basics" &&
        !comboLessons.some((x) => x === training?.lesson))) &&
    menu.open &&
    hit(5)
  )
    airTiming.click();
  else if (
    !boss &&
    !online &&
    !match?.local &&
    menu.open &&
    (hit(14) || hit(15))
  ) {
    const level = difficulty();
    const index = level ? difficulties.indexOf(level) : 0;
    bot.value = training
      ? lessons[
          (lessons.indexOf(training.lesson) +
            (hit(15) ? 1 : -1) +
            lessons.length) %
            lessons.length
        ]
      : drill
        ? drill.lesson === "clash"
          ? "recovery"
          : "clash"
        : difficulties[
            (index + (hit(15) ? 1 : -1) + difficulties.length) %
              difficulties.length
          ];
    changeOpponent();
  } else if (!online && menu.open && hit(3)) {
    reset();
    pause();
  }
  let { dodge, heavy, block, swap, choice, request, light, charging } = actions(
    keys,
    held,
    down,
    hit,
  );
  if (countdown <= 0 && !menu.open && swap) toggle = !toggle;
  if (!online && ending && hit(0)) {
    reset();
    dodge = false;
  }
  old = pad?.buttons.map((b) => b.pressed) || [];
  keys.clear();
  if (
    menu.open ||
    $("#history").hasAttribute("open") ||
    (online && !document.hasFocus())
  )
    return;
  let x = +held.has("KeyD") - +held.has("KeyA") + lx,
    y = +held.has("KeyS") - +held.has("KeyW") + ly;

  const lock =
    toggle ||
    down(bindings.pad.lock) ||
    held.has(bindings.key.lock) ||
    (bindings.key.lock === "ShiftLeft" && held.has("ShiftRight"));
  const aim =
    usingPad && hypot(rx, ry) > 0.05
      ? atan2(ry, rx)
      : !usingPad && aimMouse
        ? atan2(my - p.y, mx - p.x)
        : null;
  return {
    x,
    y,
    aim,
    lock,
    orbit: orbit.selectedIndex === 0,
    dodge,
    block,
    heavy,
    light,
    charging,
    choice,
    request,
  };
}
const vibrated = [0, 0];
function tick() {
  const cmd = input();
  if (online) {
    send?.(cmd ?? neutral);
  } else if (cmd && !state.ending) {
    // Keep polling both controllers during the intro, but discard combat
    // presses before they can enter the hit-stop buffer or reach the AI.
    if (countdown > 0 || morph) return;
    settings.approachDummy = bot.value === "combo";

    settings.fast = fast.checked;
    settings.immortal = immortal.checked;
    const inputs = stop.next(duel ? [cmd, cmd2] : [cmd]);
    if (!inputs) return;
    if (duel) cmd2 = inputs[1];
    const before = state.foe;
    if (skip && before < 2 && "previewNext" in local) {
      local.previewNext();
      preview = true;
    } else local.advance(inputs[0]);
    skip = false;
    state = local.view();
    if (boss && state.foe !== before) {
      const form = bossPhases[region][state.foe];
      notify(
        encounter.name +
          " · " +
          form.name +
          " · " +
          form.arts.map((a) => a.name).join(" / "),
      );
      morph = 2.1;
      bossImpacts = new BossImpacts();
    }
    stop.freeze(state.impact);
    remember(state);
  }
  rumble(state, pad, 0);
  if (second) rumble(second, pad2, 1);
}
function rumble(view: Snapshot, device: Gamepad | undefined, i: number) {
  if (!view.impact && view.rumble !== vibrated[i] && view.rumble) {
    try {
      device?.vibrationActuator
        ?.playEffect("dual-rumble", {
          duration: view.f - view.p.perfectAt < 2 ? 65 : 95,
          strongMagnitude: 0.5,
          weakMagnitude: 0.75,
        })
        .catch(() => {});
    } catch {}
  }
  vibrated[i] = view.rumble;
}
function text(
  s: string,
  x: number,
  y: number,
  size = 16,
  c = ivory,
  align: CanvasTextAlign = "center",
) {
  g.font = "bold " + size + "px system-ui";
  g.textAlign = align;
  g.fillStyle = c;
  g.fillText(s, x, y);
}
function line(
  x: number,
  y: number,
  u: number,
  v: number,
  w: number,
  c: string,
) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(u, v);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function panel(x: number, y: number, w: number, h: number, c = "#0a1c2ef2") {
  poly(
    c,
    x + 8,
    y,
    x + w - 8,
    y,
    x + w,
    y + 8,
    x + w,
    y + h - 8,
    x + w - 8,
    y + h,
    x + 8,
    y + h,
    x,
    y + h - 8,
    x,
    y + 8,
  );
}
// The simulation stays at 60 Hz. Keep a short spatial history for rendering only.
const paths: Pose[][] = [[], []];
let receivedAt = 0,
  interval = 1;
let lastShots: Snapshot["bullets"] = [],
  shotOffsets: { x: number; y: number }[] = [];
let animationTime = 0;
function remember(s: Snapshot) {
  knockouts.remember(s, boss);
  if (boss) bossImpacts.collect(s);
  if (s.impact) impactFX.start(s.impact, pad, pad2);
  const last = paths[0].at(-1);
  interval = last ? min(5, max(1, s.f - last.f)) : 1;
  receivedAt = performance.now();
  // Projectiles are mutable offline and recreated on the wire. Match the expected trajectory.
  const old =
    last && s.f > last.f && s.f - last.f <= 5 ? lastShots.slice() : [];
  shotOffsets = s.bullets.map((b) => {
    const travel = (b.s * interval) / 60;
    const i = old.findIndex(
      (a) =>
        a.bad === b.bad &&
        a.a === b.a &&
        a.s === b.s &&
        a.color === b.color &&
        hypot(b.x - a.x - travel * cos(b.a), b.y - a.y - travel * sin(b.a)) <
          travel * 0.8,
    );
    if (i < 0) return { x: 0, y: 0 };
    const [a] = old.splice(i, 1);
    return { x: b.x - a.x, y: b.y - a.y };
  });
  lastShots = s.bullets.map((b) => ({ ...b }));
  record(paths[0], s.p, s.roster[s.slot], s.f);
  record(paths[1], s.e, s.enemies[s.foe], s.f);
}
remember(state);
function evadeFX(u: Snapshot["p"], id: number, index: number, phase: number) {
  const path = paths[index],
    pose = sample(path, phase),
    age = pose.frame - u.evadeStart,
    perfect = state.f - u.perfectAt;
  const { x, y } = pose;
  const col = perfect < 23 ? ice : colors[id];
  if (age >= 0 && age < 19) {
    g.save();
    const fade = min(1, (19 - age) / 10);
    const samples = path.filter(
      (v) =>
        v.f >= u.evadeStart - 1 &&
        v.f < u.evadeStart + 9 &&
        state.f - v.f <= 10 &&
        v.f < state.f,
    );
    if (samples.length) {
      const origin = samples[0],
        startY = Y + origin.y * S;
      for (let i = 0; i < 5; i++) {
        const offset = i * 12 - 20;
        g.globalAlpha = fade * (i === 2 ? 0.8 : 0.38);
        line(
          origin.x,
          startY - 35 + offset,
          x,
          Y + y * S - 35 + offset * 0.6,
          i === 2 ? 3 : 2,
          i === 2 ? ivory : col,
        );
      }
      for (const a of samples) {
        if ((a.f - u.evadeStart + 1) % 3 !== 0) continue;
        g.globalAlpha = fade * max(0, 1 - (state.f - a.f) / 12) * 0.38;
        if (monster && index === 1)
          monster.draw(
            g,
            a.x,
            Y + a.y * S,
            {
              name: "evade",
              angle: u.face,
              progress: (a.f - u.evadeStart + 1) / 10,
            },
            state.foe,
            animationTime,
            fighterScale,
          );
        else
          drawFighter(
            g,
            id,
            a.x,
            Y + a.y * S + (settings.arena ? 7 : 0),
            {
              name: "evade",
              angle: Math.atan2(y - origin.y, x - origin.x),
              progress: (a.f - u.evadeStart + 1) / 10,
            },
            fighterScale,
          );
      }
    }
    g.globalAlpha = fade * 0.55;
    glow(x, Y + y * S - 30, 70, col + "aa");
    g.restore();
  }
  if (perfect >= 0 && perfect < 24) {
    const progress = (perfect + phase) / 24;
    g.save();
    g.globalAlpha = (1 - progress) ** 1.5;
    g.translate(u.fromX, Y + u.fromY * S - 20);
    const radius = 30 + 110 * (1 - (1 - progress) ** 3);
    oval(0, 0, radius, radius * S, ice, 4);
    oval(0, 0, radius * 0.8, radius * 0.8 * S, ivory, 2);
    for (let j = 0; j < 12; j++) {
      const angle = (T * j) / 12,
        ax = cos(angle),
        ay = sin(angle) * 0.74;
      line(
        radius * ax,
        radius * ay,
        (radius + 22) * ax,
        (radius + 22) * ay,
        3,
        ivory,
      );
    }
    g.restore();
  }
  return pose;
}

function liftHeight(u: Snapshot["p"], frame: number) {
  if (frame < u.liftEnd) {
    const up = min(1, max(0, (frame - u.liftAt) / 8)),
      down = min(1, (u.liftEnd - frame) / 8);
    return 84 * (1 - (1 - up) ** 2) * down * (2 - down);
  }
  return frame < u.launchEnd
    ? 72 * sin((PI * min(26, u.launchEnd - frame)) / 26)
    : 0;
}
function render(now: number) {
  const paused = menu.open || $("#history").hasAttribute("open");
  const heldHit = state.impact && stopTicks[state.impact.weight] > 0;
  const phase =
    heldHit || state.ending || (!online && paused)
      ? 1
      : online
        ? max(0, min(1, ((now - receivedAt) * 0.06) / interval))
        : min(1, acc * 60);
  const visualFrame = renderFrame(state.f, phase, interval);
  const t = animationTime;

  const {
    p,
    e,
    active,
    lock,
    guard,
    dash,
    dc,
    cd,

    gcd,
    wind,
    target,
    n,
    shake,
    ending,
    bullets,
    fx,
    team,
    rivals,
    slot,
    foe,
    f,
    ready,
    counterUntil,
    stunUntil,
    feedback,
    detail,
    until,
    tint,
    melee,
    slash,
    slashAngle,
    side,
    disabled,
  } = state;
  const own = state.roster[slot],
    opponent = state.enemies[foe];
  g.clearRect(0, 0, 1280, 720);
  const [kickX, kickY] = impactFX.camera();
  const baseShake = impactFX.hit && impactFX.hit.weight !== "spark" ? 0 : shake;
  const cx = kickX + baseShake * sin(t * 432),
    cy = kickY + baseShake * cos(t * 323);
  const clashAge = max(0, visualFrame - p.clashAt);
  const clashX = (p.x + e.x) / 2,
    clashY = Y + ((p.y + e.y) * S) / 2 - 123;
  const zoom = 1 + 0.16 * max(0, 1 - clashAge / 22) ** 2;
  const tx = cx + (1 - zoom) * clashX,
    ty = cy + (1 - zoom) * max(0, clashY);
  stage?.begin(tx, ty, zoom);
  g.save();
  g.translate(tx, ty);
  g.scale(zoom, zoom);
  if (!stage) g.drawImage(bg, 0, 0, 1280, 720);
  if (settings.arena) atmosphere(g, settings.arena, t);
  else
    for (let i = 0; i < 74; i++) {
      let x = (i * 373 + t * 12) % 1280,
        y = ((i * 97 + 690 - ((t * 9) % 690)) % 690) + sin(t + i) * 9;
      rect(x, y, (i % 3) + 2, 3, "#ffda8690");
    }
  if ((wind > 0 && melee) || f < slash) {
    const a = f < slash ? slashAngle : target;
    g.save();
    g.translate(e.x, Y + e.y * S);
    g.scale(1, S);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 214, a - 1.224, a + 1.224);
    g.closePath();
    g.fillStyle =
      f < slash ? "#ffe5a88f" : wind < 0.16 ? "#ff774caa" : "#f9614849";
    g.fill();
    g.strokeStyle = wind < 0.16 ? ivory : fire;
    g.lineWidth = 3;
    g.stroke();
    if (f >= slash) {
      g.beginPath();
      g.arc(0, 0, 214 * (1 - wind / 0.7), a - 1.224, a + 1.224);
      g.stroke();
    }
    g.restore();
  } else if (wind > 0) {
    for (
      let j = n % 3 === 2 && bot.value === "mixed" ? -1 : 0;
      j <= (n % 3 === 2 && bot.value === "mixed" ? 1 : 0);
      j++
    ) {
      let a = target + j * 0.28,
        x = e.x,
        y = Y + e.y * S - 24,
        u = x + cos(a) * 930,
        v = y + sin(a) * 930 * S;
      g.save();
      oval(640, Y - 24, 518, 237, "#00000000");
      g.clip();
      line(x, y, u, v, 27, "#ff574344");
      line(x, y, u, v, 3, wind < 0.23 ? "#fff3cd" : "#ff8366");
      g.restore();
    }
    glow(e.x, Y + e.y * S - 42, 85, ice + "aa");
  }
  for (const h of [...state.strikes, ...state.foeStrikes]) {
    if (
      !h.signature &&
      (h.finisher || h.skill) &&
      h.impact - f > 10 &&
      h.kind !== "zone"
    )
      continue;
    if (h.motion === "flurry" && (h.impact - f > 6 || f - h.impact > 4))
      continue;
    const col = h.signature ? bossPhases[region][foe].color : h.color,
      progress = max(
        0,
        min(1, (visualFrame - h.start) / max(1, h.impact - h.start)),
      ),
      live = f >= h.impact;
    g.save();
    g.translate(
      h.x,
      Y +
        h.y * S -
        (h.air
          ? liftHeight(state.strikes.includes(h) ? p : e, visualFrame) + 36
          : 0),
    );
    if (h.signature && h.kind === "beam" && live) {
      const x0 = cos(h.a) < 0 ? -58 : 58;
      const x1 = cos(h.a) * 134,
        y1 = sin(h.a) * S * 134;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.max(0, 1 - (visualFrame - h.impact) / 11);
      line(x0, -97, x1, y1, 24, "#41d6ff89");
      line(x0, -97, x1, y1, 7, ivory);
      glow(x0, -97, 62, "#54efffbb");
      g.restore();
    }
    if (h.motif) drawArt(g, h, visualFrame);
    if (h.electric) lightning(g, h, visualFrame);
    g.scale(1, S);
    g.rotate(h.a);
    const size = h.radius;
    g.globalAlpha = h.spent ? max(0, min(1, (h.end - visualFrame) / 9)) : 1;
    if (h.signature) bossArt(g, region, h, visualFrame);
    if (h.kind === "thrust") {
      const tip = size * progress;
      line(0, 0, size, 0, 6, col + "70");
      poly(col + "a0", 0, -4, tip - 40, -16, tip, 0, tip - 40, 16, 0, 4);
      line(0, 0, tip, 0, live ? 6 : 2, ivory);
    } else if (h.kind === "beam" || h.kind === "dash") {
      line(0, 0, size, 0, live ? 68 : 22, col + (live ? "88" : "55"));
      line(0, 0, size, 0, live ? 17 : 3, ivory);
      line(0, 0, size * progress, 0, 7, col);
    } else if (
      h.motion &&
      ["flurry", "jab", "punch", "palm", "upper", "hook"].includes(h.motion)
    ) {
      // Trace the fist above the ground marker. Only the current contact lights up.
      const length = size * (0.35 + 0.65 * progress);
      const lift = h.motion === "upper" ? progress * 30 : 0;
      g.globalAlpha *= live ? 0.9 : 0.42;
      g.beginPath();
      g.arc(0, 0, size, -1.32, 1.32);
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      g.save();
      g.globalAlpha = h.spent ? max(0, 1 - (f - h.impact) / 6) : progress;
      const ax = cos(h.a),
        ay = sin(h.a) * S;
      const tipX = h.x + ax * length * 0.76,
        tipY = Y + h.y * S - 51 + ay * length * 0.76 - lift;
      line(h.x + ax * 25, Y + h.y * S - 48 + ay * 25, tipX, tipY, 7, col);
      line(h.x + ax * 35, Y + h.y * S - 48 + ay * 35, tipX, tipY, 2, ivory);
      if (live)
        oval(
          tipX,
          tipY,
          8 + (f - h.impact) * 2,
          8 + (f - h.impact) * 2,
          ivory,
          2,
        );
    } else if (h.kind === "slash" || h.kind === "cone") {
      const span = h.kind === "cone" ? 0.93 : 1.32;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, size, -span, span);
      g.closePath();
      g.fillStyle = col + (live ? "73" : "35");
      g.fill();
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.arc(0, 0, size - 12 * j, -span, -span + 2 * span * progress);
        g.strokeStyle = j === 0 ? ivory : col;
        g.lineWidth = live ? 8 - j * 2 : 3;
        g.stroke();
      }
    } else {
      oval(0, 0, size, size, col + (live ? "55" : "22"));
      oval(0, 0, size, size, col, 4);
      oval(0, 0, size * progress, size * progress, ivory, 3);
      for (let i = 0; i < 8; i++) {
        g.rotate(PI / 4);
        poly(col, size - 20, 0, size - 4, -8, size - 4, 8);
      }
    }
    g.restore();
  }
  if (boss) bossImpacts.draw(g, region, visualFrame, Y, S);
  for (let u of [p, e].sort((a, b) => a.y - b.y)) {
    const pos = evadeFX(u, u === e ? opponent : own, u === e ? 1 : 0, phase);
    let x = pos.x,
      y = Y + pos.y * S,
      bad = u === e,
      color = colors[bad ? opponent : own];
    // Keep the contact pose on screen before showing simulation knockback.
    const hit = impactFX.hit;
    if (
      hit &&
      hit.target === (bad ? 1 - side : side) &&
      stopTicks[hit.weight]
    ) {
      const remaining = max(0, 1 - max(0, visualFrame - hit.f) / 4) ** 2;
      x += (hit.x - x) * remaining;
      y += (Y + hit.y * S - y) * remaining;
    }
    const giant = bad ? monster : undefined;
    if (giant) {
      oval(x, y + 3, 76, 17, "#09092166");
      glow(x, y - 20, 99, bossPhases[region][foe].color + "45");
      for (let i = 0; i < 9 + foe * 5; i++) {
        const v = (t * 0.58 + i * 0.331) % 1;
        const dx = sin(t + i * 11) * 80;
        glow(
          x + dx,
          y - 9 - v * 148,
          4 + 5 * sin(PI * v),
          bossPhases[region][foe].color + "a0",
        );
      }
    }
    if (!giant) oval(x, y, 51, 16, "#0b273785");
    oval(
      x,
      y,
      giant ? 72 : 52,
      giant ? 22 : 17,
      giant ? bossPhases[region][foe].color : color,
      2,
    );
    if (!bad || second) {
      const a = u.face,
        marker = bad ? ice : gold,
        dodgeCd = bad ? second!.dc : dc;
      g.save();
      g.translate(x, y);
      g.scale(1, S);
      g.rotate(a);
      poly(marker, 58, -12, 82, 0, 58, 12, 64, 0);
      if (dodgeCd > 0) {
        g.strokeStyle = marker;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, 55, 0, T * (1 - dodgeCd / 1.15));
        g.stroke();
      }
      g.restore();
    }
    const height = liftHeight(u, visualFrame);
    if (height > 0) {
      g.save();
      g.globalAlpha = 0.65;
      oval(x, y, 32, 9, "#020817aa");
      for (let i = -2; i <= 2; i++) {
        const t = ((visualFrame - u.liftAt + 12 + i * 3) % 12) / 12;
        const xx = x + i * 15;
        line(
          xx,
          y - 5 - t * height,
          xx + i * 2,
          y - 16 - t * height,
          2,
          color + "aa",
        );
      }
      g.restore();
      y -= height;
      const elapsed = visualFrame - u.recoveredAt;
      if (elapsed >= 0 && elapsed < 21) {
        g.save();
        g.globalAlpha = 1 - elapsed / 21;
        glow(x, y - 45, 99, ice + "cc");
        for (let j = 1; j <= 3; j++) {
          const k = j / 4;
          g.globalAlpha = (1 - elapsed / 21) * 0.4;
          if (monster && bad)
            monster.draw(
              g,
              x + (u.fromX - x) * k,
              y + (Y + u.fromY * S - height - y) * k,
              { name: "evade", angle: u.face, progress: k },
              foe,
              t,
              fighterScale,
            );
          else
            drawFighter(
              g,
              bad ? opponent : own,
              x + (u.fromX - x) * k,
              y + (Y + u.fromY * S - height - y) * k,
              { name: "evade", angle: u.face, progress: k },
              fighterScale,
            );
        }
        g.restore();
      }
    }
    const landing = (visualFrame - u.slamAt) / 18;
    if (landing >= 0 && landing < 1) {
      g.save();
      g.globalAlpha = (1 - landing) ** 2;
      const radius = 26 + 155 * Math.sqrt(landing);
      oval(x, y, radius, radius * 0.37, gold, 7);
      oval(x, y, radius * 0.72, radius * 0.26, ivory, 4);
      for (let i = 0; i < 14; i++) {
        const a = (i * T) / 14;
        line(
          x + cos(a) * radius * 0.6,
          y + sin(a) * radius * 0.2,
          x + cos(a) * radius,
          y + sin(a) * radius * 0.35 - 50 * sin(landing * PI),
          3,
          gold,
        );
      }
      g.restore();
    }
    if (bad ? lock : second?.lock) {
      for (let k of [-1, 1])
        for (let l of [-1, 1]) {
          let r = x + k * (giant ? 91 : 61),
            z = y - (giant ? 93 : 42) + l * (giant ? 96 : 57);
          line(r, z, r - 15 * k, z, 4, bad ? gold : ice);
          line(r, z, r, z - 15 * l, 4, bad ? gold : ice);
        }
    }
    if (bad ? state.enemyGuard : guard) {
      oval(x, y - 43, 65, 64, "#fff3a838");
      oval(x, y - 43, 65, 64, gold, 4);
    }
    if (u.shield > 0) {
      oval(x, y - 49, 62, 68, color + "26");
      oval(x, y - 49, 62, 68, color, 3);
      text("Giáp " + u.shield, x, y - 121, 15, ivory);
    }
    if (u.haste) {
      for (let j = 0; j < 3; j++)
        oval(x, y - 5 - j * 7, 46 + j * 3, 14, color + "aa", 2);
    }
    const charge = bad ? state.enemyCharge : state.charge;
    if (charge) {
      glow(x, y - 50, 85, color + "aa");
      rect(x - 45, y - 134, 90, 7, ink);
      rect(
        x - 45,
        y - 134,
        min(1, charge / 30) * 90,
        7,
        charge >= 30 ? gold : color,
      );
    }
    const strikes = bad ? state.foeStrikes : state.strikes;
    const swing = strikes.find(
      (h) =>
        (h.kind === "slash" || h.kind === "thrust") &&
        h.origin === (bad ? foe : slot),
    );
    let lean = pos.lean;
    if (swing) {
      const elapsed = visualFrame - swing.impact;
      const weight =
        elapsed < 0
          ? -0.35 *
            sin(
              (PI * max(0, visualFrame - swing.start)) /
                max(1, swing.impact - swing.start),
            )
          : sin(PI * min(1, elapsed / 9));
      lean += cos(swing.a) * weight * 0.19;
      x += cos(swing.a) * weight * 6;
      y += sin(swing.a) * weight * 4;
    }
    const actor = bad ? opponent : own;
    const pose = animation(
      u,
      actor,
      heldHit ? f : u.combo && !online ? f + phase : visualFrame,
      t,
      bad ? state.enemyGuard : guard,
      charge,
      paths[bad ? 1 : 0],
      endTicks,
    );
    const monsterPose = giant
      ? bossPose(pose, visualFrame, foe, strikes)
      : pose;
    const faded =
      giant && p.y < e.y && e.y - p.y < 170 && Math.abs(p.x - e.x) < 105;
    lean *= 0.25;
    if (u.flash > 0) g.filter = "brightness(190%)";
    if (stage)
      stage.draw(
        bad ? opponent : own,
        x,
        y,
        pos.face,
        pos.stride,
        t,
        u.flash > 0,
        lean,
        pose,
        giant
          ? (context) => {
              context.save();
              if (faded) context.globalAlpha = 0.68;
              if (u.flash > 0) context.filter = "brightness(185%)";
              if (pose.name === "die")
                context.globalAlpha *= Math.max(0, 1 - pose.progress);
              giant.draw(context, 160, 172, monsterPose, foe, t);
              context.restore();
            }
          : undefined,
      );
    else {
      g.save();
      g.translate(x, y);
      g.rotate(lean);
      if (pose.name === "die")
        g.globalAlpha = Math.max(0, 1 - pose.progress * 1.8);
      if (giant) {
        if (faded) g.globalAlpha *= 0.68;
        giant.draw(g, 0, 2, monsterPose, foe, t, fighterScale);
      } else
        drawFighter(g, actor, 0, settings.arena ? 7 : 0, pose, fighterScale);
      g.restore();
    }
    g.filter = "none";
    if (
      !giant &&
      !charge &&
      u.hp &&
      pose.name !== "guard" &&
      (u.combo || u.cue?.route)
    ) {
      comboFx(
        g,
        actor,
        x,
        y,
        pose.angle,
        u.combo || u.cue!.route!,
        (heldHit ? f : online ? visualFrame : f + phase) - u.actionAt,
        u.cue ?? undefined,
      );
    }
    const markY = y - 135 * fighterScale;
    if (bad && duel) poly(ice, x - 9, markY, x + 9, markY, x, markY + 11);
    if (!bad) poly(gold, x - 9, markY, x + 9, markY, x, markY + 11);
    if (bad && wind > 0) {
      panel(x - 30, y - 133, 60, 26);
      text("!", x, y - 113, 20, "#ff9d7a");
    }
  }
  for (const [i, b] of bullets.entries()) {
    const offset = shotOffsets[i];
    let c = b.color,
      x = b.x - offset.x * (1 - phase),
      y = Y + (b.y - offset.y * (1 - phase)) * S - 28,
      r = b.r;
    glow(x, y, r * 2.8, c + "b0");
    if (b.gun) {
      const dx = cos(b.a),
        dy = sin(b.a) * S;
      line(x - dx * 52, y - dy * 52, x + dx * 8, y + dy * 8, 10, c);
      line(x - dx * 20, y - dy * 20, x + dx * 8, y + dy * 8, 4, ivory);
      continue;
    }
    for (let j = 5; j >= 0; j--)
      oval(
        x - j * cos(b.a) * 8,
        y - j * sin(b.a) * 8 * S,
        r * (1 - j * 0.15),
        r * (1 - j * 0.15),
        j > 2 ? c + "92" : c,
      );
    oval(x, y, r * 0.6, r * 0.6, ivory);
  }
  const lag = (state.f - visualFrame) / 60;
  for (const v of fx) {
    const size = (v.life + lag) * 16;
    g.fillStyle = v.c;
    g.fillRect(v.x - v.vx * lag, v.y - v.vy * lag, size, size);
  }
  g.save();
  if (impactFX.hit)
    g.translate(
      0,
      -liftHeight(impactFX.hit.target === side ? p : e, visualFrame),
    );
  impactFX.draw(g);
  g.restore();
  knockouts.draw(g, true, monster);
  if (clashAge < 22) {
    const t = clashAge / 22;
    g.save();
    g.translate(clashX, clashY);
    g.globalAlpha = 1 - t;
    glow(0, 0, 162, "#ffb13dee");
    oval(0, 0, 32 + t * 180, 32 + t * 180, ivory, 4);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = (56 + 21 * (i % 6)) * (0.42 + t);
      line(
        cos(a) * r * 0.32,
        sin(a) * r * 0.32,
        cos(a) * r,
        sin(a) * r + 32 * t * t,
        2 + (i % 4),
        i % 2 ? gold : ice,
      );
    }
    for (const d of [-1, 1]) line(-78, -62 * d, 78, 62 * d, 6, ivory);
    g.restore();
  }
  g.restore();
  stage?.finish();
  const slow = max(state.focus, 21 - (f - max(p.recoveredAt, e.recoveredAt)));
  if (slow > 0 && !ending) {
    const left = slow / FOCUS_TICKS;
    g.save();
    g.globalAlpha = min(1, slow / 7);
    const edge = g.createRadialGradient(640, 360, 160, 640, 360, 730);
    edge.addColorStop(0, "#0e355900");
    edge.addColorStop(0.74, "#134d7640");
    edge.addColorStop(1, "#50e9ff9c");
    g.fillStyle = edge;
    g.fillRect(0, 0, 1280, 720);
    const px = p.x,
      py = Y + p.y * S;
    g.beginPath();
    g.arc(px, py, 67, -PI / 2, T * left - PI / 2);
    g.strokeStyle = ice;
    g.lineWidth = 4;
    g.stroke();
    g.restore();
  }
  if (f < disabled && f - p.clashAt > 22 && f - p.escapedAt > 10)
    text("CHOÁNG", p.x, Y + p.y * S - 126, 18, gold);
  let grad = g.createLinearGradient(0, 0, 0, 147);
  grad.addColorStop(0, "#061429fa");
  grad.addColorStop(1, "#06142900");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1280, 150);
  for (let bad of [false, true]) {
    let x = bad ? 1095 : 61,
      c =
        bad && boss
          ? bossPhases[region][foe].color
          : colors[bad ? opponent : own],
      hp = bad ? e.hp : p.hp;
    panel(x - 35, 19, 72, 72);
    if (
      !(bad && monster
        ? monster.avatar(g, x, foe)
        : drawAvatar(g, bad ? opponent : own, x, bad))
    )
      drawFighter(
        g,
        bad ? opponent : own,
        x,
        80,
        { name: "idle", angle: bad ? 2.36 : 0.78, progress: 0 },
        0.53,
      );
    oval(x, 55, 32, 32, c, 2);
    let left = bad ? 709 : 112;
    text(
      (duel ? (bad ? "P2 · " : "P1 · ") : "") +
        (bad && boss
          ? bossPhases[region][foe].name
          : names[bad ? opponent : own]
        ).toUpperCase(),
      bad ? 1040 : left,
      44,
      21,
      ivory,
      bad ? "right" : "left",
    );
    text(hp + " / 100", bad ? left : 445, 44, 15, c, bad ? "left" : "right");
    rect(left - 2, 54, 337, 19, ink);
    rect(left, 56, 333, 15, "#354354");
    let w = (333 * hp) / 100;
    rect(left + (bad ? 333 - w : 0), 56, w, 15, c);
    rect(left + (bad ? 333 - w : 0), 56, w, 4, "#ffffff56");
    for (let j = 1; j < 10; j++) rect(left + j * 33.3, 56, 2, 15, "#10233377");
  }
  text("V Â N   Đ À I", 580, 40, 18, gold);
  if (boss) {
    const danger = state.foeStrikes.find(
      (h) => h.signature && !h.spent && h.impact > f,
    );
    if (danger) {
      panel(464, 78, 228, 39);
      text("⚠  " + danger.signature, 578, 99, 18, gold);
      rect(
        470,
        112,
        (216 * (danger.impact - f)) / (danger.impact - danger.start),
        3,
        "#ff765d",
      );
    }
  }
  text(
    boss
      ? "Giai đoạn " + (foe + 1) + " / 3"
      : duel
        ? "2 tay cầm"
        : online
          ? "PvP 3v3"
          : (training || drill || immortal.checked ? "∞  " : "") +
            bot.options[bot.selectedIndex].text,
    580,
    67,
    16,
  );
  for (let x of [1166, 1227]) {
    panel(x - 23, 18, 46, 46);
    if (x === 1227) {
      rect(x - 8, 32, 5, 18, ivory);
      rect(x + 3, 32, 5, 18, ivory);
    } else
      for (let i of [-1, 1])
        for (let j of [-1, 1]) {
          let u = x + 9 * i,
            v = 41 + 9 * j;
          line(u, v, u - 6 * i, v, 2, ivory);
          line(u, v, u, v - 6 * j, 2, ivory);
        }
  }
  const ps = /dualshock|dualsense|playstation|054c|wireless controller/i.test(
    pad?.id || "",
  );
  const controller = pad && (usingPad || !keyboardMode);
  const btn = labels(!!controller, ps);
  const keysFor = (path: string) => notation(path, btn.light, btn.heavy);
  const style = styles[own];
  const signature =
    keysFor(style.signature) +
    "  ·  " +
    (style.moves[style.signature].skill?.name ??
      style.moves[style.signature].name);
  const binds = pad ? ["←", "→"] : ["1", "2"];
  for (let bad of [false, true]) {
    if (bad && boss) {
      for (let j = 0; j < 3; j++) {
        const x = 1000 + j * 16;
        poly(
          j === foe
            ? ivory
            : rivals[j]
              ? bossPhases[region][j].color
              : "#435166",
          x - 7,
          84,
          x,
          77,
          x + 7,
          84,
          x,
          91,
        );
        if (j === foe) oval(x, 84, 3, 3, bossPhases[region][foe].color);
      }
      continue;
    }
    let hp = bad ? rivals : team,
      ids = bench(hp, bad ? foe : slot);
    ids.forEach((id, j) => {
      let x = (bad ? 707 : 110) + j * 171,
        c = colors[(bad ? state.enemies : state.roster)[id]];
      panel(x, 79, 166, 37);
      text(
        (bad ? "" : binds[j] + "   ") +
          names[(bad ? state.enemies : state.roster)[id]],
        x + 83,
        101,
        15,
        hp[id] ? c : "#96a0a7",
      );
      rect(x + 9, 107, 148, 4, "#405361");
      rect(x + 9, 107, (148 * hp[id]) / 100, 4, c);
    });
  }
  if (boss && state.rage !== undefined) {
    const amount = state.rage,
      color = amount ? gold : fire;
    panel(110, 121, 338, 29);
    text(amount ? "NỘ" : "CẠN", 137, 141, 14, color);
    rect(163, 131, 228, 9, "#34424c");
    rect(163, 131, 2.28 * amount, 9, color);
    for (let i = 1; i < 4; i++) rect(163 + 57 * i, 131, 2, 9, ink);
    text(String(amount), 418, 141, 14, color);
  }
  if (!online && !duel && difficulty() && !ending) {
    const label = e.air
      ? {
          reversal: "Phản công trên không",
          launch: "Hất tung",
          chase: "Truy kích",
          light: "Không kích",
          relay: "Nối đòn",
          tag: "Đổi tướng · Giáng địa",
        }[e.air]
      : f - e.cancelAt < 12
        ? "Dash Cancel"
        : f - p.slamAt < 24
          ? "Giáng địa"
          : "";
    if (label) {
      panel(756, 122, 242, 34);
      text("Máy · " + label, 877, 145, 15, ice);
    }
  }
  if (f < stunUntil && f >= e.liftEnd) {
    const lift = e.launchEnd > f ? 72 * sin((PI * (e.launchEnd - f)) / 26) : 0;
    panel(e.x - 67, Y + e.y * S - 142 - lift, 134, 29);
    text(
      "Choáng " + ((stunUntil - f) / 60).toFixed(1) + "s",
      e.x,
      Y + e.y * S - 121 - lift,
      16,
      gold,
    );
  }
  if (
    !training &&
    !drill &&
    countdown === -fightBannerMs &&
    !active &&
    !online
  ) {
    panel(383, 508, 514, 72);
    text("Gạt cần trái hoặc nhấn WASD để bắt đầu", 640, 538, 19);
    text(
      bot.value === "combo"
        ? [
            btn.light,
            btn.light,
            btn.heavy,
            btn.dodge,
            btn.light,
            btn.heavy,
            btn.first + "/" + btn.second,
            btn.heavy,
          ].join("  ")
        : fast.checked
          ? "Đổi nhanh 1s  ·  " + btn.first + " / " + btn.second
          : "P / Start  ·  Chọn độ khó hoặc bài tập",
      640,
      565,
      16,
      ice,
    );
  }
  if (!duel && f < counterUntil) {
    const prompts = btn.light + " nhanh     " + btn.heavy + " mạnh";
    panel(344, 518, 592, 98);
    text("✦  PERFECT SWITCH  ✦", 640, 549, 22, gold);
    text(prompts, 640, 582, 21);
    rect(368, 598, 544, 6, "#415165");
    rect(368, 598, (544 * (counterUntil - f)) / 30, 6, gold);
  } else if (!training && !duel && f < until) {
    panel(438, 529, 404, detail ? 76 : 48);
    text(feedback, 640, 560, 22, tint);
    if (detail) text(detail, 640, 586, 16);
  }
  if (!ending && !training && !drill) {
    for (const [i, u] of [p, e].entries()) {
      if (!u.hits || f > u.expires) continue;
      const target = finishRoutes.find((r) => r.startsWith(u.cleanPath));
      if (!target) continue;
      const x = i ? 880 : 277,
        c = i ? ice : gold;
      g.save();
      if (boss) g.translate(0, 33);
      panel(x - 96, 122, 192, 35);
      const symbols = [btn.light, btn.heavy];
      if (u.hits === target.length) text("TẤT SÁT", x, 145, 16, c);
      else
        [...target].forEach((k, j) =>
          text(
            symbols[k === "L" ? 0 : 1],
            x - 70 + j * 28,
            144,
            16,
            j < u.hits ? c : j === u.hits ? ivory : "#8398ad",
          ),
        );
      rect(x - 90, 151, 180 * Math.max(0, (u.expires - f) / comboWindow), 2, c);
      g.restore();
    }
  }
  if (!ending && !training && !drill) {
    for (const [i, view] of [state, second].entries()) {
      if (!view) continue;
      const defending = !view.p.air && view.p.liftEnd > f && view.e.air;
      if (!view.p.air && !defending) continue;
      const u = view.p;
      const device = i ? pad2 : pad;
      const sony =
        /dualshock|dualsense|playstation|054c|wireless controller/i.test(
          device?.id || "",
        );
      const {
        light,
        heavy,
        dodge: evade,
        first,
        second: reserve,
      } = labels(!!(device && (usingPad || second)), sony);
      const swap = first + " / " + reserve;
      const x = second ? (i ? 965 : 315) : 640;
      if (defending) {
        const hit = view.foeStrikes.find((h) => h.air && !h.spent);
        const remaining = hit ? hit.impact - f : Infinity;
        const spent = u.escapeAt >= u.liftAt;
        const color = remaining <= PERFECT_TICKS ? ice : gold;
        panel(x - 167, 486, 334, 51);
        text(
          spent
            ? hit && u.escapeAt < hit.start - EARLY_TICKS
              ? "Đã dùng lượt thoát"
              : "Đang né"
            : !!hit
              ? evade + "  ·  NÉ NGAY"
              : evade + "  ·  Canh đòn để thoát",
          x,
          515,
          18,
          spent ? ivory : color,
        );
        if (hit && !spent)
          rect(
            x - 145,
            526,
            290 * min(1, max(0, remaining / (hit.impact - hit.start))),
            3,
            color,
          );
        continue;
      }
      if (!view.p.air || view.strikes.some((h) => h.air && !h.spent)) continue;
      const label = {
        reversal:
          light +
          " nối  " +
          heavy +
          " đập  " +
          evade +
          " rút  " +
          swap +
          " đổi",
        launch: evade + "   ·   Đuổi theo",
        chase: light + "   ·   Đánh trên không",
        light: heavy + "   ·   Nối đòn nặng",
        relay:
          view.ready > f ? "Đang hồi đổi tướng" : swap + "   ·   Đổi nối đòn",
        tag: heavy + "   ·   Giáng địa",
      }[view.p.air];
      panel(x - 167, 486, 334, 51);
      text(label, x, 515, u.air === "reversal" ? 15 : 19, i ? ice : gold);
      rect(
        x - 145,
        526,
        290 * min(1, max(0, (u.airUntil - f) / 28)),
        3,
        i ? ice : gold,
      );
    }
  }
  if (!ending && f - max(p.escapedAt, e.escapedAt) < 26) {
    panel(460, 407, 360, 48);
    text(
      (p.escapedAt > e.escapedAt
        ? second
          ? "P1"
          : "Bạn"
        : second
          ? "P2"
          : "Đối thủ") + " đã thoát combo",
      640,
      438,
      20,
      gold,
    );
  } else if (
    !ending &&
    (clashAge < 31 || f - max(p.recoveredAt, e.recoveredAt) < 27)
  ) {
    panel(432, 407, 416, 48);
    text(
      clashAge < 31
        ? "AIR CLASH"
        : (e.recoveredAt > p.recoveredAt
            ? second
              ? "P2 · "
              : "Đối thủ · "
            : "") + "PERFECT AIR RECOVERY",
      640,
      438,
      21,
      clashAge < 31 ? gold : ice,
    );
  }
  if (ending && endTicks > 25) {
    panel(430, 290, 420, 120);
    text(
      duel
        ? ending > 0
          ? "P1 THẮNG"
          : "P2 THẮNG"
        : ending > 0
          ? "CHIẾN THẮNG"
          : "THỬ LẠI NÀO",
      640,
      342,
      30,
      gold,
    );
    text(
      boss
        ? "B / P  ·  Về bản đồ    A / R  ·  Đấu lại"
        : online
          ? "Nhấn PvP để chơi tiếp"
          : match
            ? "A / R  ·  Đấu lại     B  ·  Chọn đội"
            : "A / R  ·  Đấu lại",
      640,
      382,
      18,
    );
  }
  if (second) {
    for (const [i, v] of [state, second].entries()) {
      const x = 16 + i * 635,
        c = i ? ice : gold,
        hero = v.roster[v.slot];
      const localBtn = labels(
        true,
        /dualshock|dualsense|playstation|054c|wireless controller/i.test(
          (i ? pad2 : pad)?.id || "",
        ),
      );
      panel(x, 614, 613, 94);
      if (!ending && (v.counterUntil > f || v.until > f)) {
        panel(x + 100, 538, 413, 52);
        text(
          v.counterUntil > f
            ? "Đổi chuẩn · " +
                localBtn.light +
                " nhanh / " +
                localBtn.heavy +
                " mạnh"
            : v.feedback,
          x + 306,
          570,
          17,
          c,
        );
      }
      const info =
        (v.lock ? "Khóa · " : "") +
        "Né " +
        Math.max(0, v.dc).toFixed(1) +
        "  ·  Đỡ " +
        Math.max(0, v.gcd).toFixed(1) +
        "  ·  Đổi " +
        Math.max(0, (v.ready - f) / 60).toFixed(1) +
        "s";
      text("P" + (i + 1) + "    " + info, x + 15, 639, 16, c, "left");
      if (v.routeEnd > f) {
        const label = v.route.replace(/^[LH](?: › [LH])*(?=  ·)/, (key) =>
          notation(
            key.replaceAll(" › ", ""),
            localBtn.light,
            localBtn.heavy,
          ).replaceAll(" → ", " "),
        );
        text(label, x + 599, 639, 14, ivory, "right");
      }
      text(
        localBtn.light +
          " nhẹ    " +
          localBtn.heavy +
          " nặng    " +
          localBtn.block +
          " đỡ    " +
          localBtn.dodge +
          " né",
        x + 16,
        683,
        16,
        ivory,
        "left",
      );
      text(
        v.pendingSkill
          ? "Dừng · " + v.pendingSkill
          : notation(styles[hero].signature, localBtn.light, localBtn.heavy),
        x + 599,
        683,
        16,
        c,
        "right",
      );
    }
    return;
  }
  if (training) {
    const { guide, goal, contact, windup, result, timing, done } =
      training.feedback();
    const { round, passed, perfect, streak } = training.score;
    if (guide) {
      const { route, index, hint, wait, end, opened, remaining } = guide;
      const current = route[index];
      const symbol = (k: (typeof route)[number]) =>
        k === "tag" ? btn.first + " / " + btn.second : btn[k];
      const success = result === "Nối đòn thành công";
      const color = result ? (success ? ice : fire) : wait ? gold : ice;
      panel(217, 466, 846, 167);
      text(
        titles[training.lesson] +
          "    ·    Bước " +
          min(index + 1, route.length) +
          " / " +
          route.length,
        640,
        492,
        18,
        gold,
      );
      const widths = route.map((k) =>
        k === "tag" ? 156 : symbol(k).length > 3 ? 94 : 76,
      );
      let left = 640 - widths.reduce((a, b) => a + b, 0) / 2;
      route.forEach((key, i) => {
        const w = widths[i],
          active = i === index;
        const fill = active ? color : i < index ? "#185054" : "#243e52";
        rect(left + 4, 505, w - 8, 39, fill);
        text(
          symbol(key),
          left + w / 2,
          532,
          21,
          active ? "#081c2b" : i < index ? ice : "#b2c5d4",
        );
        left += w;
      });
      const ready = current && !wait && !result;
      text(
        result ||
          (wait
            ? wait + (current ? "   ·   Chuẩn bị " + symbol(current) : "")
            : "Bấm " + symbol(current) + "   ·   " + hint),
        640,
        581,
        22,
        color,
      );
      const pending =
        wait && current && !result
          ? state.strikes.find((h) => !h.spent && h.lastHit && h.impact > f)
          : undefined;
      if (pending) {
        const ticks = pending.impact - f;
        rect(331, 600, 516, 9, "#385469");
        rect(
          331,
          600,
          516 * (1 - ticks / (pending.impact - pending.start)),
          9,
          gold,
        );
        text(Math.ceil((ticks * 1000) / 60) + " ms", 908, 612, 16, gold);
      } else if (ready && Number.isFinite(end)) {
        rect(331, 600, 516, 9, "#385469");
        rect(
          331,
          600,
          516 * min(1, max(0, remaining / (end - opened))),
          9,
          ice,
        );
        text(Math.ceil((remaining * 1000) / 60) + " ms", 908, 612, 16, ivory);
      } else
        text(
          result
            ? "Tự động tập lại"
            : wait
              ? "Đợi thanh xanh"
              : "Bắt đầu khi sẵn sàng",
          640,
          612,
          16,
          ivory,
        );
      panel(15, 651, 1250, 60);
      text(
        "Lượt " + round + "     Đạt " + passed + "     Chuỗi " + streak,
        40,
        688,
        18,
        gold,
        "left",
      );
      text(
        "P / Start  ·  Chuyển bài và đổi nút",
        1232,
        688,
        17,
        ivory,
        "right",
      );
      return;
    }
    const { light, heavy } = btn;
    const button = goal === "dodge" ? btn.dodge : btn.block;
    const action = contact
      ? button + (goal === "dodge" ? "  ·  Né" : "  ·  Đỡ")
      : notation(goal, light, heavy);
    panel(314, 481, 652, 125);
    text(
      titles[training.lesson] + "    /    Lượt " + round,
      640,
      508,
      17,
      gold,
    );
    text(result || action, 640, 549, 28, result ? ice : ivory);
    if (!result && contact && airTiming.checked) {
      const unit = 500 / (windup + EARLY_TICKS);
      rect(390, 572, 500, 9, gold);
      rect(890 - unit * PERFECT_TICKS, 572, unit * PERFECT_TICKS, 9, ice);
      if (contact - f <= windup + EARLY_TICKS)
        rect(
          388 + unit * (windup + EARLY_TICKS - contact + f),
          566,
          4,
          21,
          ivory,
        );
    } else
      text(
        result
          ? timing || action
          : contact
            ? "Bấm một lần khi đối thủ vung vũ khí"
            : done
              ? "Đã trúng " +
                notation(done, light, heavy) +
                "    ·    Tiếp theo " +
                notation(goal.slice(done.length), light, heavy)
              : light +
                " nhẹ    ·    " +
                heavy +
                " nặng    ·    Bấm lần lượt từ trái sang phải",
        640,
        585,
        17,
      );
    panel(15, 651, 1250, 60);
    text(
      "Đạt " +
        passed +
        "     Chuỗi " +
        streak +
        (contact ? "     Hoàn hảo " + perfect : ""),
      40,
      688,
      18,
      gold,
      "left",
    );
    text(
      (contact && airTiming.checked
        ? "Vàng · thường     Xanh · hoàn hảo      "
        : "") + "P / Start  ·  Đổi bài",
      1232,
      688,
      17,
      ivory,
      "right",
    );
    return;
  }
  if (drill) {
    const { round, perfect, clashes, streak } = drill.score;
    const { contact, launched, result, timing, duration, windup } =
      drill.feedback();
    const clash = drill.lesson === "clash";
    const a = btn.dodge,
      y = btn.heavy;
    const remaining = launched
      ? (contact || launched + duration) - f
      : Infinity;
    const pressed = launched && p.escapeAt >= p.liftAt;
    const counter = p.air === "reversal";
    const color =
      counter || result === "Thoát thường"
        ? gold
        : result && p.recoveredAt < 0
          ? fire
          : remaining <= PERFECT_TICKS
            ? ice
            : remaining <= windup + EARLY_TICKS
              ? gold
              : ivory;
    const label = counter
      ? y + (clash ? "   ·   Phản công để Air Clash" : "   ·   Đập xuống")
      : result === "Air Clash"
        ? "Phản công thành công"
        : result
          ? result
          : pressed
            ? "Đã bấm " + a
            : remaining <= PERFECT_TICKS
              ? a + "   ·   NÉ HOÀN HẢO"
              : remaining <= windup + EARLY_TICKS
                ? a + "   ·   Né thường"
                : launched
                  ? "Canh " + a + " khi vạch vào vùng xanh"
                  : "Chuẩn bị hất tung";
    if (result || airTiming.checked) {
      panel(318, 472, 644, 120);
      text(label, 640, 509, 24, color);
      if (!result) {
        const ticks = launched
          ? (contact || launched + duration) - f
          : duration;
        const unit = 552 / duration;
        rect(364, 533, 552, 10, "#425b70");
        if (launched) {
          rect(
            916 - (windup + EARLY_TICKS) * unit,
            533,
            (windup + EARLY_TICKS - PERFECT_TICKS) * unit,
            10,
            gold,
          );
          rect(916 - PERFECT_TICKS * unit, 533, PERFECT_TICKS * unit, 10, ice);
        }
        rect(914 - unit * max(0, ticks), 526, 5, 24, ivory);
        text("Vàng · thoát thường       Xanh · đảo thế", 640, 574, 16);
      } else {
        text(timing || "Chờ đòn trên không rồi bấm " + a, 640, 543, 17);
        text(
          counter
            ? "Còn " + ((p.airUntil - f) / 60).toFixed(2) + " giây"
            : p.air
              ? "Đang phản công"
              : "Tự động lặp lại",
          640,
          572,
          15,
          ice,
        );
      }
    }
    panel(15, 651, 1250, 60);
    text(
      "Lượt " +
        round +
        "     Hoàn hảo " +
        perfect +
        "     Chuỗi " +
        streak +
        (clash ? "     Air Clash " + clashes : ""),
      40,
      688,
      18,
      gold,
      "left",
    );
    text(
      a + " né   ·   " + y + " phản công   ·   P / Start tùy chỉnh",
      1232,
      688,
      17,
      ivory,
      "right",
    );
    return;
  }
  const color = colors[own];
  panel(15, 651, 1250, 60);
  const base =
    btn.light +
    " nhẹ   " +
    btn.heavy +
    " nặng   " +
    btn.dodge +
    " né   " +
    btn.block +
    " đỡ   " +
    btn.lock +
    " khóa";
  text(base, 38, 687, 16, ivory, "left");
  text(
    [
      lock ? "Đã khóa" : "",
      dc > 0.05 ? "Né " + dc.toFixed(1) + "s" : "",
      gcd > 0.05 ? "Đỡ " + gcd.toFixed(1) + "s" : "",
      ready > f ? "Đổi " + ((ready - f) / 60).toFixed(1) + "s" : "Đổi sẵn sàng",
    ]
      .filter(Boolean)
      .join("   ·   "),
    665,
    687,
    16,
    gold,
  );
  text(
    (pad ? "Tay cầm ✓" : "Chờ tay cầm") + "   ·   P / Start",
    1230,
    687,
    16,
    pad ? ice : ivory,
    "right",
  );
  if (state.routeEnd > f && f >= counterUntil && !ending) {
    panel(424, 82, 304, 40);
    const title = state.route.replace(/^[LH](?: › [LH])*(?=  ·)/, (key) =>
      keysFor(key.replaceAll(" › ", "")).replaceAll(" → ", " "),
    );
    text(
      title,
      576,
      107,
      title.length > 34 ? 11 : title.length > 22 ? 13 : 15,
      color,
    );
    if (state.chainEnd > f)
      rect(460, 116, (232 * (state.chainEnd - f)) / comboWindow, 3, gold);
  }
  if (
    !online &&
    bot.value === "combo" &&
    !p.air &&
    active &&
    !ending &&
    f >= until &&
    f >= counterUntil
  ) {
    const next = state.pendingSkill
      ? "Dừng để ra " + state.pendingSkill
      : state.path
        ? ["L", "H"]
            .filter((k) => style.moves[state.path + k])
            .map(
              (k) =>
                keysFor(k) +
                "  " +
                (style.moves[state.path + k].skill?.name ??
                  style.moves[state.path + k].name),
            )
            .join("     /     ")
        : signature;
    panel(353, 553, 574, 43);
    text(next, 640, 580, next.length > 46 ? 14 : 17, state.path ? gold : ice);
  }
}
function drawCountdown() {
  const waiting = countdown > 0;
  const progress = waiting
    ? ((introMs - countdown) % 1000) / 1000
    : -countdown / fightBannerMs;
  const pulse = 1 + 0.22 * (1 - min(1, progress * 4)) ** 3;
  g.save();
  g.translate(640, 220);
  g.scale(pulse, pulse);
  if (!waiting) g.globalAlpha = min(1, (1 - progress) * 2);
  g.shadowColor = "#07101f";
  g.shadowBlur = 10;
  const label = waiting ? String(Math.ceil(countdown / 1000)) : "ĐẤU!";
  g.font = "900 " + (waiting ? 100 : 68) + "px system-ui";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 9;
  g.strokeStyle = "#27180e";
  g.strokeText(label, 0, 0);
  g.shadowBlur = 0;
  const fill = g.createLinearGradient(0, -32, 0, 32);
  fill.addColorStop(0, "#fffdeb");
  fill.addColorStop(1, "#ffb33c");
  g.fillStyle = fill;
  g.fillText(label, 0, 0);
  g.restore();
}
let endTicks = 0;
let last = performance.now(),
  acc = 0;
let completed = false,
  firstReward = false;
function frame(now: number) {
  const elapsed = max(0, min(0.1, (now - last) / 1000));
  if (online || (!menu.open && !$("#history").hasAttribute("open"))) {
    // Only physics uses the capped delta. A slow frame must not extend the intro.
    if (countdown > -fightBannerMs)
      countdown = max(-fightBannerMs, countdown - max(0, now - last));
    morph = max(0, morph - elapsed);
    impactFX.update(elapsed);
    knockouts.update(elapsed);
    if (!state.ending && !(state.impact && stopTicks[state.impact.weight]))
      animationTime += elapsed;
  }
  if (boss && state.ending > 0) {
    if (!completed) {
      const save = readSave();
      if (!preview && !requirement(save, region, tour)) {
        firstReward = reward(save, region);
        if (!storeSave(save)) notify("Không lưu được phần thưởng");
      }
      completed = true;
    }
    if (endTicks > 130) {
      if (preview) {
        location.href = "?practice=story&tour=1&panel=boss";
        return;
      }
      location.href =
        "?practice=story&victory=" +
        region +
        (firstReward ? "&first=1" : "") +
        (tour ? "&tour=1" : "");
      return;
    }
  }
  endTicks = state.ending ? endTicks + elapsed * 60 : 0;
  acc += elapsed;
  last = now;
  while (acc >= 1 / 60) {
    tick();
    acc -= 1 / 60;
  }
  render(performance.now());
  if (countdown > -fightBannerMs) drawCountdown();
  if (monster && morph)
    transformation(g, monster, region, state.foe, 1 - morph / 2.1);
  else if (boss && tour && state.foe < 2 && !state.ending) {
    panel(462, 5, 236, 19);
    text("N / View   ·   Thử dạng kế tiếp", 580, 15, 13, gold);
  }
  requestAnimationFrame(frame);
}

export async function start(
  isOnline: boolean,
  setStatus: (s: string) => void,
  selection?: Match,
) {
  online = isOnline;
  notify = setStatus;
  match = selection;
  if (boss) {
    monster = await loadMonster(region);
    const save = readSave(),
      lead = save.slot;
    settings.story = { region, ...stats(save) };
    teamPick.selectedIndex = 0;
    teamPick.disabled = true;
    bot.disabled = true;
    match = {
      local: false,
      pads: controllers().map((p) => p.index),
      arena: encounter.arena,
      teams: [
        [party[lead], ...party.filter((_, i) => i !== lead)],
        encounter.forms,
      ],
    };
  }
  if (match) {
    settings.arena = match.arena;
    fighterScale = 1.22;
    const painting = await loadArena(match.arena);
    bg.width = 1280;
    bg.height = 720;
    const floor = bg.getContext("2d")!;
    floor.drawImage(painting, 0, 0, 1280, 720);
    // Keep weapon trails and telegraphs legible over bright stone and lava.
    const shade = floor.createLinearGradient(0, 0, 0, 720);
    shade.addColorStop(0, "#07132299");
    shade.addColorStop(0.25, "#07132219");
    shade.addColorStop(0.5, "#07132245");
    shade.addColorStop(0.85, "#07132221");
    shade.addColorStop(1, "#071322aa");
    floor.fillStyle = shade;
    floor.fillRect(0, 0, 1280, 720);
    const pads = controllers();
    usingPad = match.pads.length > 0;
    old =
      pads
        .find((p) => p.index === match!.pads[0])
        ?.buttons.map((b) => b.pressed) ?? [];
    old2 =
      pads
        .find((p) => p.index === match!.pads[1])
        ?.buttons.map((b) => b.pressed) ?? [];
    paths[0].length = paths[1].length = 0;
    reset();
  }
  const participants = match?.teams.flat() ?? [0, 1, 2, 3, 4, 5];
  await Promise.all([loadLegends(participants), loadAvatars(participants)]);
  stage = await initStage(
    bg,
    canvas,
    (context, id, angle, step, time, flash, pose) => {
      const before = g;
      g = context;
      g.save();
      if (pose.name === "die")
        g.globalAlpha = Math.max(0, 1 - pose.progress * 1.8);
      if (flash) g.filter = "brightness(190%)";
      if (settings.arena) {
        g.shadowColor = "#08111c";
        g.shadowBlur = 2;
        g.shadowOffsetY = 1;
      }
      drawFighter(g, id, 160, settings.arena ? 176 : 170, pose);
      g.filter = "none";
      g.restore();
      g = before;
    },
    fighterScale,
  );
  last = performance.now();
  acc = 0;
  requestAnimationFrame(frame);
  if (online) {
    try {
      const { Client } = await import("colyseus.js");
      const room = await new Client("ws://127.0.0.1:2567").joinOrCreate(
        "arena",
      );
      notify("Phòng " + room.roomId + " · Chờ người thứ hai mở PvP online");
      let playing = false,
        done = false;
      room.onMessage("snapshot", (v: Snapshot) => {
        if (!playing) {
          notify("PvP · Đội " + (v.side + 1) + " · Phòng " + room.roomId);
          playing = true;
        }
        state = v;
        remember(state);
      });
      room.onMessage("result", ({ winner, reason }) => {
        done = true;
        send = undefined;
        state.ending = winner === state.side ? 1 : -1;
        notify(
          (reason === "left" ? "Đối thủ đã rời trận" : "Trận kết thúc") +
            " · Nhấn PvP online để tìm trận mới",
        );
      });
      room.onLeave(() => {
        if (!done) notify("Đã mất kết nối · Nhấn PvP online để thử lại");
        send = undefined;
      });
      send = (cmd) => {
        if (playing) room.send("input", cmd);
      };
      window.addEventListener("pagehide", () => room.leave());
    } catch {
      notify("Không kết nối được server · Chọn Đấu bot để tập offline");
    }
  } else {
    const update = () =>
      notify(
        [
          arenas.find((a) => a.id === settings.arena)?.name,
          boss
            ? encounter.name + " · " + encounter.tip
            : duel
              ? "P1 vàng · P2 xanh"
              : "Offline",
          training || drill || immortal.checked ? "Máu vô hạn" : "",
          training || drill || fast.checked ? "Hồi đổi 1 giây" : "",

          "P / Start · Tùy chỉnh",
        ]
          .filter(Boolean)
          .join("  ·  "),
      );
    fast.onchange = immortal.onchange = update;
    update();
  }
}
