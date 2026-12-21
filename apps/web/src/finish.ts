import type { Monster } from "./bossSprites";
import { S, Y } from "@vd/game-data";
import type { Snapshot } from "@vd/battle-core";
import { drawFighter } from "./fighters";

type KO = NonNullable<Snapshot["p"]["ko"]>;
const { PI, sin, cos } = Math;
const palette = [
  "#ff8831",
  "#bed1db",
  "#8beaff",
  "#cc93ff",
  "#89f6bd",
  "#ffe274",
  "#ff6881",
];
// Death outlives a forced swap and the final simulation tick.
export class Knockouts {
  private last = [-1, -1];
  private effects: (KO & { age: number; replaced: boolean; enemy: boolean })[] =
    [];
  remember(s: Snapshot, boss = false) {
    for (const [side, u] of [s.p, s.e].entries()) {
      if (!u.ko || u.ko.tick === this.last[side]) continue;
      this.last[side] = u.ko.tick;
      if (boss && side === 1 && u.hp > 0) continue;
      this.effects.push({
        ...u.ko,
        age: 0,
        enemy: side === 1,
        replaced: u.hp > 0,
      });
    }
  }
  update(dt: number) {
    for (const fx of this.effects) fx.age += dt;
    this.effects = this.effects.filter((fx) => fx.age < 0.9);
  }
  draw(g: CanvasRenderingContext2D, sprites: boolean, monster?: Monster) {
    for (const fx of this.effects) {
      const t = fx.age / 0.9,
        q = 1 - (1 - t) ** 3,
        mode = fx.effect,
        color = palette[mode];
      g.save();
      g.translate(fx.x, Y + S * fx.y - 45);
      if (fx.replaced && sprites && t < 0.46) {
        g.globalAlpha = 0.82 * (1 - t / 0.46);
        if (monster && fx.enemy)
          monster.draw(
            g,
            0,
            45,
            { name: "die", angle: fx.face, progress: t * 2 },
            0,
            0,
            1.22,
          );
        else
          drawFighter(g, fx.id, 0, 45, {
            name: "die",
            angle: fx.face,
            progress: t * 2,
          });
      }
      g.globalAlpha = (1 - t) ** 2;
      const haze = g.createRadialGradient(0, 0, 0, 0, 0, 50 + q * 70);
      haze.addColorStop(0, "#ffffff");
      haze.addColorStop(0.32, color);
      haze.addColorStop(1, color + "00");
      g.fillStyle = haze;
      g.fillRect(-125, -125, 250, 250);
      if (mode === 0 || mode === 3 || mode === 5) {
        g.strokeStyle = color;
        g.lineWidth = 6 * (1 - t);
        g.beginPath();
        g.arc(0, 0, mode === 3 ? 100 * (1 - q) : 124 * q, 0, 2 * PI);
        g.stroke();
      }
      for (let i = 0; i < 32; i++) {
        const a = i * 2.4 + fx.tick,
          r = (65 + 62 * sin(i * 73) ** 2) * q;
        g.save();
        g.globalAlpha = 1 - t;
        g.fillStyle = i % 3 ? color : "#fffbe3";
        const x = cos(a) * r,
          y = sin(a) * r;
        switch (mode) {
          case 0: // fireball
            g.translate(x, y * 0.83 - 50 * t);
            g.fillStyle = i % 2 ? "#ff6336" : "#ffda62";
            g.beginPath();
            g.arc(0, 0, (8 + (i % 14)) * (1 - t), 0, PI * 2);
            g.fill();
            break;
          case 1: // smoke
            g.globalAlpha = 0.34 * (1 - t);
            g.fillStyle = i % 2 ? "#52677d" : "#dceaf6";
            g.beginPath();
            g.arc(
              x * 0.48 + sin(t * 7 + i) * 9,
              y * 0.35 - t * 136,
              10 + q * 21,
              0,
              2 * PI,
            );
            g.fill();
            break;
          case 2: // ice
            g.translate(x, y + 150 * t * t - 67 * t);
            g.rotate(a + t * 5);
            g.beginPath();
            g.moveTo(-5, 0);
            g.lineTo(0, -19);
            g.lineTo(5, 6);
            g.closePath();
            g.fill();
            break;
          case 3: // vortex
            g.rotate(a + q * 5);
            g.strokeStyle = g.fillStyle;
            g.lineWidth = 3;
            g.beginPath();
            g.arc(0, 0, 16 + (100 - i * 2) * (1 - q), 0, 0.6);
            g.stroke();
            break;
          case 4: // pixel dissolve
            g.translate(x * 0.55, y * 0.27 - q * (25 + i * 4));
            g.fillRect(-4, -4, 9 * (1 - t), 9 * (1 - t));
            break;
          case 5: // starburst
            g.rotate(a);
            g.fillRect(r * 0.64, -2, 52 * (1 - t), 3);
            break;
          case 6: // petals
            g.translate(
              x * 0.86 + 14 * sin(i + t * 9),
              y * 0.56 - 85 * q + 122 * t * t,
            );
            g.rotate(i + t * 8);
            g.beginPath();
            g.ellipse(0, 0, 8, 3, 0, 0, 2 * PI);
            g.fill();
            break;
        }
        g.restore();
      }
      g.restore();
    }
  }
}

export function lightning(
  g: CanvasRenderingContext2D,
  h: Snapshot["strikes"][number],
  frame: number,
) {
  const progress = Math.max(
    0,
    Math.min(1, (frame - h.start) / Math.max(1, h.impact - h.start)),
  );
  const fade = Math.max(0, 1 - Math.max(0, frame - h.impact) / 10);
  g.save();
  g.globalAlpha = fade;
  g.shadowColor = "#52cbff";
  g.shadowBlur = 9;
  g.translate(0, -40);
  g.scale(1, S);
  g.rotate(h.a);
  for (let i = 0; i < (h.finisher ? 4 : 2); i++) {
    g.beginPath();
    for (let j = 0; j <= 32; j++) {
      const u = j / 32,
        a = -1.28 + u * 2.56 * progress;
      const noise =
        sin(j * j * 13.17 + i * 97 + Math.floor(frame / 2) * 11) *
        (j % 3 ? 13 : 6);
      const r =
        h.radius * (0.87 - i * 0.14 + 0.065 * sin(7 * u + i * 13)) + noise;
      if (h.kind === "beam" || h.kind === "thrust" || h.kind === "dash")
        g.lineTo(u * h.radius * progress, noise * 2 + i * 10 - 12);
      else if (["nova", "trap", "zone"].includes(h.kind)) {
        const angle = u * 2 * PI * progress;
        g.lineTo(r * cos(angle), r * sin(angle));
      } else g.lineTo(r * cos(a), r * sin(a));
    }
    g.strokeStyle = i % 2 ? h.color : "#50baff";
    g.lineWidth = h.finisher ? 10 : 6;
    g.stroke();
    g.strokeStyle = "#efffff";
    g.lineWidth = 2.5;
    g.stroke();
  }
  g.restore();
}

// Paint the finisher in the same local coordinates as its collision shape.
export function drawArt(
  g: CanvasRenderingContext2D,
  h: Snapshot["strikes"][number],
  frame: number,
) {
  const age = frame - h.impact;
  if (!h.motif || age < -7 || age >= 10 || h.motif === "bolt") return;
  const spread = Math.min(1, (age + 7) / 9),
    fade = Math.min(1, (10 - age) / 9);
  const radius = h.radius,
    round = h.kind === "nova" || h.kind === "zone" || h.kind === "trap";
  const ray = h.kind === "beam" || h.kind === "thrust" || h.kind === "dash";
  g.save();
  g.translate(0, -32);
  g.scale(1, S);
  g.rotate(h.a);
  g.globalAlpha = fade * spread;
  g.shadowColor = h.color;
  g.shadowBlur = 9;
  g.fillStyle = h.color;
  g.strokeStyle = "#fffbe7";
  g.lineWidth = 2;
  const count = h.finisher ? 16 : h.weight === "rapid" ? 5 : 9;
  for (let i = 0; i < count; i++) {
    g.save();
    const u = (i + 0.5) / count;
    const a = round ? u * 2 * PI + age * 0.035 : (u - 0.5) * 2.52;
    if (ray)
      g.translate(radius * u * spread, Math.sin(i * 2.3 + age * 0.3) * 29);
    else {
      g.rotate(a);
      g.translate(radius * spread * (0.78 + 0.17 * Math.sin(i * 4)), 0);
    }
    const size = 6 + 4 * Math.sin(i * 15 + age * 0.2);
    g.beginPath();
    switch (h.motif) {
      case "flame":
        g.rotate(-1.1);
        g.moveTo(-12, 0);
        g.quadraticCurveTo(0, -size * 2, size * 4, 0);
        g.quadraticCurveTo(3, size * 2, -12, 0);
        break;
      case "leaf":
      case "blood":
        g.rotate(i + frame * 0.12);
        g.ellipse(0, 0, size * 1.6, size * 0.65, 0, 0, 2 * PI);
        break;
      case "moon":
      case "wave":
        g.arc(0, 0, 14 + size, -1.5, 1.5);
        g.quadraticCurveTo(24, 0, 0, -14 - size);
        break;
      case "rune":
        g.rotate(frame * 0.07);
        g.rect(-8, -8, 16, 16);
        g.moveTo(-4, 0);
        g.lineTo(4, 0);
        break;
      case "stone":
        if (h.kind === "slash") {
          g.moveTo(-48, -3);
          g.quadraticCurveTo(-6, -11, 14, 7);
          g.quadraticCurveTo(-6, -3, -48, -3);
          break;
        }
        g.rotate(i);
        g.rect(-size, -size, 2 * size, 2 * size);
        break;
      case "steel":
      case "frost":
        g.moveTo(-12, 0);
        g.lineTo(0, -size * 0.7);
        g.lineTo(h.motif === "steel" ? 54 : 25, 0);
        g.lineTo(0, size * 0.7);
        g.closePath();
        break;
    }
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}
