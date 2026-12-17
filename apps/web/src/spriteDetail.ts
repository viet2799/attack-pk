// Scale2x operates on one frame at a time so neighboring poses cannot bleed in.
const width = 320,
  height = 240;
const frames = new Map<number, HTMLCanvasElement>();
let read: CanvasRenderingContext2D | undefined;
export function detailedFrame(
  sheet: HTMLImageElement,
  id: number,
  cell: number,
) {
  const key = id * 80 + cell;
  const cached = frames.get(key);
  if (cached) {
    frames.delete(key);
    frames.set(key, cached);
    return cached;
  }
  if (!read) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    read = canvas.getContext("2d", { willReadFrequently: true })!;
  }
  read.clearRect(0, 0, width, height);
  read.drawImage(
    sheet,
    (cell % 8) * width,
    Math.floor(cell / 8) * height,
    width,
    height,
    0,
    0,
    width,
    height,
  );
  const rgba = read.getImageData(0, 0, width, height).data;
  const src = new Uint32Array(rgba.buffer);
  // Reuse backing stores. 32 frames at 640 x 480 cost about 38 MiB.
  let canvas: HTMLCanvasElement;
  if (frames.size >= 32) {
    const first = frames.keys().next().value!;
    canvas = frames.get(first)!;
    frames.delete(first);
  } else {
    canvas = document.createElement("canvas");
    canvas.width = width * 2;
    canvas.height = height * 2;
  }
  const ctx = canvas.getContext("2d")!;
  const out = ctx.createImageData(width * 2, height * 2);
  const dst = new Uint32Array(out.data.buffer);
  const stride = width * 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x,
        k = y * 2 * stride + x * 2;
      const c = src[i],
        u = src[i - width] || 0,
        d = src[i + width] || 0,
        l = x ? src[i - 1] : 0,
        r = x < width - 1 ? src[i + 1] : 0;
      if (!(c | l | r | u | d)) continue;
      // One dark pixel around solid silhouettes. Ignore translucent spell particles.

      if (
        !c &&
        Math.max(
          rgba[(i - width) * 4 + 3] ?? 0,
          rgba[(i + width) * 4 + 3] ?? 0,
          x ? rgba[i * 4 - 1] : 0,
          x < width - 1 ? rgba[i * 4 + 7] : 0,
        ) > 170
      ) {
        for (const j of [k, k + 1, k + stride, k + stride + 1])
          out.data[j * 4 + 3] = 155;
        continue;
      }
      const corner = u !== d && l !== r;
      dst[k] = corner && l === u ? l : c;
      dst[k + 1] = corner && r === u ? r : c;
      dst[k + stride] = corner && l === d ? l : c;
      dst[k + stride + 1] = corner && r === d ? r : c;
    }
  }
  ctx.putImageData(out, 0, 0);
  frames.set(key, canvas);
  return canvas;
}
