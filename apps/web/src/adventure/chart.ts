import { bossPhases } from "@vd/battle-core";
import {
  gear,
  slots,
  stats,
  owned,
  requirement,
  levelInfo,
} from "./progression";
import { bosses } from "@vd/battle-core";

import { tour } from "./world";
import { beacons, roads, lakes, outposts, size, zone, zones } from "./atlas";
import { dice, paths, chests, gate, type createWorld } from "./world";
import { oval, glow } from "./forest";
type G = CanvasRenderingContext2D;
type World = ReturnType<typeof createWorld>["w"];
const gold = "#ffd794",
  ice = "#81f4e2";
export function chart(portraits: HTMLImageElement[]) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 1024;
  const c = sheet.getContext("2d")!,
    rand = dice(9182);
  c.scale(1 / 16, 1 / 16);
  c.fillStyle = "#243c38";
  c.fillRect(0, 0, size, size);
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 8192,
      y = i > 1 ? 8192 : 0;
    c.fillStyle = ["#553e37", "#17433a", "#18435a", "#372745"][i];
    c.fillRect(x, y, 8192, 8192);
    for (let j = 0; j < 95; j++)
      glow(
        c,
        x + rand() * 8192,
        y + rand() * 8192,
        300 + rand() * 1400,
        j % 3 ? "#04142786" : "#d4cc7b38",
      );
  }
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size,
      y = rand() * size;
    c.fillStyle = i % 4 ? "#03192344" : "#fde49714";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 80, y - 155);
    c.lineTo(x + 160, y);
    c.fill();
  }
  c.fillStyle = "#3b8fa9";
  c.fillRect(0, 1990, 4096, 220);
  for (const [x, y, a, b] of lakes) oval(c, x, y, a, b, "#409bb0");
  c.lineCap = c.lineJoin = "round";
  for (const path of [...paths, ...roads]) {
    c.beginPath();
    for (const [x, y] of path) c.lineTo(x, y);
    c.strokeStyle = "#241c1c";
    c.lineWidth = 104;
    c.stroke();
    c.strokeStyle = "#e0bf89";
    c.lineWidth = 49;
    c.stroke();
  }
  return (g: G, w: World, large: boolean, pad: boolean, use: string) => {
    g.save();
    const { p, s } = w;
    const font = (
      str: string,
      x: number,
      y: number,
      n: number,
      color = gold,
    ) => {
      g.fillStyle = color;
      g.font = "bold " + n + "px system-ui";
      g.textAlign = "left";
      g.shadowColor = "#031317";
      g.shadowBlur = 4;
      g.fillText(str, x, y);
      g.shadowBlur = 0;
    };
    if (large) {
      g.fillStyle = "#02101ced";
      g.fillRect(0, 0, 1280, 720);
      const box = (
        x: number,
        y: number,
        width: number,
        height: number,
        c: string,
      ) => {
        g.fillStyle = c;
        g.fillRect(x, y, width, height);
      };
      const { level, progress, needed } = levelInfo(s.xp);
      const { attack, armor } = stats(s);
      font("V Â N   Đ À I", 130, 54, 20);
      font("←", 344, 54, 21, ice);
      ["Bản đồ", "Boss vùng", "Trang bị"].forEach((name, i) => {
        const x = 386 + i * 157;
        font(name, x, 54, 19, w.page === i ? gold : "#94aebb");
        if (w.page === i) box(x, 65, 101, 3, gold);
      });
      font("→", 847, 54, 21, ice);
      font(
        "Cấp " +
          level +
          "    ·    " +
          (level === 20 ? "Tối đa" : progress + " / " + needed + " EXP"),
        920,
        54,
        17,
        ice,
      );
      if (w.page) {
        const fight = w.page === 1,
          i = w.selected;
        const rows = fight ? bosses : gear;
        rows.forEach((o, j) => {
          const y = 106 + j * (fight ? 122 : 64),
            active = j === i;
          box(128, y, 439, fight ? 110 : 56, active ? "#5d4532" : "#102b38");
          box(128, y, 4, fight ? 110 : 56, active ? gold : "#315161");
          if (fight) {
            const img = portraits[j];
            if (img?.naturalWidth) g.drawImage(img, 141, y + 5, 100, 100);
            font(o.name, 260, y + 45, 23, active ? gold : "#fff7e4");
            font(zones[j], 260, y + 76, 16, ice);
            font(
              s.cleared.includes(j)
                ? "Đã hạ"
                : requirement(s, j, tour)
                  ? "Khóa"
                  : "Sẵn sàng",
              466,
              y + 44,
              15,
              ice,
            );
          } else {
            font(o.name, 153, y + 35, 18, active ? gold : "#fff7e4");
            font(
              s.equipped.includes(j)
                ? "Đang dùng"
                : owned(s, j, tour)
                  ? slots[gear[j].slot]
                  : "Khóa",
              440,
              y + 35,
              16,
              ice,
            );
          }
        });
        box(596, 106, 550, 500, "#0d2633");
        if (fight) {
          const b = bosses[i];
          const image = portraits[i];
          if (image?.naturalWidth) {
            g.drawImage(
              image,
              0,
              image.height * 0.08,
              image.width,
              image.height * 0.66,
              810,
              106,
              336,
              222,
            );
            const fade = g.createLinearGradient(810, 0, 1146, 0);
            fade.addColorStop(0, "#0d2633");
            fade.addColorStop(1, "#0d263300");
            g.fillStyle = fade;
            g.fillRect(810, 106, 336, 222);
            const bottom = g.createLinearGradient(0, 190, 0, 328);
            bottom.addColorStop(0, "#0d263300");
            bottom.addColorStop(1, "#0d2633");
            g.fillStyle = bottom;
            g.fillRect(810, 190, 336, 138);
          }
          font(b.name, 632, 164, 32);
          font("Ba giai đoạn   ·   " + zones[i], 632, 205, 18, ice);
          bossPhases[i].forEach(({ name, color, arts }, n) => {
            font(
              ["I", "II", "III"][n] + "   " + name,
              632,
              288 + n * 47,
              17,
              color,
            );
            font(
              arts.map((a) => a.name).join("  /  "),
              810,
              288 + n * 47,
              16,
              "#fff7e4",
            );
          });
          font("THƯỞNG LẦN ĐẦU", 632, 442, 15);
          font("250 EXP   ·   " + gear[i + 4].name, 632, 476, 20, "#fff7e4");
          font(
            requirement(s, i, tour) ||
              (s.cleared.includes(i)
                ? "Đấu lại · Đã nhận thưởng"
                : "Sẵn sàng khiêu chiến"),
            632,
            551,
            18,
            gold,
          );
        } else {
          const item = gear[i];
          font(item.name, 632, 166, 30);
          font(
            slots[item.slot] +
              "    ·    " +
              (owned(s, i, tour) ? "Đã sở hữu" : item.source),
            632,
            206,
            18,
            ice,
          );
          font(
            "Công +" +
              item.attack +
              "%    ·    Giảm sát thương " +
              item.armor +
              "%",
            632,
            253,
            20,
            "#fff7e4",
          );
          font("TRANG BỊ CẢ ĐỘI", 632, 324, 15);
          slots.forEach((name, j) => {
            font(name, 632, 363 + 39 * j, 18, "#9dbacc");
            font(
              gear[s.equipped[j]]?.name ?? "Chưa trang bị",
              754,
              363 + 39 * j,
              18,
              ice,
            );
          });
          font(
            "Công +" + attack + "%    ·    Giảm sát thương " + armor + "%",
            632,
            518,
            20,
          );
          font("Đã tính cấp đội và trang bị", 632, 555, 16, "#b7d2d9");
        }
        font(
          "↑ ↓  Chọn      " +
            use +
            (fight ? "  Khiêu chiến" : "  Mặc / tháo") +
            "      " +
            (pad ? "Select" : "Esc") +
            "  Đóng",
          130,
          672,
          17,
        );
        if (w.mapHint) font(w.mapHint, 630, 672, 17, ice);
        g.restore();
        return;
      }
      font("Đèn dịch chuyển", 798, 119, 29, "#fff6dc");
      font(
        s.lamps.length + " / 5 đã thắp    ·    " + zones[zone(p.x, p.y)],
        798,
        153,
        16,
        ice,
      );
      beacons.forEach((b, i) => {
        const y = 183 + i * 65,
          on = i === w.selected;
        g.fillStyle = on ? "#735644" : "#122c37";
        g.fillRect(798, y, 352, 56);
        g.fillStyle = on ? gold : "#285361";
        g.fillRect(798, y, 4, 56);
        font(i + 1 + "    " + b.name, 818, y + 35, 18, on ? gold : "#fff6dc");
        font(
          s.lamps.includes(i) ? "Đã mở" : "Chưa mở",
          1052,
          y + 34,
          15,
          s.lamps.includes(i) ? ice : "#bfaf9d",
        );
      });
      font(
        w.mapHint || "Chọn đèn đã thắp để dịch chuyển",
        798,
        543,
        17,
        w.mapHint ? "#ff907a" : ice,
      );
      font("↑ ↓   Chọn đèn      " + use + "   Dịch chuyển", 798, 599, 17);
      font((pad ? "Select" : "M / Esc") + "   Đóng bản đồ", 798, 635, 17);
      font(
        "●  Bạn     ◇  Đèn     ▲  Trại tinh anh     ✦  Cổng Boss",
        131,
        685,
        16,
      );
    }
    const width = large ? 560 : 141,
      span = large ? size : 4096,
      scale = width / span;
    const left = large ? 0 : Math.min(size - span, Math.max(0, p.x - span / 2)),
      top = large ? 0 : Math.min(size - span, Math.max(0, p.y - span / 2));
    g.translate(large ? 130 : 1101, large ? 87 : 35);
    g.strokeStyle = "#c7a36a";
    g.lineWidth = 2;
    g.strokeRect(-1, -1, width + 2, width + 2);
    g.beginPath();
    g.rect(0, 0, width, width);
    g.clip();
    g.drawImage(
      sheet,
      left / 16,
      top / 16,
      span / 16,
      span / 16,
      0,
      0,
      width,
      width,
    );
    const X = (x: number) => (x - left) * scale,
      Y = (y: number) => (y - top) * scale;
    if (large) {
      for (const [i, n] of zones.entries())
        font(
          n.toUpperCase(),
          16 + (i % 2) * 280,
          26 + Math.floor(i / 2) * 280,
          14,
          "#f6e4bf",
        );
      for (const [i, [x, y]] of outposts.entries())
        if (w.enemies[23 + i * 5].hp)
          font("▲", X(x) - 7, Y(y) + 5, 16, "#ff8779");
      font("✦", X(2048) - 6, Y(480) + 7, 18);
    } else
      for (const e of w.enemies)
        if (e.hp) oval(g, X(e.x), Y(e.y), e.elite ? 3 : 2, 2, "#ff7766");
    if (!large) {
      for (const [j, b] of chests.entries())
        if (!s.loot[j]) oval(g, X(b.x), Y(b.y), 3, 3, gold);
      font("✦", X(gate.x) - 6, Y(gate.y) + 5, 16);
    }
    beacons.forEach((b, i) => {
      const x = X(b.x),
        y = Y(b.y);
      if (large && w.selected === i) {
        g.strokeStyle = gold;
        g.beginPath();
        g.arc(x, y, 16, 0, 7);
        g.stroke();
      }
      font(
        large ? "◆" : "◇",
        x - (large ? 8 : 5),
        y + (large ? 7 : 4),
        large ? 19 : 12,
        s.lamps.includes(i) ? ice : "#cfaa85",
      );
    });
    oval(g, X(p.x), Y(p.y), 6, 6, "#071728");
    oval(g, X(p.x), Y(p.y), 4, 4, "white");
    g.restore();
  };
}
