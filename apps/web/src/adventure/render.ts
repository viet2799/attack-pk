import { partyPose } from "../partyMoves";
import { comboFx } from "../comboFx";
import { levelInfo } from "./progression";
import { beacons, zone, zones } from "./atlas";
import { chart } from "./chart";
import {
  actorLighting,
  followCamera,
  lens,
  lightGround,
  lightsFor,
  makeWater,
  pitch,
} from "./depth";
import {
  skillCost,
  ultimateCost,
  aerialHits,
  airWindow,
} from "@vd/battle-core";
import {
  colors,
  names,
  styles,
  notation,
  finishRoutes,
  finishers,
  poseFor,
} from "@vd/game-data";
import { cueProgress, comboPose, type Animation } from "../fighters";
import { drawAvatar } from "../portraits";
import { labels } from "../bindings";
import { forest, glow, oval } from "./forest";
import {
  party,
  spots,
  chests,
  npc,
  gate,
  shrine,
  river,
  dist,
  type Point,
  type createWorld,
} from "./world";
export function makeRenderer(
  g: CanvasRenderingContext2D,
  game: ReturnType<typeof createWorld>,
  art: Parameters<typeof forest>[0],
  portraits: HTMLImageElement[],
  dojo = false,
) {
  const { map, objects, nearby, draw } = forest(art),
    drawChart = chart(portraits),
    { w } = game,
    { p, s } = w;
  const camera = followCamera(p),
    actor = actorLighting(g),
    water = makeWater(objects, map),
    focusLens = lens(g);
  const gold = "#ffda90",
    ice = "#8af2dc",
    light = "#fff5d6",
    ink = "#061824e8",
    red = "#ff795d",
    tau = 2 * Math.PI;
  function box(x: number, y: number, b: number, h: number, c: string) {
    g.fillStyle = c;
    g.fillRect(x, y, b, h);
  }
  function text(
    t: string,
    x: number,
    y: number,
    size = 18,
    c = light,
    align: CanvasTextAlign = "center",
  ) {
    g.font = "bold " + size + "px system-ui";
    g.textAlign = align;
    g.fillStyle = c;
    g.shadowColor = "#031321";
    g.shadowBlur = 4;
    g.fillText(t, x, y);
    g.shadowBlur = 0;
  }
  function ring(x: number, y: number, r: number, c: string, v = 1, width = 2) {
    g.strokeStyle = c;
    g.lineWidth = width;
    g.beginPath();
    g.ellipse(x, y, r, r * v, 0, 0, tau);
    g.stroke();
  }
  function panel(x: number, y: number, width: number, height: number) {
    box(x, y, width, height, ink);
    box(x, y, 3, height, "#d4ac68");
    box(x + 3, y, width - 3, 1, "#f3d89b5e");
  }
  const vignette = g.createRadialGradient(640, 340, 210, 640, 340, 765);
  vignette.addColorStop(0, "#09243c00");
  vignette.addColorStop(0.7, "#00162d32");
  vignette.addColorStop(1, "#030916cf");
  return (
    t: number,
    pad: boolean,
    ps: boolean,
    use: string,
    run: string,
    saved: boolean,
  ) => {
    const region = zone(p.x, p.y);
    const btn = labels(pad, ps);
    g.imageSmoothingEnabled = false;
    g.save();
    const { x0, y0, width, height, mid } = camera(g, w, t);
    const visible = (o: Point, margin = 0) =>
      o.x > x0 - 215 - margin &&
      o.x < x0 + width + 215 + margin &&
      o.y > y0 - 60 - margin &&
      o.y < y0 + height + 400 + margin;
    const scene = nearby(
      x0 - 600,
      y0 - 600,
      width + 1200,
      height + 1450,
    ).filter((o) => visible(o, 340));
    const lights = lightsFor(scene, w, t);
    const depth = (o: Point) =>
      1 + Math.min(0.09, Math.max(-0.075, ((o.y - y0) / height - 0.54) * 0.19));
    draw(g, x0, y0, width, height, t);
    box(x0, y0, width, height, "#07123550");
    if (x0 < 4096 && y0 < river + 110 && y0 + height > river - 110)
      water(g, t, x0, width);

    lightGround(g, lights);
    const { air } = w;
    const figure = (id: number, u: Point, pose: Animation, scale = 1) =>
      actor(
        id,
        u,
        pose,
        scale,
        lights,
        depth(u),
        u === p ? air.lift : air.group.some((e) => e === u) ? air.enemyLift : 0,
      );
    const layers: { y: number; draw: () => void }[] = [];
    const add = (o: Point, draw: () => void) => {
      if (visible(o)) layers.push({ y: o.y, draw });
    };
    for (const o of scene)
      add(o, () => {
        const cut =
          o.y >= p.y &&
          o.y - p.y < (o.kind === "tree" ? 382 : 308) &&
          Math.abs(o.x - p.x) < 164;
        const cover = cut
          ? Math.min(
              1,
              (164 - Math.abs(o.x - p.x)) / 50,
              (o.y - p.y) / 38,
              ((o.kind === "tree" ? 382 : 308) - (o.y - p.y)) / 70,
            )
          : 0;
        g.globalAlpha = 1 - 0.68 * cover;
        g.save();
        g.translate(o.x, o.y);
        const tree = o.kind === "tree";
        const z = tree ? depth(o) : 1;
        const sway = tree
          ? Math.sin(t * 1.2 + o.x) * 0.012 + Math.sin(t * 0.73 + o.y) * 0.006
          : 0;
        g.transform(
          z,
          0,
          tree ? (mid - o.x) * 0.00018 + sway : 0,
          z * (tree ? 1 / pitch : 1.04),
          0,
          0,
        );
        g.drawImage(o.img, -180, -324, 360, 360);
        g.restore();
        g.globalAlpha = 1;
        if (o.kind === "lamp") {
          g.save();
          g.globalCompositeOperation = "lighter";
          glow(g, o.x, o.y - 95, 134 + 9 * Math.cos(t * 3 + o.x), "#ff7c2770");
          glow(g, o.x, o.y - 95, 44, "#ffda91a1");
          g.restore();
        }
        if (o.kind === "house") {
          const xx = o.x + (o.variant % 2 ? -88 : 80),
            yy = o.y - 158;
          glow(g, xx, yy, 180 + Math.sin(5 * t + o.x) * 11, "#ff57178c");
          for (let i = 0; i < 15; i++) {
            const q = (i * 0.3751 + t * 0.47) % 1;
            oval(
              g,
              xx + Math.sin(2 * i) * 30 + q * 52,
              yy - 45 - q * 204,
              19 + q * 36,
              13 + q * 44,
              "rgba(26,21,34," + 0.26 * (1 - q) + ")",
            );
          }
          for (let i = 0; i < 64; i++) {
            const q = (i * 0.32847 + t * (1.15 + 0.24 * Math.sin(i))) % 1;
            const u =
              xx +
              Math.sin(i * 7.31) * 46 * (1 - q * 0.55) +
              Math.sin(t * 6 + i) * 8 +
              q * 9;
            const y = yy - q * (47 + 37 * Math.sin(i * 14.6));
            box(
              u,
              y,
              6 + (1 - q) * 11,
              9 + (1 - q) * 13,
              q > 0.7 ? "#fa4b1780" : q > 0.4 ? "#ff6f14b9" : "#ffcc57ed",
            );
          }
          for (let i = 0; i < 20; i++) {
            const q = (i * 0.419 + t * 0.5) % 1;
            box(
              xx + Math.sin(i + t + q) * 51 + q * 38,
              yy - q * 147,
              3,
              5,
              "#ffca6b",
            );
          }
        }
      });
    for (const e of w.enemies)
      if (e.elite && e.hp && visible(e.home)) {
        const x = e.home.x - 90,
          y = e.home.y - 115;
        for (const side of [-1, 1]) {
          box(x + side * 240, y - 30, 6, 137, "#463029");
          box(x + side * 240 - 16, y - 29, 38, 66, "#9e3442");
          text("◆", x + side * 240 + 3, y + 10, 19, gold);
        }
      }
    for (const [i, b] of beacons.entries())
      if (i >= 2)
        add(b, () => {
          const c = s.lamps.includes(i) ? ice : gold;
          ring(b.x, b.y, 76, c, 0.54);
          glow(g, b.x, b.y - 94, 125, c + "85");
          for (let n = 0; n < 8; n++) {
            const a = t * 0.65 + (n * Math.PI) / 4;
            oval(g, b.x + Math.cos(a) * 74, b.y + Math.sin(a) * 37, 3, 3, c);
          }
          text(b.name, b.x, b.y - 198, 19, c);
        });
    add(npc, () => {
      figure(3, npc, { name: "idle", angle: 2.25, progress: t % 1 });
      text("Hải Nguyệt", npc.x, npc.y - 108, 16, ice);
      text(
        s.met ? "◇" : "!",
        npc.x,
        npc.y - 134 + Math.sin(t * 3) * 4,
        26,
        gold,
      );
    });
    for (const [i, o] of chests.entries())
      add(o, () => {
        g.drawImage(
          art.chests,
          0,
          s.loot[i] ? 64 : 0,
          32,
          32,
          o.x - 35,
          o.y - 58,
          70,
          70,
        );
        if (!s.loot[i]) glow(g, o.x, o.y - 35, 70, "#ffbd469f");
      });
    add(shrine, () => {
      const { x, y } = shrine,
        c = s.checkpoint ? ice : gold;
      ring(x, y, 69, c, 0.5);
      box(x - 15, y - 97, 30, 98, "#23343e");
      box(x - 29, y - 14, 58, 16, "#58615e");
      box(x - 25, y - 100, 50, 8, c);
      glow(g, x, y - 117, 110, c + "af");
      oval(g, x, y - 123 + Math.sin(t * 4) * 5, 10, 20, c);
      text("Đèn hồi sinh", x, y - 163);
    });
    add(gate, () => {
      const { x, y } = gate;
      glow(g, x, y - 74, 185, "#62fdd899");
      for (let i = 0; i < 5; i++)
        ring(x, y - 82, 68 + i * 6, ice + "99", 1 + 0.05 * Math.sin(t * 3 + i));
      for (const a of [-114, 94]) {
        box(x + a, y - 198, 20, 200, "#7c3730");
        box(x + a, y - 198, 5, 200, "#de8053");
      }
      box(x - 158, y - 210, 316, 20, "#192534");
      box(x - 151, y - 191, 302, 7, gold);
      box(x - 130, y - 160, 260, 10, "#a85134");
      text("CỔNG VẠN LINH", x, y - 230, 22, gold);
    });
    const { cast, age, path } = w.combo;
    const hero = party[s.slot],
      m = styles[hero].moves[w.combo.path],
      swing = m && w.combo.age < m.ticks;
    const attack = swing ? comboPose(hero, path, age) : undefined;
    add(p, () => {
      ring(p.x, p.y, 37, ice, 0.39);
      if (w.guard || w.shield)
        ring(p.x, p.y - 43, 58, w.shield ? gold : ice, 0.99, 4);
      const strike = air.windup && aerialHits[air.windup];
      const cue = strike && poseFor(hero, strike.pose);
      const pose = cue
        ? cue.clip
        : air.lift
          ? "evade"
          : w.dash
            ? "evade"
            : w.guard
              ? "guard"
              : cast
                ? (partyPose(
                    hero,
                    cast.path,
                    age,
                    cast.impact,
                    cast.duration,
                    true,
                  )?.name ?? cast.cue.clip)
                : swing
                  ? attack!.name
                  : p.walk
                    ? "run"
                    : "idle";
      if (w.hurt > 8) g.filter = "brightness(200%)";
      figure(
        hero,
        p,
        {
          angle: p.face,
          name: pose,
          progress:
            cue && strike
              ? cueProgress(
                  { ...cue, impact: strike.delay, ticks: strike.delay + 7 },
                  w.f - air.start,
                )
              : air.lift
                ? 0.45
                : w.dash
                  ? 1 - w.dash / 15
                  : cast
                    ? cueProgress(
                        {
                          ...cast.cue,
                          impact: cast.impact,
                          ticks: cast.duration,
                        },
                        age,
                      )
                    : swing
                      ? attack!.progress
                      : p.walk
                        ? p.step % 1
                        : (t * 0.64) % 1,
        },
        1.18,
      );
      g.filter = "none";
      if (strike && air.target) {
        const phase = (w.f - air.start) / strike.delay;
        if (phase > 0.6) {
          g.save();
          g.translate(p.x, p.y - air.lift - 42);
          g.rotate(p.face);
          const arc = (phase - 0.6) * 6 - 1.2;
          for (let j = 0; j < 4; j++) {
            g.strokeStyle = j ? colors[hero] + "99" : "#fff8d0";
            g.lineWidth = 5 - j;
            g.beginPath();
            g.arc(0, 0, 75 - j * 4, arc - 1.15, arc);
            g.stroke();
          }
          g.restore();
        }
      }
      if (!cue && !air.lift && !w.guard && !w.dash && (cast || swing))
        comboFx(
          g,
          hero,
          p.x,
          p.y,
          p.face,
          cast ? w.combo.route : path,
          age,
          cast ? { impact: cast.impact, ticks: cast.duration } : undefined,
        );
    });
    for (const e of w.enemies) {
      if (!visible(e) || (!e.hp && w.f - e.die > 25)) continue;
      if (e.wind && e.hp) {
        const r = e.k === 3 ? 180 : 122;
        g.save();
        g.translate(e.x, e.y);
        g.rotate(e.face);
        if (e.k === 2) box(0, -9, 425, 18, "#ff4c4c66");
        else {
          g.beginPath();
          g.moveTo(0, 0);
          g.arc(0, 0, r, -2.08, 2.08);
          g.closePath();
          g.fillStyle = "#ff391c47";
          g.fill();
          g.strokeStyle = red;
          g.stroke();
        }
        g.restore();
      }
      add(e, () => {
        if (!e.hp) g.globalAlpha = Math.max(0, 1 - (w.f - e.die) / 25);
        if (w.f - e.flash < 4) g.filter = "brightness(210%)";
        figure(
          e.skin,
          e,
          {
            angle: e.face,
            name: !e.hp
              ? "die"
              : air.group.includes(e) && air.enemyLift
                ? "hurt"
                : e.wind
                  ? "heavy"
                  : e.stun
                    ? "hurt"
                    : e.walk
                      ? "run"
                      : "idle",
            progress: !e.hp
              ? (w.f - e.die) / 25
              : e.wind
                ? 0.54 * (1 - e.wind / 39)
                : e.walk
                  ? (w.f * 0.02) % 1
                  : (t * 0.6) % 1,
          },
          e.k === 3 ? 1.55 : 0.92,
        );
        g.globalAlpha = 1;
        g.filter = "none";
        if (!e.hp) return;
        const y =
          e.y -
          (air.group.includes(e) ? air.enemyLift : 0) -
          (e.k === 3 ? 150 : 91);
        box(e.x - 30, y, 60, 6, ink);
        box(e.x - 30, y, (60 * e.hp) / e.max, 5, red);
        if (e.id === w.focus) ring(e.x, e.y, 36, gold, 0.43);
        if (e.wind || e.k === 3)
          text(
            e.wind ? "!" : e.elite ? "Tinh anh" : "Hắc Kiếm",
            e.x,
            y - 9,
            e.wind ? 25 : 16,
            e.wind ? red : gold,
          );
      });
    }
    const impact = w.impact,
      ageSlam = w.f - impact.at;
    if (ageSlam < 40) {
      g.save();
      g.translate(impact.x, impact.y);
      const fade = 1 - ageSlam / 40;
      const spread = 1 - (1 - Math.min(1, (ageSlam + 2) / 18)) ** 3;
      const r = impact.radius * spread;
      // Jagged stone fractures stay on the floor behind the actors.
      g.globalAlpha = fade;
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4;
        g.save();
        g.rotate(a);
        g.beginPath();
        g.moveTo(0, 0);
        for (let k = 1; k <= 5; k++)
          g.lineTo(
            k * r * (0.12 + 0.058 * Math.sin(i * 17)),
            Math.sin(i + k * 4) * 11,
          );
        g.strokeStyle = "#241622";
        g.lineWidth = 6;
        g.stroke();
        g.strokeStyle = "#ffb03d";
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.max(0, 1 - ageSlam / 20);
      glow(g, 0, 0, r + 50, "#ff741ab0");
      ring(0, 0, r, "#ff8b27", 1, 16 * fade);
      ring(0, 0, r - 4, "#fff5bd", 1, 5 * fade);
      ring(0, 0, r * 0.68, "#ffdd77", 1, 2);
      g.restore();
    }
    layers.sort((a, b) => a.y - b.y).forEach((l) => l.draw());
    if (ageSlam < 32) {
      g.save();
      g.translate(impact.x, impact.y);
      const v = (ageSlam + 1) / 33;
      g.globalAlpha = 1 - v;
      for (let j = 0; j < 36; j++) {
        const a = j * 2.4,
          d = (88 + Math.sin(j * 31) * 45) * (1 - (1 - v) ** 4);
        const x = Math.cos(a) * d,
          y = Math.sin(a) * d;
        const lift = 4 * v * (1 - v) * (64 + Math.cos(j * 4) * 47);
        g.save();
        g.translate(x, y - lift);
        g.rotate(j + v * 10);
        if (j % 3 === 0) {
          box(-6, -4, 13, 10, "#482c2b");
          box(-6, -4, 13, 3, "#fca54c");
        } else box(-2, -8, 4, 15, "#fff0a1");
        g.restore();
        if (j % 2 === 0)
          oval(
            g,
            x * 1.45,
            y * 1.45 - 12,
            13 + v * 26,
            9 + v * 13,
            "#f8bb775c",
          );
      }
      g.restore();
      if (impact.count > 1)
        text("× " + impact.count, impact.x, impact.y - 140 - v * 65, 26, gold);
    }
    for (const wave of w.waves) {
      const v = 1 - wave.life / 15;
      g.save();
      g.translate(wave.x, wave.y - 27);
      g.rotate(wave.a);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = (1 - v) * 0.8;
      const r = wave.radius;
      if (
        wave.kind === "beam" ||
        wave.kind === "dash" ||
        wave.kind === "thrust"
      ) {
        box(0, -24, r, 48, wave.color + "63");
        box(0, -4, r, 8, "#fff6c5");
        for (let j = 0; j < 10; j++)
          box(
            r * ((v * 1.6 + j * 0.36) % 1),
            Math.sin(j * 12) * 38,
            42,
            3,
            wave.color,
          );
      } else {
        const arc =
          wave.kind === "slash" ? 1.32 : wave.kind === "cone" ? 0.93 : Math.PI;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, r, -arc, arc);
        g.closePath();
        g.fillStyle = wave.color + "33";
        g.fill();
        for (let j = 0; j < 3; j++) {
          g.beginPath();
          g.arc(0, 0, r * (0.78 + v * 0.22) - j * 10, -arc, arc);
          g.lineWidth = j === 0 ? 6 : 3;
          g.strokeStyle = j === 0 ? light : wave.color;
          g.stroke();
        }
      }
      g.restore();
    }
    for (const o of w.shots) {
      glow(g, o.x, o.y - 32, 37, o.color);
      oval(g, o.x, o.y - 32, 9, 9, light);
    }
    for (const o of w.effects) {
      const v = 1 - o.life / o.max;
      g.globalAlpha = 1 - v;
      ring(o.x, o.y - 27, o.radius * v, o.c, 0.7, 4);
      for (let i = 0; i < 10; i++) {
        const a = (tau * i) / 10;
        box(
          o.x + Math.cos(a) * v * o.radius,
          o.y - 40 + Math.sin(a) * v * o.radius,
          5,
          5,
          o.c,
        );
      }
      if (o.label) text(o.label, o.x, o.y - 98 - v * 62, 23, o.c);
      g.globalAlpha = 1;
    }
    g.save();
    g.globalCompositeOperation = "screen";
    for (const o of scene) {
      if (o.kind === "house") {
        const fx = o.x + (o.variant % 2 ? -88 : 80);
        glow(g, fx, o.y - 167, 223 + 18 * Math.sin(t * 5 + o.x), "#ff642591");
        for (const dx of [-102, 98])
          glow(g, o.x + dx, o.y - 69, 90, "#ff882c8a");
      }
    }
    g.restore();
    g.restore();
    focusLens();
    if (region === 3) {
      for (let i = 0; i < 10; i++)
        glow(
          g,
          ((i * 327 + t * 16 - x0 * 0.4 + 9600) % 1600) - 160,
          460 + 160 * Math.sin(i * 15 + t * 0.3),
          260,
          "#926cd22b",
        );
    }
    for (let i = 0; i < 6; i++) {
      const x =
        (i * 372 + Math.sin(t * 0.26 + i) * 32 - x0 * 0.64 + 16000) % 1600;
      g.globalAlpha =
        (region === 3 ? 0.08 : 0.5) +
        (region === 3 ? 0.04 : 0.28) * Math.cos(i * 13 + t * 0.74);
      g.save();
      g.translate(x, 0);
      g.transform(1, 0, -0.54, 1, 0, 0);
      const grad = g.createLinearGradient(-115, 0, 115, 0);
      grad.addColorStop(0, "#ffeca900");
      grad.addColorStop(0.45, "#ffecad26");
      grad.addColorStop(0.7, "#fff8c91f");
      grad.addColorStop(1, "#ffeca900");
      g.fillStyle = grad;
      g.fillRect(-115, 0, 230, 720);
      g.restore();
    }
    g.globalAlpha = 1;
    g.fillStyle = vignette;
    g.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 91; i++) {
      const x =
          ((i * 139 + Math.sin(t + i) * 25 + t * 11 - x0 * 0.5 + 10940) %
            1340) -
          20,
        y = ((i * 311 + t * 19 - y0 * 0.58 + 10800) % 770) - 20;
      box(
        x,
        y,
        i % 3 ? 3 : 7,
        3,
        ["#ff945a9d", "#bff877bf", "#a7faffba", "#ed94ffb0"][region],
      );
      if (i % 6 === 0) glow(g, x, y, 12, "#ffe67888");
    }
    // Embers close to the lens travel faster than the ash in the middle plane.
    for (let j = 0; region === 0 && j < 14; j++) {
      const x =
        ((j * 521 + 26 * t + Math.sin(t + j) * 56 - 1.23 * x0 + 6500) % 1460) -
        90;
      const y = ((j * 271 + 41 * t - y0 * 1.14 + 5500) % 850) - 65;
      if (Math.abs(y - 360) < 175 && Math.abs(x - 640) < 415) continue;
      const r = 4 + 2 * Math.sin(t + j);
      glow(g, x, y, 5 * r, "#ff8a2c37");
      oval(g, x, y, r, r, "#ffd98c51");
    }
    panel(26, 24, 310, 175);
    const { level, progress, needed } = levelInfo(s.xp);
    text("Cấp " + level, 45, 181, 15, gold, "left");
    text(
      level === 20 ? "Tối đa" : progress + " / " + needed + " EXP",
      318,
      181,
      14,
      ice,
      "right",
    );
    box(45, 187, 273, 4, "#33454e");
    box(45, 187, (273 * progress) / needed, 4, "#a38aff");
    drawAvatar(g, hero, 71, false);
    text(names[hero], 118, 50, 20, gold, "left");
    text(s.hp[s.slot] + " / 100", 319, 50, 15, light, "right");
    box(118, 62, 201, 10, "#33454e");
    box(118, 62, (201 * s.hp[s.slot]) / 100, 10, ice);
    const rageColor = s.rage === 0 || w.blocked > w.f ? red : gold;
    text("NỘ", 118, 96, 13, rageColor, "left");
    box(147, 85, 130, 10, "#34424c");
    box(147, 85, 1.3 * s.rage, 10, rageColor);
    for (let j = 1; j < 4; j++) box(147 + 32.5 * j, 85, 2, 10, ink);
    text(String(s.rage), 319, 96, 15, rageColor, "right");
    g.save();
    g.translate(0, 33);
    if (air.stage && s.rage) {
      const stage = air.stage;
      const titles = {
        launch: "Hất tung",
        chase: "Air Combo",
        light: "Air Combo",
        relay: "Đổi tướng",
        tag: "Switch Combo",
      };
      const hints = {
        launch: btn.dodge + " · Đuổi theo",
        chase: btn.light + " · Đánh trên không",
        light: btn.heavy + " · Đánh nặng",
        relay: btn.first + " / " + btn.second + " · Nối đòn",
        tag: btn.heavy + " · Đập đất",
      };
      const next =
        air.windup === "light"
          ? "light"
          : air.windup === "heavy"
            ? "relay"
            : stage;
      panel(26, 177, 310, 66);
      text(
        titles[stage] + (air.group.length > 1 ? " × " + air.group.length : ""),
        42,
        201,
        16,
        ice,
        "left",
      );
      text(
        air.windup === "slam" ? "Đập đất" : hints[next],
        42,
        225,
        15,
        gold,
        "left",
      );
      const time = air.windup
        ? 1 - (w.f - air.start) / aerialHits[air.windup].delay
        : (air.until - w.f) / airWindow[stage];
      box(30, 238, 305 * Math.max(0, time), 4, air.windup ? gold : ice);
    } else if (w.f < w.combo.until || !s.rage || cast) {
      panel(26, 177, 310, 62);
      const seq = w.combo.route;
      const special = finishRoutes.includes(path);
      const preview =
        w.combo.confirmed && m?.skill
          ? special
            ? finishers[hero].name
            : m.skill.name
          : "";
      const desc = preview
        ? preview + " · " + (special ? ultimateCost : skillCost) + " nộ"
        : w.combo.label;
      const keys = notation(seq, btn.light, btn.heavy);
      if (w.combo.buffered) {
        const next = notation(w.combo.buffered, btn.light, btn.heavy);
        text("＋ " + next, 324, 201, next.length > 14 ? 12 : 15, gold, "right");
      }
      text(keys, 42, 201, keys.length > 26 ? 12 : 16, ice, "left");
      const label = !s.rage && !cast ? "Cạn nộ · Khóa né và chiêu" : desc;
      text(
        label,
        42,
        225,
        label.length > 30 ? 13 : 15,
        !s.rage && !cast ? red : gold,
        "left",
      );
    }
    g.restore();
    for (const [i, n] of [0, 1, 2].filter((k) => k !== s.slot).entries()) {
      const x = 45 + i * 143;
      text(
        (i ? btn.second : btn.first) + "  " + names[party[n]],
        x,
        133,
        15,
        light,
        "left",
      );
      box(x, 144, 118, 5, "#34424c");
      box(x, 144, (118 * s.hp[n]) / 100, 5, colors[party[n]]);
    }
    panel(475, 24, 330, 71);
    text(dojo ? "TẬP COMBO" : zones[region].toUpperCase(), 640, 51, 17, gold);
    const remaining = w.enemies.filter(
      (e) => e.elite && e.hp && zone(e.home.x, e.home.y) === region,
    ).length;
    text(
      dojo
        ? "Sát thương   " + (w.enemies[0].max - w.enemies[0].hp)
        : region
          ? remaining
            ? "Tinh anh còn lại  ·  " + remaining
            : "Đã dẹp các trại tinh anh"
          : game.objective(),
      640,
      79,
      18,
    );
    if (!dojo) {
      panel(1090, 23, 163, 167);
      drawChart(g, w, false, pad, use);
      text((pad ? "Select" : "M") + "  ·  Bản đồ", 1171, 212, 16, gold);
      const goal = region
        ? !s.lamps.includes(region + 1)
          ? beacons[region + 1]
          : (w.enemies
              .filter(
                (e) => e.elite && e.hp && zone(e.home.x, e.home.y) === region,
              )
              .sort((a, b) => dist(a, p) - dist(b, p))[0] ??
            beacons[region + 1])
        : p.x < 4096 && p.y > 2210 && game.target().y < river
          ? { x: 2048, y: 1970 }
          : game.target();
      if (dist(goal, p) > 245 && (region || !s.won)) {
        const a = Math.atan2(goal.y - p.y, goal.x - p.x);
        g.save();
        g.translate(640 + Math.cos(a) * 364, 360 + Math.sin(a) * 205);
        g.rotate(a);
        g.fillStyle = gold;
        g.beginPath();
        g.moveTo(13, 0);
        g.lineTo(-10, -10);
        g.lineTo(-5, 0);
        g.lineTo(-10, 10);
        g.fill();
        g.restore();
      }
      const at = spots.findIndex((o) => dist(o, p) < 146);
      const lamp = beacons.findIndex((b, i) => i >= 2 && dist(b, p) < 146);
      if ((at >= 0 || lamp >= 0) && !w.dialog) {
        panel(475, 559, 330, 49);
        text(
          use +
            "   ·   " +
            (lamp >= 0
              ? s.lamps.includes(lamp)
                ? "Hồi máu toàn đội"
                : "Thắp đèn và hồi máu"
              : (["Trò chuyện", "Thắp đèn và hồi máu", "Khiêu chiến Sơn Vương"][
                  at
                ] ?? (s.loot[at - 3] ? "Đã mở" : "Mở rương"))),
          640,
          591,
          19,
          gold,
        );
      }
    } else {
      panel(943, 26, 312, 168);
      text("CHUỖI THỬ", 1099, 54, 16, gold);
      ["LH", "LLH", "HHL", "LLLHHH"].forEach((seq, i) =>
        text(
          notation(seq, btn.light, btn.heavy) +
            "   ·   " +
            (seq.length === 6
              ? "Tất sát"
              : styles[hero].moves[seq].skill!.name),
          1099,
          86 + i * 29,
          15,
          seq === w.combo.route ? ice : light,
        ),
      );
    }
    if (w.until > w.f) {
      panel(361, 120, 558, 48);
      text(w.msg, 640, 151, 18, ice);
    }
    panel(25, 654, 1230, 46);
    text(
      btn.light +
        " nhẹ     " +
        btn.heavy +
        " nặng     " +
        btn.dodge +
        " né     " +
        btn.block +
        " đỡ     " +
        btn.lock +
        " khóa     " +
        run +
        " chạy     " +
        (dojo ? "" : use + " tương tác     ") +
        (pad ? "Start" : "P") +
        " cài đặt",
      640,
      684,
      17,
    );
    if (!saved) text("Không lưu được tiến độ", 640, 632, 16, red);
    if (w.dialog) {
      panel(132, 463, 1016, 172);
      const [who, ...lines] = w.dialog.split("|");
      text(who, 170, 504, 23, gold, "left");
      lines.forEach((l, i) => text(l, 170, 548 + 32 * i, 19, light, "left"));
      text(use + "   Tiếp tục   ›", 1114, 613, 16, ice, "right");
    }
    if (w.atlas) drawChart(g, w, true, pad, use);
  };
}
