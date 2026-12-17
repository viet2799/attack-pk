import {
  kits,
  names,
  descriptions,
  styles,
  notation,
  continues,
  effects,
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
            ? "Đối kháng tại chỗ · Mỗi người chọn 3 tướng"
            : "Đấu máy · Chọn 3 tướng của bạn"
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
            aria-label="Vân Đài. WASD di chuyển, Space né, Shift khóa mục tiêu, J nhẹ, K nặng, Q U O Z C V dùng chiêu, Esc tạm dừng."
          ></canvas>
        )}
      </main>
      <dialog id="settings">
        <h2>{online ? "PvP · Trận vẫn tiếp diễn" : "Đấu tập · Vân Đài"}</h2>
        <label>
          Ngoại hình · LB/RB
          <select id="skin">
            <option value="sprites">Võ đài</option>
            <option value="classic">Linh thú gốc</option>
          </select>
        </label>
        <label>
          Đội của bạn
          <select id="team" disabled={online || draft}>
            {match ? (
              <option>{match.teams[0].map((i) => names[i]).join(" · ")}</option>
            ) : (
              <>
                {" "}
                <option>Hỏa Ly · Lôi Miêu · Diệp Linh</option>
                <option>Thủy Giáp · Thạch Nham · Nguyệt Long</option>
              </>
            )}
          </select>
        </label>
        <label>
          Hồi chiêu 1 giây
          <input type="checkbox" id="quick" disabled={online || local} />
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
          <summary>Combo 9 nhân vật · X nhẹ / Y nặng</summary>
          <p>
            Bàn phím dùng J / K. PlayStation dùng □ / △. Bấm nhanh từng nút, giữ
            nút nặng để tích lực và kết thúc chuỗi.
          </p>
          {styles.map((style, id) => (
            <details key={id}>
              <summary>
                {names[id]} · {notation(style.signature)}
              </summary>
              {Object.entries(style.moves)
                .filter(([path]) => !continues(style, path))
                .map(([path, m]) => (
                  <p key={path}>
                    <b>{notation(path)}</b> · {m.name}
                    {m.name !== effects[m.effect] && effects[m.effect]
                      ? " · " + effects[m.effect]
                      : ""}
                  </p>
                ))}
            </details>
          ))}
        </details>
        <details>
          <summary>Tra cứu kỹ năng · thời gian hồi gốc</summary>
          {kits.map((kit, id) => (
            <details key={id}>
              <summary>{names[id]}</summary>
              {kit.map((k, i) => (
                <p key={i}>
                  <b>
                    {
                      ["B", "RT + X", "RT + Y", "RT + B", "RT + RB", "RT + LB"][
                        i
                      ]
                    }{" "}
                    · {k.name}
                  </b>{" "}
                  — {descriptions[k.kind]} · {k.cooldown}s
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
          Xem chuỗi riêng trong mục Combo 9 nhân vật.
          <br />
          Chiêu 1–6 • B, RT + X / Y / B / RB / LB
          <br />
          Bàn phím • J nhẹ, K nặng, Q U O Z C V dùng chiêu, H bắn
          <br />
          LB + X/Y hoặc D-pad trái/phải đổi quái (phím 1/2). Sau đổi chuẩn, nhấn
          mới X/Y/B hoặc J/K/I trong 500 ms.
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
