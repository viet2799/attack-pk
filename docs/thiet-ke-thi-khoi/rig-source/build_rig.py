"""Assemble approved transparent cutout sheets into a Spine 4.2 import and Unity rig recipe."""
import argparse
from collections import deque
import json
import math
from pathlib import Path
from PIL import Image


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def keep_main_cutout(cell):
    """Discard isolated pixels from neighbouring cells while retaining the antialiased edge."""
    alpha = cell.getchannel("A")
    width, height = cell.size
    raw = alpha.tobytes()
    remaining = bytearray(1 if value >= 24 else 0 for value in raw)
    largest = []
    for start in range(len(remaining)):
        if not remaining[start]:
            continue
        remaining[start] = 0
        queue = deque([start])
        component = []
        while queue:
            point = queue.popleft()
            component.append(point)
            x = point % width
            neighbors = (
                point-1 if x else -1,
                point+1 if x+1 < width else -1,
                point-width, point+width,
            )
            for neighbor in neighbors:
                if 0 <= neighbor < len(remaining) and remaining[neighbor]:
                    remaining[neighbor] = 0
                    queue.append(neighbor)
        if len(component) > len(largest):
            largest = component
    mask = bytearray(len(raw))
    for point in largest:
        x, y = point % width, point // width
        for row in range(max(0, y-1), min(height, y+2)):
            for col in range(max(0, x-1), min(width, x+2)):
                index = row*width+col
                mask[index] = raw[index]
    cell.putalpha(Image.frombytes("L", cell.size, bytes(mask)))
    return cell


def cut_sheet(path, names, output, columns=3, rows=3):
    source = Image.open(path).convert("RGBA")
    layers = {}
    for i, name in enumerate(names):
        col, row = i % columns, i // columns
        box = (col * source.width // columns, row * source.height // rows,
               (col + 1) * source.width // columns, (row + 1) * source.height // rows)
        cell = keep_main_cutout(source.crop(box))
        bound = cell.getchannel("A").point(lambda a: 255 if a >= 24 else 0).getbbox()
        if not bound:
            raise ValueError(f"No drawing in {name}")
        cell = cell.crop(bound)
        cell.save(output / f"{name}.png")
        layers[name] = cell
    return layers


class Rig:
    def __init__(self, images):
        self.images = images
        self.bones = []
        self.positions = {}
        self.slots = []

    def bone(self, name, parent, x, y):
        px, py = self.positions.get(parent, (0, 0))
        self.positions[name] = (x, y)
        self.bones.append(dict(name=name, parent=parent, x=x-px, y=y-py))

    def fit(self, image, bone, anchor, end, target, order):
        """Align two cutout landmarks with the bone pivot and the intended rest pose."""
        w, h = self.images[image].size
        ax, ay = (anchor[0] * w, -anchor[1] * h)
        vx, vy = (end[0] * w - ax, -end[1] * h - ay)
        tx, ty = target
        scale = math.hypot(tx, ty) / math.hypot(vx, vy)
        angle = math.atan2(ty, tx) - math.atan2(vy, vx)
        cx, cy = (w / 2 - ax) * scale, (-h / 2 - ay) * scale
        c, s = math.cos(angle), math.sin(angle)
        self.slots.append(dict(name=image, bone=bone, x=round(cx*c-cy*s, 3),
                               y=round(cx*s+cy*c, 3), rotation=round(math.degrees(angle), 3),
                               width=w*scale, height=h*scale, order=order))


def setup(images):
    rig = Rig(images)
    for name, parent, x, y in [
        ("root", "", 0, 0), ("hips", "root", 0, 478), ("chest", "hips", 17, 524),
        ("head", "chest", 38, 753), ("hair", "head", 21, 864),
        ("robe_back", "hips", 4, 507), ("robe_front", "hips", 7, 511),
        ("thigh_R", "hips", -41, 459), ("shin_R", "thigh_R", -96, 203),
        ("thigh_L", "hips", 56, 461), ("shin_L", "thigh_L", 99, 224),
        ("upper_R", "chest", -58, 702), ("lower_R", "upper_R", -131, 554),
        ("hand_R", "lower_R", -208, 420), ("sai_R", "hand_R", -229, 388),
        ("upper_L", "chest", 100, 691), ("lower_L", "upper_L", 141, 549),
        ("hand_L", "lower_L", 201, 420), ("sai_L", "hand_L", 214, 391),
    ]:
        rig.bone(name, parent, x, y)
    for args in [
        ("hair", "hair", (.86,.16), (.11,.88), (-178,-209), 0),
        ("robe_back", "robe_back", (.65,.07), (.17,.90), (-152,-370), 1),
        ("shin_L", "shin_L", (.23,.12), (.77,.90), (42,-176), 2),
        ("thigh_L", "thigh_L", (.42,.10), (.56,.91), (40,-240), 3),
        ("shin_R", "shin_R", (.76,.11), (.20,.91), (-45,-204), 4),
        ("thigh_R", "thigh_R", (.58,.16), (.53,.92), (-53,-249), 5),
        ("upper_L", "upper_L", (.46,.19), (.67,.89), (41,-146), 6),
        ("lower_L", "lower_L", (.27,.09), (.78,.90), (60,-136), 7),
        ("sai_L", "sai_L", (.5,.88), (.5,.04), (-95,203), 8),
        ("hand_L", "hand_L", (.66,.88), (.47,.34), (16,-31), 9),
        ("robe_front", "robe_front", (.79,.09), (.15,.90), (-156,-368), 10),
        ("body", "chest", (.59,.85), (.54,.12), (8,212), 11),
        ("upper_R", "upper_R", (.60,.19), (.44,.89), (-73,-154), 12),
        ("lower_R", "lower_R", (.70,.11), (.29,.89), (-77,-139), 13),
        ("sai_R", "sai_R", (.5,.88), (.5,.04), (-127,-205), 14),
        ("hand_R", "hand_R", (.26,.86), (.70,.35), (-22,-32), 15),
        ("head", "head", (.51,.94), (.57,.10), (17,165), 16),
    ]:
        rig.fit(*args)
    for args in [
        ("seam_R", "lower_R", (.50,.54), (.93,.19), (23,-10), 17),
        ("seam_L", "lower_L", (.51,.55), (.92,.83), (20,9), 18),
    ]:
        if args[0] in images:
            rig.fit(*args)
    return rig


def clip(name, times, values, events=(), loop=False):
    tracks = []
    for bone, rows in values.items():
        assert len(rows) == len(times), (name, bone)
        keys = []
        for time, row in zip(times, rows):
            x, y, angle = row if isinstance(row, tuple) else (0, 0, row)
            keys.append(dict(time=time, x=x, y=y, angle=angle))
        tracks.append(dict(bone=bone, keys=keys))
    return dict(name=name, loop=loop, tracks=tracks,
                events=[dict(time=t, name=e) for t, e in events])


def animations():
    return [
        clip("idle", [0,.45,.95,1.45,1.9], {
            "hips":[0,(0,4,1),(1,0,0),(-1,3,-1),0],
            "head":[0,1,0,-2,0], "hair":[0,-3,0,4,0],
            "robe_front":[0,2,-1,-2,0], "lower_L":[0,-2,1,2,0],
            "lower_R":[0,1,-1,-2,0]}, loop=True),
        clip("walk", [0,.21,.42,.63,.84], {
            "hips":[(0,-17,-1),(0,-4,1),(0,-17,1),(0,-4,-1),(0,-17,-1)],
            "thigh_R":[-13,7,15,-1,-13], "shin_R":[9,-14,-6,2,9],
            "thigh_L":[15,-1,-13,7,15], "shin_L":[-6,2,9,-14,-6],
            "upper_R":[7,2,-7,-2,7], "upper_L":[-7,-2,7,2,-7],
            "robe_front":[3,-3,-4,3,3], "hair":[-3,2,3,-2,-3]},
            [(0.06,"footstep"),(.48,"footstep")], True),
        clip("dash", [0,.07,.15,.24,.32], {
            "hips":[0,(0,-75,-15),(26,-92,-23),(12,-55,-10),0],
            "chest":[0,-8,-12,-7,0],"head":[0,6,10,4,0],
            "thigh_R":[0,16,26,15,0],"shin_R":[0,-28,-29,-17,0],
            "thigh_L":[0,-20,-32,-15,0],"shin_L":[0,40,60,27,0],
            "upper_L":[0,25,36,20,0],"upper_R":[0,30,41,20,0],
            "hair":[0,-11,-25,-18,0],"robe_back":[0,-10,-29,-14,0]},
            [(.11,"vfx"),(.32,"recover")]),
        clip("huyet_tram", [0,.13,.21,.34,.49], {
            "hips":[0,(-18,-26,4),(57,-42,-8),(22,-22,-3),0],
            "chest":[0,12,-19,-8,0], "head":[0,-7,12,5,0],
            "upper_R":[0,-46,98,60,0],"lower_R":[0,-42,19,31,0],
            "hand_R":[0,20,-25,-13,0],"upper_L":[0,13,-30,-15,0],
            "lower_L":[0,12,35,18,0],"sai_L":[0,0,-12,-6,0],
            "thigh_L":[0,-7,17,8,0],"thigh_R":[0,12,-18,-6,0],
            "hair":[0,6,-19,-10,0],"robe_front":[0,-5,21,12,0]},
            [(.20,"vfx"),(.22,"hit"),(.42,"recover")]),
        clip("song_nha", [0,.15,.24,.39,.56], {
            "hips":[0,(12,-30,-10),(-21,-41,8),(10,-25,4),0],
            "chest":[0,-12,16,5,0], "upper_R":[0,76,-25,-8,0],
            "lower_R":[0,35,-46,-17,0],"upper_L":[0,-79,24,13,0],
            "lower_L":[0,-37,48,20,0], "hand_R":[0,-18,22,7,0],
            "hand_L":[0,18,-23,-7,0], "hair":[0,-10,17,10,0],
            "robe_front":[0,-12,13,10,0]},
            [(.22,"vfx"),(.25,"hit"),(.48,"recover")]),
        clip("trung_don", [0,.06,.13,.29], {
            "hips":[0,(-38,-30,12),(-20,-17,7),0],
            "chest":[0,11,9,0],"head":[0,19,12,0],"upper_R":[0,-20,-8,0],
            "upper_L":[0,26,12,0],"hair":[0,0,-19,0]},
            [(.29,"recover")]),
        clip("run", [0,.14,.28,.42,.56], {
            "hips":[(0,-45,-8),(0,-18,-6),(0,-45,-8),(0,-18,-6),(0,-45,-8)],
            "chest":[-8,-6,-8,-6,-8], "head":[8,6,8,6,8],
            "thigh_R":[-33,15,34,-15,-33], "shin_R":[17,-35,-22,34,17],
            "thigh_L":[34,-15,-33,15,34], "shin_L":[-22,34,17,-35,-22],
            "upper_R":[14,5,-13,-6,14], "upper_L":[-13,-6,14,5,-13],
            "hair":[-8,-16,-10,-16,-8], "robe_front":[-6,8,-5,8,-6]},
            [(.04,"footstep"),(.32,"footstep")], True),
        clip("turn", [0,.09,.18,.28], {
            "hips":[0,(-12,-13,8),(-9,-10,-7),0], "head":[0,13,-9,0],
            "chest":[0,11,-12,0], "hair":[0,2,11,0],
            "thigh_R":[0,-7,6,0], "thigh_L":[0,4,-5,0]},
            [(.15,"footstep"),(.28,"recover")]),
        clip("luan_thi", [0,.16,.31,.45,.69], {
            "hips":[0,(-23,-46,14),(27,-37,-26),(52,-24,17),0],
            "chest":[0,23,-34,19,0], "head":[0,-12,15,-14,0],
            "upper_R":[0,-54,127,78,0], "lower_R":[0,-27,10,38,0],
            "upper_L":[0,68,-55,-85,0], "lower_L":[0,34,-16,-23,0],
            "thigh_R":[0,-13,31,-14,0], "thigh_L":[0,22,-18,11,0],
            "hair":[0,11,-28,22,0], "robe_front":[0,18,-27,25,0]},
            [(.26,"vfx"),(.33,"hit"),(.58,"recover")]),
        clip("don_nang", [0,.29,.45,.62,.9], {
            "hips":[0,(-31,-53,12),(72,-64,-17),(37,-35,-9),0],
            "chest":[0,22,-25,-15,0], "upper_R":[0,-104,113,54,0],
            "lower_R":[0,-30,23,20,0], "upper_L":[0,-11,-46,-25,0],
            "thigh_R":[0,-6,25,12,0], "thigh_L":[0,-11,-18,-13,0],
            "hair":[0,6,-32,-11,0],"robe_front":[0,-5,25,12,0]},
            [(.43,"vfx"),(.47,"hit"),(.76,"recover")]),
        clip("dot_kich", [0,.1,.2,.33,.48], {
            "hips":[0,(0,-68,-14),(108,-74,-20),(40,-38,-7),0],
            "chest":[0,-13,-22,-10,0], "upper_R":[0,-13,101,62,0],
            "lower_R":[0,-32,30,23,0], "upper_L":[0,19,-29,-12,0],
            "thigh_R":[0,16,28,12,0], "thigh_L":[0,-23,-33,-16,0],
            "shin_L":[0,23,57,20,0], "hair":[0,-6,-28,-15,0]},
            [(.11,"vfx"),(.22,"hit"),(.41,"recover")]),
        clip("an_chi", [0,.25,.43,.64,1], {
            "hips":[0,(0,-18,4),(0,20,-7),(-2,-14,3),0],
            "chest":[0,11,7,-7,0], "head":[0,5,22,9,0],
            "upper_L":[0,-44,-118,-44,0], "lower_L":[0,-56,18,-17,0],
            "upper_R":[0,18,37,19,0], "lower_R":[0,27,55,20,0],
            "hair":[0,3,-33,4,0], "robe_back":[0,3,28,10,0]},
            [(.40,"vfx"),(.60,"hit"),(.85,"recover")]),
        clip("thi_khoi_loan_vu", [0,.31,.57,.76,1.04,1.27,1.72,2.06], {
            "hips":[0,(0,-74,9),(-16,80,-17),(25,107,16),(-31,48,-25),(12,-71,8),(0,-22,4),0],
            "chest":[0,12,-24,25,-29,16,4,0],
            "head":[0,-12,13,-8,14,-11,-3,0],
            "upper_R":[0,-67,119,56,-101,58,21,0], "upper_L":[0,65,-117,-51,102,-63,-23,0],
            "lower_R":[0,-27,25,-15,48,34,15,0], "lower_L":[0,34,-24,14,-44,-27,-9,0],
            "thigh_R":[0,-13,-21,24,-17,22,5,0], "thigh_L":[0,24,27,-18,25,-12,-4,0],
            "hair":[0,2,-31,37,-42,27,12,0], "robe_front":[0,-14,51,-19,44,21,6,0]},
            [(.45,"vfx"),(.64,"hit"),(.88,"hit"),(1.12,"hit"),(1.47,"recover")]),
        clip("choang", [0,.12,.28,.43,.61], {
            "hips":[0,(-38,-33,18),(25,-82,-17),(-7,-37,8),0],
            "chest":[0,19,-27,14,0], "head":[0,18,-19,15,0],
            "upper_R":[0,-24,39,-12,0], "upper_L":[0,24,-33,10,0],
            "hair":[0,4,-25,26,0]}, [(.61,"recover")]),
        clip("guc", [0,.18,.44,.71,1.15], {
            "hips":[0,(-19,-49,19),(-95,-262,63),(-148,-407,82),(-148,-407,82)],
            "chest":[0,14,29,15,15], "head":[0,17,46,31,31],
            "upper_R":[0,26,-16,-62,-62], "upper_L":[0,-31,-43,-62,-62],
            "lower_R":[0,16,-17,-25,-25], "lower_L":[0,-25,34,43,43],
            "thigh_R":[0,-9,-38,-52,-52], "thigh_L":[0,13,40,31,31],
            "shin_R":[0,14,42,45,45], "shin_L":[0,12,-46,-48,-48],
            "hair":[0,-7,31,48,48],"robe_front":[0,-19,-25,-27,-27]},
            [(.67,"footstep")]),
        clip("dung_day", [0,.18,.51,.87,1.26], {
            "hips":[(-148,-407,82),(-133,-389,73),(-72,-249,44),(-15,-51,-11),0],
            "chest":[15,21,-15,16,0], "head":[31,33,17,-20,0],
            "upper_R":[-62,-46,-24,12,0], "upper_L":[-62,-69,-31,-12,0],
            "lower_R":[-25,-21,-13,8,0], "lower_L":[43,40,21,14,0],
            "thigh_R":[-52,-49,-19,-14,0], "thigh_L":[31,27,22,9,0],
            "shin_R":[45,43,28,18,0], "shin_L":[-48,-41,-27,-8,0],
            "hair":[48,49,30,17,0],"robe_front":[-27,-22,16,13,0]},
            [(.15,"vfx"),(1.2,"recover")]),
        clip("xuat_hien", [0,.14,.39,.58,.86], {
            "hips":[(0,63,-19),(0,101,-16),(0,26,11),(0,-48,4),0],
            "chest":[-9,-18,19,8,0], "head":[21,26,-14,-8,0],
            "upper_R":[-24,-33,11,6,0], "upper_L":[25,35,-11,-6,0],
            "thigh_R":[-9,-19,-23,13,0], "thigh_L":[8,18,19,-9,0],
            "hair":[-19,-42,13,26,0], "robe_front":[-16,-49,22,18,0]},
            [(.06,"vfx"),(.56,"footstep"),(.86,"recover")]),
    ]


def spine_data(rig, clips):
    bones = [{k:v for k,v in bone.items() if v or k == "name"} for bone in rig.bones]
    slots = []
    attachments = {}
    for part in sorted(rig.slots, key=lambda part: part["order"]):
        name = part["name"]
        slots.append(dict(name=name, bone=part["bone"], attachment=name))
        attachments[name] = {name: {k: round(part[k], 3) for k in
                                   ("x","y","rotation","width","height")}}
    anims = {}
    for anim in clips:
        timelines = {}
        for track in anim["tracks"]:
            keys = track["keys"]
            timelines[track["bone"]] = {
                "rotate": [dict(time=k["time"], value=k["angle"]) for k in keys],
                "translate": [dict(time=k["time"], x=k["x"], y=k["y"]) for k in keys],
            }
        anims[anim["name"]] = dict(bones=timelines, events=anim["events"])
    return dict(skeleton={"spine":"4.2.00","images":"./images/"}, bones=bones,
                slots=slots, skins=[dict(name="default", attachments=attachments)],
                events={k:{} for k in ("footstep","hit","vfx","recover")}, animations=anims)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("upper", type=Path)
    parser.add_argument("lower", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--details", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    directory = args.output / "images"
    directory.mkdir(exist_ok=True)
    upper = ("head","hair","body","upper_R","lower_R","hand_R","upper_L","lower_L","hand_L")
    lower = ("robe_front","robe_back","thigh_R","thigh_L","shin_R","shin_L","sai_R","sai_L","tassels")
    images = cut_sheet(args.upper, upper, directory)
    images.update(cut_sheet(args.lower, lower, directory))
    if args.details:
        images.update(cut_sheet(args.details, ("hand_R", "hand_L", "seam_R", "seam_L"), directory, 2, 2))
    rig = setup(images)
    clips = animations()
    write_json(args.output / "ThiKhoi.spine.json", spine_data(rig, clips))
    write_json(args.output / "ThiKhoi.rig.json", dict(bones=rig.bones, parts=rig.slots, clips=clips))
    print(f"{len(images)} cutouts, {len(rig.slots)} attachments, {len(rig.bones)} bones, {len(clips)} animations")


if __name__ == "__main__":
    main()
