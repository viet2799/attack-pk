import { bosses } from "@vd/battle-core";
import { bindings, labels } from "./bindings";
import { BindingSettings } from "./BindingSettings";
import { lessons, titles } from "./lessons";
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
const story = mode === "story",
  boss = mode === "boss";
const params = new URLSearchParams(location.search);
const bossName = bosses[Number(params.get("region"))]?.name ?? bosses[0].name;
const storyUrl =
  "?practice=story" + (params.get("tour") === "1" ? "&tour=1" : "");
const online = mode === "online";
const local = mode === "local";
const draft = local || mode === "bot";
function App() {
  const [, setControls] = useState(bindings);
  const btn = labels(true),
    kb = labels(false);
  const showPath = (path: string) => notation(path, btn.light, btn.heavy);

  const [match, setMatch] = useState<Match>();
  const picking = draft && !match;
  const [status, setStatus] = useState(
    online ? "Đang tìm đối thủ…" : "Tập offline",
  );
  const [history, setHistory] = useState<string[]>([]);
  useEffect(() => {
    if (picking) return;
    if (story) {
      import("./adventure/start")
        .then((m) => m.start(setStatus))
        .catch((e) => {
          console.error(e);
          setStatus("Không tải được Làng Tro Tàn");
        });
      return;
    }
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
            ["story", "Cốt truyện"],
            ["bot", "Đấu máy"],
            ["local", "2 tay cầm"],
            ["basics", "Học đòn"],
            ["combo", "Combo"],
            ["clash", "Thoát trên không"],
            ["melee", "Cận chiến"],
            ["shots", "Đạn thẳng"],
            ["online", "PvP online"],
          ].map(([id, label]) => (
            <a
              key={id}
              aria-current={
                mode === id ||
                (id === "basics" && lessons.some((x) => x === mode)) ||
                (id === "clash" && mode === "recovery")
                  ? "page"
                  : undefined
              }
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
            aria-label={`Vân Đài. WASD di chuyển, ${kb.dodge} né, ${kb.lock} khóa mục tiêu, ${kb.light} nhẹ, ${kb.heavy} nặng, ${kb.block} đỡ, Esc tạm dừng.`}
          ></canvas>
        )}
      </main>
      <dialog id="settings" className={story ? "story" : boss ? "boss" : ""}>
        <h2>
          {story
            ? "Làng Tro Tàn"
            : boss
              ? bossName
              : online
                ? "PvP · Trận vẫn tiếp diễn"
                : "Đấu tập · Vân Đài"}
        </h2>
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
            <optgroup label="Học đòn">
              {lessons.map((x) => (
                <option key={x} value={x}>
                  {titles[x]}
                </option>
              ))}
            </optgroup>
            <optgroup label="Luyện tập">
              <option value="shots">Tập đạn thẳng</option>
              <option value="combo">Đứng yên</option>
              <option value="recovery">Air Recovery</option>
              <option value="clash">Air Clash</option>
              <option value="melee">Tập cận chiến</option>
              <option value="mixed">Tập hỗn hợp</option>
            </optgroup>
          </select>
        </label>
        {!online && !local && <p id="difficultyHint" aria-live="polite"></p>}
        <BindingSettings onChange={setControls} />
        <label id="timingOption" style={{ display: "none" }}>
          Hiện thanh timing và gợi ý phòng thủ (RB / R1)
          <input type="checkbox" id="airTiming" />
        </label>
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
          <summary>
            Combo {names.length} nhân vật · {btn.light} nhẹ / {btn.heavy} nặng
          </summary>
          <p>
            Bàn phím dùng {kb.light} / {kb.heavy}. Dừng sau khi đòn cuối trúng
            để tung chiêu. Bấm tiếp trong lúc ra đòn để nối chuỗi dài hơn. Giữ
            nút nặng để tích lực sẽ ngắt chuỗi.
          </p>
          {styles.map((style, id) => (
            <details key={id}>
              <summary>
                {names[id]} · {showPath(style.signature)}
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
                    <b>{showPath(path)}</b> · {m.skill!.name} —{" "}
                    {describeSkill(m.skill!)}
                  </p>
                ))}
            </details>
          ))}
        </details>
        <p id="info"></p>
        {(story || boss) && (
          <p>
            Đánh {btn.light} → {btn.heavy} rồi dừng để tung chiêu khi trúng đòn.
            Cả đội có 100 nộ. Chiêu kết combo tốn 25, tất sát tốn 50. Sau 2 giây
            không dùng chiêu, hồi 10 nộ mỗi giây. Cạn nộ thì không thể né hoặc
            tung chiêu. Vẫn đánh thường, đỡ và đổi tướng được.
          </p>
        )}
        {story && (
          <p>
            <b>Dash Cancel</b> · Khi {btn.light} trúng, bấm {btn.dodge} rồi{" "}
            {btn.light} để nối đòn.
            <br />
            <b>Air Combo</b> · {showPath("LLH")} → {btn.dodge} khi hất tung →{" "}
            {showPath("LH")}.
            <br />
            <b>Switch Combo</b> · Sau đòn nặng trên không, bấm {btn.first} hoặc{" "}
            {btn.second} rồi {btn.heavy} để đập đất.
            <br />
            M, Tab hoặc Select mở bản đồ. Dùng ← → để chuyển giữa Bản đồ, Boss
            vùng và Trang bị. Dùng ↑ ↓ để chọn, Enter hoặc nút tương tác để xác
            nhận ngoài giao tranh.
            <br />
            Hạ quái để tăng cấp đội. Mỗi cấp tăng 2% công và giảm 1% sát thương
            nhận vào. Thắng Boss lần đầu nhận 250 EXP và một món đồ riêng.
            <br />
            WASD hoặc cần trái di chuyển. Enter tương tác, Ctrl trái chạy. Hai
            nút tay cầm tương ứng hiển thị ở chân màn hình. Đến đèn phía bắc cầu
            để hồi máu. Trò chơi tự lưu trên trình duyệt.
            <br />
            <a
              href="/ash/credits.html"
              style={{ color: "#8beddf" }}
              target="_blank"
              rel="noopener"
            >
              Mỹ thuật map · Tác giả và giấy phép ↗
            </a>
          </p>
        )}
        <p className="duelHelp">
          Cần trái di chuyển · Cần phải ngắm
          <br />
          Giữ {btn.lock} để khóa hoặc nhấn {btn.swap} để bật/tắt.
          <br />
          {btn.light} nhẹ · {btn.heavy} nặng (giữ 0,5 giây để tích lực) ·{" "}
          {btn.dodge} né · {btn.block} đỡ
          <br />
          Combo cơ bản · Bấm nhẹ 1–3 lần rồi nặng 1–3 lần, hoặc ngược lại.
          <br />
          Tất sát · Trúng đủ {showPath("LLLHHH")} hoặc {showPath("HHHLLL")}.
          Đánh hụt, bị chặn, bị đánh trúng, tích lực, né, đỡ hoặc đổi tướng sẽ
          ngắt chuỗi.
          <br />
          Bàn phím · {kb.light} nhẹ, {kb.heavy} nặng, {kb.block} đỡ, {kb.dodge}{" "}
          né, {kb.lock} khóa.
          <br />
          {btn.first} / {btn.second} hoặc {kb.first} / {kb.second} đổi tướng.
          Sau đổi chuẩn, nhấn nhẹ hoặc nặng trong 500 ms.
          <br />
          Đổi chuẩn 150 ms · Đỡ, né và thoát trên không chuẩn 200 ms
          <br />
          Start rồi Y để đấu lại · Phím P tạm dừng · R đấu lại · F toàn màn hình
        </p>
        {draft && (
          <button onClick={() => location.reload()}>Chọn lại đội</button>
        )}{" "}
        {boss && (
          <button onClick={() => (location.href = storyUrl)}>Về bản đồ</button>
        )}
        <button id="reset">
          {story ? "Chơi lại từ đầu" : online ? "Rời trận" : "Đấu lại"}
        </button>{" "}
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
