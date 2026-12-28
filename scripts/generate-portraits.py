#!/usr/bin/env python3
"""Retratos pixel art CC0 para los 27 miembros de las tres familias (32x32 -> 96x96)."""
import hashlib
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "assets", "portraits")
os.makedirs(OUT, exist_ok=True)

# (id, look, género de rasgos, familia)
PEOPLE = [
    ("tomas", "hat", "m", 0), ("lucia", "bandana", "f", 0), ("samuel", "glasses", "m", 0),
    ("elena", "bun", "f", 0), ("nicolas", "cap", "m", 0), ("rosa", "scarf", "f", 0),
    ("diego", "short", "m", 0), ("lua", "long", "f", 0), ("amara", "curly", "f", 0),
    ("valentina", "bun", "f", 1), ("efrain", "glasses", "m", 1), ("camila", "redhead", "f", 1),
    ("hector", "hat", "m", 1), ("teresa", "scarf", "f", 1), ("oscar", "cap", "m", 1),
    ("ines", "long", "f", 1), ("mateo", "short", "m", 1), ("clara", "curly", "f", 1),
    ("aurora", "bun", "f", 2), ("anibal", "glasses2", "m", 2), ("beatriz", "redhead", "f", 2),
    ("rafael", "hat", "m", 2), ("sofia", "short", "f", 2), ("gabriel", "glasses2", "m", 2),
    ("mariana", "long", "f", 2), ("joaquin", "short", "m", 2), ("valeria", "curly", "f", 2),
]

SKIN = [(250, 207, 166), (240, 187, 140), (221, 158, 114), (190, 124, 86), (154, 98, 68)]
HAIR = [(38, 27, 38), (66, 42, 35), (98, 62, 40), (140, 96, 58), (218, 210, 200), (190, 86, 54), (70, 45, 62)]
CLOTH = [
    [(198, 84, 66), (244, 214, 150), (54, 130, 132), (226, 160, 72)],
    [(178, 72, 62), (232, 190, 92), (60, 118, 140), (212, 146, 74)],
    [(108, 82, 154), (55, 108, 130), (198, 172, 96), (180, 72, 86)],
]
BG = [(49, 102, 108), (126, 74, 54), (74, 66, 112)]


def h(id_, lo, hi):
    return int(hashlib.sha1(id_.encode()).hexdigest()[:8], 16) % (hi - lo + 1) + lo


def draw_person(id_, look, g, fam):
    S = 32
    im = Image.new("RGB", (S, S), BG[fam])
    d = ImageDraw.Draw(im)
    # fondo con bandas y trama
    b = BG[fam]
    for y in range(S):
        f = 1.18 - (y / S) * 0.34
        d.line([(0, y), (S, y)], fill=tuple(min(255, int(c * f)) for c in b))
    for k in range(0, S, 4):
        d.line([(k, 0), (k - 14, S)], fill=tuple(max(0, int(c * 0.88)) for c in b))

    skin = SKIN[h(id_, 0, len(SKIN) - 1)]
    hair = HAIR[h(id_ + "h", 0, 4 if g == "m" else 3)]
    if look == "redhead":
        hair = HAIR[5]
    if look == "glasses2":
        hair = HAIR[4]
    cloth = CLOTH[fam][h(id_ + "c", 0, 3)]
    dark = tuple(int(c * 0.55) for c in skin)
    light = tuple(min(255, int(c * 1.12)) for c in skin)
    hi = tuple(min(255, int(c * 1.25)) for c in hair)

    # hombros y ropa
    d.rectangle([5, 27, 26, 31], fill=cloth)
    d.rectangle([8, 25, 23, 28], fill=cloth)
    d.rectangle([14, 26, 18, 31], fill=tuple(min(255, int(c * 1.18)) for c in cloth))
    d.line([(5, 27), (8, 25)], fill=tuple(int(c * 0.65) for c in cloth), width=1)
    if fam == 2:
        d.rectangle([13, 28, 18, 29], fill=(240, 226, 180))
        d.point((16, 29), fill=(198, 152, 64))
    # cuello
    d.rectangle([13, 22, 18, 26], fill=dark)
    d.rectangle([14, 22, 17, 25], fill=skin)
    # cabeza
    d.ellipse([8, 6, 23, 24], fill=dark)
    d.ellipse([9, 7, 22, 23], fill=skin)
    d.ellipse([9, 8, 21, 19], fill=light)
    # orejas
    d.rectangle([7, 14, 8, 18], fill=skin)
    d.rectangle([23, 14, 24, 18], fill=skin)
    d.point((8, 17), fill=dark)
    d.point((23, 17), fill=dark)

    # peinados / tocados
    if look in ("short", "glasses", "glasses2"):
        d.chord([7, 4, 24, 19], 180, 360, fill=hair)
        d.pieslice([7, 4, 24, 22], 180, 300, fill=hair)
        d.rectangle([8, 10, 10, 15], fill=hair)
        d.rectangle([22, 10, 23, 14], fill=hair)
        d.line([(11, 8), (17, 6), (21, 9)], fill=hi, width=1)
    elif look in ("long", "redhead", "curly"):
        d.chord([6, 3, 25, 21], 180, 360, fill=hair)
        if look == "curly":
            for cx, cy in [(8, 8), (11, 5), (15, 4), (19, 5), (22, 8), (24, 11), (7, 12), (24, 15), (6, 16), (25, 18)]:
                d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=hair)
            d.ellipse([14, 3, 18, 6], fill=hi)
        else:
            d.rectangle([6, 12, 9, 25], fill=hair)
            d.rectangle([22, 12, 25, 25], fill=hair)
            d.rectangle([7, 23, 10, 27], fill=hair)
            d.rectangle([22, 23, 24, 27], fill=hair)
            d.line([(10, 8), (16, 5), (21, 8)], fill=hi, width=1)
    elif look == "bun":
        d.chord([7, 4, 24, 20], 180, 360, fill=hair)
        d.ellipse([13, 1, 19, 7], fill=hair)
        d.ellipse([15, 2, 17, 4], fill=hi)
        d.rectangle([8, 10, 9, 14], fill=hair)
    elif look == "bandana":
        d.chord([6, 4, 25, 20], 180, 360, fill=(214, 68, 62))
        d.rectangle([7, 11, 24, 14], fill=(190, 52, 52))
        d.line([(9, 9), (16, 7), (22, 9)], fill=(250, 132, 102), width=1)
        d.rectangle([23, 12, 27, 15], fill=(190, 52, 52))
        d.rectangle([25, 15, 28, 18], fill=(214, 68, 62))
        d.rectangle([7, 14, 9, 20], fill=hair)
        d.point((8, 18), fill=(244, 206, 92))
    elif look == "scarf":
        d.chord([6, 4, 25, 21], 180, 360, fill=(56, 132, 126))
        d.rectangle([7, 11, 24, 14], fill=(40, 104, 102))
        d.line([(9, 9), (16, 7), (22, 9)], fill=(120, 200, 184), width=1)
        d.rectangle([6, 14, 9, 23], fill=(56, 132, 126))
        d.rectangle([22, 14, 25, 23], fill=(40, 104, 102))
    elif look == "hat":
        straw = (228, 192, 110)
        d.chord([7, 5, 24, 20], 180, 360, fill=hair)
        d.pieslice([8, 2, 23, 11], 180, 360, fill=straw)
        d.rectangle([5, 9, 26, 10], fill=straw)
        d.rectangle([8, 8, 23, 9], fill=(150, 40, 40))
        d.line([(11, 5), (17, 3), (21, 5)], fill=(250, 226, 152), width=1)
        d.rectangle([8, 12, 9, 15], fill=hair)
    elif look == "cap":
        cap = (64, 80, 104)
        d.chord([7, 5, 24, 20], 180, 360, fill=hair)
        d.chord([7, 4, 24, 16], 180, 360, fill=cap)
        d.rectangle([18, 9, 26, 11], fill=tuple(int(c * 0.8) for c in cap))
        d.line([(10, 7), (16, 6), (21, 8)], fill=(120, 142, 170), width=1)

    # ojos, cejas, nariz, boca
    eye_y = 15 if look not in ("hat", "cap") else 16
    d.rectangle([11, eye_y - 2, 14, eye_y - 2], fill=tuple(int(c * 0.5) for c in hair))
    d.rectangle([18, eye_y - 2, 21, eye_y - 2], fill=tuple(int(c * 0.5) for c in hair))
    for ex in (11, 18):
        d.rectangle([ex, eye_y, ex + 2, eye_y + 1], fill=(42, 28, 34))
        if look == "glasses2":
            d.rectangle([ex, eye_y, ex + 2, eye_y + 1], fill=(64, 44, 40))
        d.point((ex, eye_y), fill=(255, 250, 236))
    if look in ("glasses", "glasses2"):
        frame = (52, 44, 58)
        d.rectangle([10, eye_y - 1, 14, eye_y + 2], outline=frame)
        d.rectangle([17, eye_y - 1, 21, eye_y + 2], outline=frame)
        d.line([(14, eye_y + 1), (17, eye_y + 1)], fill=frame)
        d.point((25, eye_y), fill=frame)
    d.rectangle([15, 17, 16, 19], fill=dark)
    d.point((16, 19), fill=tuple(int(c * 0.8) for c in skin))
    if g == "f":
        d.line([(14, 21), (16, 22), (18, 21)], fill=(146, 58, 66))
        d.point((13, 19), fill=(236, 136, 128))
        d.point((19, 19), fill=(236, 136, 128))
        d.point((8, 18), fill=(244, 206, 92))
    else:
        d.line([(14, 21), (17, 21)], fill=(104, 56, 48))
        if look == "glasses2" or h(id_ + "b", 0, 2) == 0:
            d.rectangle([13, 20, 18, 21], fill=hair)
            d.line([(13, 22), (18, 22)], fill=(104, 56, 48))
    if look == "bandana" and g == "f":
        pass
    # luz de borde
    d.point((9, 9), fill=(255, 240, 214))
    d.point((10, 8), fill=(255, 240, 214))
    return im.resize((96, 96), Image.Resampling.NEAREST)


for id_, look, g, fam in PEOPLE:
    draw_person(id_, look, g, fam).save(os.path.join(OUT, f"{id_}.png"))
print(f"Retratos generados: {len(PEOPLE)} en {OUT}")
