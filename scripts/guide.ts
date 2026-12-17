import { writeFileSync } from "node:fs";
import {
  names,
  styles,
  notation,
  finishers,
  finishEffects,
  finishShapes,
  pairs,
  describeSkill,
} from "../packages/game-data/src/index";

const lines = [
  "# Sổ tay 36 tướng",
  "",
  "Ở màn chọn đội, chọn tướng muốn thử đầu tiên. Vào trận đấu máy, mở P hoặc Start rồi chọn **Độ khó / Bài tập → Đứng yên** để luyện trên mục tiêu cố định. Giữ LT hoặc Shift để khóa hướng.",
  "",
  "X đánh nhẹ, Y đánh nặng. Bàn phím dùng J và K. Nhấn nhả từng nút khi nối combo. Giữ Y nửa giây để tích lực và kết thúc chuỗi.",
  "",
  "Mỗi tướng có 18 chuỗi cơ bản. Bấm nhẹ 1–3 lần rồi nặng 1–3 lần hoặc ngược lại. Dừng sau đòn cuối trúng đích để tung chiêu. Khi còn nhánh dài hơn, game chờ thêm 8 nhịp mô phỏng sau động tác. Bấm tiếp trước lúc đó để bỏ qua chiêu ngắn. Có thể bấm đón một đòn. Nhánh riêng của tướng có thể đổi hướng thêm lần nữa.",
  "",
  "**Tất sát** tự nối sau khi cả sáu đòn XXX YYY hoặc YYY XXX trúng cùng một đối thủ. Trên bàn phím dùng JJJ KKK hoặc KKK JJJ. Đòn nhiều nhịp chỉ tính một lần. Tất sát thêm tối đa 30 sát thương và có thể bị đỡ, né hoặc ngắt.",
  "",
  "Đánh hụt, bị đỡ, bị đánh trúng, đổi mục tiêu, đổi tướng, né, đỡ hoặc tích lực sẽ ngắt chuỗi. Bấm RB hoặc E để đỡ, A hoặc Space để né.",
  "",
  "## Tra nhanh",
  "",
  "| Tướng | Combo chủ lực | Đòn kết | Tất sát | Tác dụng |",
  "|---|---|---|---|---|",
];
for (const [i, name] of names.entries()) {
  const s = styles[i],
    a = finishers[i];
  lines.push(
    `| [${name}](#tuong-${i}) | ${notation(s.signature)} | ${s.moves[s.signature].skill!.name} | ${a.name} | ${finishEffects[a.effect]} |`,
  );
}
lines.push(
  "",
  "## Chi tiết",
  "",
  "Cột đòn đánh ghi tổng sát thương cơ bản của chuỗi nút. Cột chiêu ghi phần cộng thêm nếu trúng đủ các nhịp. Đạn quạt tính theo từng viên. Chiêu của chuỗi sáu nút nằm ngay trong đòn thứ sáu, sau đó mới xét tất sát. Giữ LT hoặc Shift để khóa hướng.",
);
for (const [i, name] of names.entries()) {
  const s = styles[i],
    a = finishers[i];
  lines.push(
    "",
    `<a id="tuong-${i}"></a>`,
    "",
    `### ${name}`,
    "",
    `**${a.name}** · ${finishShapes[a.shape]} · ${a.follow.length + 1} nhịp · ${finishEffects[a.effect]} · ${["nova", "zone"].includes(a.shape) ? "bán kính" : "tầm"} ${a.range}${a.travel ? " · lao tối đa " + a.travel : ""}`,
    "",
  );
  lines.push(
    "| Tay cầm | Phím | Chiêu kết | Đòn đánh | Chiêu | Tác dụng |",
    "|---|---|---|---:|---:|---|",
  );
  for (const path of new Set([s.signature, ...pairs])) {
    const m = s.moves[path];
    const total = Array.from(
      path,
      (_, i) => s.moves[path.slice(0, i + 1)].power,
    ).reduce((a, b) => a + b, 0);
    const k = m.skill!;
    const extra =
      path.length === 6
        ? "Đã tính"
        : k.kind === "fan"
          ? k.extra + " × " + k.power
          : k.kind === "heal" || k.kind === "haste" || k.kind === "shield"
            ? "+" +
              k.power +
              { heal: " HP", haste: "% tốc độ", shield: " giáp" }[k.kind] +
              (k.variant === "Phản chấn" ? " và 7 sát thương" : "")
            : String(k.power);
    lines.push(
      `| ${notation(path)} | ${notation(path, "J", "K")} | ${k.name} | ${total} | ${extra} | ${describeSkill(k)}${path.length === 6 ? " → " + a.name : ""} |`,
    );
  }
}
writeFileSync(
  new URL("../docs/so-tay-tuong.md", import.meta.url),
  lines.join("\n") + "\n",
);
