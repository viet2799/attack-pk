import { trail } from "./partyMoves";
import { colors, weaponOf, styles } from "@vd/game-data";

// Screen space, anchored to the fighter. Only the simulation decides hits.
export function comboFx(
  g: CanvasRenderingContext2D,
  id: number,
  x: number,
  y: number,
  a: number,
  path: string,
  age: number,
  cast?: { impact: number; ticks: number },
) {
  const move = styles[id].moves[path];
  if (!move || age < 0 || age >= (cast?.ticks ?? move.ticks)) return;
  const heavy = path.endsWith("H"),
    weapon = weaponOf(id),
    c = colors[id];
  const impact = cast?.impact ?? move.impact,
    delta = age - impact;
  const v = Math.min(1, Math.max(0, (delta + 6) / 14)),
    power = Math.sin(v * Math.PI);
  if (!power && !cast) return;
  g.save();
  g.translate(x, y - 39);
  g.scale(1, 0.78);
  g.rotate(a);
  g.globalCompositeOperation = "lighter";
  const ring = (
    x: number,
    r: number,
    start: number,
    end: number,
    width: number,
    color: string,
  ) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(x, 0, r, start, end);
    g.stroke();
  };
  const reverse = path.length % 2 === 0 ? -1 : 1;
  const strength = cast ? 1.25 : path.length > 1 ? 1 : 0.68;
  g.globalAlpha *= strength * 0.78;
  if (cast) {
    const charge = Math.min(1, age / impact);
    g.save();
    g.rotate(age * 0.09 * reverse);
    const r = 35 + charge * 40 + Math.max(0, delta) * 3;
    g.globalAlpha *= Math.min(1, (cast.ticks - age) / 8);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      ring(0, r, 0, 0.68, 3, c);
      g.fillStyle = "#ffefb9";
      g.fillRect(r - 6, -2, 12, 4);
    }
    g.restore();
  }
  if (id < 3 && path.length > 1) {
    trail(g, id, path, delta, !!cast);
    g.restore();
    return;
  }
  g.globalAlpha *= power;
  if (weapon === "magic" || weapon === "gun") {
    const n = path === "LLH" ? 3 : 1;
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate((i - (n - 1) / 2) * 0.36);
      const d = 36 + v * 30;
      if (weapon === "magic") {
        for (let j = 0; j < 3; j++) {
          const a = age * 0.23 * reverse + j * 2.094;
          ring(d, (heavy ? 33 : 21) * power, a, a + 1.72, 5, c);
        }
      }
      for (let j = 0; j < 6; j++) {
        g.fillStyle = j % 2 ? c : "#fffbe2";
        g.beginPath();
        g.moveTo(d, -6);
        g.lineTo(d + (heavy ? 50 : 29) * power, 0);
        g.lineTo(d, 6);
        g.fill();
        g.translate(d, 0);
        g.rotate(Math.PI / 3);
        g.translate(-d, 0);
      }
      g.restore();
    }
  } else if (weapon === "pole" || weapon === "power") {
    for (let j = -1; j <= 1; j++) {
      g.fillStyle = j ? c : "#fff9dc";
      g.beginPath();
      g.moveTo(24, j * 16 - 5);
      g.lineTo((weapon === "pole" ? 168 : 108) * (0.5 + v), j * 8);
      g.lineTo(24, j * 16 + 5);
      g.fill();
    }
    ring(60 + v * 45, 10 + v * 35, 0, Math.PI * 2, 5, c);
  } else {
    const lift = path === "LH",
      spin = path === "LLH";
    if (lift) g.scale(0.68, 1.55);
    g.scale(1, lift ? -1 : reverse);
    const end = (v - 0.5) * (spin ? 6.28 : 3.45) + 1.05;
    const radius = (heavy ? 129 : 100) * strength;
    for (let j = 0; j < 9; j++) {
      const b = end - j * 0.28;
      ring(
        0,
        radius,
        b - 0.31,
        b,
        Math.max(1, (heavy ? 19 : 12) * (1 - j / 9)),
        c + "90",
      );
      ring(0, radius + 5, b - 0.31, b, 4 - j * 0.38, "#fff9dd");
      if (spin || cast) ring(0, radius * 0.77, b + 2.8, b + 3.14, 10 - j, c);
    }
  }
  if (path.length > 1) {
    g.fillStyle = "#fff4cb";
    for (let j = 0; j < 12; j++) {
      const q = (j - 5.5) * 0.2,
        r = 45 + ((j % 5) * 14 + 58) * v;
      g.fillRect(Math.cos(q) * r, Math.sin(q) * r, 3 + (j % 5), 2);
    }
  }
  g.restore();
}
