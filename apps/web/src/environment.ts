import { arenaImage, type ArenaId } from "@vd/game-data";
const cache = new Map<ArenaId, Promise<HTMLImageElement>>();
export function loadArena(id: ArenaId) {
  let cached = cache.get(id);
  if (!cached) {
    const img = new Image();
    img.src = arenaImage(id);
    cached = img
      .decode()
      .then(() => img)
      .catch((err) => {
        cache.delete(id);
        throw err;
      });
    cache.set(id, cached);
  }
  return cached;
}
// All emitters share the painting's coordinate system, including the preview.
export function atmosphere(
  g: CanvasRenderingContext2D,
  id: ArenaId,
  t: number,
) {
  const { sin, cos, PI } = Math;
  g.save();
  g.scale(1280 / 1672, 720 / 941);
  function light(x: number, y: number, r: number, rgb: string, a: number) {
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    glow.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function waterfall(x: number, y: number, w: number, h: number, heat = false) {
    for (let j = 0; j < 14; j++) {
      const u = (j * 0.371 + t * (0.45 + 0.14 * (j % 4))) % 1;
      const px = x + w * ((j * 0.647) % 1) + sin(t * 3 + j) * 2;
      g.beginPath();
      g.moveTo(px, y + u * h);
      g.quadraticCurveTo(
        px + 2,
        y + u * h + 10,
        px + sin(j) * 4,
        y + u * h + 30,
      );
      g.strokeStyle = heat ? "#fff39c" : "#ddfaff";
      g.lineWidth = 1 + (j % 3);
      g.globalAlpha = sin(u * PI) * 0.45;
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  g.globalCompositeOperation = "screen";
  if (id === "ember") {
    for (const [x, y] of [
      [145, 448],
      [469, 286],
      [1197, 285],
      [1546, 452],
      [717, 685],
      [1098, 648],
    ]) {
      const pulse = sin(x + t * 7) + 0.5 * sin(t * 13 + y);
      light(x, y - 14, 70 + pulse * 9, "255,84,8", 0.54);
      for (let i = 0; i < 4; i++) {
        const u = (t * 1.24 + i * 0.25) % 1;
        const dx = x + 10 * sin(i * 7 + x + t * 6);
        g.fillStyle = "rgba(255,191,60," + (0.9 - u * 0.85) + ")";
        g.beginPath();
        g.moveTo(dx - 9, y);
        g.quadraticCurveTo(dx + 6, y - 9, dx + pulse * 7, y - u * 46 - 8);
        g.quadraticCurveTo(dx + 14, y - 7, dx + 6, y);
        g.fill();
      }
    }
    waterfall(318, 671, 48, 211, true);
    waterfall(1354, 621, 46, 213, true);
    light(840, 478, 181, "255,90,10", 0.14 + 0.07 * sin(t * 2));
    for (const x of [866, 899])
      light(x, 117, 13, "255,48,10", 0.6 + 0.35 * sin(t * 3));
  } else if (id === "grove") {
    waterfall(264, 519, 42, 160);
    waterfall(1394, 523, 41, 207);
    waterfall(582, 667, 63, 210);
    waterfall(1336, 87, 36, 114);
    for (let i = 0; i < 4; i++) {
      const x = 736 + i * 86 + sin(t * 0.45 + i) * 43;
      const ray = g.createLinearGradient(x, 0, x - 394, 413);
      ray.addColorStop(0, "#fffece55");
      ray.addColorStop(1, "#fff9bd00");
      g.fillStyle = ray;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 26, 0);
      g.lineTo(x - 285, 430);
      g.lineTo(x - 433, 430);
      g.fill();
    }
    light(854, 420, 170, "172,252,68", 0.12 + 0.08 * sin(t * 1.4));
  } else {
    waterfall(394, 583, 32, 152);
    waterfall(1251, 597, 32, 158);
    light(954, 249, 135, "255,219,139", 0.27 + 0.15 * sin(t * 2.5));
    for (let i = 0; i < 2; i++) {
      g.beginPath();
      g.arc(994, 90, 223 + i * 17, t * 0.35 + i * PI, t * 0.35 + i * PI + 0.7);
      g.strokeStyle = "#fff7ceab";
      g.lineWidth = 2;
      g.stroke();
    }
    for (let i = 0; i < 7; i++)
      light(
        ((t * 27 + i * 307) % 2100) - 200,
        765 + sin(i * 4 + t * 0.4) * 94,
        260,
        "206,216,255",
        0.25,
      );
  }
  for (let i = 0; i < 76; i++) {
    const x =
      ((i * 461 + t * (id === "sky" ? 40 : 8)) % 1730) - 28 + sin(i + t) * 23;
    const y =
      ((i * 137 +
        (((id === "ember" ? -1 : 1) * t * (22 + (i % 5) * 9)) % 1000) +
        1000) %
        1000) -
      30;
    const faint = y > 325 && y < 620 && x > 330 && x < 1360;
    if (id === "grove" && i % 3 !== 0) {
      light(
        x,
        y,
        9,
        "230,255,118",
        (0.5 + 0.45 * sin(2 * t + i)) * (faint ? 0.38 : 1),
      );
      continue;
    }
    g.save();
    g.translate(x, y);
    g.rotate(t * 1.8 + i);
    g.globalAlpha = faint ? 0.28 : 0.78;
    if (id === "ember") {
      g.fillStyle = i % 3 ? "#ffab46" : "#fff7ab";
      g.fillRect(0, 0, 2 + (i % 2), 3 + (i % 5));
    } else {
      g.globalCompositeOperation = "source-over";
      g.fillStyle = id === "sky" ? (i % 2 ? "#ffa4cd" : "#fff0fa") : "#bee26b";
      g.beginPath();
      g.ellipse(
        0,
        0,
        4 + (i % 6),
        1 + 3 * Math.abs(sin(t * 2 + i)),
        0,
        0,
        2 * PI,
      );
      g.fill();
    }
    g.restore();
  }
  g.restore();
}
