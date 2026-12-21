import { bossPhases, type Snapshot } from "@vd/battle-core";
type G = CanvasRenderingContext2D;
type Hit = Snapshot["strikes"][number];
const { sin, cos, PI } = Math;
// Local coordinates: positive X is the strike axis, depth is scaled by the caller.
export function bossArt(g: G, region: number, h: Hit, frame: number) {
  const elapsed = frame - h.impact,
    live = elapsed >= 0;
  const charge = Math.min(
    1,
    Math.max(0, (frame - h.start) / (h.impact - h.start)),
  );
  const r = h.radius,
    c = bossPhases[region][h.origin].color;
  const pulse = live ? Math.min(1, elapsed / 10) : 0;
  const line = (points: number[], width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (let i = 0; i < points.length; i += 2)
      g.lineTo(points[i], points[i + 1]);
    g.stroke();
  };
  const arc = (
    radius: number,
    a: number,
    b: number,
    width: number,
    color: string,
  ) => {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.beginPath();
    g.arc(0, 0, radius, a, b);
    g.stroke();
  };
  const crystal = (
    x: number,
    y: number,
    angle: number,
    length: number,
    w: number,
  ) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    for (const sign of [-1, 1]) {
      g.fillStyle = sign > 0 ? c : "#fff5d9";
      g.beginPath();
      g.moveTo(-w * 0.6, 0);
      g.lineTo(0, sign * w);
      g.lineTo(length, 0);
      g.fill();
    }
    g.restore();
  };
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha *= live ? Math.max(0, 1 - pulse * 0.85) : 0.28 + charge * 0.55;
  const power = live ? 1 : charge;
  if (h.kind === "nova" || h.kind === "thrust") {
    if (h.kind === "nova") {
      for (let i = 0; i < 18; i++) {
        const a = (i * PI) / 9;
        g.rotate(PI / 9);
        const len = r * (0.72 + 0.24 * sin(i * 7)) * power;
        const crack = [
          0,
          0,
          len * 0.37,
          8 * sin(a * 8),
          len * 0.54,
          -9,
          len * 0.68,
          3,
          len,
          0,
        ];
        line(crack, live ? 13 : 5, "#ff48134d");
        line(crack, live ? 4 : 2, c);
        if (live) crystal(len, 0, -0.28, len * 0.31, 10);
      }
      arc(
        r * (live ? 0.74 + 0.26 * pulse : power),
        0,
        PI * 2,
        live ? 15 : 4,
        c,
      );
    } else {
      for (let i = 0; i < 9; i++) {
        const x = (r * (i + 1)) / 10;
        for (const s of [-1, 1])
          crystal(x, s * 33, s * 0.48, live ? 45 : 19 * charge, live ? 10 : 4);
      }
    }
  } else if (h.kind === "trap" || h.kind === "zone") {
    const trap = h.kind === "trap";
    for (let i = 0; i < 9; i++) {
      g.save();
      g.rotate((2 * PI * i) / 9 + frame * 0.016);
      const tip = r * (1 - 0.78 * power),
        s = trap ? 1 : -1;
      g.beginPath();
      g.moveTo(r, 0);
      g.bezierCurveTo(r * 0.75, 32 * s, tip + 25, -29 * s, tip, 0);
      g.lineWidth = live ? 8 : 3;
      g.strokeStyle = c;
      g.stroke();
      crystal(tip, 0, PI - 0.6 * s, live ? 19 : 9, live ? 6 : 3);
      g.restore();
    }
    arc(r * 0.91, frame * 0.06, frame * 0.06 + PI * 1.65, 3, c);
  } else if (h.kind === "beam" || h.kind === "cone") {
    if (h.kind === "beam") {
      for (const s of [-1, 1]) {
        const pts: number[] = [];
        for (let j = 0; j <= 64; j++)
          pts.push((j * r) / 64, s * (11 + 25 * sin(j * 0.62 - frame * 0.38)));
        line(pts, live ? 21 : 5, c + "7a");
        line(pts, live ? 6 : 2, "#c9fcff");
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const radius = r * ((charge + i * 0.2 + pulse * 0.65) % 1);
        arc(radius, -0.91, 0.91, live ? 16 : 5, c + "92");
        arc(radius + 4, -0.91, 0.91, 2, "#e3ffff");
      }
    }
  } else {
    for (let i = -1; i <= 1; i++) {
      if (h.kind === "dash") {
        const y = i * 26;
        line([0, y, r * 0.64, y - 7, r, y + 4], live ? 12 : 3, c);
        crystal(r * power, y, 0, 32, live ? 9 : 4);
      } else {
        const a = -1.25 + power * 2.2;
        arc(r - 22 * (i + 1), -1.25, a + 0.2, live ? 16 : 5, c + "bc");
        arc(r - 22 * (i + 1), a - 0.35, a + 0.2, live ? 6 : 2, "#ffeaff");
      }
    }
  }
  if (live) {
    const radial = ["nova", "trap", "zone"].includes(h.kind);
    for (let i = 0; i < 32; i++) {
      const a = radial
        ? i * 2.4
        : h.kind === "cone" || h.kind === "slash"
          ? (i / 31 - 0.5) * 1.8
          : 0;
      const d =
        r * (0.15 + (0.8 * ((i * 17) % 31)) / 31) * (0.7 + pulse * 0.36);
      const y = a === 0 && !radial ? sin(i * 31) * 44 : d * sin(a);
      crystal(
        d * cos(a),
        y,
        a + sin(i) * 0.4,
        5 + 14 * (1 - pulse),
        2 + (i % 3),
      );
    }
  }
  g.restore();
}

// Preserve the footprint at contact even after a dash moves its caster.
// These particles outlive the short combat hitbox and cannot deal damage.
export class BossImpacts {
  private bursts: Hit[] = [];
  private seen = new Set<number>();
  collect(s: Snapshot) {
    for (const h of s.foeStrikes) {
      if (!h.signature || s.f < h.impact || this.seen.has(h.start)) continue;
      this.seen.add(h.start);
      this.bursts.push({ ...h });
    }
    this.bursts = this.bursts.filter((h) => s.f - h.impact < 30);
  }
  draw(g: G, region: number, f: number, base: number, scale: number) {
    for (const h of this.bursts) {
      const age = f - h.impact;
      if (age < 0) continue;
      const v = Math.min(1, age / 30),
        out = 1 - (1 - v) ** 3,
        fade = (1 - v) ** 1.5;
      const c = bossPhases[region][h.origin].color,
        radial = ["zone", "trap", "nova"].includes(h.kind);
      const fan = h.kind === "cone" || h.kind === "slash";
      g.save();
      g.translate(h.x, base + h.y * scale);
      const arc = h.kind === "cone" ? 0.93 : 1.32;
      const rise = sin(PI * Math.min(1, (age + 2) / 26)) ** 0.65;
      for (let i = 0; i < 36; i++) {
        const angle =
          h.a + (radial ? i * 2.4 : fan ? (i / 35 - 0.5) * 2 * arc : 0);
        const d = h.radius * (radial || fan ? 0.32 + 0.65 * out : (i + 1) / 36);
        const offset = radial || fan ? 0 : sin(i * 4) * 35;
        const x = cos(angle) * d - offset * sin(angle),
          y = (sin(angle) * d + offset * cos(angle)) * scale;
        const z = rise * (46 + ((i * 41) % 89));
        g.globalAlpha = fade;
        if (region < 2 && i % 2 === 0) {
          const dx = cos(angle) * (region ? 29 : -18);
          g.beginPath();
          g.moveTo(x - 11, y);
          g.quadraticCurveTo(x + dx, y - z * 0.54, x - dx, y - z);
          g.lineTo(x + 10, y);
          g.closePath();
          g.fillStyle = region ? "#11513e" : "#442637";
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = c;
          g.stroke();
          g.fillStyle = region ? "#dbff92" : "#ffc56c";
          g.fillRect(x - dx - 3, y - z - 3, 7, 7);
        }
        g.save();
        g.globalCompositeOperation = "lighter";
        g.shadowBlur = 9;
        g.shadowColor = c;
        g.fillStyle = i % 3 ? c : "#fff6c2";
        const air = 4 * v * (1 - v) * (42 + (i % 5) * 18);
        g.translate(x + sin(i) * 24 * out, y - air);
        g.rotate(i + out * 6);
        g.fillRect(-2, -3, 4, region === 3 ? 17 : 8);
        g.restore();
      }
      if (region >= 2) {
        g.globalCompositeOperation = "lighter";
        g.scale(1, scale);
        g.rotate(h.a);
        for (let i = -1; i <= 1; i++) {
          g.globalAlpha = fade * 0.8;
          g.beginPath();
          g.moveTo(0, i * 31);
          if (fan)
            g.arc(0, 0, h.radius * (0.65 + out * 0.35) - i * 15, -arc, arc);
          else
            g.bezierCurveTo(
              h.radius * 0.24,
              -94 + i * 24,
              h.radius * 0.72,
              105 + i * 24,
              h.radius,
              i * 32,
            );
          g.strokeStyle = c;
          g.lineWidth = 19 * fade + 1;
          g.stroke();
          g.strokeStyle = "#ffffff";
          g.lineWidth = 4 * fade + 0.2;
          g.stroke();
        }
      }
      g.restore();
    }
  }
}
