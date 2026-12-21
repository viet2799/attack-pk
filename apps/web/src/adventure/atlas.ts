export const size = 16384,
  chunk = 1024;
export const zones = ["Làng Tro Tàn", "Rừng Cổ Đại", "Thủy Trấn", "Hắc Lâm"];
export const zone = (x: number, y: number) =>
  Number(x >= size / 2) + 2 * Number(y >= size / 2);
export const beacons = [
  { x: 2048, y: 3520, name: zones[0] },
  { x: 1910, y: 1710, name: "Cầu Vạn Linh" },
  { x: 11300, y: 4160, name: zones[1] },
  { x: 4280, y: 11700, name: zones[2] },
  { x: 12300, y: 12100, name: zones[3] },
];
export const outposts = [
  [4800, 3450],
  [6820, 6070],
  [2680, 6880],
  [9040, 3350],
  [12100, 1950],
  [14700, 4630],
  [11000, 6740],
  [2350, 9420],
  [6560, 10000],
  [1630, 13200],
  [5350, 14900],
  [9600, 10120],
  [14100, 9250],
  [15100, 13100],
  [11900, 14800],
  [9240, 13950],
];
export const roads = [
  [
    [2048, 3520],
    [3070, 3620],
    [4800, 3450],
    [5890, 2910],
    [7350, 3250],
    [9040, 3350],
    [9980, 4050],
    [11300, 4160],
    [13000, 3930],
    [14700, 4630],
    [15630, 3880],
  ],
  [
    [2048, 3960],
    [2260, 4980],
    [2010, 5660],
    [2680, 6880],
    [2400, 8130],
    [2350, 9420],
    [3060, 10830],
    [4280, 11700],
    [3270, 12830],
    [1630, 13200],
    [870, 14500],
  ],
  [
    [4800, 3450],
    [5820, 4830],
    [6820, 6070],
    [5260, 6930],
    [3900, 6420],
    [2680, 6880],
  ],
  [
    [6820, 6070],
    [8160, 7160],
    [9860, 6360],
    [11000, 6740],
    [11510, 5360],
    [11300, 4160],
    [12100, 1950],
    [13900, 1120],
    [14700, 4630],
  ],
  [
    [11000, 6740],
    [10430, 8290],
    [9600, 10120],
    [10830, 11340],
    [12300, 12100],
    [14020, 12700],
    [15100, 13100],
    [14600, 14950],
    [11900, 14800],
    [12300, 12100],
    [13500, 10900],
    [14100, 9250],
    [14300, 6810],
    [14700, 4630],
  ],
  [
    [2350, 9420],
    [4370, 9120],
    [6560, 10000],
    [7270, 9550],
    [9600, 10120],
    [9290, 11950],
    [9240, 13950],
    [11900, 14800],
  ],
  [
    [6560, 10000],
    [6000, 11500],
    [4280, 11700],
    [4600, 13200],
    [5350, 14900],
    [7360, 14600],
    [9240, 13950],
  ],
  [
    [6820, 6070],
    [6100, 8250],
    [6560, 10000],
  ],
  [
    [3130, 1310],
    [5330, 850],
    [7300, 1440],
    [9040, 3350],
  ],
];
// Shorelines and collision share the same ellipses.
export const lakes = [
  [4280, 12090, 650, 245],
  [3830, 11230, 460, 200],
  [5430, 11050, 420, 260],
  [2550, 14200, 770, 440],
  [5650, 9280, 530, 300],
  [7050, 12850, 920, 570],
  [10940, 3890, 240, 146],
  [11500, 3800, 300, 200],
  [9500, 5500, 490, 290],
  [13700, 6350, 340, 540],
  [11900, 9750, 740, 460],
  [13340, 14200, 430, 280],
  [4810, 5480, 490, 260],
];
export function wet(x: number, y: number) {
  return lakes.some(
    ([u, v, a, b]) =>
      Math.abs(x - u) < a && ((x - u) / a) ** 2 + ((y - v) / b) ** 2 < 1,
  );
}
export const nearRoad = (x: number, y: number, r: number) =>
  roads.some((line) =>
    line.some(([u, v], i) => {
      if (!i) return false;
      const [a, b] = line[i - 1],
        dx = u - a,
        dy = v - b;
      const t = Math.max(
        0,
        Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)),
      );
      return (x - a - t * dx) ** 2 + (y - b - t * dy) ** 2 < r * r;
    }),
  );
export function buckets<T extends { x: number; y: number }>(items: T[]) {
  const cells = new Map<number, T[]>();
  for (const o of items) {
    const key = Math.floor(o.x / chunk) + 16 * Math.floor(o.y / chunk);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(o);
  }
  return (x: number, y: number, width: number, height: number) => {
    const result: T[] = [];
    for (
      let j = Math.max(0, Math.floor(y / chunk));
      j <= Math.min(15, Math.floor((y + height) / chunk));
      j++
    )
      for (
        let i = Math.max(0, Math.floor(x / chunk));
        i <= Math.min(15, Math.floor((x + width) / chunk));
        i++
      ) {
        const cell = cells.get(i + j * 16);
        if (cell) result.push(...cell);
      }
    return result;
  };
}
