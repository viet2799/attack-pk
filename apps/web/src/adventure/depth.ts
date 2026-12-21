import { drawFighter, spriteCell, type Animation } from "../fighters";
import { glow, oval, type forest } from "./forest";
import {
  center,
  river,
  gate,
  shrine,
  size,
  dist,
  type Point,
  type createWorld,
} from "./world";

type G = CanvasRenderingContext2D;
type Scenery = ReturnType<typeof forest>["objects"];
type State = ReturnType<typeof createWorld>["w"];
type Light = Point & { radius: number; color: string; strength: number };
const { sin, cos, PI } = Math;
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
function layer(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c.getContext("2d")!;
}

// Keep gameplay in map coordinates. Only the ground plane is foreshortened.
export const pitch = 0.84;
export function followCamera(p: Point) {
  let x = p.x,
    y = p.y,
    px = x,
    py = y,
    last = 0,
    zoom = 1.09,
    lookX = 0,
    lookY = 0;
  const engaged = new Set<number>();
  return (g: G, w: State, t: number) => {
    const dt = clamp(t - last, 0, 0.1);
    if (dt) {
      const dx = p.x - px,
        dy = p.y - py;
      const warped = Math.hypot(dx, dy) > 410;
      if (warped) {
        x = p.x;
        y = p.y;
        lookX = lookY = 0;
      }
      const ease = warped ? 0 : 1 - Math.exp(-dt * 5);
      lookX += (clamp(dx / dt, -360, 360) * 0.19 - lookX) * ease;
      lookY += (clamp(dy / dt, -360, 360) * 0.19 - lookY) * ease;
      // Separate approach/leave thresholds keep patrols from pulsing the lens.
      for (const e of w.enemies) {
        const distance = dist(e, p);
        if (!e.hp || distance > 425) engaged.delete(e.id);
        else if (distance < 305 || e.wind) engaged.add(e.id);
      }
      const desired =
        1.09 -
        0.105 * clamp(engaged.size * 0.5) -
        0.032 * clamp((400 - Math.abs(p.y - river)) / 180);
      zoom += (desired - zoom) * (1 - Math.exp(-dt * 2.6));
      if (Math.abs(desired - zoom) < 0.0002) zoom = desired;
      x += (p.x + lookX - x) * (1 - Math.exp(-dt * 12));
      y += (p.y + lookY - y) * (1 - Math.exp(-dt * 12));
      px = p.x;
      py = p.y;
      last = t;
    }
    if (Math.abs(p.x - x) < 0.05 && Math.abs(lookX) < 0.05) x = p.x;
    if (Math.abs(p.y - y) < 0.05 && Math.abs(lookY) < 0.05) y = p.y;
    const width = 1280 / zoom,
      height = 720 / (zoom * pitch);
    const x0 = clamp(
      x - width / 2 + w.shake * sin(t * 128) * 0.46,
      0,
      size - width,
    );
    const y0 = clamp(
      y - height * 0.54 + w.shake * cos(t * 163) * 0.46,
      0,
      size - height,
    );
    g.setTransform(zoom, 0, 0, zoom * pitch, -x0 * zoom, -y0 * zoom * pitch);
    return { x0, y0, width, height, mid: x0 + width / 2 };
  };
}

export function lightsFor(objects: Scenery, w: State, t: number) {
  const lights: Light[] = [];
  const add = (
    x: number,
    y: number,
    radius: number,
    color: string,
    strength: number,
  ) => lights.push({ x, y, radius, color, strength });
  for (const o of objects) {
    const shimmer = 0.92 + 0.05 * sin(5 * t + o.x) + 0.03 * sin(13 * t + o.y);
    if (o.kind === "lamp") add(o.x, o.y, 214, "#ffa344", shimmer * 0.65);
    if (o.kind === "house") {
      add(
        o.x + (o.variant % 2 ? -88 : 80),
        o.y - 62,
        370,
        "#ff7025",
        shimmer * 0.87,
      );
      for (const dx of [-96, 96])
        add(o.x + dx, o.y + 18, 133, "#ffab47", shimmer * 0.41);
    }
  }
  add(gate.x, gate.y, 330, "#55fee4", 0.58 + 0.1 * sin(t * 2));
  add(
    shrine.x,
    shrine.y,
    250,
    w.s.checkpoint ? "#61ffda" : "#ffb543",
    0.64 + 0.08 * cos(t * 3),
  );
  for (const b of w.shots) add(b.x, b.y, 132, b.color, 0.76);
  for (const e of w.effects)
    if (e.radius >= 32)
      add(e.x, e.y, 124 + e.radius, e.c, 0.62 * (e.life / e.max) ** 2);
  if (w.guard || w.dash) add(w.p.x, w.p.y, 132, "#63f7fc", 0.48);
  return lights;
}

export function lightGround(g: G, lights: Light[]) {
  g.save();
  g.globalCompositeOperation = "screen";
  for (const l of lights) {
    g.globalAlpha = l.strength * 0.72;
    glow(g, l.x, l.y, l.radius, l.color);
  }
  g.restore();
}

// Shadow masks follow the exact animation frame, including mirrored attacks.
export function actorLighting(g: G) {
  const edge = layer(160, 120);
  const silhouettes = new Map<string, HTMLCanvasElement>();
  function mask(id: number, pose: Animation) {
    const key = id + "-" + spriteCell(pose) + "-" + (cos(pose.angle) < 0);
    const cached = silhouettes.get(key);
    if (cached) return cached;
    const ctx = layer(160, 120);
    drawFighter(ctx, id, 80, 95, pose, 0.5);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#050b1c";
    ctx.fillRect(0, 0, 160, 120);
    if (silhouettes.size >= 96)
      silhouettes.delete(silhouettes.keys().next().value!);
    silhouettes.set(key, ctx.canvas);
    return ctx.canvas;
  }
  return (
    id: number,
    u: Point,
    pose: Animation,
    scale: number,
    lights: Light[],
    z: number,
    lift = 0,
  ) => {
    const silhouette = mask(id, pose);
    let dx = 0.59,
      dy = 0.65,
      intensity = 0,
      strongest = 0,
      rim = "#a4e6ff";
    for (const l of lights) {
      const d = dist(l, u);
      if (d >= l.radius) continue;
      const weight = (1 - d / l.radius) * l.strength;
      dx += (weight * 3.4 * (u.x - l.x)) / (d + 24);
      dy += (weight * 3.4 * (u.y - l.y)) / (d + 24);
      intensity += weight;
      if (weight > strongest) {
        strongest = weight;
        rim = l.color;
      }
    }
    const len = Math.max(0.82, Math.hypot(dx, dy));
    g.save();
    const flash = g.filter;
    g.filter = "none";
    g.translate(u.x, u.y);
    const a = scale * z;
    g.scale(a, a);
    oval(g, 0, 0, 27, 8, "#040d1abb");
    g.save();
    g.transform(0.86, 0, (-dx / len) * 0.93, (-dy / len) * 0.62, 0, 0);
    g.globalAlpha *= 0.47 + Math.min(0.25, intensity * 0.32);
    g.imageSmoothingEnabled = true;
    g.drawImage(silhouette, -160, -178, 320, 240);
    g.restore();
    g.translate(0, -lift / a);
    g.scale(1, 1 / pitch);
    // Tint the contour facing the dominant light, never the opaque center.
    if (intensity > 0.08) {
      edge.globalCompositeOperation = "copy";
      edge.drawImage(silhouette, 0, 0);
      edge.globalCompositeOperation = "source-in";
      edge.fillStyle = rim;
      edge.fillRect(0, 0, 160, 120);
      g.save();
      g.globalAlpha *= Math.min(0.9, 0.16 + intensity);
      g.drawImage(
        edge.canvas,
        -160 - (2 * dx) / len,
        -178 - (2 * dy) / len,
        320,
        240,
      );
      g.restore();
    }
    g.filter = flash;
    drawFighter(g, id, 0, 12, pose, 1);
    g.restore();
  };
}

// Mirror only the far bank. Displace thin strips in world space so ripples
// remain attached to the river as the camera moves past the bridge.
export function makeWater(objects: Scenery, map: HTMLCanvasElement) {
  const size = 4096,
    top = river - 103;
  // Bake two intersecting wave trains into a tile so that the facets drift
  // independently of the reflected bank without a per-pixel CPU pass each frame.
  const tile = layer(256, 96),
    pixels = tile.createImageData(256, 96);
  for (let y = 0; y < 96; y++)
    for (let x = 0; x < 256; x++) {
      const u = (x * PI) / 128,
        v = (y * PI) / 48;
      const a =
        cos(u * 2 + sin(v * 3)) +
        sin(v * 4 + u + sin(u * 3 + v) * 2) +
        0.55 * sin(9 * v - u * 2 + sin(4 * u));
      const b = cos(6 * v + sin(u * 4)) + sin(u * 5 + v * 2 + cos(v * 7));
      const luminance =
        clamp(1 - Math.abs(a) * 1.9) ** 3 * 0.48 +
        clamp(1 - Math.abs(b) * 2.3) ** 2 * 0.24;
      pixels.data.set([98, 232, 242, luminance * 255], 4 * (x + y * 256));
    }
  tile.putImageData(pixels, 0, 0);
  const ripples = tile.createPattern(tile.canvas, "repeat")!;
  const reflection = layer(size / 2, 104);
  reflection.setTransform(0.5, 0, 0, -0.32, 0, top * 0.32);
  reflection.drawImage(map, 0, 0, size, size);
  for (const o of objects
    .filter((o) => o.y <= top && o.y > top - 325)
    .sort((a, b) => a.y - b.y))
    reflection.drawImage(o.img, o.x - 180, o.y - 324, 360, 360);
  reflection.resetTransform();
  const fade = reflection.createLinearGradient(0, 0, 0, 104);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(0.55, "#ffffff82");
  fade.addColorStop(1, "#ffffff0a");
  reflection.globalCompositeOperation = "destination-in";
  reflection.fillStyle = fade;
  reflection.fillRect(0, 0, size / 2, 104);
  return (g: G, t: number, left: number, width: number) => {
    const l = Math.max(0, Math.floor(left) - 16),
      r = Math.min(size, Math.ceil(left + width) + 16);
    g.save();
    g.beginPath();
    g.rect(0, top, center - 155, 208);
    g.rect(center + 155, top, center - 155, 208);
    g.clip();
    const color = g.createLinearGradient(0, top, 0, top + 208);
    color.addColorStop(0, "#164c63a1");
    color.addColorStop(0.54, "#055e88c4");
    color.addColorStop(1, "#43e3ce97");
    g.fillStyle = color;
    g.fillRect(l, top, r - l, 208);
    g.globalAlpha = 0.83;
    g.imageSmoothingEnabled = true;
    for (let i = 0; i < 104; i++) {
      const d =
        sin(i * 0.54 - t * 3) +
        0.54 * sin(i * 1.38 + t * 4.3) +
        0.36 * cos(i * 2.7 - t * 1.3);
      g.drawImage(
        reflection.canvas,
        l / 2,
        i,
        (r - l) / 2,
        1,
        l + d * (2 + i * 0.06),
        top + i * 2,
        r - l,
        2.4,
      );
    }
    g.globalCompositeOperation = "screen";
    g.globalAlpha = 0.42;
    ripples.setTransform(
      new DOMMatrix()
        .translate((t * 20) % 512, sin(t * 0.64) * 6)
        .scale(2, 0.87),
    );
    g.fillStyle = ripples;
    g.fillRect(l, top, r - l, 206);
    g.globalAlpha = 1;
    for (const x of [1860, 2236]) {
      glow(g, x, top + 50, 89, "#ff982e88");
      for (let i = 0; i < 38; i++) {
        const wave = sin(i * 0.57 - t * 2.9) + cos(i * 0.94 + t * 3.5);
        const w = 8 + Math.abs(wave) * 14;
        g.globalAlpha = (1 - i / 38) * (0.66 + 0.33 * sin(i + t * 3));
        g.fillStyle = i % 3 ? "#ffc164" : "#fffad8";
        g.fillRect(x + wave * 9 - w / 2, top + i * 3.6, w, 2.2);
      }
    }
    for (let i = 0; i < 560; i++) {
      const x = (i * 239.37 + t * ((i % 3) + 1) * 12) % size;
      if (x < l - 30 || x > r) continue;
      const y = (i * 47.67) % 206,
        shine = Math.max(0, sin(t * 2.3 + i * 6.79));
      g.globalAlpha = 0.14 + shine * 0.61;
      g.fillStyle = "#b4fff7";
      g.fillRect(x, top + y + sin(t + i) * 2, 4 + shine * 17, 1.6);
      if (shine > 0.94) g.fillRect(x + 6, top + y + sin(t + i) * 2 - 3, 2, 8);
    }
    g.globalAlpha = 1;
    for (const x of [center - 164, center + 166]) {
      for (let i = 0; i < 3; i++) {
        const phase = (t * 0.58 + i / 3) % 1;
        g.globalAlpha = 0.65 * (1 - phase);
        g.lineWidth = 1.7;
        g.strokeStyle = "#bdfff4";
        g.beginPath();
        g.ellipse(
          x,
          river - 46 + phase * 18,
          19 + phase * 51,
          4 + phase * 13,
          0,
          0,
          PI * 2,
        );
        g.stroke();
      }
    }
    g.restore();
  };
}

// Only soften the near and distant planes. Combat, prompts and HUD stay sharp.
export function lens(g: G) {
  const soft = layer(320, 180);
  const focus = soft.createLinearGradient(0, 0, 0, 180);
  for (const [y, a] of [
    [0, 1],
    [0.16, 0.45],
    [0.32, 0],
    [0.72, 0],
    [0.9, 0.58],
    [1, 1],
  ])
    focus.addColorStop(y, "rgba(0,0,0," + a + ")");
  const haze = g.createLinearGradient(0, 0, 0, 720);
  haze.addColorStop(0, "#7394bb44");
  haze.addColorStop(0.42, "#34597b00");
  haze.addColorStop(1, "#03173136");
  return () => {
    soft.globalCompositeOperation = "copy";
    soft.drawImage(g.canvas, 0, 0, 320, 180);
    soft.globalCompositeOperation = "destination-in";
    soft.fillStyle = focus;
    soft.fillRect(0, 0, 320, 180);
    g.save();
    g.imageSmoothingEnabled = true;
    g.drawImage(soft.canvas, 0, 0, 1280, 720);
    g.fillStyle = haze;
    g.fillRect(0, 0, 1280, 720);
    g.restore();
  };
}
