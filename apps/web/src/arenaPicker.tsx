import React, { useEffect, useRef, useState } from "react";
import {
  arenas,
  arenaImage,
  chooseArena,
  names,
  legendAt,
  type ArenaId,
} from "@vd/game-data";
import { atmosphere, loadArena } from "./environment";

import type { Match } from "./picker";
import "./arenaPicker.css";

const portrait = (id: number) => "/fighters/vs/" + legendAt(id).asset + ".webp";
function Portrait({ id }: { id: number }) {
  return (
    <img
      alt={names[id]}
      src={portrait(id)}
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("-face.webp"))
          e.currentTarget.src =
            "/fighters/legends/" + legendAt(id).asset + "-face.webp";
      }}
    />
  );
}
type Draft = Omit<Match, "arena">;
const randomIndex = arenas.length;
const options = [...arenas.map((a) => a.name), "Ngẫu nhiên"];
const getChoice = (n: number) =>
  arenas[n === randomIndex ? Math.floor(Math.random() * arenas.length) : n].id;
const buttons = (p: Gamepad) => {
  const b = p.buttons.map((v) => v.pressed);
  b[14] ||= p.axes[0] < -0.55;
  b[15] ||= p.axes[0] > 0.55;
  return b;
};
export function ArenaPicker({
  draft,
  back,
  start,
}: {
  draft: Draft;
  back: () => void;
  start: (m: Match) => void;
}) {
  const { teams, local, pads } = draft;
  const [cursors, move] = useState([0, 1]);
  const [votes, vote] = useState<(ArenaId | null)[]>(
    local ? [null, null] : [null],
  );
  const [active, focus] = useState(0);
  const [roll, spin] = useState<ArenaId>();
  const [winner, show] = useState<ArenaId>();
  const [error, fail] = useState("");
  const previous = useRef(new Map<number, boolean[]>());
  const canvas = useRef<HTMLCanvasElement>(null);
  const preview =
    winner ?? roll ?? votes[active] ?? arenas[cursors[active]]?.id;
  const arena = arenas.find((a) => a.id === preview);
  const locked = votes.every(Boolean);
  function select(side: number, index: number) {
    if (locked || votes[side]) return;
    focus(side);
    move((old) =>
      old.map((n, i) =>
        i === side ? (index + options.length) % options.length : n,
      ),
    );
  }
  function confirm(side: number, index = cursors[side]) {
    if (locked || votes[side]) return;
    const choice = getChoice(index);
    vote((old) => old.map((v, i) => (i === side ? choice : v)));
    if (local && !votes[1 - side]) focus(1 - side);
  }
  function cancel(side: number) {
    if (locked) return;
    if (votes[side]) {
      vote((old) => old.map((v, i) => (i === side ? null : v)));
      focus(side);
    } else back();
  }
  useEffect(() => {
    for (const id of new Set(teams.flat())) {
      const img = new Image();
      img.src = portrait(id);
    }
    for (const a of arenas) void loadArena(a.id).catch(() => {});
  }, []);
  useEffect(() => {
    if (!locked) return;
    const first = votes[0]!,
      second = votes[1] ?? first;
    const result = chooseArena(first, second);
    let disposed = false;
    let interval = 0;
    if (first !== second) {
      let step = 0;
      spin(first);
      interval = window.setInterval(
        () => spin(++step % 2 ? second : first),
        165,
      );
    }
    const timer = window.setTimeout(
      async () => {
        clearInterval(interval);
        try {
          await loadArena(result);
          if (!disposed) show(result);
        } catch {
          if (!disposed) {
            fail("Không tải được sân. Chọn lại để thử tiếp.");
            spin(undefined);
            vote(votes.map(() => null));
          }
        }
      },
      first === second ? 0 : 1500,
    );
    return () => {
      disposed = true;
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [votes]);
  useEffect(() => {
    if (!winner) return;
    const timer = setTimeout(() => start({ ...draft, arena: winner }), 2450);
    return () => clearTimeout(timer);
  }, [winner]);
  useEffect(() => {
    let frame = 0;
    const g = canvas.current!.getContext("2d")!;
    const paint = (now: number) => {
      g.clearRect(0, 0, 1280, 720);
      if (arena) atmosphere(g, arena.id, now / 1000);
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [arena]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.repeat || locked || document.querySelector("dialog[open]")) return;
      if (
        ![
          "ArrowRight",
          "ArrowLeft",
          "Enter",
          "Space",
          "KeyY",
          "Escape",
          "Backspace",
        ].includes(e.code)
      )
        return;
      e.preventDefault();
      if (e.code.startsWith("Arrow"))
        select(active, cursors[active] + (e.code === "ArrowRight" ? 1 : -1));
      else if (e.code === "Escape" || e.code === "Backspace") cancel(active);
      else confirm(active, e.code === "KeyY" ? randomIndex : cursors[active]);
    };
    const timer = setInterval(() => {
      if (locked || document.querySelector("dialog[open]")) return;
      const devices = Array.from(navigator.getGamepads?.() ?? []).filter(
        (p) => p?.connected,
      );
      for (let i = 0; i < votes.length; i++) {
        const p =
          devices.find((p) => p?.index === pads[i]) ??
          (!local ? devices[0] : null);
        if (!p) continue;
        const current = buttons(p),
          old = previous.current.get(p.index);
        previous.current.set(p.index, current);
        if (!old) continue;
        const hit = (n: number) => current[n] && !old[n];
        if (hit(1)) cancel(i);
        else if (hit(3)) confirm(i, randomIndex);
        else if (hit(0) || hit(9)) confirm(i);
        else if (hit(14) || hit(15)) select(i, cursors[i] + (hit(14) ? -1 : 1));
      }
    }, 16);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      clearInterval(timer);
    };
  });
  return (
    <div
      className={"arenaPick" + (winner ? " vsMode" : "")}
      style={{ "--accent": arena?.color ?? "#ffe9b8" } as React.CSSProperties}
    >
      {arenas.map((a) => (
        <img
          key={a.id}
          className={
            "scenery" +
            (preview === a.id || (!preview && a.id === "grove")
              ? " selected"
              : "")
          }
          src={arenaImage(a.id)}
          alt=""
        />
      ))}
      <div className="vignette" />
      <canvas ref={canvas} width="1280" height="720" />
      {winner ? (
        <div className="versus">
          <div className="vsName">
            <small>ĐẤU TRƯỜNG</small>
            <h2>{arena!.name}</h2>
          </div>
          <div className="monogram">VS</div>
          {teams.map((team, i) => (
            <div key={i} className={"squad team" + i}>
              <div className="champion">
                <Portrait id={team[0]} />
              </div>
              <small>
                {i === 1 && !local ? "MÁY" : "NGƯỜI CHƠI " + (i + 1)}
              </small>
              <h2>{names[team[0]]}</h2>
              <div className="reserves">
                {team.slice(1).map((id) => (
                  <div key={id}>
                    <Portrait id={id} />
                    {names[id]}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="vsLine" />
        </div>
      ) : (
        <>
          <div className="mapHeading">
            <button onClick={back} disabled={locked}>
              ‹　Đội hình
            </button>
            <strong>CHỌN SÂN ĐẤU</strong>
            <span>02　/　02</span>
          </div>
          <div className="mapName" aria-live="polite">
            <small>
              {roll
                ? "ĐANG BỐC THĂM"
                : error ||
                  (local ? "MỖI NGƯỜI MỘT LỰA CHỌN" : "ĐẤU MÁY　/　3 VS 3")}
            </small>
            <h2>{arena?.name ?? "Ngẫu nhiên"}</h2>
          </div>
          <div className="mapCards">
            {options.map((name, i) => (
              <button
                key={name}
                disabled={locked}
                aria-pressed={cursors[active] === i}
                className={preview === arenas[i]?.id ? "current" : ""}
                onClick={() => select(active, i)}
              >
                {i === randomIndex ? (
                  <b>?</b>
                ) : (
                  <img src={arenaImage(arenas[i].id)} alt="" />
                )}
                <span>{name}</span>
                {votes.map(
                  (v, j) =>
                    (v ? v === arenas[i]?.id : cursors[j] === i) && (
                      <em key={j} className={"team" + j}>
                        P{j + 1}
                        {v ? " ✓" : ""}
                      </em>
                    ),
                )}
              </button>
            ))}
          </div>
          <div className="mapBar">
            <span>
              ← → Chọn　·　Y Ngẫu nhiên　·　{pads.length ? "B" : "Esc"} Quay lại
            </span>
            {votes.map((v, i) => (
              <button
                key={i}
                className={"team" + i}
                disabled={locked}
                onClick={() =>
                  v ? cancel(i) : i !== active ? focus(i) : confirm(i)
                }
              >
                {local ? "P" + (i + 1) + " · " : ""}
                {v
                  ? "✓ Đã chọn"
                  : i !== active
                    ? "Chọn sân"
                    : pads.length
                      ? "A / Start · Xác nhận"
                      : "Xác nhận · Enter"}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
