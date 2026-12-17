import { stopTicks, type Impact } from "@vd/battle-core";
import { S, Y } from "@vd/game-data";

const presets = {
  spark: {
    radius: 35,
    life: 9,
    shake: 0,
    rumble: 30,
    strong: 0.09,
    weak: 0.22,
  },
  rapid: {
    radius: 30,
    life: 6,
    shake: 1,
    rumble: 20,
    strong: 0.08,
    weak: 0.35,
  },
  light: {
    radius: 46,
    life: 10,
    shake: 2,
    rumble: 38,
    strong: 0.12,
    weak: 0.58,
  },
  heavy: {
    radius: 86,
    life: 17,
    shake: 7,
    rumble: 108,
    strong: 0.83,
    weak: 0.45,
  },
  charged: {
    radius: 108,
    life: 21,
    shake: 10,
    rumble: 150,
    strong: 1,
    weak: 0.68,
  },
};
export class ImpactFX {
  hit: Impact | null = null;
  age = 0;
  start(hit: Impact, ...pads: (Gamepad | undefined)[]) {
    this.hit = hit;
    this.age = 0;
    const p = presets[hit.weight];
    for (const pad of pads)
      try {
        pad?.vibrationActuator
          ?.playEffect("dual-rumble", {
            duration: p.rumble,
            strongMagnitude: p.strong,
            weakMagnitude: p.weak,
          })
          .catch(() => {});
      } catch {}
  }
  update(dt: number) {
    this.age += dt * 60;
    if (this.hit && this.age >= presets[this.hit.weight].life) this.hit = null;
  }
  camera() {
    const hit = this.hit;
    if (!hit) return [0, 0];
    const p = presets[hit.weight];
    const amp = p.shake * (1 - this.age / p.life) ** 2;
    const angle = hit.a + Math.sin(this.age * 2.4) * 0.5;
    const kick = amp * Math.cos(this.age * 1.68);
    return [kick * Math.cos(angle), kick * Math.sin(angle)];
  }
  draw(g: CanvasRenderingContext2D) {
    const hit = this.hit;
    if (!hit) return;
    const { radius, life } = presets[hit.weight];
    const t = Math.min(1, this.age / life),
      strong = stopTicks[hit.weight] >= 6;
    const out = 1 - (1 - t) ** 3;
    const angle = Math.atan2(Math.sin(hit.a) * S, Math.cos(hit.a));
    g.save();
    g.translate(
      hit.x - Math.cos(angle) * 13,
      Y + hit.y * S - 49 - Math.sin(angle) * 9,
    );
    g.rotate(angle);
    g.globalCompositeOperation = "lighter";
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, radius * 0.85);
    glow.addColorStop(0, "#fff0be");
    glow.addColorStop(0.3, hit.color + "91");
    glow.addColorStop(1, hit.color + "00");
    g.globalAlpha = (1 - t) ** 2;
    g.fillStyle = glow;
    g.fillRect(-radius, -radius, radius * 2, radius * 2);
    if (strong) {
      g.strokeStyle = "#ffbd63";
      g.lineWidth = 1 + 5 * (1 - t);
      g.beginPath();
      g.ellipse(
        0,
        0,
        radius * (0.1 + 0.55 * out),
        radius * (0.2 + 0.75 * out),
        0,
        0,
        Math.PI * 2,
      );
      g.stroke();
      g.strokeStyle = "#fff4d7";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, radius * (0.14 + 0.7 * out), -1.24, 1.24);
      g.stroke();
    }
    const count = strong ? 17 : 8;
    for (let i = 0; i < count; i++) {
      g.save();
      const seed = Math.sin(i * 32 + hit.f * 4);
      g.rotate((i * Math.PI * 2) / count + seed * 0.19);
      const len = radius * (0.48 + 0.52 * out) * (0.78 + seed * 0.29);
      const from = len * t * t,
        w = (strong ? 6 : 3) * (1 - t);
      g.globalAlpha = 1 - t * t;
      g.fillStyle = i % 3 === 0 ? "#fff9e1" : strong ? "#ffae43" : hit.color;
      g.beginPath();
      g.moveTo(from, 0);
      g.lineTo(from + w * 1.4, -w);
      g.lineTo(len, 0);
      g.lineTo(from + w * 1.4, w * 0.5);
      g.fill();
      g.restore();
    }
    g.restore();
  }
}
