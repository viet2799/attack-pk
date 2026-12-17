import {
  finishers,
  finishEffects,
  finishShapes,
  names,
  styles,
  notation,
  describeSkill,
} from "@vd/game-data";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import { Picker, type Match } from "./picker";
const mode = new URLSearchParams(location.search).get("practice") ?? "bot";
const online = mode === "online";
const local = mode === "local";
const draft = local || mode === "bot";
function App() {
  const [match, setMatch] = useState<Match>();
  const picking = draft && !match;
  const [status, setStatus] = useState(
    online ? "Đang tìm đối thủ…" : "Tập offline",
  );
  const [history, setHistory] = useState<string[]>([]);
  useEffect(() => {
    if (picking) return;
    import("./arena")
      .then((m) => m.start(online, setStatus, match))
      .catch((err) => {
        console.error(err);
        setStatus("Không tải được sân đấu");
      });
  }, [match]);
  async function recent() {
    try {
      const rows = await (
        await fetch("http://127.0.0.1:3010/api/matches")
      ).json();
      setHistory(
        rows.length
          ? rows
              .slice(0, 5)
              .map(
                (r: {
                  id: string;
                  winner: number;
                  reason: string;
                  frames: number;
                }) =>
                  r.id +
                  " · Đội " +
                  (r.winner + 1) +
                  " thắng · " +
                  (r.reason === "ko" ? "Hạ gục" : "Đối thủ rời trận") +
                  " · " +
                  Math.round(r.frames / 60) +
                  "s",
              )
          : ["Chưa có trận online"],
      );
    } catch {
      setHistory(["API chưa chạy. Vẫn có thể tập offline."]);
    }
  }
  return (
    <>
      <header>
        <strong>
          VÂN ĐÀI <i>3v3</i>
        </strong>
        <nav>
          {[
            ["bot", "Đấu máy"],
            ["local", "2 tay cầm"],
            ["combo", "Combo"],
            ["melee", "Cận chiến"],
            ["shots", "Đạn thẳng"],
            ["online", "PvP online"],
          ].map(([id, label]) => (
            <a
              key={id}
              aria-current={mode === id ? "page" : undefined}
              href={"?practice=" + id}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          onClick={() => {
            recent();
            document.querySelector<HTMLDialogElement>("#history")!.showModal();
          }}
        >
          Lịch sử
        </button>
      </header>
      <section role="status">
        {picking
          ? local
            ? "Đối kháng tại chỗ · Hai tay cầm"
            : "Đấu máy · Đội hình 3 đấu 3"
          : status}
      </section>
      <main>
        {picking ? (
          <Picker local={local} start={setMatch} />
        ) : (
          <canvas
            id="arena"
            width="1280"
            height="720"
            aria-label="Vân Đài. WASD di chuyển, Space né, Shift khóa mục tiêu, J nhẹ, K nặng, E đỡ, Esc tạm dừng."
          ></canvas>
        )}
      </main>
      <dialog id="settings">
        <h2>{online ? "PvP · Trận vẫn tiếp diễn" : "Đấu tập · Vân Đài"}</h2>
        <label>
          Đội của bạn
          <select id="team" disabled={online || draft}>
            {match ? (
              <option>{match.teams[0].map((i) => names[i]).join(" · ")}</option>
            ) : (
              <>
                {" "}
                <option>{names.slice(0, 3).join(" · ")}</option>
                <option>{names.slice(3, 6).join(" · ")}</option>
              </>
            )}
          </select>
        </label>
        <label style={local ? { display: "none" } : undefined}>
          Độ khó / Bài tập
          <select
            id="bot"
            disabled={online || local}
            aria-describedby="difficultyHint"
          >
            <optgroup label="Đấu bot">
              <option value="easy">Dễ</option>
              <option value="hard">Khó</option>
              <option value="expert">Cực khó</option>
            </optgroup>
            <optgroup label="Luyện tập">
              <option value="shots">Tập đạn thẳng</option>
              <option value="combo">Đứng yên</option>
              <option value="melee">Tập cận chiến</option>
              <option value="mixed">Tập hỗn hợp</option>
            </optgroup>
          </select>
        </label>
        {!online && !local && <p id="difficultyHint" aria-live="polite"></p>}
        <label>
          Di chuyển khi khóa
          <select id="orbit">
            <option>Theo đối thủ</option>
            <option>Theo màn hình</option>
          </select>
        </label>
        <label>
          Vùng chết cần <output>15%</output>
          <input type="range" min="3" max="40" defaultValue="15" />
        </label>
        <label>
          Máu vô hạn
          <input id="immortal" disabled={online || local} type="checkbox" />
        </label>
        <label>
          Hồi đổi nhanh (1 giây)
          <input id="fast" disabled={online || local} type="checkbox" />
        </label>
        <details>
          <summary>Combo {names.length} nhân vật · X nhẹ / Y nặng</summary>
          <p>
            Bàn phím dùng J / K. PlayStation dùng □ / △. Dừng sau khi đòn cuối
            trúng để tung chiêu. Bấm tiếp trong lúc ra đòn để nối chuỗi dài hơn.
            Giữ nút nặng để tích lực sẽ ngắt chuỗi.
          </p>
          {styles.map((style, id) => (
            <details key={id}>
              <summary>
                {names[id]} · {notation(style.signature)}
              </summary>
              <p>
                <b>Tất sát · {finishers[id].name}</b> ·{" "}
                {finishers[id].follow.length + 1} nhịp ·{" "}
                {finishShapes[finishers[id].shape]} ·{" "}
                {finishEffects[finishers[id].effect]}
              </p>
              {Object.entries(style.moves)
                .filter(([, move]) => move.skill)
                .map(([path, m]) => (
                  <p key={path}>
                    <b>{notation(path)}</b> · {m.skill!.name} —{" "}
                    {describeSkill(m.skill!)}
                  </p>
                ))}
            </details>
          ))}
        </details>
        <p id="info"></p>
        <p>
          Cần trái di chuyển · Cần phải ngắm
          <br />
          Giữ LT để khóa hoặc nhấn R3 để bật/tắt.
          <br />
          X nhẹ · Y nặng (giữ 0,5 giây để tích lực) · A né · RB đỡ
          <br />
          Combo cơ bản · Bấm nhẹ 1–3 lần rồi nặng 1–3 lần, hoặc ngược lại.
          <br />
          Tất sát · Trúng đủ XXX YYY hoặc YYY XXX (JJJ KKK hoặc KKK JJJ). Đánh
          hụt, bị chặn, bị đánh trúng, tích lực, né, đỡ hoặc đổi tướng sẽ ngắt
          chuỗi.
          <br />
          Bàn phím · J nhẹ, K nặng, E đỡ, Space né, Shift khóa.
          <br />
          D-pad trái/phải hoặc 1/2 đổi tướng. Sau đổi chuẩn, nhấn X/Y hoặc J/K
          trong 500 ms.
          <br />
          Đỡ và đổi chuẩn 150 ms · Né chuẩn ~180 ms
          <br />
          Start rồi Y để đấu lại · Phím P tạm dừng · R đấu lại · F toàn màn hình
        </p>
        {draft && (
          <button onClick={() => location.reload()}>Chọn lại đội</button>
        )}{" "}
        <button id="reset">{online ? "Rời trận" : "Đấu lại"}</button>{" "}
        <button id="resume">Tiếp tục</button>
      </dialog>

      <dialog id="history">
        <h2>Trận online gần đây</h2>
        {history.map((item, i) => (
          <p key={i}>{item}</p>
        ))}
        <form method="dialog">
          <button>Đóng</button>
        </form>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
