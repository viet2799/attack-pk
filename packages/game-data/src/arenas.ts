// Coordinates are foot positions in the 1672 × 941 source paintings, inset
// from the ledges, braziers, roots and pools. Vertices run clockwise.
export const arenas = [
  {
    id: "ember",
    name: "Huyết Nguyệt Ma Đài",
    color: "#ff9257",
    center: [840, 484],
    rim: [
      [545, 392],
      [800, 370],
      [1110, 391],
      [1350, 450],
      [1395, 485],
      [1280, 551],
      [990, 636],
      [690, 629],
      [427, 565],
      [263, 487],
      [310, 451],
    ],
  },
  {
    id: "grove",
    name: "Linh Lâm Thánh Địa",
    color: "#a9ef9e",
    center: [852, 440],
    rim: [
      [575, 395],
      [820, 322],
      [1000, 343],
      [1404, 443],
      [1320, 481],
      [935, 609],
      [780, 602],
      [573, 531],
      [537, 461],
    ],
  },
  {
    id: "sky",
    name: "Thiên Kiếm Thần Đài",
    color: "#ffd69a",
    center: [846, 437],
    rim: [
      [558, 390],
      [742, 315],
      [970, 317],
      [1220, 383],
      [1280, 423],
      [1160, 483],
      [849, 584],
      [715, 575],
      [600, 492],
    ],
  },
] as const;
export type ArenaId = (typeof arenas)[number]["id"];
export const arenaImage = (id: ArenaId) => "/arenas/" + id + ".png";
export function chooseArena(a: ArenaId, b: ArenaId = a, random = Math.random) {
  return a === b || random() < 0.5 ? a : b;
}
