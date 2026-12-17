import { legends } from "./legends";
import { poseFor } from "./arts";
type Kind =
  | "bolt"
  | "fan"
  | "beam"
  | "cone"
  | "thrust"
  | "dash"
  | "zone"
  | "trap"
  | "nova"
  | "crush"
  | "upper"
  | "pull"
  | "drain"
  | "haste"
  | "shield"
  | "heal";
function skill(
  name: string,
  kind: Kind,
  clip: number,
  power: number,
  range: number,
  extra = 0,
  echoes: number[] = [],
) {
  return { name, kind, clip, power, range, extra, echoes };
}
// Original contact clips, power, reach (speed for projectiles), secondary parameter and follow-up timing.
const kits = {
  // Hồng Liên
  newLina: [
    skill("Hỏa tiễn", "bolt", 0, 12, 938),
    skill("Lướt tàn tro", "dash", 1, 10, 213),
    skill("Quạt lửa", "fan", 0, 6, 758, 5),
    skill("Sen cháy", "zone", 2, 19, 145, 15),
    skill("Áo choàng tro", "shield", 1, 21, 0, 205),
    skill("Thiêu thiên", "beam", 2, 33, 724, 19, [4, 8]),
  ],
  // Thiên Kiếm
  Thor: [
    skill("Kim nhận", "cone", 0, 11, 185),
    skill("Nhất bộ kiếm", "dash", 0, 12, 244),
    skill("Kiếm xoáy", "pull", 1, 12, 223, 12),
    skill("Trảm giáp", "crush", 2, 22, 206, 16),
    skill("Kiếm khí hộ thân", "shield", 1, 24, 0, 210),
    skill("Trận kiếm vàng", "nova", 2, 34, 262, 28, [6]),
  ],
  // Mộc Linh
  Flora: [
    skill("Gai hồng", "fan", 0, 5, 780, 3),
    skill("Diệp bộ", "dash", 1, 11, 211),
    skill("Rễ siết", "trap", 0, 14, 127, 28),
    skill("Nụ độc", "zone", 2, 18, 167, 13),
    skill("Suối xuân", "heal", 2, 17, 0),
    skill("Rừng khát máu", "drain", 1, 31, 320, 0, [5, 10]),
  ],
  // Hải Nguyệt
  Siren: [
    skill("Ngọc biển", "bolt", 0, 11, 878),
    skill("Trượt sóng", "dash", 1, 12, 231),
    skill("Xoáy ngầm", "pull", 2, 14, 270, 15),
    skill("Bọt vỡ", "nova", 1, 17, 204, 14),
    skill("Kén thủy tinh", "shield", 0, 23, 0, 218),
    skill("Sóng bạc đầu", "cone", 2, 32, 383, 25, [8]),
  ],
  // Thiết Trảo
  Bear: [
    skill("Cào xé", "cone", 0, 12, 150),
    skill("Gấu vồ", "dash", 0, 13, 204),
    skill("Hất hàm", "upper", 2, 15, 168),
    skill("Chấn sơn", "nova", 1, 20, 215, 21),
    skill("Da thép", "shield", 2, 28, 0, 180),
    skill("Song trảo nghiền", "crush", 1, 37, 212, 30),
  ],
  // Huyết Ảnh
  Bane: [
    skill("Âm huyết", "beam", 1, 12, 444, 4),
    skill("Bóng ma", "dash", 1, 11, 223),
    skill("Khát hồn", "drain", 0, 16, 226),
    skill("Lồng máu", "trap", 2, 18, 149, 25),
    skill("Quỷ tốc", "haste", 0, 52, 0, 210),
    skill("Huyết nguyệt thực", "zone", 2, 34, 191, 22, [6, 12]),
  ],
  // Phong Kiếm
  WindSM: [
    skill("Bạt phong", "cone", 0, 10, 177),
    skill("Lướt sấm", "dash", 1, 11, 269),
    skill("Cắt ngược", "upper", 2, 14, 181),
    skill("Gió cuốn", "pull", 1, 16, 235, 16),
    skill("Bước chớp", "haste", 0, 55, 0, 206),
    skill("Lôi quang trảm", "cone", 2, 32, 259, 28, [3, 6]),
  ],
  // Nhật Thương
  Mars: [
    skill("Mũi giáo nắng", "thrust", 0, 13, 222),
    skill("Nhật xung", "dash", 0, 14, 268),
    skill("Cán hất", "upper", 1, 16, 195),
    skill("Nhật luân quét", "cone", 2, 20, 254, 15),
    skill("Giáp mặt trời", "shield", 1, 26, 0, 209),
    skill("Phá thành", "thrust", 2, 36, 363, 25),
  ],
  // Tinh Cơ
  Artisan: [
    skill("Đạn quang", "bolt", 0, 12, 1020),
    skill("Phản lực", "dash", 2, 10, 217),
    skill("Đạn chùm", "fan", 1, 5, 814, 5),
    skill("Mìn từ", "trap", 1, 18, 141, 26),
    skill("Tăng áp", "haste", 0, 50, 0, 223),
    skill("Pháo ion", "beam", 2, 35, 889, 26, [3, 6, 9]),
  ],
  // Thanh Phong
  Adwin: [
    skill("Gió cắt", "cone", 0, 12, 182),
    skill("Đạp gió", "dash", 1, 11, 236),
    skill("Phong liêm", "cone", 0, 16, 244, 9),
    skill("Lốc nhỏ", "nova", 2, 13, 189, 15),
    skill("Thuận gió", "haste", 1, 46, 0, 221),
    skill("Bão kiếm", "nova", 2, 31, 268, 27),
  ],
  // Lam Vũ
  Alen: [
    skill("Vũ châm", "cone", 0, 10, 208),
    skill("Lao mây", "dash", 2, 12, 261),
    skill("Lam vĩ", "nova", 1, 14, 211, 12),
    skill("Ngược gió", "cone", 1, 21, 251, 20),
    skill("Áo mây", "shield", 2, 21, 0, 194),
    skill("Xuyên vũ", "dash", 0, 30, 307, 25),
  ],
  // Hắc Kiếm
  GOR: [
    skill("Hắc nhận", "cone", 0, 14, 169),
    skill("Bước đêm", "dash", 1, 14, 223, 6),
    skill("Cắt mạch", "drain", 0, 15, 176),
    skill("Đao ảnh", "cone", 1, 20, 216, 19),
    skill("Hắc giáp", "shield", 2, 29, 0, 205),
    skill("Dạ sát", "cone", 2, 38, 232, 28),
  ],
  // Bạch Tướng
  General: [
    skill("Đấm thép", "cone", 0, 13, 137),
    skill("Bạt vai", "dash", 1, 15, 185, 9),
    skill("Đấm móc", "upper", 0, 18, 151, 21),
    skill("Chấn địa", "nova", 1, 21, 197, 23),
    skill("Bất khuất", "shield", 1, 30, 0, 196),
    skill("Địa sụp", "nova", 2, 39, 241, 32),
  ],
  // Quỷ Kiếm
  GhostSaber: [
    skill("Quỷ châm", "thrust", 0, 11, 175),
    skill("U ảnh", "dash", 2, 11, 256),
    skill("Trảm hồn", "drain", 0, 14, 194),
    skill("Mộ khí", "nova", 1, 15, 213, 24),
    skill("Tà giáp", "shield", 1, 19, 0, 260),
    skill("Hút phách", "drain", 2, 32, 261),
  ],
  // Hồng Y
  HML: [
    skill("Tơ hồng", "cone", 0, 9, 160),
    skill("Hồng lướt", "dash", 1, 8, 249),
    skill("Phản kiếm", "cone", 0, 17, 202, 13),
    skill("Xoay tà", "nova", 2, 16, 166, 9),
    skill("Khinh công", "haste", 1, 51, 0, 162),
    skill("Phi yến", "dash", 1, 28, 322, 23),
  ],
  // Kiếm Tông
  SwordMaster: [
    skill("Nhất tự", "thrust", 0, 13, 200),
    skill("Rút kiếm", "dash", 1, 15, 242),
    skill("Bạt đao", "cone", 0, 21, 226, 12),
    skill("Kiếm vực", "nova", 2, 16, 229, 31),
    skill("Tĩnh tâm", "shield", 1, 22, 0, 280),
    skill("Thiên nhận", "cone", 2, 40, 294, 16),
  ],
  // Kim Đao
  SLK: [
    skill("Đao vàng", "cone", 0, 16, 190),
    skill("Phá môn", "dash", 1, 17, 195, 11),
    skill("Hoành tảo", "nova", 2, 17, 204, 16),
    skill("Kim kích", "cone", 1, 23, 240, 20),
    skill("Kim thân", "shield", 0, 34, 0, 184),
    skill("Luân vũ", "nova", 2, 37, 278, 24),
  ],
  // Tuyết Kiếm
  WinterL: [
    skill("Sương cắt", "cone", 0, 11, 183, 4),
    skill("Băng hành", "dash", 1, 10, 232, 9),
    skill("Bạch trảm", "thrust", 1, 15, 216, 21),
    skill("Tuyết rơi", "nova", 2, 13, 222, 34),
    skill("Sương giáp", "shield", 0, 23, 0, 238),
    skill("Đông kết", "nova", 2, 29, 287, 45),
  ],
  // Kim Hầu
  MK: [
    skill("Gõ côn", "cone", 0, 12, 205),
    skill("Cân đẩu", "dash", 0, 11, 273),
    skill("Côn vòng", "nova", 1, 16, 219, 11),
    skill("Trấn sơn", "thrust", 1, 21, 273, 26),
    skill("Hầu bộ", "haste", 2, 48, 0, 212),
    skill("Như ý", "cone", 2, 34, 348, 32),
  ],
  // Long Thương
  Lizard: [
    skill("Long nha", "thrust", 0, 12, 228),
    skill("Xuyên vảy", "dash", 2, 14, 279),
    skill("Vĩ kích", "cone", 1, 18, 265, 16),
    skill("Sóng vảy", "nova", 0, 16, 193, 22),
    skill("Vảy ngọc", "shield", 1, 22, 0, 236),
    skill("Long hút", "drain", 2, 30, 283),
  ],
  // Nanh Đỏ
  OrcMaster: [
    skill("Nanh cắt", "cone", 0, 15, 206),
    skill("Dã xung", "dash", 0, 18, 201, 12),
    skill("Móc nanh", "drain", 1, 16, 197),
    skill("Thú gầm", "nova", 2, 14, 239, 35),
    skill("Cuồng thú", "haste", 1, 39, 0, 267),
    skill("Xẻ núi", "cone", 2, 41, 272, 24),
  ],
  // Thiết Kỵ
  Uhlan: [
    skill("Thương kỵ", "thrust", 0, 14, 239),
    skill("Phi mã", "dash", 1, 15, 306, 8),
    skill("Mũi giáo", "cone", 0, 20, 284, 13),
    skill("Vó ngựa", "nova", 1, 17, 173, 20),
    skill("Giáp kỵ", "shield", 2, 28, 0, 239),
    skill("Xung trận", "dash", 2, 35, 366, 30),
  ],
  // Thiết Pháo
  Captain: [
    skill("Đạn lục", "bolt", 0, 14, 795),
    skill("Pháo giật", "dash", 1, 12, 151),
    skill("Mảnh độc", "fan", 2, 7, 655, 5),
    skill("Hố axit", "trap", 1, 21, 131, 24),
    skill("Vỏ thép", "shield", 2, 28, 0, 215),
    skill("Pháo độc", "zone", 0, 38, 196, 26),
  ],
  // Tửu Sư
  Wino: [
    skill("Vung thùng", "cone", 0, 12, 153),
    skill("Loạng bước", "dash", 0, 11, 198, 7),
    skill("Tạt rượu", "cone", 1, 15, 223, 20),
    skill("Men say", "nova", 2, 13, 182, 37),
    skill("Uống cạn", "heal", 1, 17, 0),
    skill("Vỡ thùng", "nova", 2, 34, 237, 35),
  ],
  // Song Phủ
  Revenger: [
    skill("Móc rìu", "cone", 0, 10, 169),
    skill("Song lướt", "dash", 1, 12, 241),
    skill("Rìu xoay", "nova", 0, 15, 189, 14),
    skill("Xé giáp", "crush", 1, 21, 182, 10),
    skill("Tốc phủ", "haste", 2, 43, 0, 229),
    skill("Cặp nanh", "cone", 2, 33, 211, 21),
  ],
  // Huyết Phủ
  WD: [
    skill("Huyết cắt", "cone", 0, 14, 185),
    skill("Săn mồi", "dash", 2, 13, 229, 8),
    skill("Khát máu", "drain", 1, 18, 206),
    skill("Huyết vụ", "pull", 0, 19, 207, 21),
    skill("Giáp đỏ", "shield", 1, 24, 0, 227),
    skill("Tế huyết", "drain", 2, 35, 258),
  ],
  // Ngân Vệ
  Guard: [
    skill("Đâm bạc", "thrust", 0, 11, 167),
    skill("Khiên húc", "dash", 0, 14, 164, 17),
    skill("Ép khiên", "crush", 1, 16, 176, 23),
    skill("Chấn thủ", "nova", 1, 14, 181, 30),
    skill("Thành lũy", "shield", 2, 36, 0, 258),
    skill("Phán quyết", "cone", 1, 35, 243, 33),
  ],
  // Ưng Nhãn
  Gunner: [
    skill("Đạn xuyên", "beam", 0, 12, 741),
    skill("Lăn súng", "dash", 1, 9, 214),
    skill("Bắn chụm", "fan", 2, 9, 930, 3),
    skill("Bẫy ngắm", "trap", 0, 16, 98, 41),
    skill("Chạy điểm", "haste", 2, 40, 0, 240),
    skill("Tầm xa", "beam", 0, 40, 1090, 12),
  ],
  // Hỏa Mai
  nBH: [
    skill("Đạn hoa", "bolt", 0, 9, 1040),
    skill("Lướt hoa", "dash", 1, 8, 228),
    skill("Hoa lửa", "fan", 0, 5, 856, 7),
    skill("Mưa hồng", "zone", 2, 17, 146, 15),
    skill("Nhanh tay", "haste", 1, 47, 0, 184),
    skill("Liên pháo", "fan", 2, 8, 843, 9),
  ],
  // Tiểu Hỏa
  FlameE: [
    skill("Đốm lửa", "bolt", 0, 11, 826),
    skill("Nhảy lửa", "dash", 0, 9, 213),
    skill("Tàn tro", "cone", 1, 17, 250, 9),
    skill("Lửa ngầm", "trap", 2, 21, 120, 17),
    skill("Áo than", "shield", 1, 17, 0, 238),
    skill("Sao lửa", "zone", 2, 36, 187, 19),
  ],
  // Ám Thư
  Wizard: [
    skill("Mực độc", "bolt", 0, 13, 753),
    skill("Lật trang", "dash", 1, 9, 207),
    skill("Ấn độc", "trap", 2, 15, 117, 30),
    skill("Trang cấm", "zone", 1, 22, 146, 28),
    skill("Đọc chú", "heal", 2, 20, 0),
    skill("Tử thư", "beam", 0, 33, 791, 32),
  ],
  // Băng Vương
  IceD: [
    skill("Gai băng", "fan", 0, 6, 806, 3),
    skill("Trượt băng", "dash", 1, 10, 218, 9),
    skill("Trụ băng", "zone", 0, 16, 134, 25),
    skill("Vòng lạnh", "nova", 2, 13, 213, 39),
    skill("Băng giáp", "shield", 1, 27, 0, 252),
    skill("Bão tuyết", "zone", 2, 31, 213, 44),
  ],
  // Xích Quyền
  FP: [
    skill("Đỏ tay", "cone", 0, 11, 146),
    skill("Hổ lao", "dash", 0, 12, 244, 6),
    skill("Hổ quyền", "upper", 1, 18, 171, 13),
    skill("Xích khí", "nova", 1, 14, 178, 17),
    skill("Sôi máu", "haste", 2, 50, 0, 199),
    skill("Mãnh hổ", "dash", 2, 32, 298, 25),
  ],
  // Sơn Vương
  DruidMaster: [
    skill("Gấu vả", "cone", 0, 15, 162),
    skill("Sơn xung", "dash", 0, 16, 179, 12),
    skill("Rễ trồi", "nova", 1, 17, 191, 18),
    skill("Chùy đá", "cone", 2, 24, 201, 24),
    skill("Rừng nuôi", "heal", 1, 21, 0),
    skill("Núi lở", "nova", 2, 38, 259, 29),
  ],
  // Pháo Thủ
  TechMouse: [
    skill("Pháo tép", "bolt", 0, 10, 918),
    skill("Pháo xung", "dash", 1, 10, 175),
    skill("Pháo hoa", "fan", 0, 7, 688, 5),
    skill("Pháo cối", "zone", 2, 23, 153, 18),
    skill("Giáp máy", "shield", 1, 23, 0, 244),
    skill("Dội bom", "zone", 2, 42, 174, 17),
  ],
  // Chú Sư
  CurseCarrier: [
    skill("Hắc cầu", "bolt", 0, 10, 872),
    skill("Biến ảnh", "dash", 1, 8, 240),
    skill("Giam hồn", "trap", 0, 17, 119, 39),
    skill("Hồn nổ", "zone", 2, 18, 172, 27),
    skill("Bùa hộ", "shield", 1, 20, 0, 276),
    skill("Lời nguyền", "beam", 2, 35, 868, 26),
  ],
} satisfies Record<string, ReturnType<typeof skill>[]>;
// Each direction has a distinct ending. Variants reuse the weapon's source clip.
const endings = {
  LH: [0, ""],
  HL: [1, ""],
  LLH: [2, ""],
  HHL: [3, ""],
  HLL: [4, ""],
  LHHH: [5, ""],
  LHH: [0, "Liên kích"],
  LLHH: [2, "Phá giáp"],
  LLHHH: [5, "Dư chấn"],
  LLLH: [1, "Hất tung"],
  LLLHH: [3, "Hội tụ"],
  LLLHHH: [3, "Bộc phá"],
  HLLL: [4, "Phản chấn"],
  HHLL: [0, "Đẩy lùi"],
  HHLLL: [5, "Hút lực"],
  HHHL: [1, "Choáng"],
  HHHLL: [2, "Kép"],
  HHHLLL: [1, "Truy kích"],
} as const;
export const skillKinds = {
  bolt: "Đạn thẳng",
  fan: "Đạn quạt",
  beam: "Tia xuyên",
  cone: "Quét",
  thrust: "Đâm",
  dash: "Lao tới",
  zone: "Nổ tại điểm ngắm",
  trap: "Đặt bẫy",
  nova: "Nổ quanh thân",
  crush: "Phá thủ",
  upper: "Hất tung",
  pull: "Kéo về",
  drain: "Hút máu",
  haste: "Tăng tốc",
  shield: "Tạo giáp",
  heal: "Hồi máu",
};
export function comboSkill(id: number, path: string, signature: string) {
  const entry = Object.hasOwn(endings, path)
    ? endings[path as keyof typeof endings]
    : path === signature
      ? ([5, "Sở trường"] as const)
      : undefined;
  if (!entry) return;
  const [slot, variant] = entry;
  const hero = legends[id];
  const base = kits[hero.asset as keyof typeof kits][slot];
  const cue = poseFor(id, base.clip);
  const power = Math.max(
    3,
    Math.round(base.power * (0.35 + 0.04 * path.length)),
  );
  // Fans use power per projectile. Follow-ups split that damage across volleys.

  const ranged = hero.weapon === "gun" || hero.weapon === "magic";
  const kind = base.kind;
  const shape =
    kind === "dash"
      ? hero.weapon === "pole"
        ? "thrust"
        : ranged
          ? "dash"
          : "slash"
      : kind === "upper" || kind === "crush"
        ? "slash"
        : kind === "cone" || kind === "drain"
          ? ranged
            ? "cone"
            : "slash"
          : kind === "pull"
            ? "nova"
            : kind;
  const echoes =
    variant === "Liên kích"
      ? [4]
      : variant === "Dư chấn"
        ? [7, 14]
        : variant === "Kép"
          ? [6]
          : variant === "Hút lực"
            ? [5]
            : base.echoes;
  return {
    ...base,
    kind,
    shape,
    name: base.name + (variant ? " · " + variant : ""),
    slot,
    variant,
    cue,
    echoes,
    power,
    push:
      variant === "Hội tụ"
        ? -150
        : kind === "pull"
          ? -85
          : variant === "Đẩy lùi"
            ? 105
            : kind === "nova"
              ? 42
              : 0,
    stagger:
      variant === "Hất tung" || kind === "upper"
        ? 26
        : variant === "Choáng"
          ? 32
          : variant === "Bộc phá"
            ? 20
            : variant === "Sở trường"
              ? 22
              : variant === "Truy kích"
                ? 16
                : Math.min(18, base.extra),
    drain: variant === "Hút lực" || kind === "drain",
    breakGuard:
      variant === "Phá giáp" || kind === "crush" || variant === "Bộc phá",
  } as const;
}
export type ComboSkill = NonNullable<ReturnType<typeof comboSkill>>;

export function describeSkill(k: ComboSkill) {
  const effect =
    k.shape === "slash" && k.kind === "cone"
      ? "Quét cận chiến"
      : skillKinds[k.kind];
  if (k.variant === "Bộc phá") return effect + " phá thủ";
  if (k.variant === "Truy kích") return "Lao theo mục tiêu";
  const beats = k.echoes.length + 1;
  const details = beats > 1 ? " · " + beats + " nhịp" : "";
  return effect + details;
}
