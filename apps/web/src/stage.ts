import type { Animation } from "./fighters";
import { Application, Sprite, Texture } from "pixi.js";
type Paint = (
  ctx: CanvasRenderingContext2D,
  id: number,
  angle: number,
  step: number,
  time: number,
  flash: boolean,
  pose: Animation,
) => void;
export async function initStage(
  bg: HTMLCanvasElement,
  hud: HTMLCanvasElement,
  paint: Paint,
) {
  const app = new Application();
  try {
    await app.init({
      width: 1280,
      height: 720,
      autoStart: false,
      preference: "webgl",
      antialias: false,
    });
  } catch (error) {
    console.warn("Canvas fallback", error);
    return null;
  }
  hud.before(app.canvas);
  const floor = new Sprite(Texture.from(bg));
  floor.texture.source.scaleMode = "nearest";
  floor.scale.set(2);
  app.stage.addChild(floor);
  const actors = Array.from({ length: 2 }, () => {
    const sheet = document.createElement("canvas");
    sheet.width = 320;
    sheet.height = 240;
    const context = sheet.getContext("2d")!;
    const sprite = new Sprite(Texture.from(sheet));
    sprite.texture.source.scaleMode = "nearest";
    sprite.pivot.set(160, 170);
    app.stage.addChild(sprite);
    return { context, sprite };
  });
  let index = 0;
  return {
    begin(x: number, y: number) {
      index = 0;
      app.stage.position.set(x, y);
    },
    draw(
      id: number,
      x: number,
      y: number,
      angle: number,
      step: number,
      time: number,
      flash: boolean,
      lean: number,
      pose: Animation,
    ) {
      const { sprite, context } = actors[index++];
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      paint(context, id, angle, step, time, flash, pose);
      sprite.texture.source.update();
      sprite.position.set(x, y);
      sprite.rotation = lean;
    },
    finish() {
      app.render();
    },
  };
}
