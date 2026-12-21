import { bossPhases } from "@vd/battle-core";
import type { Monster } from "./bossSprites";

export function transformation(
  g: CanvasRenderingContext2D,
  monster: Monster,
  region: number,
  phase: number,
  t: number,
) {
  const { name, color, arts } = bossPhases[region][phase];
  const rise = Math.min(1, t / 0.4),
    burst = Math.max(0, (t - 0.4) / 0.6),
    flash = Math.max(0, 1 - Math.abs(t - 0.4) * 12);
  g.save();
  g.globalAlpha = Math.min(1, t * 12, (1 - t) * 10);
  g.fillStyle = "#040919f7";
  g.fillRect(0, 0, 1280, 720);
  g.translate(640, 304);
  const halo = g.createRadialGradient(0, 0, 5, 0, 0, 490);
  halo.addColorStop(0, color);
  halo.addColorStop(0.45, color + "48");
  halo.addColorStop(1, color + "00");
  g.fillStyle = halo;
  g.fillRect(-540, -320, 1080, 760);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.strokeStyle = color;
  g.fillStyle = color;
  for (let j = 0; j < 3; j++) {
    g.save();
    g.rotate(t * (j % 2 ? -1 : 1) * (1 + j));
    const radius = 260 - 60 * rise + j * 17 + (j === 2 ? burst * 640 : 0);
    for (let i = 0; i < 24; i++) {
      g.rotate(Math.PI / 12);
      g.beginPath();
      g.arc(0, 0, radius, 0.02, 0.24);
      g.lineWidth = j === 1 ? 4 : 1.5;
      g.stroke();
      if (!j) {
        g.beginPath();
        g.moveTo(radius, 0);
        g.lineTo(radius + 34, 6);
        g.lineTo(radius + (i % 3 ? 55 : 104), 0);
        g.lineTo(radius + 34, -6);
        g.fill();
      }
    }
    g.restore();
  }
  for (let i = 0; i < 96; i++) {
    g.rotate(2.4);
    const distance =
      80 +
      (1 - rise) * 420 +
      burst * (240 + (i % 13) * 55) +
      65 * Math.sin(i * 11);
    g.fillRect(distance, 0, 4 + (i % 7) * burst * 10, 1 + (i % 3));
  }
  g.restore();
  monster.draw(
    g,
    0,
    188 - 36 * Math.sin(rise * Math.PI) - 56 * Math.max(0, 1 - burst * 4),
    {
      name: burst > 0.6 ? "idle" : "cast",
      angle: Math.PI,
      progress: burst ? 0.35 + burst : rise * 0.54,
    },
    burst ? phase : phase - 1,
    t,
    2.15 + 0.25 * flash,
  );
  if (flash) {
    g.fillStyle = "rgba(255,247,214," + flash * 0.83 + ")";
    g.fillRect(-640, -304, 1280, 720);
  }
  if (burst) {
    g.globalAlpha *= Math.min(1, burst * 6);
    g.textAlign = "center";
    g.shadowColor = "#030817";
    g.shadowBlur = 9;
    g.fillStyle = color;
    g.font = "bold 19px sans-serif";
    g.fillText("GIAI ĐOẠN   " + (phase === 1 ? "II" : "III"), 0, 243);
    g.fillStyle = "#fff4d9";
    g.font = "bold 50px serif";
    g.fillText(name.toUpperCase(), 0, 305 - 9 * burst);
    g.font = "bold 22px sans-serif";
    g.fillText(arts.map((a) => a.name).join("    ✦    "), 0, 345);
  }
  g.restore();
}
