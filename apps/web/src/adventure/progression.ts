import { outposts, zone } from "./atlas";
export const gear = [
  { name: "Kiếm tro", slot: 0, attack: 8, armor: 0, source: "Hạ 3 quái" },
  { name: "Áo da", slot: 1, attack: 0, armor: 9, source: "Hạ 6 quái" },
  { name: "Ngọc lửa", slot: 2, attack: 5, armor: 3, source: "Hạ 1 tinh anh" },
  {
    name: "Đao tinh anh",
    slot: 0,
    attack: 13,
    armor: 0,
    source: "Hạ 3 tinh anh",
  },
  {
    name: "Giáp sơn thạch",
    slot: 1,
    attack: 0,
    armor: 18,
    source: "Sơn Vương",
  },
  { name: "Ấn trường sinh", slot: 2, attack: 4, armor: 10, source: "Mộc Thần" },
  { name: "Long thương", slot: 0, attack: 20, armor: 0, source: "Thủy Long" },
  {
    name: "Nanh hắc nguyệt",
    slot: 2,
    attack: 15,
    armor: 0,
    source: "Hắc Lang",
  },
];
export const slots = ["Vũ khí", "Giáp", "Bùa"];
export const initialStats = () => ({
  xp: 0,
  equipped: [-1, -1, -1],
  cleared: [] as number[],
});
type State = ReturnType<typeof initialStats> & {
  dead: number[];
  won: boolean;
  checkpoint: boolean;
  lamps: number[];
};
export function levelInfo(xp: number) {
  let level = 1;
  while (level < 20 && xp >= level * 50) {
    xp -= level * 50;
    level++;
  }
  return {
    level,
    progress: level === 20 ? 100 : xp,
    needed: level === 20 ? 100 : level * 50,
  };
}
export function stats(s: State) {
  const { level } = levelInfo(s.xp);
  let attack = 2 * (level - 1),
    armor = level - 1;
  for (const id of s.equipped)
    if (gear[id]) {
      attack += gear[id].attack;
      armor += gear[id].armor;
    }
  return { attack, armor };
}
const elite = (id: number) => id >= 23 && (id - 23) % 5 === 0;
export const bounty = (id: number) => (id === 18 ? 100 : elite(id) ? 75 : 20);
export function owned(s: State, id: number, trial: boolean) {
  if (!gear[id]) return false;
  if (id >= 4) return s.cleared.includes(id - 4);
  if (trial && id < 3) return true;
  return id < 2
    ? s.dead.length >= (id + 1) * 3
    : s.dead.filter(elite).length >= (id === 2 ? 1 : 3);
}
export function migrate(s: State, trial: boolean) {
  s.cleared = [0, 1, 2, 3].filter(
    (i) =>
      (i === 0 && s.won) || (Array.isArray(s.cleared) && s.cleared.includes(i)),
  );
  s.xp = s.dead.reduce((n, id) => n + bounty(id), 0) + s.cleared.length * 250;
  s.equipped = slots.map((_, i) => {
    const id = s.equipped?.[i];
    return gear[id]?.slot === i && owned(s, id, trial) ? id : -1;
  });
  return s;
}
export function reward(s: State, region: number) {
  if (
    !Number.isInteger(region) ||
    region < 0 ||
    region > 3 ||
    s.cleared.includes(region)
  )
    return false;
  s.cleared.push(region);
  s.xp += 250;
  if (!region) s.won = true;
  return true;
}
export function requirement(s: State, region: number, trial: boolean) {
  if (trial || s.cleared.includes(region)) return "";
  if (!region)
    return s.checkpoint && s.dead.includes(18) && s.dead.length >= 7
      ? ""
      : "Thắp đèn cầu, hạ 6 quái và Hắc Kiếm";
  if (!s.lamps.includes(region + 1)) return "Thắp đèn của vùng này";
  return outposts.some(
    ([x, y], i) => zone(x, y) === region && s.dead.includes(23 + 5 * i),
  )
    ? ""
    : "Hạ 1 tinh anh trong vùng";
}
