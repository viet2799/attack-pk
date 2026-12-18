import { createDuel, type Settings } from "@vd/battle-core";
import { styles, defaultTeams } from "@vd/game-data";
import { neutral, type Input } from "@vd/shared-types";

export const airLessons = ["recovery", "clash"] as const;
export type AirLesson = (typeof airLessons)[number];

export function createAirDrill(
  lesson: AirLesson,
  settings: Settings,
  side = 0,
  teams = defaultTeams,
  random = Math.random,
) {
  const score = { round: 1, perfect: 0, clashes: 0, streak: 0 };
  const moves = styles[teams[1 - side][0]].moves;
  const roll = (low: number, high: number) =>
    low + Math.floor(random() * (high - low + 1));
  function rhythm() {
    // Ground pauses stay inside the eight-tick combo continuation window.
    const first = roll(16, 36);
    const second = first + moves.L.ticks + roll(0, 5);
    const third = second + moves.LL.ticks + roll(0, 5);
    const chase = roll(4, 16);
    const swing = chase + roll(6, 21);
    const windup = roll(24, 42);
    return { first, second, third, chase, swing, windup };
  }
  let pace = rhythm();
  function start() {
    const duel = createDuel(
      {
        ...settings,
        immortal: true,
        fast: true,
        airDrill: { botSide: 1 - side, windup: pace.windup },
      },
      true,
      side,
      teams,
    );
    const { p, e } = duel.snapshot(side);
    const center = (p.x + e.x) / 2;
    p.x = center - 52;
    e.x = center + 52;
    p.face = 0;
    e.face = Math.PI;
    return duel;
  }
  let duel = start();
  const view = () => duel.snapshot(side);
  let contact = 0,
    restart = Infinity,
    result = "",
    timing = "",
    launched = 0;
  function advance(input: Input) {
    const before = view(),
      tick = before.f + 1;
    if (tick >= restart) {
      pace = rhythm();
      duel = start();
      score.round++;
      contact = launched = 0;
      restart = Infinity;
      timing = result = "";
      return;
    }
    const { first, second, third, chase, swing } = pace;
    const ai = { ...neutral, lock: true };
    ai.light = tick === first || tick === second;
    ai.heavy = tick === third;
    if (launched && tick === launched + chase) ai.dodge = true;
    if (launched && tick === launched + swing) ai.light = true;
    const counter = before.strikes.find((h) => h.air && !h.spent);
    if (lesson === "clash" && counter && counter.impact - tick === 3)
      ai.dodge = true;
    // Stage the opening consistently. Once airborne use the normal combat inputs.
    const player =
      before.p.air || before.p.liftEnd > before.f ? input : neutral;
    duel.step(side === 0 ? [player, ai] : [ai, player]);
    const { p, e, f, foeStrikes } = view();
    if (!launched && e.air === "launch") launched = f;
    if (!contact)
      contact = foeStrikes.find((h) => h.air && !h.spent)?.impact ?? 0;
    if (contact && f === contact) {
      const attempted = p.escapeAt >= p.liftAt;
      const lead = contact - p.escapeAt;
      timing = attempted
        ? lead === 0
          ? "Đúng lúc chạm"
          : "Trước va chạm " + Math.round((lead * 1000) / 60) + " ms"
        : "";
      if (p.recoveredAt === f) {
        result = "Hoàn hảo";
        score.perfect++;
        score.streak++;
      } else {
        score.streak = 0;
        result =
          p.escapedAt === f
            ? "Thoát thường"
            : attempted
              ? "Quá sớm"
              : "Chưa bấm";
      }
      restart = f + 70;
    }
    if (
      result === "Chưa bấm" &&
      input.dodge &&
      f > contact &&
      f - contact <= 18
    ) {
      result = "Quá muộn";
      timing = "Sau va chạm " + Math.round(((f - contact) * 1000) / 60) + " ms";
    }
    if (p.clashAt === f) {
      score.clashes++;
      result = "Air Clash";
      restart = f + 55;
    }
    // Never cut off a late counter or its landing.
    if (result && (p.air || e.air || p.liftEnd > f || e.liftEnd > f))
      restart = Math.max(restart, f + 24);
    // Recover even if a future moveset fails to connect.
    if (!contact && tick > third + 100) restart = tick + 1;
  }
  return {
    view,
    advance,
    score,
    lesson,
    feedback: () => ({
      contact,
      launched,
      result,
      timing,
      duration: pace.swing + pace.windup,
      windup: pace.windup,
    }),
  };
}
