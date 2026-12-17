export const ink = "#102333",
  ivory = "#fff3d5",
  gold = "#ffd487",
  fire = "#ff9155",
  ice = "#60eff0";
export const S = 0.57,
  Y = 376;
export const names = [
  "Hỏa Ly",
  "Lôi Miêu",
  "Diệp Linh",
  "Thủy Giáp",
  "Thạch Nham",
  "Nguyệt Long",
  "Vịt Kiếm",
  "Vịt Dao",
  "Vịt Súng",
];
export const colors = [
  fire,
  "#ffe568",
  "#86f88d",
  ice,
  "#ffae87",
  "#d49aff",
  "#69ebcc",
  "#ff8869",
  "#7dc6ff",
];
export const specials = ["Bão lửa", "Chớp giật", "Mưa lá"];
export function bench(hp: number[], current: number) {
  return hp.map((_, i) => i).filter((i) => i !== current);
}

export type SkillKind =
  | "bolt"
  | "fan"
  | "dash"
  | "cone"
  | "zone"
  | "nova"
  | "shield"
  | "heal"
  | "beam"
  | "trap"
  | "haste"
  | "drain";
function skill(
  name: string,
  kind: SkillKind,
  cooldown: number,
  power: number,
  range: number,
  extra = 0,
) {
  return { name, kind, cooldown, power, range, extra };
}
export type Skill = ReturnType<typeof skill>;
// Range is projectile speed for bolt/fan and distance or radius for area moves.
// Extra controls spread count, stun ticks, or duration depending on the move.
export const kits: Skill[][] = [
  [
    skill("Hỏa đạn", "bolt", 2, 12, 750),
    skill("Hỏa ảnh", "dash", 5, 11, 198),
    skill("Viêm tức", "cone", 6, 18, 265),
    skill("Hỏa ngục", "zone", 9, 21, 122),
    skill("Viêm giáp", "shield", 12, 18, 0, 240),
    skill("Thiên hỏa", "zone", 18, 37, 193, 24),
  ],
  [
    skill("Tia chớp", "bolt", 2, 9, 1100),
    skill("Điện bước", "dash", 4, 8, 245),
    skill("Lôi trảo", "cone", 5, 17, 188, 12),
    skill("Tĩnh điện", "nova", 9, 12, 165, 32),
    skill("Quá tải", "haste", 12, 45, 0, 235),
    skill("Thiên lôi", "beam", 16, 32, 810, 24),
  ],
  [
    skill("Phi diệp", "fan", 3, 6, 700, 3),
    skill("Lướt gió", "dash", 5, 10, 220),
    skill("Gai độc", "trap", 7, 16, 90, 28),
    skill("Dây leo", "zone", 9, 13, 130, 42),
    skill("Nảy mầm", "heal", 15, 18, 0),
    skill("Bão lá", "fan", 15, 8, 640, 9),
  ],
  [
    skill("Thủy đạn", "bolt", 2, 11, 820),
    skill("Rẽ sóng", "dash", 5, 12, 185),
    skill("Thủy pháo", "beam", 7, 20, 705),
    skill("Xoáy nước", "zone", 10, 16, 140, 28),
    skill("Thủy giáp", "shield", 12, 23, 0, 210),
    skill("Đại hồng thủy", "cone", 18, 33, 505, 20),
  ],
  [
    skill("Đá văng", "fan", 3, 8, 540, 3),
    skill("Húc đá", "dash", 6, 17, 163, 12),
    skill("Địa chấn", "nova", 7, 20, 220),
    skill("Thạch lao", "trap", 10, 19, 111, 40),
    skill("Kim cương", "shield", 14, 30, 0, 280),
    skill("Sơn băng", "zone", 18, 39, 167, 33),
  ],
  [
    skill("Trăng khuyết", "bolt", 2, 11, 880),
    skill("Ảnh bộ", "dash", 5, 9, 260),
    skill("Hút hồn", "drain", 7, 17, 240),
    skill("Nguyệt thực", "nova", 10, 14, 205, 35),
    skill("Tinh vân", "haste", 12, 38, 0, 300),
    skill("Ánh trăng", "beam", 17, 36, 910, 16),
  ],
];
// The three warriors borrow elemental skills from the original roster.
kits.push(kits[1], kits[4], kits[3]);
export const defaultTeams = [
  [0, 1, 2],
  [3, 4, 5],
];
export const descriptions: Record<SkillKind, string> = {
  bolt: "Bắn thẳng",
  fan: "Đạn hình quạt",
  dash: "Lướt chém",
  cone: "Quét hình quạt",
  zone: "Nổ trễ tại điểm ngắm",
  nova: "Nổ quanh thân",
  shield: "Giáp hấp thụ",
  heal: "Hồi máu",
  beam: "Tia xuyên thẳng",
  trap: "Bẫy dưới mục tiêu",
  haste: "Tăng tốc chạy",
  drain: "Hút máu cận chiến",
};
export * from "./combos";
