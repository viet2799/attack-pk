import type { Animation } from "./fighters";
import type { Snapshot } from "@vd/battle-core";
import { bossPhases } from "@vd/battle-core";
import { evolved } from "./evolved";
type G = CanvasRenderingContext2D;
export const bossPortrait = (i: number) => "/bosses/" + i + ".png";
// Bounds of each pose, in source pixels. Rows are locomotion, strike,
// spell and reactions. Foot anchors stay fixed as the silhouettes change.
const cells = [
  [
    [15, 10, 288, 290],
    [352, 12, 227, 283],
    [649, 13, 269, 287],
    [980, 12, 226, 285],
    [12, 342, 287, 263],
    [315, 320, 288, 288],
    [580, 362, 347, 243],
    [939, 372, 310, 230],
    [10, 682, 298, 238],
    [319, 660, 287, 258],
    [634, 636, 296, 285],
    [944, 660, 298, 257],
    [31, 960, 254, 266],
    [316, 965, 281, 263],
    [633, 985, 280, 243],
    [938, 1061, 311, 152],
  ],
  [
    [28, 16, 259, 276],
    [349, 15, 251, 276],
    [662, 18, 252, 273],
    [977, 15, 250, 276],
    [30, 328, 275, 266],
    [341, 322, 254, 272],
    [598, 337, 326, 258],
    [955, 335, 289, 259],
    [19, 657, 276, 254],
    [335, 637, 262, 274],
    [643, 633, 281, 277],
    [934, 644, 304, 266],
    [26, 960, 244, 265],
    [333, 951, 272, 275],
    [605, 998, 306, 226],
    [911, 1048, 337, 176],
  ],
  [
    [25, 5, 268, 299],
    [350, 5, 255, 296],
    [666, 5, 254, 299],
    [975, 5, 258, 296],
    [39, 316, 256, 299],
    [338, 311, 266, 305],
    [622, 323, 301, 293],
    [952, 324, 282, 291],
    [42, 636, 253, 292],
    [342, 630, 267, 298],
    [650, 630, 272, 298],
    [938, 630, 304, 299],
    [31, 945, 261, 296],
    [344, 948, 265, 293],
    [630, 980, 297, 256],
    [937, 1024, 310, 203],
  ],
  [
    [19, 11, 272, 280],
    [356, 11, 239, 287],
    [672, 16, 245, 276],
    [1006, 11, 210, 288],
    [16, 349, 281, 257],
    [326, 320, 275, 288],
    [616, 345, 316, 261],
    [952, 364, 289, 244],
    [13, 676, 289, 239],
    [330, 635, 278, 281],
    [641, 632, 280, 285],
    [942, 651, 301, 266],
    [37, 958, 248, 273],
    [325, 956, 283, 278],
    [625, 1011, 301, 214],
    [937, 1099, 306, 128],
  ],
];
function cellFor(p: Animation) {
  const v = Math.min(0.999, Math.max(0, p.progress));
  switch (p.name) {
    case "walk":
    case "run":
      return Math.floor(v * 4);
    case "evade":
      return v < 0.75 ? 7 : 1;
    case "guard":
    case "parry":
      return 12;
    case "hurt":
      return 13;
    case "die":
      return v < 0.12 ? 13 : v < 0.34 ? 14 : 15;
    case "cast":
    case "ultimate":
      return v < 0.17 ? 8 : v < 0.37 ? 9 : v < 0.55 ? 10 : 11;
    case "heavy":
    case "light":
    case "alt":
      return v < 0.18 ? 4 : v < 0.41 ? 5 : v < 0.71 ? 6 : 7;
    default:
      return 1;
  }
}
export async function loadMonster(region: number) {
  const portrait = new Image();
  portrait.src = bossPortrait(region);
  const sheets = [0, 1, 2].map((phase) => {
    const img = new Image();
    img.src = "/bosses/" + region + (phase ? "-" + phase : "") + "-sheet.png";
    return img;
  });
  await Promise.all([portrait, ...sheets].map((img) => img.decode()));
  const phases = sheets.map((sheet, phase) =>
    (phase ? evolved[region * 2 + phase - 1] : cells[region]).map(
      ([x, y, w, h], i) => {
        const tile = document.createElement("canvas");
        tile.width = w;
        tile.height = h;
        const g = tile.getContext("2d")!;
        if (!phase && region === 0 && (i === 5 || i === 6)) {
          // The molten gauntlet extends between the two columns.
          g.translate(-x, -y);
          g.beginPath();
          const edge = i === 5 ? 0 : 1254;
          g.moveTo(edge, 310);
          g.lineTo(625, 310);
          g.lineTo(607, 398);
          g.lineTo(573, 479);
          g.lineTo(572, 549);
          g.lineTo(614, 620);
          g.lineTo(edge, 620);
          g.closePath();
          g.clip();
          g.translate(x, y);
        }
        g.drawImage(sheet, x, y, w, h, 0, 0, w, h);
        return tile;
      },
    ),
  );
  function avatar(g: G, x: number, phase = 0) {
    g.save();
    g.beginPath();
    g.arc(x, 55, 32, 0, Math.PI * 2);
    g.clip();
    if (phase) {
      g.fillStyle = "#162132";
      g.fillRect(x - 32, 23, 64, 64);
      draw(
        g,
        x + 6,
        120,
        { angle: Math.PI, name: "idle", progress: 0 },
        phase,
        0,
        0.59,
      );
    } else g.drawImage(portrait, x - 32, 23, 64, 64);
    g.restore();
    return true;
  }
  function draw(
    g: G,
    x: number,
    y: number,
    pose: Animation,
    phase: number,
    time: number,
    scale = 1,
  ) {
    const frames = phases[phase],
      cell = cellFor(pose),
      tile = frames[cell];
    const fly = region === 2;
    const t = time * (region === 0 ? 2.4 : 3.3);
    const breathe = Math.sin(t);
    const idle = pose.name === "idle";
    const cast = cell >= 8 && cell <= 11;
    const height = [154, 153, 158, 149][region] * (1 + 0.038 * phase);
    const k = height / frames[1].height,
      wide = k * tile.width,
      tall = k * tile.height;
    const bob = pose.name === "die" ? 0 : fly ? -7 + breathe * 5 : 0;
    g.save();
    g.translate(x, y + bob);
    const facing = Math.cos(pose.angle) < 0 ? 1 : -1;
    g.scale(scale * facing, scale);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "medium";
    const offset =
      cell === 6 || cell === 11
        ? -wide * 0.09
        : cell === 5
          ? 7
          : cell === 13
            ? 8
            : 0;
    const stride =
      pose.name === "run" || pose.name === "walk"
        ? Math.abs(Math.sin(pose.progress * Math.PI * 2)) * 5
        : 0;
    if (idle) g.scale(1 - breathe * 0.008, 1 + breathe * 0.016);
    if (pose.name === "evade")
      g.rotate(-0.15 * Math.sin(pose.progress * Math.PI));
    if (cast || phase > 0) {
      g.shadowColor = bossPhases[region][phase].color;
      g.shadowBlur = cast ? 13 : phase * 3;
    }
    g.drawImage(tile, -wide / 2 + offset, -tall - stride, wide, tall);
    g.restore();
  }
  return { draw, avatar };
}
export type Monster = Awaited<ReturnType<typeof loadMonster>>;
export function bossPose(
  pose: Animation,
  frame: number,
  foe: number,
  hits: Snapshot["foeStrikes"],
): Animation {
  if (["hurt", "die", "guard", "evade", "parry"].includes(pose.name))
    return pose;
  const h = hits.find(
    (h) => h.origin === foe && h.signature && frame <= h.impact + 9,
  );
  if (!h) return pose;
  const cast = ["zone", "trap", "nova", "beam", "cone"].includes(h.kind);
  const wind = Math.max(0, (frame - h.start) / (h.impact - h.start));
  const peak = cast ? 0.55 : 0.41;
  return {
    name: cast ? "cast" : "heavy",
    angle: h.a,
    progress: wind < 1 ? wind * peak : peak + (frame - h.impact) / 18,
  };
}
