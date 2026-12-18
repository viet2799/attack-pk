import React from "react";
import { legendAt, names } from "@vd/game-data";

const portrait = (id: number) => "/fighters/vs/" + legendAt(id).asset + ".webp";
export function Portrait({
  id,
  decorative = false,
}: {
  id: number;
  decorative?: boolean;
}) {
  return (
    <img
      draggable={false}
      alt={decorative ? "" : names[id]}
      src={portrait(id)}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith("-face.webp"))
          img.src = "/fighters/legends/" + legendAt(id).asset + "-face.webp";
      }}
    />
  );
}

// Keep small, pre-scaled copies for the HUD. A missing portrait falls back to the idle sprite.
const avatars = new Map<number, HTMLCanvasElement>();
export async function loadAvatars(ids: number[]) {
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      if (avatars.has(id)) return;
      const img = new Image();
      img.src = portrait(id);
      try {
        await img.decode();
      } catch {
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 64;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, 64, 64);
      avatars.set(id, canvas);
    }),
  );
}
export function drawAvatar(
  ctx: CanvasRenderingContext2D,
  id: number,
  x: number,
  flipped: boolean,
) {
  const img = avatars.get(id);
  if (!img) return false;
  ctx.save();
  ctx.translate(x, 55);
  if (flipped) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, -32, -32);
  ctx.restore();
  return true;
}
