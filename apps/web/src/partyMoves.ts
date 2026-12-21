// Each pair selects a wind-up and a contact row on the hero's own atlas.
// Rows: forward, rising, sweep, ground. The second pass is the paid ending.
const routes: Record<string, [number, number, number]> = {
  LL: [0, 10, 21],
  HH: [11, 32, 20],
  LLL: [12, 12, 32],
  HHH: [33, 33, 33],
  LH: [10, 30, 10],
  LHH: [20, 20, 0],
  LHHH: [13, 23, 13],
  LLH: [32, 21, 31],
  LLHH: [23, 32, 23],
  LLHHH: [33, 13, 33],
  LLLH: [21, 31, 21],
  LLLHH: [32, 22, 12],
  LLLHHH: [30, 33, 30],
  HL: [1, 0, 1],
  HLL: [22, 2, 22],
  HLLL: [2, 12, 2],
  HHL: [31, 3, 3],
  HHLL: [0, 20, 0],
  HHLLL: [3, 1, 32],
  HHHL: [11, 11, 11],
  HHHLL: [12, 21, 12],
  HHHLLL: [30, 30, 30],
  LLHL: [23, 12, 23],
  LHL: [23, 23, 11],
};
const sheets = new Map<number, HTMLImageElement>();
export async function loadPartyMoves(id: number) {
  if (id > 2 || sheets.has(id)) return;
  const img = new Image();
  img.src = "/fighters/legends/chain-" + id + ".png";
  await img.decode();
  sheets.set(id, img);
}
export function partyPose(
  id: number,
  path: string,
  age: number,
  impact: number,
  ticks: number,
  cast = false,
) {
  if (id > 2 || !routes[path]) return;
  const pair = routes[path][id],
    from = Math.floor(pair / 10),
    to = pair % 10;
  const start = cast ? to : from,
    end = cast ? from : to;
  const progress =
    age < impact
      ? (age / impact) * 0.5
      : 0.5 + (0.5 * (age - impact)) / Math.max(1, ticks - impact);
  // Extra follow-through on long routes before returning to idle.
  const row =
    progress < 0.23
      ? start
      : progress > 0.88 && path.length >= 4
        ? (end + (path.startsWith("H") ? 1 : 2)) % 4
        : end;
  const col =
    progress < 0.23 ? 0 : progress < 0.5 ? 1 : progress < 0.76 ? 2 : 3;
  return { name: "chain" + (row * 4 + col), progress };
}
export function paintChain(
  g: CanvasRenderingContext2D,
  id: number,
  cell: number,
) {
  const sheet = sheets.get(id);
  if (!sheet) return;
  const row = Math.floor(cell / 4),
    col = cell % 4;
  const w = sheet.width / 4,
    h = sheet.height / 4;
  const base = [
    [266, 583, 890, 1200],
    [258, 575, 870, 1194],
    [274, 585, 901, 1210],
  ][id][row];
  const scale = [0.48, 0.55, 0.45][id];
  const anchor = col < 2 ? 145 : 125;
  const lift = row === 1 && col >= 2 ? 10 : 0;
  g.imageSmoothingEnabled = true;
  g.drawImage(
    sheet,
    col * w,
    row * h,
    w,
    h,
    -anchor * scale,
    (row * h - base) * scale - lift,
    w * scale,
    h * scale,
  );
}

// Local X is the attack axis. The weapon trail is cosmetic, hitboxes stay in core.
const patterns: Record<string, [number, number, number]> = {
  LL: [0, 1, 0.21],
  LLL: [2, 2, 0],
  HH: [1, 2, 0.34],
  HHH: [3, 3, 0],
  LH: [0, 1, 0],
  LHH: [0, 2, 0.15],
  LHHH: [3, 4, 0.3],
  LLH: [1, 2, 0],
  LLHH: [2, 2, 0.4],
  LLHHH: [3, 5, 0.48],
  LLLH: [1, 3, 0.25],
  LLLHH: [2, 3, -0.2],
  LLLHHH: [3, 7, 0.16],
  HL: [0, 1, -0.3],
  HLL: [2, 1, -0.45],
  HLLL: [2, 4, 0.28],
  HHL: [3, 2, 0.13],
  HHLL: [0, 3, 0.23],
  HHLLL: [1, 4, 0.42],
  HHHL: [1, 1, 0.38],
  HHHLL: [0, 4, 0.14],
  HHHLLL: [0, 7, 0.28],
  LLHL: [2, 5, 0],
  LHL: [3, 3, 0.34],
};
export function trail(
  g: CanvasRenderingContext2D,
  id: number,
  path: string,
  delta: number,
  cast: boolean,
) {
  const [mode, n, spread] = patterns[path];
  const v = Math.max(0, Math.min(1, (delta + 6) / 15));
  const alpha = Math.sin(v * Math.PI);
  const r = (cast ? 140 : 102) * (0.62 + v * 0.74);
  const c = ["#ff5314", "#ffc841", "#68ef62"][id],
    core = ["#fff2a8", "#fffae4", "#dcffac"][id];
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    g.save();
    const side = i - (n - 1) / 2;
    g.rotate(side * spread + (n === 1 ? spread : 0));
    if (mode === 1) g.rotate(0.7 - v * 1.8);
    if (mode === 2) {
      g.scale(1, 0.55);
      g.rotate(v * 4 - 2 + (i * Math.PI * 2) / n);
    }
    if (mode === 3) {
      g.translate(72 + side * 25, 44);
      g.rotate(-Math.PI / 2 + side * 0.17);
    }
    const length = mode === 3 ? r * 0.89 : r;
    const curl = mode === 2 ? 77 : mode === 1 ? 38 : 12;
    for (const [width, color] of [
      [14, c + "52"],
      [6, c],
      [2, core],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(mode === 3 ? 0 : 22, 0);
      if (id === 1) {
        if (mode === 2) g.arc(0, 0, length, -1.4, 0.55);
        else
          g.quadraticCurveTo(
            length * 0.66,
            curl * (mode === 1 ? 1 : -0.35),
            length,
            0,
          );
      } else if (id === 0) {
        for (let j = 0; j <= 12; j++)
          g.lineTo(
            18 + ((length - 18) * j) / 12,
            Math.sin(j * 0.85 - v * 8 + i) * j * 0.72,
          );
      } else
        g.bezierCurveTo(
          length * 0.3,
          -curl - 20,
          length * 0.7,
          curl + 20,
          length,
          0,
        );
      g.stroke();
    }
    for (let k = 0; k < 5; k++) {
      g.save();
      g.translate(
        length * (1 - 0.13 * k),
        Math.sin(k * 4 + i + v * 5) * (k * 4 + 4),
      );
      g.rotate(v * 4 + k * 2);
      g.fillStyle = k % 2 ? core : c;
      g.beginPath();
      if (id === 0) {
        g.moveTo(-14, 0);
        g.quadraticCurveTo(7, -13, 8, 0);
        g.quadraticCurveTo(5, 11, -14, 0);
      } else if (id === 1) {
        g.moveTo(-10, 0);
        g.lineTo(0, -2);
        g.lineTo(10, 0);
        g.lineTo(0, 2);
      } else {
        g.moveTo(-10, 0);
        g.quadraticCurveTo(-1, -10, 11, 0);
        g.quadraticCurveTo(1, 9, -10, 0);
      }
      g.fill();
      g.restore();
    }
    g.restore();
  }
  g.restore();
}
