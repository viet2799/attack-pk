import type { ArenaId } from "@vd/game-data";
import type { Strike } from "./strikes";
type Art = {
  name: string;
  kind: Strike["kind"];
  delay: number;
  radius: number;
  power: number;
  push: number;
  drain?: boolean;
  breakGuard?: boolean;
};
type Boss = {
  name: string;
  forms: number[];
  arena: ArenaId;
  spacing: number;
  orbit: number;
  tempo: number;
  arts: Art[];
  tip: string;
};
export const bosses: Boss[] = [
  {
    name: "Sơn Vương",
    forms: [20, 4, 33],
    arena: "grove",
    spacing: 80,
    orbit: 0.22,
    tempo: 238,
    arts: [
      {
        name: "Chấn sơn",
        kind: "nova",
        delay: 48,
        radius: 215,
        power: 16,
        push: 98,
        breakGuard: true,
      },
      {
        name: "Liệt nham",
        kind: "thrust",
        delay: 30,
        radius: 350,
        power: 13,
        push: 65,
      },
    ],
    tip: "Áp sát, phá thủ. Lùi khỏi vòng chấn động rồi né ngang cú đâm.",
  },
  {
    name: "Mộc Thần",
    forms: [2, 23, 35],
    arena: "grove",
    spacing: 306,
    orbit: 0.65,
    tempo: 222,
    arts: [
      {
        name: "Gai cổ thụ",
        kind: "trap",
        delay: 43,
        radius: 86,
        power: 11,
        push: 0,
      },
      {
        name: "Rễ đoạt sinh",
        kind: "zone",
        delay: 38,
        radius: 125,
        power: 13,
        push: 0,
        drain: true,
      },
    ],
    tip: "Đặt bẫy và hút máu. Di chuyển liên tục, tránh quay lại bẫy cũ.",
  },
  {
    name: "Thủy Long",
    forms: [3, 22, 31],
    arena: "sky",
    spacing: 365,
    orbit: 1.05,
    tempo: 195,
    arts: [
      {
        name: "Thủy quang",
        kind: "beam",
        delay: 34,
        radius: 840,
        power: 13,
        push: 75,
      },
      {
        name: "Triều dâng",
        kind: "cone",
        delay: 48,
        radius: 430,
        power: 16,
        push: 140,
      },
    ],
    tip: "Đi vòng và bắn xa. Né ngang tia nước, lướt ra sau khi sóng tới.",
  },
  {
    name: "Hắc Lang",
    forms: [5, 14, 11],
    arena: "ember",
    spacing: 99,
    orbit: 1.25,
    tempo: 160,
    arts: [
      {
        name: "Ảnh tập",
        kind: "dash",
        delay: 25,
        radius: 310,
        power: 12,
        push: 40,
      },
      {
        name: "Nanh nguyệt",
        kind: "slash",
        delay: 21,
        radius: 185,
        power: 14,
        push: 28,
        drain: true,
      },
    ],
    tip: "Đánh sườn, lao vào và hút máu. Đỡ đúng nhịp rồi phản công.",
  },
];
export type StoryFight = { region: number; attack: number; armor: number };

function art(
  name: string,
  kind: Art["kind"],
  delay: number,
  radius: number,
  power: number,
  push: number,
  trait?: "breakGuard" | "drain",
): Art {
  return {
    name,
    kind,
    delay,
    radius,
    power,
    push,
    ...(trait ? { [trait]: true } : {}),
  };
}
function first(region: number, color: string) {
  const { name, arts } = bosses[region];
  return { name, color, arts };
}
export const bossPhases = [
  [
    first(0, "#ff9644"),
    {
      name: "Xích Giáp",
      color: "#ff5140",
      arts: [
        art("Hỏa phủ", "cone", 36, 310, 14, 90),
        art("Địa ngục trụ", "zone", 44, 147, 17, 55, "breakGuard"),
      ],
    },
    {
      name: "Thái Dương",
      color: "#ffce53",
      arts: [
        art("Nhật thực", "beam", 32, 840, 16, 110),
        art("Vầng nhật diệt", "nova", 46, 280, 19, 135, "breakGuard"),
      ],
    },
  ],
  [
    first(1, "#88fa83"),
    {
      name: "Phong Diệp",
      color: "#ff803f",
      arts: [
        art("Phong diệp trảm", "cone", 42, 465, 13, 65),
        art("Huyết đằng", "trap", 34, 110, 12, 0, "drain"),
      ],
    },
    {
      name: "Nguyệt Anh",
      color: "#ffabde",
      arts: [
        art("Nguyệt xuyên", "beam", 32, 790, 14, 55, "drain"),
        art("Vũ hoa trận", "zone", 42, 163, 17, 95, "breakGuard"),
      ],
    },
  ],
  [
    first(2, "#60e9ff"),
    {
      name: "Băng Giao",
      color: "#75baff",
      arts: [
        art("Hàn ngục", "trap", 39, 118, 13, 0),
        art("Băng thương", "thrust", 33, 580, 16, 115, "breakGuard"),
      ],
    },
    {
      name: "Lôi Long",
      color: "#cd99ff",
      arts: [
        art("Thiên lôi", "zone", 30, 111, 14, 60),
        art("Lôi quang", "beam", 38, 950, 18, 152, "breakGuard"),
      ],
    },
  ],
  [
    first(3, "#d589ff"),
    {
      name: "Huyết Lang",
      color: "#ff4565",
      arts: [
        art("Huyết trảo", "thrust", 25, 345, 13, 35, "drain"),
        art("Cuồng khiếu", "nova", 37, 228, 15, 90, "breakGuard"),
      ],
    },
    {
      name: "Thực Nguyệt",
      color: "#be8cff",
      arts: [
        art("Nguyệt ảnh", "dash", 26, 425, 15, 45, "breakGuard"),
        art("Ma trảo", "cone", 29, 312, 16, 50, "drain"),
      ],
    },
  ],
];
