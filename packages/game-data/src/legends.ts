type Weapon = "blade" | "pole" | "power" | "gun" | "magic";
function legend(
  asset: string,
  name: string,
  weapon: Weapon,
  color: string,
  contact: number,
) {
  return { asset, name, weapon, color, contact };
}
export const legends = [
  legend("newLina", "Hồng Liên", "magic", "#ff673a", 4),
  legend("Thor", "Thiên Kiếm", "blade", "#ffda74", 5),
  legend("Flora", "Mộc Linh", "magic", "#a3f575", 4),
  legend("Siren", "Hải Nguyệt", "magic", "#73edeb", 4),
  legend("Bear", "Thiết Trảo", "power", "#ffa355", 3),
  legend("Bane", "Huyết Ảnh", "magic", "#ff4784", 5),
  legend("WindSM", "Phong Kiếm", "blade", "#90ccff", 4),
  legend("Mars", "Nhật Thương", "pole", "#ffbf62", 4),
  legend("Artisan", "Tinh Cơ", "gun", "#80beff", 4),
  legend("Adwin", "Thanh Phong", "blade", "#b7ec70", 5),
  legend("Alen", "Lam Vũ", "pole", "#72dff7", 4),
  legend("GOR", "Hắc Kiếm", "blade", "#efc4a7", 3),
  legend("General", "Bạch Tướng", "power", "#ff937e", 4),
  legend("GhostSaber", "Quỷ Kiếm", "blade", "#8bea76", 4),
  legend("HML", "Hồng Y", "blade", "#ff7878", 4),
  legend("SwordMaster", "Kiếm Tông", "blade", "#ffe0a3", 5),
  legend("SLK", "Kim Đao", "blade", "#ffc860", 4),
  legend("WinterL", "Tuyết Kiếm", "blade", "#a7cbff", 4),
  legend("MK", "Kim Hầu", "pole", "#ffe078", 3),
  legend("Lizard", "Long Thương", "pole", "#80f6c2", 5),
  legend("OrcMaster", "Nanh Đỏ", "pole", "#fc9673", 4),
  legend("Uhlan", "Thiết Kỵ", "pole", "#ffd4ab", 5),
  legend("Captain", "Thiết Pháo", "gun", "#adf782", 6),
  legend("Wino", "Tửu Sư", "power", "#ffc474", 5),
  legend("Revenger", "Song Phủ", "blade", "#8ee6e7", 3),
  legend("WD", "Huyết Phủ", "blade", "#ff735b", 4),
  legend("Guard", "Ngân Vệ", "blade", "#c7e7ff", 4),
  legend("Gunner", "Ưng Nhãn", "gun", "#ffc374", 4),
  legend("nBH", "Hỏa Mai", "gun", "#ff9acd", 1),
  legend("FlameE", "Tiểu Hỏa", "magic", "#ff9951", 5),
  legend("Wizard", "Ám Thư", "magic", "#b4f565", 3),
  legend("IceD", "Băng Vương", "magic", "#77caff", 5),
  legend("FP", "Xích Quyền", "power", "#ff749f", 4),
  legend("DruidMaster", "Sơn Vương", "power", "#6de8bd", 3),
  legend("TechMouse", "Pháo Thủ", "gun", "#ff9678", 4),
  legend("CurseCarrier", "Chú Sư", "magic", "#efafff", 4),
];
export const legendAt = (id: number) => legends[id];
export function weaponOf(id: number): Weapon | undefined {
  return legendAt(id)?.weapon;
}
export const closeWeapon = (id: number) =>
  ["blade", "pole", "power"].includes(weaponOf(id) ?? "");
export const rangedAttack = (id: number) =>
  ["gun", "magic"].includes(weaponOf(id) ?? "");
export const roles = {
  blade: "Kiếm / đao",
  pole: "Vũ khí dài",
  power: "Quyền cước",
  gun: "Xạ thủ",
  magic: "Pháp sư",
};
