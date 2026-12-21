import type { Input } from "@vd/shared-types";

export const launcher = "LLH";
export const airWindow = {
  launch: 19,
  chase: 29,
  light: 27,
  relay: 26,
  tag: 29,
};
export type AirStage = keyof typeof airWindow;
export const dashCancel = { window: 28, recovery: 4, distance: 75 };
export const aerialHits = {
  light: { delay: 24, power: 4, pose: 0 },
  heavy: { delay: 30, power: 6, pose: 2 },
  slam: { delay: 36, power: 16, pose: 2 },
} as const;
export type AirHit = keyof typeof aerialHits;

// Accept a single follow-up during windup. The caller advances the stage
// only when the preceding attack connected with the suspended target.
export function airInputs() {
  let key = "",
    request = -1;
  function clear() {
    key = "";
    request = -1;
  }
  function read(
    stage: AirStage,
    windup: AirHit | undefined,
    input: Input,
    ready: boolean,
  ) {
    if (windup) {
      if (windup === "light" && input.heavy) key = "H";
      if (windup === "heavy" && input.request >= 0) request = input.request;
      return;
    }
    if (stage === "relay") {
      if (input.request >= 0) request = input.request;
      if (ready && request >= 0) {
        const slot = request;
        request = -1;
        return slot;
      }
      return;
    }
    if (stage === "launch") return;
    const light = stage === "chase";
    if (light && input.light) key = "L";
    if (!light && input.heavy) key = "H";
    if (!ready || key !== (light ? "L" : "H")) return;
    key = "";
    return light
      ? ("light" as const)
      : stage === "tag"
        ? ("slam" as const)
        : ("heavy" as const);
  }
  return { clear, read };
}
