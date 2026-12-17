// Source contacts are zero-based indices in the eight-direction atlases.
// The first contact lands on "impact" and recovery ends on "ticks".
export const motions = {
  cut: ["light", 3, 8],
  reverse: ["alt", 4, 9],
  cleave: ["heavy", 6, 11],
  shoot: ["light", 2, 7],
  burst: ["alt", 4, 12],
  chargedShot: ["heavy", 6, 10],
  punch: ["light", 3, 15],
  kick: ["alt", 6, 12],
  spin: ["heavy", 7, 17],
  palm: ["cast", 4, 10],
  slam: ["ultimate", 12, 20],
  jab: ["light", 7, 12],
  hook: ["alt", 6, 12],
  upper: ["heavy", 6, 16],
  flurry: ["ultimate", 7, 26],
  sweep: ["light", 4, 10],
  wave: ["cast", 15, 23],
} as const;
export type Motion = keyof typeof motions;
type Effect = "launch" | "break" | "push" | "drain" | "none";
function move(
  name: string,
  motion: Motion,
  power: number,
  impact: number,
  ticks: number,
  effect: Effect = "none",
  range = 139,
) {
  const [clip, contact, frames] = motions[motion];
  const hits =
    motion === "flurry"
      ? [impact, impact + 4, impact + 8, impact + 12]
      : [impact];
  return {
    name,
    motion,
    clip,
    contact,
    frames,
    power,
    impact,
    ticks,
    effect,
    range,
    hits,
  };
}
export type Move = ReturnType<typeof move>;
export type Style = { signature: string; moves: Record<string, Move> };
export const styles: Style[] = [
  {
    signature: "LLLH",
    moves: {
      L: move("Thăm dò", "punch", 5, 3, 13),
      LL: move("Đá ngang", "kick", 7, 6, 13),
      LLL: move("Hỏa chưởng", "palm", 8, 4, 13),
      H: move("Xoáy lửa", "spin", 14, 9, 27, "push", 168),
      LH: move("Hất tung", "kick", 16, 7, 24, "launch", 155),
      LLH: move("Phá thủ", "slam", 20, 12, 27, "break", 170),
      LLLH: move("Kết liễu", "spin", 24, 9, 27, "push", 188),
      LLLL: move("Đẩy lùi", "kick", 12, 6, 20, "push", 155),
    },
  },
  {
    signature: "LLHL",
    moves: {
      L: move("Chớp trái", "jab", 4, 4, 10),
      LL: move("Móc phải", "hook", 5, 5, 11),
      LLH: move("Lôi quyền", "upper", 9, 6, 15, "launch"),
      H: move("Thăng long", "upper", 13, 7, 25, "launch"),
      LH: move("Giật sét", "hook", 15, 6, 21, "break"),
      LLL: move("Chớp kép", "jab", 10, 4, 17, "push"),
      LLHL: move("Liên hoàn sét", "flurry", 20, 6, 30, "push", 160),
      LLHH: move("Sấm dội", "hook", 18, 8, 23, "break", 158),
    },
  },
  {
    signature: "LHL",
    moves: {
      L: move("Lá lướt", "sweep", 5, 4, 12),
      H: move("Cành gai", "wave", 14, 12, 26, "break", 216),
      LL: move("Lá xoay", "sweep", 7, 5, 12),
      LH: move("Dây leo", "wave", 10, 10, 18, "none", 200),
      LLL: move("Gió cuốn", "sweep", 12, 5, 20, "launch", 155),
      LLH: move("Mưa gai", "wave", 17, 10, 23, "push", 220),
      LHL: move("Hút nhựa", "sweep", 15, 5, 22, "drain", 168),
      LHH: move("Tán lá", "wave", 18, 12, 26, "break", 205),
    },
  },
  {
    signature: "HLL",
    moves: {
      L: move("Vỗ nước", "sweep", 5, 3, 12),
      H: move("Tụ sóng", "wave", 10, 11, 18, "none", 200),
      LL: move("Sóng đôi", "wave", 12, 9, 20, "push", 219),
      LH: move("Nước dâng", "wave", 16, 12, 23, "launch", 196),
      HL: move("Triều rút", "sweep", 8, 5, 13, "none", 175),
      HH: move("Đập đê", "wave", 18, 13, 28, "break", 214),
      HLL: move("Triều cường", "wave", 18, 10, 25, "push", 242),
      HLH: move("Vòi rồng", "sweep", 16, 7, 21, "launch", 170),
    },
  },
  {
    signature: "HLH",
    moves: {
      L: move("Thiết cước", "kick", 7, 6, 15),
      H: move("Chấn quyền", "punch", 11, 7, 16),
      LL: move("Đá tảng", "palm", 12, 6, 20, "push", 162),
      LH: move("Quét đất", "spin", 16, 11, 25, "push", 188),
      HL: move("Gối đá", "kick", 9, 7, 15),
      HH: move("Nện đất", "slam", 19, 14, 30, "launch", 175),
      HLL: move("Địa xoáy", "spin", 16, 10, 25, "push", 195),
      HLH: move("Vỡ núi", "slam", 22, 14, 31, "break", 182),
    },
  },
  {
    signature: "LHHL",
    moves: {
      L: move("Trăng khuyết", "hook", 6, 5, 12),
      H: move("Long quyền", "flurry", 16, 7, 30, "push", 155),
      LL: move("Trăng đôi", "jab", 10, 4, 17, "push"),
      LH: move("Móc nguyệt", "upper", 9, 7, 15, "launch"),
      LHL: move("Đoạt khí", "hook", 14, 6, 22, "drain", 155),
      LHH: move("Long trảo", "hook", 9, 6, 14),
      LHHL: move("Xuyên nguyệt", "jab", 17, 4, 20, "break", 164),
      LHHH: move("Rồng bay", "upper", 19, 8, 25, "push", 162),
    },
  },
  {
    signature: "LLH",
    moves: {
      L: move("Kiếm nhanh", "cut", 5, 3, 12),
      LL: move("Chém ngược", "reverse", 7, 5, 14),
      LLL: move("Kiếm phong", "cut", 11, 4, 18, "push", 160),
      LLH: move("Thiên kiếm", "cleave", 18, 10, 26, "launch", 175),
      LH: move("Phá thế", "reverse", 14, 7, 21, "break"),
      H: move("Trảm", "cleave", 15, 10, 25, "push", 170),
    },
  },
  {
    signature: "HH",
    moves: {
      L: move("Vung dao", "cut", 8, 6, 17),
      LL: move("Quét ngang", "reverse", 12, 8, 20, "push", 160),
      LH: move("Bổ dọc", "cleave", 19, 13, 30, "break", 180),
      H: move("Đại đao", "reverse", 14, 10, 20, "none", 165),
      HL: move("Hất ngược", "cut", 12, 6, 19, "launch", 155),
      HH: move("Địa phá", "cleave", 22, 15, 32, "push", 190),
    },
  },
  {
    signature: "LLL",
    moves: {
      L: move("Bắn nhanh", "shoot", 4, 4, 16, "none", 460),
      LL: move("Bắn đôi", "burst", 6, 6, 18, "none", 495),
      LLL: move("Liên thanh", "burst", 9, 7, 23, "push", 530),
      LH: move("Xuyên giáp", "chargedShot", 13, 14, 31, "break", 620),
      H: move("Pháo kích", "chargedShot", 12, 15, 32, "push", 660),
      LLH: move("Đại pháo", "chargedShot", 16, 14, 34, "push", 690),
    },
  },
];
export function continues(style: Style, path: string) {
  return !!(style.moves[path + "L"] || style.moves[path + "H"]);
}
export function notation(path: string, light = "X", heavy = "Y") {
  return [...path].map((k) => (k === "L" ? light : heavy)).join(" → ");
}
export const effects = {
  launch: "Hất tung",
  break: "Phá thủ",
  push: "Đẩy lùi",
  drain: "Hút máu",
  none: "",
};
