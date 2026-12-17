import React, { useEffect, useRef, useState } from "react";
import { names, colors } from "@vd/game-data";
import { loadFighters, loadDucks, drawFighter } from "./fighters";

export type Match = { teams: number[][]; pads: number[]; local: boolean };
const order = [6, 7, 8, 0, 1, 2, 3, 4, 5];
const roles = [
  "Kiếm lửa",
  "Quyền sấm",
  "Pháp sư",
  "Thủy thuật",
  "Trọng kiếm",
  "Quyền ảnh",
  "Kiếm nhanh",
  "Phá thủ",
  "Tầm xa",
];
export function controllers() {
  try {
    return Array.from(navigator.getGamepads?.() ?? []).filter(
      (p): p is Gamepad => !!p?.connected,
    );
  } catch {
    return [];
  }
}
function randomTeam() {
  const pool = [...order];
  return Array.from(
    { length: 3 },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  );
}
export function Picker({
  local,
  start,
}: {
  local: boolean;
  start: (m: Match) => void;
}) {
  const [teams, setTeams] = useState<number[][]>([[], []]);
  const [cursor, setCursor] = useState([0, 2]);
  const [pads, setPads] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<number, boolean[]>());
  const full =
    teams[0].length === 3 &&
    (!local || (teams[1].length === 3 && pads.length >= 2));
  useEffect(() => {
    Promise.all([loadFighters(), loadDucks([6, 7, 8], true)])
      .then(() => setReady(true))
      .catch(() => setError("Lỗi tải hình tướng. Tải lại trang để thử lại."));
  }, []);
  useEffect(() => {
    if (!ready) return;
    const portraits = Array.from(root.current!.querySelectorAll("canvas"));
    let timer = 0;
    function paint() {
      portraits.forEach((canvas, i) => {
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, 180, 132);
        drawFighter(
          ctx,
          order[i],
          90,
          121,
          {
            name: "idle",
            angle: 0.72,
            progress: (performance.now() / 1400 + i * 0.12) % 1,
          },
          1.14,
        );
      });
      timer = window.setTimeout(paint, 100);
    }
    paint();
    return () => clearTimeout(timer);
  }, [ready]);
  function choose(side: number, id?: number) {
    setTeams((old) =>
      old.map((t, i) =>
        i !== side
          ? t
          : id === undefined
            ? t.slice(0, -1)
            : t.includes(id)
              ? t.filter((v) => v !== id)
              : t.length < 3
                ? [...t, id]
                : t,
      ),
    );
  }
  async function play() {
    if (!ready || !full || busy) return;
    setBusy(true);
    const draft = local ? teams : [teams[0], randomTeam()];
    try {
      await loadDucks(draft.flat());
      start({ teams: draft, pads, local });
    } catch {
      setError("Không tải được hoạt ảnh. Tải lại trang để thử lại.");
      setBusy(false);
    }
  }
  useEffect(() => {
    if (busy) return;
    function poll() {
      if (document.querySelector("dialog[open]")) return;
      const list = controllers();
      const indices = list.map((p) => p.index);
      const assigned = pads.filter((i) => indices.includes(i));
      for (const i of indices) if (!assigned.includes(i)) assigned.push(i);
      if (assigned.join() !== pads.join()) setPads(assigned);
      for (const [side, index] of assigned.slice(0, local ? 2 : 1).entries()) {
        const p = list.find((v) => v.index === index)!;
        const b = p.buttons.map((v) => v.pressed);
        b[14] ||= p.axes[0] < -0.55;
        b[15] ||= p.axes[0] > 0.55;
        b[12] ||= p.axes[1] < -0.55;
        b[13] ||= p.axes[1] > 0.55;
        const old = previous.current.get(index) ?? [];
        previous.current.set(index, b);
        const hit = (n: number) => b[n] && !old[n];
        const dx = Number(hit(15)) - Number(hit(14)),
          dy = Number(hit(13)) - Number(hit(12));
        const pos = cursor[side];
        if (dx || dy)
          setCursor((c) =>
            c.map((v, i) =>
              i === side
                ? ((Math.floor(pos / 3) + dy + 3) % 3) * 3 +
                  (((pos % 3) + dx + 3) % 3)
                : v,
            ),
          );
        if (hit(0)) choose(side, order[pos]);
        else if (hit(1)) choose(side);
        else if (hit(9)) void play();
      }
    }
    const timer = setInterval(poll, 16);
    function key(e: KeyboardEvent) {
      if (e.repeat || document.querySelector("dialog[open]")) return;
      const delta: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowDown: 3,
        ArrowUp: -3,
      };
      if (delta[e.code]) {
        e.preventDefault();
        setCursor((c) =>
          c.map((v, i) => (i === active ? (v + delta[e.code] + 9) % 9 : v)),
        );
      } else if (e.code === "Space") {
        e.preventDefault();
        choose(active, order[cursor[active]]);
      } else if (e.code === "Backspace") {
        e.preventDefault();
        choose(active);
      } else if (e.code === "Enter") {
        e.preventDefault();
        void play();
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key);
    };
  });
  function lineup(side: number) {
    const cpu = side === 1 && !local;
    return (
      <div className={"lineup s" + side}>
        <h3>{cpu ? "Máy" : "Người chơi " + (side + 1)}</h3>
        <small>
          {cpu
            ? "Chọn ngẫu nhiên"
            : pads[side] != null
              ? "Tay cầm " + (pads[side] + 1) + " đã kết nối"
              : local
                ? "Nhấn nút trên tay cầm"
                : "Chuột / bàn phím"}
        </small>
        {[0, 1, 2].map((n) => (
          <button
            key={n}
            disabled={cpu || busy}
            onClick={() => {
              setActive(side);
              if (teams[side][n] != null) choose(side, teams[side][n]);
            }}
          >
            <i>0{n + 1}</i>{" "}
            {cpu ? "?" : (names[teams[side][n]] ?? "Chọn tướng")}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="picker" ref={root}>
      <div className="draftTitle">
        <h2>Chọn đội hình</h2>
        <span>3 đấu 3 · Tướng đầu tiên xuất trận</span>
      </div>
      <div className="draftBody">
        {lineup(0)}
        <div className="cards">
          {order.map((id, i) => (
            <button
              key={id}
              disabled={busy}
              onClick={() => {
                setCursor((c) => c.map((v, s) => (s === active ? i : v)));
                choose(active, id);
              }}
              style={{ "--color": colors[id] } as React.CSSProperties}
            >
              <canvas width="180" height="132" />
              <strong>{names[id]}</strong>
              <small>{roles[id]}</small>
              {cursor.map(
                (c, side) =>
                  (side === 0 || local) && (
                    <React.Fragment key={side}>
                      {c === i && (
                        <span className={"cursor s" + side}>P{side + 1}</span>
                      )}
                      {teams[side].includes(id) && (
                        <b className={"badge s" + side}>
                          {teams[side].indexOf(id) + 1}
                        </b>
                      )}
                    </React.Fragment>
                  ),
              )}
            </button>
          ))}
        </div>
        {lineup(1)}
      </div>
      <div className="draftFoot">
        <span>
          {error ||
            (local && pads.length < 2
              ? "Cần hai tay cầm · Nhấn nút trên từng tay cầm"
              : !pads.length
                ? "Nhấp vào tướng hoặc dùng phím mũi tên · Space chọn · Enter vào trận"
                : "Cần trái / D-pad di chuyển · A chọn hoặc bỏ · B lùi")}
        </span>
        <button disabled={!ready || !full || busy} onClick={play}>
          {busy ? "Đang tải…" : "Vào trận · Start"}
        </button>
      </div>
    </div>
  );
}
