import { spriteCell, type Animation } from "./fighters";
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
  scale = 1,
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
  floor.texture.source.scaleMode = bg.width === 640 ? "nearest" : "linear";
  floor.scale.set(1280 / bg.width);
  app.stage.addChild(floor);
  const actors = Array.from({ length: 2 }, () => {
    const sheet = document.createElement("canvas");
    sheet.width = 640;
    sheet.height = 480;
    const context = sheet.getContext("2d")!;
    const sprite = new Sprite(Texture.from(sheet));
    sprite.texture.source.scaleMode = scale === 1 ? "nearest" : "linear";
    sprite.scale.set(scale / 2);
    sprite.pivot.set(320, 340);
    context.scale(2, 2);
    app.stage.addChild(sprite);
    return { context, sprite, lastKey: -1 };
  });
  let index = 0;
  return {
    begin(x: number, y: number, zoom = 1) {
      app.stage.scale.set(zoom);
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
      custom?: (ctx: CanvasRenderingContext2D) => void,
    ) {
      const actor = actors[index++];
      const { sprite, context } = actor;
      // Taller monsters need more room above the foot anchor. Depth sorting
      // can assign this same texture to the player on the next frame.
      const lift = custom ? 40 : 0;
      sprite.pivot.y = (170 + lift) * 2;
      // Only the texture is cached. Movement and lean still update every refresh.
      const key =
        ((id * 96 + spriteCell(pose)) * 2 + Number(Math.cos(pose.angle) < 0)) *
          2 +
        Number(flash);
      const continuous =
        !!custom || pose.name === "die" || pose.name === "evade";
      if (continuous || key !== actor.lastKey) {
        actor.lastKey = continuous ? -1 : key;
        context.clearRect(0, 0, 320, 240);
        if (custom) {
          context.save();
          context.translate(0, lift);
          custom(context);
          context.restore();
        } else paint(context, id, angle, step, time, flash, pose);
        sprite.texture.source.update();
      }
      sprite.position.set(x, y);
      sprite.rotation = lean;
    },
    finish() {
      app.render();
    },
  };
}
