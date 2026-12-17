import { legendAt } from "./legends";
export type Clip = "light" | "alt" | "heavy" | "cast" | "ultimate";
type Timing = { clip: Clip; contact: number; frames: number };
function cue(clip: Clip, contact: number, frames: number): Timing {
  return { clip, contact, frames };
}
// First visible contact/release in each exported clip, zero-based. Clip order is
// atk, atk2, atk3 (or its replacement), ult.
function art(b: number, c: number, u: number) {
  return { b, c, u };
}
const contacts = [
  art(5, 5, 5),
  art(4, 5, 3),
  art(5, 6, 6),
  art(5, 4, 6),
  art(5, 4, 7),
  art(2, 6, 7),
  art(5, 4, 4),
  art(4, 5, 5),
  art(6, 5, 6),
  art(6, 4, 7), // Thanh Phong
  art(5, 5, 4), // Lam Vũ
  art(6, 7, 8), // Hắc Kiếm
  art(4, 7, 7), // Bạch Tướng
  art(4, 4, 7), // Quỷ Kiếm
  art(7, 6, 6), // Hồng Y
  art(4, 7, 6), // Kiếm Tông
  art(4, 6, 9), // Kim Đao
  art(5, 5, 5), // Tuyết Kiếm
  art(4, 5, 8), // Kim Hầu
  art(3, 5, 4), // Long Thương
  art(5, 6, 8), // Nanh Đỏ
  art(4, 8, 8), // Thiết Kỵ
  art(5, 6, 7), // Thiết Pháo
  art(3, 3, 8), // Tửu Sư
  art(4, 6, 8), // Song Phủ
  art(3, 5, 5), // Huyết Phủ
  art(6, 5, 5), // Ngân Vệ
  art(6, 5, 6), // Ưng Nhãn
  art(3, 6, 7), // Hỏa Mai
  art(4, 6, 6), // Tiểu Hỏa
  art(6, 5, 5), // Ám Thư
  art(5, 6, 5), // Băng Vương
  art(4, 4, 5), // Xích Quyền
  art(3, 7, 5), // Sơn Vương
  art(4, 6, 8), // Pháo Thủ
  art(6, 5, 7), // Chú Sư
];
export function poseFor(id: number, index: number): Timing {
  const { b, c, u } = contacts[id];
  return cue(
    (["light", "alt", "heavy", "ultimate"] as const)[index],
    [legendAt(id).contact, b, c, u][index],
    [10, 10, 12, 13][index],
  );
}
type Shape = "slash" | "nova" | "beam" | "zone" | "thrust";
type FinishEffect = "launch" | "drain" | "push" | "stun" | "shock" | "break";
type Motif =
  | "flame"
  | "bolt"
  | "leaf"
  | "wave"
  | "stone"
  | "moon"
  | "frost"
  | "steel"
  | "blood"
  | "rune";
// Range, first contact, spacing of follow-ups, travel, on-hit effect and artwork.
function fin(
  name: string,
  shape: Shape,
  range: number,
  impact: number,
  follow: number[],
  travel: number,
  effect: FinishEffect,
  motif: Motif,
) {
  return { name, shape, range, impact, follow, travel, effect, motif };
}
export const finishers = [
  fin("Phượng hỏa giáng thế", "zone", 191, 10, [5, 10], 0, "launch", "flame"),
  fin("Vạn kiếm triều tông", "beam", 688, 7, [3, 6, 9], 0, "break", "steel"),
  fin("Sâm la vạn tượng", "zone", 198, 12, [8, 16], 0, "drain", "leaf"),
  fin("Đại hồng triều", "nova", 342, 11, [7], 98, "push", "wave"),
  fin("Bạo hùng phá địa", "nova", 255, 14, [], 202, "stun", "stone"),
  fin("Hồng tâm đoạt mệnh", "zone", 171, 12, [4, 8], 0, "drain", "blood"),
  fin("Tật phong tam đoạn", "slash", 232, 7, [4, 9], 221, "shock", "bolt"),
  fin("Thái dương xuyên thiên", "thrust", 372, 10, [6], 205, "break", "flame"),
  fin("Tinh vân quá tải", "beam", 853, 11, [3, 6, 9, 12], 0, "shock", "bolt"),
  fin("Phong trảm", "slash", 265, 9, [], 165, "push", "leaf"),
  fin("Vũ long", "thrust", 310, 7, [6], 185, "launch", "wave"),
  fin("Đoạn ảnh", "thrust", 236, 10, [], 215, "break", "steel"),
  fin("Thiên giáng", "nova", 235, 15, [], 180, "launch", "stone"),
  fin("Ma trảm", "slash", 244, 8, [6], 145, "drain", "rune"),
  fin("Xích nguyệt", "slash", 216, 7, [4, 9], 205, "launch", "moon"),
  fin("Nhất kiếm", "thrust", 355, 11, [], 180, "shock", "steel"),
  fin("Kim luân", "nova", 240, 9, [8], 105, "push", "steel"),
  fin("Sương trảm", "nova", 224, 10, [6], 155, "stun", "frost"),
  fin("Thiên côn", "thrust", 337, 12, [], 140, "stun", "stone"),
  fin("Long kích", "nova", 206, 8, [4, 8], 172, "drain", "wave"),
  fin("Nộ kích", "slash", 289, 12, [7], 126, "break", "flame"),
  fin("Kỵ phá", "thrust", 294, 10, [5], 245, "push", "steel"),
  fin("Pháo kích", "zone", 202, 15, [5], 0, "launch", "rune"),
  fin("Túy quyền", "nova", 188, 11, [], 148, "push", "flame"),
  fin("Loạn phủ", "slash", 206, 6, [3, 6, 9], 193, "break", "moon"),
  fin("Huyết trảm", "slash", 261, 11, [], 152, "drain", "blood"),
  fin("Thánh kiếm", "thrust", 249, 9, [], 128, "stun", "steel"),
  fin("Xuyên tâm", "beam", 1060, 13, [], 0, "break", "steel"),
  fin("Liên kích", "beam", 680, 6, [4, 8], 0, "shock", "moon"),
  fin("Hỏa long", "zone", 192, 10, [5, 10], 0, "push", "flame"),
  fin("Cấm chú", "zone", 216, 12, [8], 0, "drain", "rune"),
  fin("Băng ngục", "zone", 225, 11, [], 0, "stun", "frost"),
  fin("Xích phá", "slash", 205, 7, [5, 10], 160, "launch", "blood"),
  fin("Địa chấn", "nova", 288, 13, [6], 87, "stun", "leaf"),
  fin("Bộc phá", "zone", 177, 16, [], 0, "launch", "flame"),
  fin("Tận diệt", "beam", 890, 14, [7], 0, "drain", "rune"),
];
export type Finisher = (typeof finishers)[number];

export const finishEffects = {
  launch: "Hất tung",
  drain: "Hút máu",
  push: "Đẩy lùi",
  stun: "Choáng",
  shock: "Điện giật",
  break: "Phá thủ",
};
export const finishShapes = {
  slash: "Quét trước mặt",
  thrust: "Đâm thẳng",
  zone: "Nổ tại mục tiêu",
  nova: "Nổ quanh thân",
  beam: "Tia xuyên",
};
