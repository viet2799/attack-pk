import { comboSkill, type ComboSkill } from "./skills";
import { poseFor } from "./arts";
import { rangedAttack } from "./legends";
// Source contacts are zero-based indices in the animation sheets.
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
export type Move = { skill?: ComboSkill } & Omit<
  ReturnType<typeof move>,
  "contact" | "frames"
> & {
    contact: number;
    frames: number;
  };
export type Style = { signature: string; moves: Record<string, Move> };
export const styles: Style[] = [];
// Each signature defines a branching tree. The other button at each depth
// exits early. Clips are explicit because some third attacks are defensive.
function school(
  signature: string,
  clips: string,
  reach: number,
  tempo: number,
  effect: Effect,
  light: string,
  alt: string,
  heavy: string,
  finale: string,
) {
  return { signature, clips, reach, tempo, effect, light, alt, heavy, finale };
}
const schools = [
  school(
    "LLLH",
    "0102",
    401,
    -1,
    "launch",
    "Mồi lửa",
    "Tạt lửa",
    "Hỏa trụ",
    "Sen lửa nở",
  ),
  school(
    "LLHL",
    "0120",
    179,
    0,
    "break",
    "Rút kiếm",
    "Đảo kiếm",
    "Trấn kiếm",
    "Kim quang nhất trảm",
  ),
  school(
    "LHL",
    "021",
    484,
    0,
    "drain",
    "Chồi biếc",
    "Gió rừng",
    "Gai nhọn",
    "Hoa ăn hồn",
  ),
  school(
    "HLL",
    "210",
    438,
    0,
    "push",
    "Bọt nước",
    "Vỗ sóng",
    "Thủy châu",
    "Triều rút",
  ),
  school(
    "HLH",
    "201",
    142,
    1,
    "launch",
    "Vả móng",
    "Đập đất",
    "Gầm thét",
    "Vồ mồi",
  ),
  school(
    "LHHL",
    "0121",
    396,
    0,
    "drain",
    "Móng đỏ",
    "Vọng âm",
    "Huyết ấn",
    "Đoạt phách",
  ),
  school(
    "LLH",
    "012",
    170,
    -1,
    "push",
    "Tuốt gió",
    "Vút cao",
    "Chém ngang",
    "Phong lôi đoạn",
  ),
  school(
    "HH",
    "12",
    218,
    1,
    "break",
    "Điểm thương",
    "Quét cán",
    "Vung kích",
    "Xuyên nhật",
  ),
  school(
    "LLL",
    "012",
    460,
    0,
    "push",
    "Đạn sao",
    "Tia xanh",
    "Kích nổ",
    "Liên tinh",
  ),

  school(
    "LLHH",
    "0121",
    154,
    0,
    "push",
    "Gió lướt",
    "Lật gió",
    "Bạt phong",
    "Phong đao kép",
  ),
  school(
    "LHLH",
    "0120",
    192,
    -1,
    "launch",
    "Vân đâm",
    "Vũ xoáy",
    "Thương vũ",
    "Phi long kích",
  ),
  school(
    "HHL",
    "210",
    167,
    1,
    "break",
    "Tạt kiếm",
    "Ảnh đâm",
    "Kiếm bổ",
    "Ám xuyên",
  ),
  school(
    "HLLH",
    "1012",
    136,
    2,
    "launch",
    "Quyền thép",
    "Móc hàm",
    "Dậm đất",
    "Thiên quyền",
  ),
  school(
    "LHLL",
    "0210",
    159,
    -1,
    "drain",
    "Ảnh đâm",
    "Âm trảm",
    "Quỷ bổ",
    "Đoạt phách",
  ),
  school(
    "LHH",
    "011",
    148,
    -2,
    "push",
    "Lụa đỏ",
    "Hồng đâm",
    "Rút kiếm",
    "Yến phản",
  ),
  school(
    "LLHLH",
    "01021",
    181,
    -1,
    "break",
    "Tuốt kiếm",
    "Xuyên vân",
    "Kiếm trận",
    "Vô ảnh kiếm",
  ),
  school(
    "HHLL",
    "2101",
    174,
    2,
    "push",
    "Vung đao",
    "Cắt vòng",
    "Kim bổ",
    "Hoàng luân",
  ),
  school(
    "HLHL",
    "1021",
    164,
    0,
    "launch",
    "Tuyết vũ",
    "Băng lướt",
    "Tuyết nổ",
    "Hàn phong",
  ),
  school(
    "LLHLL",
    "00110",
    194,
    -1,
    "push",
    "Côn xoay",
    "Côn dập",
    "Chống gậy",
    "Hầu vương vũ",
  ),
  school(
    "LHLHL",
    "01210",
    207,
    0,
    "drain",
    "Nha kích",
    "Thanh quét",
    "Long vĩ",
    "Bích long vũ",
  ),
  school(
    "HHLH",
    "2012",
    197,
    2,
    "break",
    "Cứa nanh",
    "Quét xương",
    "Gầm nộ",
    "Thú vương phá",
  ),
  school(
    "HLHH",
    "1012",
    216,
    1,
    "launch",
    "Mũi kỵ",
    "Tảo quân",
    "Thương giáng",
    "Phá trận",
  ),
  school(
    "HHLLH",
    "21012",
    498,
    2,
    "push",
    "Đạn lục",
    "Cầu độc",
    "Nện nòng",
    "Đại bác kép",
  ),
  school(
    "HLLL",
    "2010",
    145,
    1,
    "launch",
    "Quai búa",
    "Tạt rượu",
    "Nện thùng",
    "Túy liên hoàn",
  ),
  school(
    "LLHHL",
    "01020",
    150,
    -2,
    "drain",
    "Rìu trái",
    "Rìu phải",
    "Song bổ",
    "Tàn phong",
  ),
  school(
    "HLLHL",
    "20120",
    171,
    1,
    "drain",
    "Rìu máu",
    "Cắt gân",
    "Xoáy đỏ",
    "Huyết luân",
  ),
  school(
    "HLHLL",
    "10101",
    153,
    0,
    "break",
    "Kiếm vệ",
    "Khiên đẩy",
    "Khiên nện",
    "Phá giáp trận",
  ),
  school(
    "HLHHL",
    "20120",
    636,
    1,
    "break",
    "Ngắm bắn",
    "Báng súng",
    "Nạp đạn",
    "Tử điểm",
  ),
  school(
    "HHLLL",
    "12010",
    456,
    -2,
    "push",
    "Đạn hồng",
    "Bắn lia",
    "Khai hỏa",
    "Song tinh",
  ),
  school(
    "LHHLH",
    "01210",
    443,
    -1,
    "launch",
    "Hỏa cầu",
    "Lửa quét",
    "Lửa rơi",
    "Hồng liên",
  ),
  school(
    "LHHLL",
    "02110",
    506,
    0,
    "drain",
    "Lục chú",
    "Ấn thư",
    "Quỷ cầu",
    "Hắc ấn",
  ),
  school(
    "HHLHL",
    "21010",
    492,
    1,
    "launch",
    "Băng tiễn",
    "Giá buốt",
    "Băng trụ",
    "Bạch dạ",
  ),
  school(
    "LHHH",
    "0122",
    141,
    -1,
    "break",
    "Hồng quyền",
    "Hổ vồ",
    "Long quyền",
    "Xích long nộ",
  ),
  school(
    "HLLHH",
    "20112",
    155,
    2,
    "push",
    "Tay gấu",
    "Sơn chấn",
    "Chùy xanh",
    "Đại địa quyền",
  ),
  school(
    "HLHLH",
    "20102",
    522,
    1,
    "launch",
    "Pháo nhỏ",
    "Mồi nổ",
    "Đạn cối",
    "Pháo tầm cao",
  ),
  school(
    "LHLHH",
    "01212",
    548,
    0,
    "drain",
    "Tàn lửa",
    "Ấn đỏ",
    "Chú ngôn",
    "Vong hồn",
  ),
];
// One to three strikes, then one to three of the other type.
export const finishRoutes = ["LLLHHH", "HHHLLL"];
export const comboWindow = 38;
export const pairs = ["L", "H"].flatMap((first) =>
  [1, 2, 3].flatMap((n) =>
    [1, 2, 3].map(
      (m) => first.repeat(n) + (first === "L" ? "H" : "L").repeat(m),
    ),
  ),
);
for (const [id, s] of schools.entries()) {
  const moves: Style["moves"] = {},
    ranged = rangedAttack(id);
  const routes = [...pairs, s.signature];
  const paths = new Set(
    routes.flatMap((route) =>
      Array.from(route, (_, i) => route.slice(0, i + 1)),
    ),
  );
  for (const path of paths) {
    const depth = path.length - 1,
      heavy = path.endsWith("H"),
      last = path === s.signature,
      main = s.signature.startsWith(path),
      end = !paths.has(path + "L") && !paths.has(path + "H");
    const skill = comboSkill(id, path, s.signature);
    const sixth = finishRoutes.includes(path) ? skill : undefined;
    const index = sixth
      ? sixth.clip
      : main
        ? Number(s.clips[depth])
        : heavy
          ? 2
          : depth % 2;
    const timing = poseFor(id, index);
    const name = sixth
      ? sixth.name
      : last
        ? s.finale
        : [s.light, s.alt, s.heavy][index];
    const motion: Motion = ranged
      ? (["shoot", "burst", "chargedShot"] as const)[index]
      : (["cut", "reverse", "cleave"] as const)[index];
    const mixed = path.includes("L") && path.includes("H");
    const power =
      (heavy ? 10 : 6) +
      Math.min(2, depth) +
      (last ? 3 : mixed ? 1 : 0) -
      Number(ranged) * 2 +
      Math.min(1, s.tempo);
    // Give the opening a readable windup. Keep follow-ups snappy.
    const impact =
      depth === 0
        ? heavy
          ? 28
          : 24
        : heavy
          ? 10 + s.tempo
          : Math.max(3, timing.contact + s.tempo);
    const ticks =
      depth === 0 ? impact + 9 : (heavy ? (end ? 24 : 19) : 14) + s.tempo;
    const effect = finishRoutes.includes(path)
      ? "none"
      : last
        ? s.effect
        : end
          ? heavy
            ? "break"
            : "push"
          : path === "LH"
            ? "launch"
            : path === "LLH"
              ? "break"
              : path === "HL"
                ? "push"
                : "none";
    moves[path] = {
      ...move(
        name,
        motion,
        power,
        impact,
        ticks,
        effect,
        s.reach + (heavy ? (ranged ? 136 : 47) : 0),
      ),
      ...timing,
      skill,
      ...(id === 5 && path === "H" ? { hits: [impact, impact + 4] } : {}),
    };
  }
  styles.push({ signature: s.signature, moves });
}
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
