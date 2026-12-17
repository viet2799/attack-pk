import { arenas, S, Y, type ArenaId } from "@vd/game-data";
type Point = { x: number; y: number };
const world = ([x, y]: readonly number[]): Point => ({
  x: (x * 1280) / 1672,
  y: ((y * 720) / 941 - Y) / S,
});
function floorFor(arena: (typeof arenas)[number]) {
  const vertices = arena.rim.map(world);
  const center = world(arena.center);
  const edges = vertices.map((a, i) => {
    const b = vertices[(i + 1) % vertices.length];
    const x = b.x - a.x,
      y = b.y - a.y,
      length = Math.hypot(x, y);
    const distance = (p: Point) => (x * (p.y - a.y) - y * (p.x - a.x)) / length;
    return { a, x, y, length, distance, room: distance(center) };
  });
  // Project onto the nearest segment in combat units so sliding along an
  // edge feels the same at either end of a dash.
  function constrain(p: Point) {
    if (edges.every((e) => e.distance(p) >= -1e-6)) return;
    let nearest = Infinity,
      px = p.x,
      py = p.y;
    for (const { a, x, y, length } of edges) {
      const t = Math.max(
        0,
        Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (length * length)),
      );
      const u = a.x + x * t,
        v = a.y + y * t,
        d = (u - p.x) ** 2 + (v - p.y) ** 2;
      if (d < nearest) {
        nearest = d;
        px = u;
        py = v;
      }
    }
    p.x = px;
    p.y = py;
  }
  return {
    center,
    vertices,
    constrain,
    pressure: (p: Point) =>
      edges.reduce((m, e) => Math.max(m, 1 - e.distance(p) / e.room), 0),
  };
}
const floors = new Map(arenas.map((a) => [a.id, floorFor(a)]));
export const floorOf = (id?: ArenaId) => (id ? floors.get(id) : undefined);
