"""Render a small review GIF by posing the same cutouts and keyframes used by Unity."""
import argparse
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw


def interpolate(keys, time):
    a, b = keys[0], keys[-1]
    for left, right in zip(keys, keys[1:]):
        if left["time"] <= time <= right["time"]:
            a, b = left, right
            break
    fraction = (time-a["time"]) / (b["time"]-a["time"]) if a != b else 0
    return tuple(a[key] + (b[key]-a[key])*fraction for key in ("x", "y", "angle"))


def rotate(x, y, degrees):
    angle = math.radians(degrees)
    c, s = math.cos(angle), math.sin(angle)
    return x*c-y*s, x*s+y*c


def render(recipe, parts, clip, time, number):
    tracks = {track["bone"]: track["keys"] for track in clip["tracks"]}
    positions = {"": (0, 0, 0)}
    for bone in recipe["bones"]:
        ox, oy, angle = interpolate(tracks[bone["name"]], time) if bone["name"] in tracks else (0, 0, 0)
        px, py, parent_angle = positions[bone["parent"]]
        x, y = rotate(bone["x"]+ox, bone["y"]+oy, parent_angle)
        positions[bone["name"]] = x+px, y+py, parent_angle+angle

    frame = Image.new("RGBA", (560, 600), "#353e41")
    draw = ImageDraw.Draw(frame)
    draw.line((32, 564, 528, 564), fill="#475357")
    draw.text((28, 573), f"THI KHOI   /   {number}   {clip['name'].upper()}", fill="#dce5e3")
    for part, sprite in parts:
        x, y, bone_angle = positions[part["bone"]]
        dx, dy = rotate(part["x"], part["y"], bone_angle)
        sprite = sprite.rotate(part["rotation"]+bone_angle, expand=True, resample=Image.Resampling.BICUBIC)
        frame.alpha_composite(sprite, (round(280+(x+dx)*.55-sprite.width/2),
                                       round(562-(y+dy)*.55-sprite.height/2)))
    return frame.convert("RGB")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("rig", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    recipe = json.loads((args.rig / "ThiKhoi.rig.json").read_text())
    parts = [(part, Image.open(args.rig / "images" / f"{part['name']}.png").convert("RGBA")
              .resize((round(part["width"]*.55), round(part["height"]*.55)), Image.Resampling.LANCZOS))
             for part in sorted(recipe["parts"], key=lambda part: part["order"])]
    frames, durations = [], []
    for i, clip in enumerate(recipe["clips"], 1):
        duration = max(track["keys"][-1]["time"] for track in clip["tracks"])
        step = max(3, round(duration * 16))
        sequence = [render(recipe, parts, clip, duration*j/step, i) for j in range(step+1)]
        frames.extend(sequence)
        durations.extend([60]*step + [420])
    frames[0].save(args.output, save_all=True, append_images=frames[1:],
                   duration=durations, loop=0, optimize=True)


if __name__ == "__main__":
    main()
