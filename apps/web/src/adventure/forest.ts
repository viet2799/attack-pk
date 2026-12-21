import {
  roads,
  lakes,
  chunk,
  zone,
  buckets,
  nearRoad,
  outposts,
} from "./atlas";
const size = 4096;
import { dice, paths, props, river } from "./world";
type G = CanvasRenderingContext2D;
export function oval(
  g: G,
  x: number,
  y: number,
  a: number,
  b: number,
  c: string,
) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, 7);
  g.fill();
}
export function glow(g: G, x: number, y: number, r: number, c: string) {
  const fill = g.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, c);
  fill.addColorStop(1, "transparent");
  g.fillStyle = fill;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
function box(g: G, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}

// Original sheets and attribution are bundled in public/ash. Bake the palette
// once so that moving the camera never requires a per-frame CSS filter.
const sheets = {
  falls: ["waterfall", "saturate(.8) brightness(1.3)"],
  shore: ["watergrass", "hue-rotate(29deg) saturate(.6)"],
  cliff: ["mountains", "hue-rotate(75deg) saturate(.42)"],
  tower: ["castle_outside", "hue-rotate(36deg) brightness(.68)"],
  meadow: ["grassalt", "hue-rotate(58deg) saturate(.64) brightness(.78)"],
  grass: ["grass", "hue-rotate(48deg) saturate(.50) brightness(.77)"],
  dirt: ["dirt", "saturate(.66) brightness(.82)"],
  water: ["water", "hue-rotate(-9deg) saturate(.85) brightness(.84)"],
  bridges: ["bridges", "saturate(.73)"],
  rock: ["rock", "hue-rotate(65deg) saturate(.5) brightness(.66)"],
  barrel: ["barrel", "none"],
  chests: ["chests", "none"],
  foliage: ["foliage_pack", "hue-rotate(32deg) saturate(.66) brightness(.93)"],
  green: ["trees-green", "hue-rotate(41deg) saturate(.66) brightness(.88)"],
  orange: ["trees-orange", "hue-rotate(14deg) saturate(.84) brightness(.96)"],
  wall: ["cottage", "saturate(.76) brightness(.84)"],
  roof: ["thatched-roof", "saturate(.72)"],
  door: ["windows-doors", "none"],
};
type Art = Record<keyof typeof sheets, HTMLCanvasElement>;
export async function loadForest() {
  const art = {} as Art;
  await Promise.all(
    (Object.keys(sheets) as (keyof Art)[]).map(async (key) => {
      const [file, filter] = sheets[key],
        img = new Image();
      img.src = "/ash/" + file + ".png";
      await img.decode();
      const ctx = surface(img.width, img.height);
      ctx.filter = filter;
      ctx.drawImage(img, 0, 0);
      art[key] = ctx.canvas;
    }),
  );
  return art;
}
function ground(a: Art) {
  const g = surface(size / 2, size / 2),
    r = dice(104);
  g.scale(0.5, 0.5);
  g.imageSmoothingEnabled = false;
  const texture = (tile: HTMLCanvasElement) => {
    const strip = surface(96, 32);
    strip.drawImage(tile, 0, 160, 96, 32, 0, 0, 96, 32);
    const pattern = g.createPattern(strip.canvas, "repeat")!;
    pattern.setTransform(new DOMMatrix().scale(2));
    return pattern;
  };
  g.fillStyle = texture(a.grass);
  g.fillRect(0, 0, size, size);
  const trail = texture(a.dirt);
  g.lineJoin = g.lineCap = "round";
  for (const path of paths) {
    g.beginPath();
    for (const [x, y] of path) g.lineTo(x, y);
    for (const width of [230, 200, 172, 142]) {
      g.globalAlpha = width === 142 ? 1 : 0.26;
      g.strokeStyle = trail;
      g.lineWidth = width;
      g.stroke();
    }
    g.globalAlpha = 1;
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [u, v] = path[i],
        dx = u - x,
        dy = v - y,
        length = Math.hypot(dx, dy);
      for (let j = 0; j < length / 3; j++) {
        const t = r(),
          d = (r() - 0.5) * 235,
          px = x + t * dx + (d * dy) / length,
          py = y + t * dy - (d * dx) / length;
        if (Math.abs(d) > 72 && j % 2 === 0)
          g.drawImage(a.grass, 0, 0, 32, 32, px - 32, py - 32, 64, 64);
        else if (j % 3 === 0)
          g.drawImage(a.dirt, 0, 0, 31, 31, px - 12, py - 8, 24, 18);
        else
          oval(
            g,
            px,
            py,
            4 + r() * 13,
            r() * 4 + 1,
            j % 2 ? "#452d313d" : "#fbcd7d44",
          );
      }
    }
  }
  for (let j = 0; j < 3800; j++) {
    const x = r() * size,
      y = r() * size;
    if (Math.abs(x - 2048) < 123 && y > 440) continue;
    const k = j % 6;
    if (k < 2) g.drawImage(a.foliage, 160 + k * 16, 64, 16, 16, x, y, 21, 21);
    else if (k === 2) g.drawImage(a.foliage, 224, 256, 16, 16, x, y, 23, 23);
    else g.drawImage(a.grass, 0, 0, 32, 32, x, y, 49, 49);
  }
  for (let i = 0; i < 460; i++)
    glow(
      g,
      r() * size,
      r() * size,
      60 + r() * 260,
      i % 4 ? "#051a3752" : "#effa8138",
    );
  for (const o of props) {
    if (o.x > size + 250 || o.y > size + 250) continue;
    const { x, y, kind } = o;
    if (kind === "lamp") {
      glow(g, x, y, 128, "#ffb05b93");
      continue;
    }
    const house = kind === "house";
    oval(g, x + 14, y, house ? 174 : 98, house ? 46 : 32, "#051a2866");
    glow(g, x, y, house ? 229 : 178, "#0613208c");
    for (let j = 0; j < 9; j++) {
      const u = x + (r() - 0.5) * (house ? 400 : 242),
        v = y + r() * 83 - 25;
      if (j % 3 === 0)
        g.drawImage(
          a.foliage,
          64,
          j === 0 ? 32 : 64,
          32,
          32,
          u - 30,
          v - 47,
          60,
          60,
        );
      else if (j % 3 === 1)
        g.drawImage(a.foliage, 120, 128, 9, 10, u, v - 18, 17, 20);
      else g.drawImage(a.foliage, 208, 224, 32, 32, u - 19, v - 38, 38, 38);
    }
    if (house) {
      for (let i = 0; i < 2; i++)
        g.drawImage(
          a.barrel,
          0,
          7,
          31,
          42,
          x + (i === 0 ? 109 : 146),
          y - 46 + i * 20,
          52,
          68,
        );
      for (let i = 0; i < 230; i++)
        box(
          g,
          x - 180 + r() * 360,
          y + r() * 83,
          2 + r() * 8,
          3,
          i % 4 ? "#311e2a85" : "#cd754d8a",
        );
    }
  }
  // Preserve the original river bank and walkable deck at the physics coordinates.
  g.fillStyle = texture(a.water);
  g.fillRect(0, river - 110, size, 220);
  for (const side of [-1, 1]) {
    const y = river + side * 110;
    const grad = g.createLinearGradient(0, y, 0, river);
    grad.addColorStop(0, "#aaffdc81");
    grad.addColorStop(1, "#112352ae");
    g.fillStyle = grad;
    g.fillRect(0, y, size, -110 * side);
    for (let j = 0; j < 200; j++) {
      const x = j * 21 + r() * 10,
        h = r() * 39 + 20;
      g.drawImage(
        a.rock,
        0,
        0,
        32,
        32,
        x,
        y - h * 0.52 + r() * 16,
        h,
        h * 0.72,
      );
      if (r() < 0.5)
        g.drawImage(a.grass, 0, 0, 32, 32, x, y - 25 + side * 18, 43, 43);
    }
  }
  oval(g, 2067, river + 14, 172, 135, "#07172487");
  for (let i = 0; i < 5; i++) {
    const y = river - 147 + 60 * i;
    g.drawImage(a.bridges, 0, 80, 64, 64, 1904, y, 144, 62);
    g.drawImage(a.bridges, 0, 80, 64, 64, 2048, y, 144, 62);
    for (const x of [1898, 2181]) {
      box(g, x, y, 16, 61, "#3e2929");
      box(g, x + 2, y, 6, 61, "#be7642");
      box(g, x - 5, y - 5, 26, 22, "#34202a");
      box(g, x - 3, y - 7, 22, 12, "#ad6f40");
    }
  }
  // Moonlit canopy shadows, with small amber pools around the village.
  for (const o of props) {
    if (o.x > size + 250 || o.y > size + 250) continue;
    if (o.kind === "tree") {
      g.save();
      g.translate(o.x, o.y);
      g.rotate(-0.35);
      oval(g, 62, 0, 117, 33, "#06132939");
      g.restore();
    } else if (o.kind === "house") glow(g, o.x, o.y + 25, 185, "#e97d385a");
  }
  return g.canvas;
}
function cottage(g: G, a: Art, variant: number, burnt = true) {
  // Assemble timber bays, a roof and inset windows around the existing footprint.
  const rand = dice(847 + variant);
  const offset = variant === 2 ? -13 : variant === 3 ? 13 : 0;
  for (const x of [-72, 0]) {
    g.drawImage(a.wall, variant % 2 ? 96 : 0, 128, 96, 96, x, -79, 72, 79);
    g.drawImage(a.wall, 0, 256, 96, 22, x, -14, 72, 14);
  }
  g.drawImage(
    a.door,
    [80, 16, 144, 336][variant],
    512,
    32,
    48,
    -17 + offset,
    -49,
    34,
    50,
  );
  for (const x of [-51, 49]) {
    g.drawImage(a.door, 16, 26, 64, 46, x - 17, -46, 34, 26);
    g.globalCompositeOperation = "lighter";
    box(g, x - 14, -42, 28, 19, "#ff791482");
    for (let i = -12; i < 14; i += 6) box(g, x + i, -41, 3, 16, "#ffba617d");
    glow(g, x, -34, 32, "#fb571350");
    g.globalCompositeOperation = "source-over";
  }
  const row = variant === 1 || variant === 3 ? 0 : 224;
  g.drawImage(a.roof, 86, row, 122, 110, -88, -158, 176, 104);
  // Add a timbered dormer to the larger cottages.
  if (variant === 0 || variant === 3) {
    g.save();
    g.translate(variant === 0 ? -28 : 24, -56);
    g.beginPath();
    g.moveTo(-28, 4);
    g.lineTo(0, -34);
    g.lineTo(28, 4);
    g.closePath();
    g.clip();
    g.drawImage(a.wall, 0, 128, 96, 96, -28, -34, 56, 40);
    g.restore();
    const u = variant === 0 ? -28 : 24;
    g.drawImage(a.roof, 312, row + 16, 116, 112, u - 38, -114, 76, 66);
    g.drawImage(a.door, 192, 16, 32, 32, u - 7, -73, 14, 14);
    glow(g, u, -66, 16, "#ff8d4eb3");
  }
  // Charred thatch, scattered cinders and a dark eave under the roof.
  box(g, -70, -57, 140, 7, "#331c2880");
  if (!burnt) return;
  const burn = variant % 2 ? -45 : 42;
  glow(g, burn, -92, 59, "#22121bfb");
  for (let i = 0; i < 106; i++) {
    const x = rand() * 60 - 30 + burn,
      y = rand() * 46 - 111;
    box(
      g,
      x,
      y,
      rand() * 6 + 1,
      rand() * 4 + 1,
      i % 6 ? "#221e2aaa" : "#fe7620aa",
    );
  }
}
const frames = [
  [160, 512, 128, 192],
  [672, 512, 160, 192],
  [576, 224, 128, 128],
  [226, 96, 92, 128],
  [544, 96, 96, 128],
  [416, 352, 128, 160],
];
function prop(a: Art, kind: string, variant: number) {
  const g = surface(180, 180);
  g.imageSmoothingEnabled = false;
  g.translate(90, 162);
  const b = (x: number, y: number, w: number, h: number, c: string) =>
    box(g, x, y, w, h, c);
  oval(g, 7, 1, kind === "house" ? 80 : 36, 12, "#02152270");
  if (kind === "tree") {
    const [x, y, w, h] = frames[variant],
      height = variant === 3 ? 128 : 158,
      width = Math.min(176, Math.round((w * height) / h));
    g.drawImage(
      variant === 1 ? a.orange : a.green,
      x,
      y,
      w,
      h,
      -Math.floor(width / 2),
      -height + 7,
      width,
      height,
    );
  } else if (kind === "rock") {
    g.drawImage(a.rock, 0, 0, 32, 32, -27, -36, 50, 46);
    g.drawImage(a.rock, 32, 0, 32, 32, 11, -14, 34, 29);
    g.drawImage(a.foliage, 64, 64, 32, 32, -34, -11, 24, 24);
  } else if (kind === "inn") {
    cottage(g, a, variant % 4, false);
  } else if (kind === "spire") {
    g.drawImage(a.tower, 32, 0, 96, 352, -42, -162, 84, 170);
  } else if (kind === "house") {
    cottage(g, a, variant);
  } else {
    b(-4, -47, 8, 48, "#211d29");
    b(-2, -44, 2, 43, "#a46939");
    b(-10, -58, 20, 24, "#461d1a");
    b(-8, -57, 16, 21, "#ff7421");
    b(-5, -56, 10, 19, "#ffe9a5");
    b(-14, -62, 28, 5, "#191f29");
    b(-8, -66, 16, 5, "#784939");
    b(-2, -70, 4, 5, "#efbf79");
    glow(g, 0, -47, 56, "#ff972c8c");
  }
  return g.canvas;
}
export function forest(art: Art) {
  const map = ground(art),
    cache = new Map<string, HTMLCanvasElement>();
  let houseIndex = 0;
  const objects = props.map((o) => {
    const variant = o.kind === "house" ? houseIndex++ : o.variant;
    const region = zone(o.x, o.y);
    const key = o.kind + variant + "-" + region;
    if (!cache.has(key)) {
      const source = prop(art, o.kind, variant);
      if (!region || o.kind === "lamp") cache.set(key, source);
      else {
        const tile = surface(180, 180);
        tile.filter = [
          "none",
          "hue-rotate(-22deg) saturate(1.45) brightness(1.18)",
          "hue-rotate(19deg) brightness(1.28)",
          "hue-rotate(115deg) brightness(.78) saturate(1.35)",
        ][region];
        tile.drawImage(source, 0, 0);
        cache.set(key, tile.canvas);
      }
    }
    return { ...o, variant, img: cache.get(key)! };
  });
  const nearby = buckets(objects);
  const ripples = lakes.map(([u, v, a, b]) =>
    Array.from({ length: 56 }, (_, k) => {
      const dx = Math.sin(k * 45) * 0.87,
        dy = Math.cos(k * 113) * 0.86;
      return { x: u + a * dx, y: v + b * dy, k, d: dx * dx + dy * dy };
    }).filter((o) => o.d <= 0.86 && !nearRoad(o.x, o.y, 100)),
  );
  const tiles = new Map<number, HTMLCanvasElement>();
  function bake(i: number, j: number) {
    const left = i * chunk,
      top = j * chunk,
      region = zone(left, top);
    const g = surface(chunk / 2, chunk / 2),
      r = dice(7451 + i * 137 + j * 751);
    g.imageSmoothingEnabled = false;
    g.scale(0.5, 0.5);
    g.translate(-left, -top);
    function pattern(img: HTMLCanvasElement) {
      const strip = surface(96, 32);
      strip.drawImage(img, 0, 160, 96, 32, 0, 0, 96, 32);
      const pat = g.createPattern(strip.canvas, "repeat")!;
      pat.setTransform(new DOMMatrix().scale(2));
      return pat;
    }
    if (i < 4 && j < 4) g.drawImage(map, 0, 0, size, size);
    else {
      g.fillStyle = pattern(region === 1 ? art.meadow : art.grass);
      g.fillRect(left, top, chunk, chunk);
      for (let n = 0; n < 300; n++) {
        const x = left + r() * chunk,
          y = top + r() * chunk;
        g.drawImage(art.foliage, 160 + (n % 2) * 16, 64, 16, 16, x, y, 22, 22);
        if (n % 8 === 0)
          glow(g, x, y, 80 + r() * 172, n % 3 ? "#04182862" : "#caff702f");
      }
      for (const o of nearby(left - 200, top - 200, chunk + 400, chunk + 400)) {
        if (
          o.x < left - 205 ||
          o.x > left + chunk + 205 ||
          o.y < top - 200 ||
          o.y > top + chunk + 200
        )
          continue;
        glow(g, o.x, o.y, 182, "#091827ae");
        oval(g, o.x + 32, o.y + 4, 106, 34, "#051a2866");
      }
    }
    g.lineJoin = g.lineCap = "round";
    const dirt = pattern(art.dirt);
    for (const line of roads) {
      g.beginPath();
      for (const [x, y] of line) g.lineTo(x, y);
      for (const width of [204, 164, 124]) {
        g.strokeStyle = dirt;
        g.globalAlpha = width === 124 ? 0.84 : 0.32;
        g.lineWidth = width;
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    for (const [x, y] of outposts) {
      if (
        x + 370 < left ||
        x - 370 > left + chunk ||
        y + 320 < top ||
        y - 320 > top + chunk
      )
        continue;
      glow(g, x, y, 350, "#76290cad");
      for (let k = 0; k < 28; k++) {
        const angle = (k * Math.PI) / 14;
        if (Math.abs(Math.cos(angle) * Math.sin(angle)) < 0.23) continue;
        g.drawImage(
          art.rock,
          0,
          0,
          32,
          32,
          x + Math.cos(angle) * 267 - 16,
          y + Math.sin(angle) * 224 - 16,
          32,
          32,
        );
      }
      for (const side of [-1, 1]) {
        g.drawImage(
          art.barrel,
          0,
          7,
          31,
          42,
          x + side * 246 - 35,
          y - 131,
          56,
          78,
        );
        g.drawImage(
          art.barrel,
          0,
          7,
          31,
          42,
          x + side * 200 - 31,
          y - 100,
          48,
          65,
        );
      }
    }
    for (const [x, y, a, b] of lakes) {
      if (
        x + a + 100 < left ||
        x - a - 100 > left + chunk ||
        y + b + 100 < top ||
        y - b - 100 > top + chunk
      )
        continue;
      oval(g, x, y, a + 20, b + 17, "#2c4945");
      g.save();
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, 7);
      g.clip();
      g.fillStyle = pattern(art.shore);
      g.fillRect(x - a, y - b, a * 2, b * 2);
      const depth = g.createRadialGradient(x, y, 20, x, y, a);
      depth.addColorStop(0, "#061b4ac2");
      depth.addColorStop(1, "#36e2be44");
      g.fillStyle = depth;
      g.fillRect(x - a, y - b, a * 2, b * 2);
      g.restore();
      for (let k = 0; k < 128; k++) {
        const angle = (k * Math.PI) / 64;
        g.drawImage(
          k % 3 ? art.rock : art.foliage,
          k % 3 ? 0 : 64,
          k % 3 ? 0 : 64,
          32,
          32,
          x + Math.cos(angle) * a - 22,
          y + Math.sin(angle) * b - 20,
          48,
          43,
        );
      }
    }
    // The same road corridor is walkable over water and on the banks.
    for (const [x, y, a, b] of lakes) {
      if (
        x + a + 170 < left ||
        x - a - 170 > left + chunk ||
        y + b + 170 < top ||
        y - b - 170 > top + chunk
      )
        continue;
      g.save();
      g.beginPath();
      g.ellipse(x, y, a + 90, b + 90, 0, 0, 7);
      g.clip();
      for (const line of roads) {
        g.beginPath();
        for (const [u, v] of line) g.lineTo(u, v);
        g.lineCap = "butt";
        for (const [w, c] of [
          [189, "#342733"],
          [180, "#c29b60"],
          [162, "#49332c"],
          [157, "#ae7f50"],
        ] as const) {
          g.setLineDash(w === 157 ? [27, 4] : []);
          g.lineWidth = w;
          g.strokeStyle = c;
          g.stroke();
        }
      }
      g.restore();
    }
    // Tie the paths into the ground with grass tufts and scattered gravel.
    for (let n = 0; n < 490; n++) {
      const x = left + r() * chunk,
        y = top + r() * chunk;
      if (
        lakes.some(
          ([u, v, a, b]) =>
            ((x - u) / (a + 24)) ** 2 + ((y - v) / (b + 24)) ** 2 < 1,
        ) ||
        (i < 4 && j < 4)
      )
        continue;
      if (nearRoad(x, y, 84)) {
        oval(
          g,
          x,
          y,
          3 + r() * 9,
          2 + r() * 3,
          n % 2 ? "#ffe59c42" : "#33232061",
        );
      } else if (n % 6 === 0)
        g.drawImage(
          art.foliage,
          64,
          n % 4 === 0 ? 32 : 64,
          32,
          32,
          x - 22,
          y - 32,
          46,
          46,
        );
    }
    g.fillStyle = ["#4015111a", "#72b6221f", "#1d98bc21", "#2404427a"][region];
    g.fillRect(left, top, chunk, chunk);
    return g.canvas;
  }
  function draw(g: G, x: number, y: number, w: number, h: number, t: number) {
    const cx = Math.floor((x + w / 2) / chunk),
      cy = Math.floor((y + h / 2) / chunk);
    for (const k of tiles.keys())
      if (Math.abs((k % 16) - cx) > 2 || Math.abs(Math.floor(k / 16) - cy) > 2)
        tiles.delete(k);
    for (let j = Math.max(0, cy - 1); j <= Math.min(15, cy + 1); j++)
      for (let i = Math.max(0, cx - 1); i <= Math.min(15, cx + 1); i++) {
        const key = i + j * 16;
        if (!tiles.has(key)) tiles.set(key, bake(i, j));
        if (
          i * chunk < x + w &&
          (i + 1) * chunk > x &&
          j * chunk < y + h &&
          (j + 1) * chunk > y
        )
          g.drawImage(tiles.get(key)!, i * chunk, j * chunk, chunk, chunk);
      }
    for (const [index, [u, v, a, b]] of lakes.entries()) {
      if (u + a < x || u - a > x + w || v + b < y || v - b > y + h + 260)
        continue;
      for (const { x, y, k } of ripples[index]) {
        g.globalAlpha = 0.3 + 0.23 * Math.sin(t * 3 + k);
        box(g, x + Math.sin(k + t) * 12, y, 12 + (k % 30), 3, "#afffff");
      }
      g.globalAlpha = 1;
      if (zone(u, v) === 1 && u !== 11500) {
        g.save();
        g.translate(u === 10940 ? 0 : -a * 0.65, u === 10940 ? 144 : 68);
        g.drawImage(art.cliff, 176, 0, 96, 134, u - 154, v - b - 196, 308, 226);
        g.drawImage(art.falls, 0, 0, 96, 142, u - 95, v - b - 175, 190, 245);
        for (let n = 0; n < 31; n++) {
          const q = (t * 1.6 + n * 0.31) % 1;
          oval(
            g,
            u + Math.sin(n * 17) * 60,
            v - b + 52 - q * 35,
            9 + q * 20,
            10 + q * 12,
            "rgba(188,255,255," + 0.48 * (1 - q) + ")",
          );
        }
        g.restore();
      }
    }
  }
  return { map, objects, nearby, draw, tiles };
}
