import { comboGuide, comboLessons } from "./comboGuide";
import { createDuel, type Settings } from "@vd/battle-core";
import { styles, defaultTeams } from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";

export const lessons = [
  "basics",
  "dodge",
  "parry",
  "defense",
  ...comboLessons,
] as const;
export type Lesson = (typeof lessons)[number];
export const titles = {
  air: "Air Combo",
  cancel: "Dash Cancel",
  switch: "Switch Combo",
  basics: "Đánh nhẹ và nặng",
  dodge: "Né đòn",
  parry: "Đỡ phản đòn",
  defense: "Phòng thủ hỗn hợp",
};
const paths = ["L", "H", "LH", "LLH", "HL", "HHL"];

export function createLesson(
  lesson: Lesson,
  settings: Settings,
  side = 0,
  teams = defaultTeams,
  random = Math.random,
) {
  const score = { round: 1, passed: 0, perfect: 0, streak: 0 };
  const basics = lesson === "basics";
  function start() {
    const duel = createDuel(
      { ...settings, immortal: true, fast: true },
      true,
      side,
      teams,
    );
    const { p, e } = duel.snapshot(side);
    const mid = (p.x + e.x) / 2;
    p.x = mid - 48;
    e.x = mid + 48;
    p.face = 0;
    e.face = Math.PI;
    const goal = basics
      ? paths[score.passed % paths.length]
      : lesson === "defense"
        ? random() < 0.5
          ? "dodge"
          : "parry"
        : lesson;
    const heavy = random() < 0.5;
    const windup = styles[teams[1 - side][0]].moves[heavy ? "H" : "L"].impact;
    const contact = basics ? 0 : 36 + Math.floor(random() * 36) + windup;
    const id = comboLessons.find((x) => x === lesson);
    return { duel, goal, heavy, windup, contact, guide: id && comboGuide(id) };
  }
  let round = start(),
    restart = Infinity,
    pressed = 0,
    result = "",
    timing = "",
    done = "";
  const view = () => round.duel.snapshot(side);
  function finish(label: string, pass = false, perfect = false) {
    result = label;
    restart = view().f + 75;
    if (pass) score.passed++;
    if (perfect) score.perfect++;
    score.streak = pass ? score.streak + 1 : 0;
  }
  function advance(input: Input) {
    const f = view().f + 1;
    if (f >= restart) {
      score.round++;
      round = start();
      restart = Infinity;
      pressed = 0;
      result = timing = done = "";
      return;
    }
    const { duel, goal, contact, windup, heavy } = round;
    if (round.guide) {
      const cmd = result ? neutral : round.guide.read(view(), input, finish);
      duel.step(side === 0 ? [cmd, neutral] : [neutral, cmd]);
      if (!result) round.guide.check(view(), finish);
      return;
    }
    const ai = { ...neutral, lock: true },
      user = { ...neutral, lock: true };
    if (basics) {
      if (!result) {
        user.light = input.light;
        user.heavy = input.heavy;
      }
    } else {
      if (f === contact - windup) {
        ai.heavy = heavy;
        ai.light = !heavy;
      }
      if (
        !pressed &&
        (input.dodge || input.block) &&
        f <= contact + 18 &&
        (!result || result === "Chưa bấm")
      ) {
        pressed = f;
        user.dodge = input.dodge;
        user.block = !input.dodge && input.block;
        if (user.dodge) user.x = -1;
        timing =
          (f > contact ? "Muộn " : "Sớm ") +
          Math.round((Math.abs(contact - f) * 1000) / 60) +
          " ms";
        if (f === contact) timing = "Đúng lúc chạm";
        if (f > contact) result = "Quá muộn";
        else if (user.dodge !== (goal === "dodge")) finish("Nhầm nút");
      }
    }
    duel.step(side === 0 ? [user, ai] : [ai, user]);
    if (result) return;
    const { p, strikes, feedback, chainEnd, impact } = view();
    if (basics) {
      if (p.combo && !goal.startsWith(p.combo)) finish("Sai chuỗi · thử lại");
      else if (
        strikes.some((h) => h.basic && h.lastHit && h.impact === f && h.spent)
      ) {
        if (impact?.target !== 1 - side) {
          finish("Đánh hụt");
          return;
        }
        done = p.combo;
        if (done === goal) finish("Đúng đòn", true);
      } else if (done && f >= chainEnd && p.combo === done)
        finish("Nối đòn sớm hơn");
    } else if (f === contact) {
      const perfect = p.perfectAt === f || feedback === "PERFECT PARRY";
      const regular = feedback === "Né thường" || feedback === "Đỡ thường";
      if (perfect) finish("Hoàn hảo", true, true);
      else if (regular) finish(feedback, true);
      else finish(pressed ? "Quá sớm" : "Chưa bấm");
    }
  }
  return {
    lesson,
    view,
    advance,
    score,
    feedback: () => ({
      guide: round.guide?.progress(view()),
      goal: round.goal,
      windup: round.windup,
      contact: round.contact,
      result,
      timing,
      done,
    }),
  };
}
