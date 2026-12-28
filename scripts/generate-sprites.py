#!/usr/bin/env python3
"""
Generador reproducible de pixel art para «Escudo del Caribe» (HD-2D).

Todos los sprites, retratos e iconos producidos por este script son obra original
de este proyecto y se dedican al dominio público bajo licencia CC0 1.0 Universal
(https://creativecommons.org/publicdomain/zero/1.0/). Texto legal completo en
public/assets/LICENSE-CC0.txt.

Uso: python3 scripts/generate-sprites.py  (o `npm run sprites`)
Dependencia: Pillow (pip install pillow).
Salida: public/assets/sprites/*.png, manifest.json, public/assets/icons/*.png,
        public/favicon.png. Incluye verificación estricta de márgenes por frame.
"""

import json
import math
import os
import random
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR_DIR = os.path.join(ROOT, "public", "assets", "sprites")
ICON_DIR = os.path.join(ROOT, "public", "assets", "icons")
os.makedirs(SPR_DIR, exist_ok=True)
os.makedirs(ICON_DIR, exist_ok=True)

OUTLINE = (23, 17, 33, 255)

PAL = {
    "skin": [(255, 224, 188, 255), (242, 185, 140, 255), (216, 141, 100, 255), (173, 99, 72, 255)],
    "skin_dark": [(236, 178, 132, 255), (198, 132, 90, 255), (158, 95, 63, 255), (114, 66, 48, 255)],
    "hair": [(126, 86, 112, 255), (78, 50, 72, 255), (43, 28, 44, 255), (26, 18, 30, 255)],
    "hair_brown": [(164, 108, 66, 255), (118, 72, 44, 255), (78, 46, 30, 255), (46, 28, 22, 255)],
    "bandana": [(255, 222, 112, 255), (244, 182, 63, 255), (198, 128, 34, 255), (136, 82, 24, 255)],
    "scarf": [(255, 128, 104, 255), (239, 91, 71, 255), (186, 54, 48, 255), (122, 34, 36, 255)],
    "shirt": [(255, 251, 234, 255), (240, 232, 210, 255), (204, 191, 163, 255), (150, 138, 115, 255)],
    "teal": [(126, 232, 214, 255), (52, 184, 168, 255), (28, 128, 124, 255), (18, 78, 84, 255)],
    "pants": [(96, 122, 158, 255), (58, 76, 108, 255), (38, 49, 74, 255), (23, 29, 46, 255)],
    "boot": [(146, 96, 62, 255), (104, 63, 40, 255), (72, 42, 28, 255), (44, 25, 20, 255)],
    "gold": [(255, 236, 150, 255), (244, 192, 74, 255), (196, 128, 38, 255), (122, 70, 24, 255)],
    "copper": [(255, 206, 136, 255), (216, 142, 70, 255), (158, 88, 42, 255), (94, 50, 28, 255)],
    "steel": [(236, 250, 255, 255), (186, 214, 228, 255), (120, 150, 172, 255), (68, 88, 110, 255)],
    "brass": [(255, 222, 138, 255), (196, 146, 68, 255), (138, 94, 42, 255), (82, 54, 30, 255)],
    "verdigris": [(128, 206, 184, 255), (74, 152, 136, 255), (44, 102, 96, 255), (26, 60, 62, 255)],
    "violet": [(212, 166, 255, 255), (150, 96, 214, 255), (96, 56, 148, 255), (52, 30, 86, 255)],
    "brume": [(128, 164, 198, 255), (72, 98, 138, 255), (40, 54, 86, 255), (22, 28, 48, 255)],
    "paper": [(246, 234, 204, 255), (216, 198, 164, 255), (162, 142, 114, 255), (104, 90, 74, 255)],
    "salt": [(255, 255, 255, 255), (224, 246, 244, 255), (166, 214, 214, 255), (102, 152, 162, 255)],
    "straw": [(250, 226, 152, 255), (226, 192, 108, 255), (180, 140, 68, 255), (118, 86, 42, 255)],
}


def shaded_limb(d, x0, y0, x1, y1, w, pal):
    """Segmento corporal con volumen: sombra, tono medio y luz superior."""
    dx, dy = x1 - x0, y1 - y0
    length = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / length, dx / length
    if ny > 0:
        nx, ny = -nx, -ny
    off = w * 0.32
    d.line([(x0, y0), (x1, y1)], fill=pal[2], width=max(1, int(round(w))))
    d.line([(x0 - nx * off * 0.6, y0 - ny * off * 0.6), (x1 - nx * off * 0.6, y1 - ny * off * 0.6)],
           fill=pal[1], width=max(1, int(round(w * 0.55))))
    d.line([(x0 + nx * off, y0 + ny * off), (x1 + nx * off, y1 + ny * off)],
           fill=pal[0], width=1)


def ellipse_shaded(d, cx, cy, rx, ry, pal, light_from=(0.35, -1.0)):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=pal[2])
    d.ellipse([cx - rx * 0.88, cy - ry * 0.86, cx + rx * 0.82, cy + ry * 0.78], fill=pal[1])
    lx, ly = cx + rx * 0.25 * light_from[0] - rx * 0.08, cy - ry * 0.38
    d.ellipse([lx - rx * 0.46, ly - ry * 0.36, lx + rx * 0.46, ly + ry * 0.36], fill=pal[0])


def finish(img, rim=True):
    """Contorno uniforme de 1 px + luz de borde cálida en aristas superiores."""
    a = img.getchannel("A")
    dil = a.filter(ImageFilter.MaxFilter(3))
    ring = ImageChops.subtract(dil, a)
    base = Image.new("RGBA", img.size, (0, 0, 0, 0))
    base.paste(OUTLINE, (0, 0), ring)
    if rim:
        rim_img = Image.new("RGBA", img.size, (0, 0, 0, 0))
        rim_px = rim_img.load()
        px_a = a.load()
        w, h = img.size
        for y in range(1, h):
            for x in range(w):
                if px_a[x, y] > 240 and px_a[x, y - 1] == 0 and ((x + y) % 2 == 0):
                    rim_px[x, y] = (255, 232, 182, 235)
        base.alpha_composite(rim_img)
    base.alpha_composite(img)
    return base


def assert_no_border_touch(frame, label):
    """Garantiza margen transparente de al menos 1 px en los 4 bordes del frame."""
    w, h = frame.size
    px = frame.getchannel("A").load()
    touches = []
    for x in range(w):
        if px[x, 0] > 0 or px[x, h - 1] > 0:
            touches.append("vertical")
            break
    for y in range(h):
        if px[0, y] > 0 or px[w - 1, y] > 0:
            touches.append("horizontal")
            break
    if touches:
        raise AssertionError(f"Sprite recortado en borde ({', '.join(touches)}): {label}")


def draw_blade(d, hx, hy, ang_deg, length=14):
    a = math.radians(ang_deg)
    ux, uy = math.cos(a), math.sin(a)
    gx, gy = hx + ux * 2.2, hy + uy * 2.2
    d.line([(hx - ux * 3, hy - uy * 3), (gx, gy)], fill=PAL["copper"][2], width=2)
    nx, ny = -uy, ux
    d.line([(gx - nx * 3, gy - ny * 3), (gx + nx * 3, gy + ny * 3)], fill=PAL["gold"][1], width=2)
    lx, ly = hx - nx * 2.5 - ux * 1.2, hy - ny * 2.5 - uy * 1.2
    d.rectangle([lx - 1, ly - 1, lx + 1, ly + 2], fill=PAL["copper"][1])
    d.point((lx, ly), fill=(255, 244, 170, 255))
    tx, ty = hx + ux * length, hy + uy * length
    mx, my = hx + ux * length * 0.62 - nx * 1.4, hy + uy * length * 0.62 - ny * 1.4
    poly = [
        (gx - nx * 1.6, gy - ny * 1.6),
        (mx - nx * 1.8, my - ny * 1.8),
        (tx, ty),
        (mx + nx * 1.3, my + ny * 1.3),
        (gx + nx * 1.4, gy + ny * 1.4),
    ]
    d.polygon(poly, fill=PAL["steel"][1])
    d.line([(gx - nx * 1.1, gy - ny * 1.1), (mx - nx * 1.2, my - ny * 1.2), (tx, ty)],
           fill=PAL["steel"][0], width=1)
    d.line([(gx + nx * 1.2, gy + ny * 1.2), (mx + nx * 1.0, my + ny * 1.0)],
           fill=PAL["copper"][1], width=1)


def slash_arc(img, cx, cy, r_in, r_out, a0, a1, col=(126, 248, 232, 210), core=(255, 236, 150, 240)):
    fx = Image.new("RGBA", img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fx)
    steps = 20
    outer, inner, core_pts = [], [], []
    for i in range(steps + 1):
        t = i / steps
        a = math.radians(a0 + (a1 - a0) * t)
        taper = math.sin(math.pi * min(1.0, max(0.0, t))) ** 0.55
        r0 = r_in + (1 - taper) * (r_out - r_in) * 0.45
        outer.append((cx + math.cos(a) * r_out, cy + math.sin(a) * r_out))
        inner.append((cx + math.cos(a) * r0, cy + math.sin(a) * r0))
        core_pts.append((cx + math.cos(a) * (r_out - 1.4), cy + math.sin(a) * (r_out - 1.4)))
    fd.polygon(outer + inner[::-1], fill=col)
    fd.line(core_pts, fill=core, width=1)
    img.alpha_composite(fx)


def hero_roll_frame(direction, f, img, cx, hip_y):
    d = ImageDraw.Draw(img)
    cy = hip_y - 3
    # Estela corta contenida dentro del margen
    for i, ln in enumerate((6, 5, 4)):
        yy = cy - 5 + i * 4
        d.line([(max(3, cx - 15 - ln), yy), (cx - 14, yy)], fill=(150, 244, 232, 170 - i * 30), width=1)
    ellipse_shaded(d, cx, cy, 8.0, 7.5, PAL["pants"])
    ellipse_shaded(d, cx + 1.5, cy - 2.5, 6.0, 5.4, PAL["hair"])
    d.line([(cx - 4, cy - 6.5), (cx + 4.5, cy - 5.5)], fill=PAL["bandana"][1], width=2)
    d.line([(cx - 3, cy - 6.5), (cx + 3, cy - 6)], fill=PAL["bandana"][0], width=1)
    d.line([(cx - 4, cy - 5), (cx - 10, cy - 2)], fill=PAL["scarf"][1], width=2)
    d.arc([cx - 6.5, cy - 5, cx + 5.5, cy + 6.5], start=20 if f == 1 else 140,
          end=200 if f == 1 else 320, fill=PAL["shirt"][1], width=3)
    d.line([(cx + 2, cy + 4), (cx + 7, cy + 5.5)], fill=PAL["boot"][1], width=3)
    draw_blade(d, cx - 3, cy + 2, 205 if f == 1 else 18, 9)
    for k in range(6):
        a = k * math.tau / 6 + f * 0.9
        x, y = cx + math.cos(a) * 10.5, cy + math.sin(a) * 9.5
        d.point((x, y), fill=(140, 248, 234, 230))
    return finish(img)


def hero_frame(direction, anim, f, n):
    W = H = 56
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    t = (f / n) * math.tau
    bob = 0
    lean = 0
    stride = 0.0
    lift_l = 0.0
    lift_r = 0.0
    scarf_stream = 0.0
    blade_ang = 58.0
    blade_len = 13
    sword_hand = None
    off_hand = None
    body_twist = 0

    if anim == "idle":
        bob = -1 if f in (1, 2) else 0
        blade_ang = 62 + f * 2
    elif anim == "walk":
        stride = math.sin(t)
        bob = -int(round(abs(math.sin(t)) * 1.6))
        lift_l = max(0.0, math.sin(t)) * 3.0
        lift_r = max(0.0, -math.sin(t)) * 3.0
        scarf_stream = 1.5
        blade_ang = 58 + stride * 10
    elif anim == "run":
        stride = math.sin(t) * 1.45
        bob = -int(round(abs(math.sin(t)) * 2.4)) - 1
        lean = 2
        lift_l = max(0.0, math.sin(t)) * 4.2
        lift_r = max(0.0, -math.sin(t)) * 4.2
        scarf_stream = 4.0
        blade_ang = 52 + stride * 12
    elif anim == "dodge":
        if f == 0:
            bob = 3
            lean = 1
            blade_ang = 30
        elif f in (1, 2):
            return hero_roll_frame(direction, f, img, 28, 39)
        else:
            bob = 1
            lean = 2
            blade_ang = 44
            scarf_stream = 3
    elif anim in ("attack1", "attack2"):
        seq = [122, 95, 24, -20, -38] if anim == "attack1" else [-118, -78, -38, -10, 20]
        if direction == "up":
            seq = [-158, -132, -95, -58, -42] if anim == "attack1" else [-42, -12, 26, 56, 76]
        blade_ang = seq[min(f, len(seq) - 1)]
        lean = [-2, 1, 2, 2, 0][f] if direction != "up" else [1, -1, -2, -1, 0][f]
        body_twist = [-1, 1, 2, 1, 0][f]
        bob = [1, 0, -1, 0, 0][f]
    elif anim == "attack3":
        if f == 0:
            bob = 2
            blade_ang = 128
        elif f in (1, 2, 3):
            blade_ang = [212, 332, 452][f - 1]
            bob = -1
            scarf_stream = 4
        else:
            blade_ang = 515 if f == 4 else 545
            bob = 1 if f == 4 else 0
            scarf_stream = 3
    elif anim == "hurt":
        bob = -1 if f == 0 else 0
        lean = -2 if f == 0 else -1
        blade_ang = 100 + f * 20
        scarf_stream = -2

    foot_base = 47  # borde inferior del pie antes de outline (margen 8 px hasta 56)
    hip_y = 37 + bob
    cx = 28 + lean

    if direction == "down":
        lx_l, lx_r = cx - 3 - stride * 2.2, cx + 3 + stride * 2.2
        foot_y_l, foot_y_r = foot_base - lift_l * 0.8, foot_base - lift_r * 0.8
    elif direction == "side":
        lx_l, lx_r = cx - 3.2 - stride * 3.0, cx + 2.6 + stride * 3.0
        foot_y_l, foot_y_r = foot_base - lift_r * 0.85, foot_base - lift_l * 0.85
    else:
        lx_l, lx_r = cx - 3.4 + stride * 2.0, cx + 3.4 - stride * 2.0
        foot_y_l, foot_y_r = foot_base - lift_l * 0.8, foot_base - lift_r * 0.8

    for hx_l, fy in ((lx_l, foot_y_l), (lx_r, foot_y_r)):
        shaded_limb(d, cx + (-2 if hx_l < cx else 2), hip_y, hx_l, fy - 2, 3.2, PAL["pants"])
        d.rectangle([hx_l - 2, fy - 4, hx_l + 2, fy - 1], fill=PAL["boot"][1])
        d.line([(hx_l - 2, fy - 4), (hx_l + 2, fy - 4)], fill=PAL["boot"][0], width=1)
        d.rectangle([hx_l - 2, fy - 1, hx_l + 2, fy], fill=PAL["boot"][3])

    # Mochila de radio y antena (sin llegar al borde superior)
    pack_col = PAL["teal"]
    ant_tip = None
    if direction == "up":
        d.rounded_rectangle([cx - 6, hip_y - 12, cx + 6, hip_y - 2], radius=2, fill=pack_col[1])
        d.rectangle([cx - 4, hip_y - 10, cx + 4, hip_y - 7], fill=pack_col[2])
        d.rectangle([cx - 3, hip_y - 5, cx + 3, hip_y - 3], fill=PAL["copper"][1])
        d.line([(cx + 4, hip_y - 12), (cx + 5, hip_y - 19)], fill=PAL["copper"][1], width=1)
        ant_tip = (cx + 5, hip_y - 19)
    elif direction == "side":
        d.rounded_rectangle([cx - 9, hip_y - 11, cx - 3, hip_y - 2], radius=1, fill=pack_col[1])
        d.rectangle([cx - 8, hip_y - 9, cx - 4, hip_y - 7], fill=pack_col[2])
        ax1 = cx - 8 - min(2, int(scarf_stream * 0.4))
        d.line([(cx - 7, hip_y - 11), (ax1, hip_y - 19)], fill=PAL["copper"][1], width=1)
        ant_tip = (ax1, hip_y - 19)
    else:
        d.rectangle([cx - 8, hip_y - 10, cx - 5, hip_y - 4], fill=pack_col[2])
        d.rectangle([cx + 5, hip_y - 10, cx + 8, hip_y - 4], fill=pack_col[2])
        d.line([(cx - 7, hip_y - 10), (cx - 8, hip_y - 18)], fill=PAL["copper"][1], width=1)
        ant_tip = (cx - 8, hip_y - 18)

    # Colas de bandana detrás del torso
    tail_dir = -1
    for k in range(2):
        bx = cx + tail_dir * (3 + k * 2) - scarf_stream * 0.7
        by = hip_y - 19 - k * 1.5 + math.sin(t + k) * 0.7
        d.line([(cx + tail_dir * 2, hip_y - 20), (bx, by + 3)], fill=PAL["bandana"][2 if k else 1], width=2)

    # Guayabera
    sh_x = cx - int(lean * 0.3)
    torso = [(sh_x - 6, hip_y - 13), (sh_x + 6, hip_y - 13),
             (cx + 5 + body_twist, hip_y + 1), (cx - 5 + body_twist, hip_y + 1)]
    d.polygon(torso, fill=PAL["shirt"][1])
    d.polygon([(sh_x + 2, hip_y - 13), (sh_x + 6, hip_y - 13),
               (cx + 5 + body_twist, hip_y + 1), (cx + 1 + body_twist, hip_y + 1)], fill=PAL["shirt"][2])
    d.line([(sh_x - 6, hip_y - 13), (sh_x - 4, hip_y - 14), (sh_x + 4, hip_y - 14), (sh_x + 6, hip_y - 13)],
           fill=PAL["shirt"][0], width=1)
    if direction != "up":
        d.line([(sh_x - 2 + body_twist * 0.4, hip_y - 11), (cx - 2 + body_twist, hip_y - 1)], fill=PAL["shirt"][0], width=1)
        d.line([(sh_x + 2 + body_twist * 0.4, hip_y - 11), (cx + 2 + body_twist, hip_y - 1)], fill=PAL["shirt"][2], width=1)
        for yy in range(hip_y - 10, hip_y - 2, 3):
            d.point((sh_x - 2 + body_twist * 0.4, yy), fill=(210, 160, 72, 255))
    else:
        d.line([(sh_x, hip_y - 12), (cx + body_twist, hip_y - 1)], fill=PAL["shirt"][2], width=1)
    d.rectangle([cx - 5 + body_twist, hip_y - 1, cx + 5 + body_twist, hip_y + 1], fill=(104, 62, 36, 255))
    if direction != "up":
        d.rectangle([cx - 1 + body_twist, hip_y - 1, cx + 1 + body_twist, hip_y + 1], fill=PAL["gold"][1])

    sh_l = (sh_x - 6, hip_y - 12)
    sh_r = (sh_x + 6, hip_y - 12)
    if anim.startswith("attack"):
        a = math.radians(blade_ang)
        reach = 8.5 if anim != "attack3" or f in (0, 5) else 10
        hx = cx + math.cos(a) * reach + (1.5 if direction == "side" else body_twist)
        hy = (hip_y - 8) + math.sin(a) * reach
        if direction == "side":
            sx = math.cos(a)
            hx = cx + (sx * reach if sx >= -0.2 else -3 + sx * 2.5) + 1.5
            hy = hip_y - 8 + math.sin(a) * reach * 0.85
        # Limitar alcance máximo para conservar el arco dentro del frame
        hx = max(20, min(35, hx))
        hy = max(16, min(37, hy))
        sword_hand = (hx, hy)
        off_hand = (sh_l[0] - 2.5 + body_twist, sh_l[1] + 7 + (2 if f in (1, 2) else 0))
        shaded_limb(d, sh_l[0], sh_l[1], off_hand[0], off_hand[1], 3.0, PAL["shirt"])
        d.rectangle([off_hand[0] - 1, off_hand[1] - 1, off_hand[0] + 1, off_hand[1] + 2], fill=PAL["skin"][1])
        shaded_limb(d, sh_r[0], sh_r[1], hx, hy, 3.2, PAL["shirt"])
        d.rectangle([hx - 1, hy - 1, hx + 1, hy + 2], fill=PAL["skin"][1])
    elif anim in ("dodge", "hurt"):
        sword_hand = (sh_r[0] + 2, sh_r[1] + 6)
        off_hand = (sh_l[0] - 3, sh_l[1] + 4)
        shaded_limb(d, sh_l[0], sh_l[1], off_hand[0], off_hand[1], 3, PAL["shirt"])
        shaded_limb(d, sh_r[0], sh_r[1], sword_hand[0], sword_hand[1], 3, PAL["shirt"])
        d.rectangle([sword_hand[0] - 1, sword_hand[1] - 1, sword_hand[0] + 1, sword_hand[1] + 1], fill=PAL["skin"][1])
    else:
        swing = stride * 3.0
        if direction == "side":
            sword_hand = (cx + 3 + swing * 0.5, hip_y - 3)
            off_hand = (cx - 2 - swing, hip_y - 3)
        elif direction == "up":
            sword_hand = (sh_r[0] + 2 - swing * 0.4, hip_y - 3)
            off_hand = (sh_l[0] - 2 + swing * 0.4, hip_y - 3)
        else:
            sword_hand = (sh_r[0] + 2 - body_twist, hip_y - 3 + swing * 0.3)
            off_hand = (sh_l[0] - 2, hip_y - 3 - swing * 0.3)
        shaded_limb(d, sh_l[0], sh_l[1], off_hand[0], off_hand[1], 3.0, PAL["shirt"])
        d.rectangle([off_hand[0] - 1, off_hand[1], off_hand[0] + 1, off_hand[1] + 2], fill=PAL["skin"][1])
        shaded_limb(d, sh_r[0], sh_r[1], sword_hand[0], sword_hand[1], 3.0, PAL["shirt"])
        d.rectangle([sword_hand[0] - 1, sword_hand[1], sword_hand[0] + 1, sword_hand[1] + 2], fill=PAL["skin"][1])

    neck_y = hip_y - 15
    d.rectangle([cx - 2 + body_twist, neck_y - 1, cx + 2 + body_twist, neck_y + 2], fill=PAL["skin"][2])
    if direction == "up":
        d.rectangle([cx - 4, neck_y, cx + 4, neck_y + 2], fill=PAL["scarf"][1])
    else:
        d.polygon([(cx - 5, neck_y), (cx + 5, neck_y), (cx + 3 + body_twist, neck_y + 4), (cx - 2 + body_twist, neck_y + 4)],
                  fill=PAL["scarf"][1])
        d.line([(cx - 4, neck_y), (cx + 4, neck_y)], fill=PAL["scarf"][0], width=1)
        tx = cx - 3 - scarf_stream - (1 if direction == "side" else 0)
        ty = neck_y + 5 + (1 if scarf_stream < 0 else 0)
        d.line([(cx - 1, neck_y + 2), (tx, ty)], fill=PAL["scarf"][2], width=2)
        d.line([(cx - 1, neck_y + 2), (tx - 1, ty - 1)], fill=PAL["scarf"][1], width=1)

    head_x = cx + body_twist + (1 if direction == "side" else 0)
    head_y = neck_y - 5
    ellipse_shaded(d, head_x, head_y, 5.4, 5.2, PAL["skin"])

    if direction == "down":
        d.point((head_x - 3, head_y + 2), fill=(238, 132, 118, 255))
        d.point((head_x + 3, head_y + 2), fill=(238, 132, 118, 255))
        d.rectangle([head_x - 3, head_y, head_x - 2, head_y + 1], fill=(34, 24, 38, 255))
        d.rectangle([head_x + 2, head_y, head_x + 3, head_y + 1], fill=(34, 24, 38, 255))
        d.point((head_x - 2, head_y), fill=(255, 250, 240, 255))
        d.point((head_x + 3, head_y), fill=(255, 250, 240, 255))
        d.point((head_x, head_y + 3), fill=(168, 92, 72, 255))
    elif direction == "side":
        d.rectangle([head_x + 1, head_y, head_x + 2, head_y + 1], fill=(34, 24, 38, 255))
        d.point((head_x + 2, head_y), fill=(255, 250, 240, 255))
        d.point((head_x + 5, head_y + 1), fill=PAL["skin"][1])
        d.point((head_x + 4, head_y + 3), fill=(176, 92, 72, 255))
        d.rectangle([head_x - 3, head_y + 1, head_x - 2, head_y + 3], fill=PAL["skin"][2])

    hair = PAL["hair"]
    if direction == "up":
        ellipse_shaded(d, head_x, head_y - 1, 6.4, 6.2, hair)
        ellipse_shaded(d, head_x - 2 - int(scarf_stream * 0.3), head_y - 6.5, 3.8, 3.2, hair)
    else:
        ellipse_shaded(d, head_x - 0.5, head_y - 3.5, 6.4, 4.4, hair)
        d.ellipse([head_x - 7, head_y - 3, head_x - 3, head_y + 2], fill=hair[2])
        if direction == "down":
            d.ellipse([head_x + 3, head_y - 3, head_x + 7, head_y + 2], fill=hair[2])
            d.rectangle([head_x - 4, head_y - 2, head_x - 3, head_y - 1], fill=hair[1])
        else:
            d.ellipse([head_x - 7, head_y - 1, head_x - 3, head_y + 4], fill=hair[2])
        px = head_x - 3.5 - (int(scarf_stream * 0.35) if direction == "side" else 1.5)
        py = head_y - 6.2 + (0.8 if f % 2 == 0 else -0.6 if anim in ("run", "walk") else 0)
        ellipse_shaded(d, px, py, 3.4, 3.0, hair)
        d.line([(head_x - 1, head_y - 5), (head_x - 3, head_y - 3)], fill=hair[1], width=1)

    by = head_y - 5
    if direction == "up":
        d.rectangle([head_x - 6, by, head_x + 6, by + 2], fill=PAL["bandana"][1])
        d.line([(head_x - 5, by), (head_x + 5, by)], fill=PAL["bandana"][0], width=1)
        ellipse_shaded(d, head_x + 3, by + 2, 2.4, 2.0, PAL["bandana"])
    else:
        x0 = head_x - 6
        x1 = head_x + 6 if direction == "down" else head_x + 4
        d.rectangle([x0, by, x1, by + 2], fill=PAL["bandana"][1])
        d.line([(x0 + 1, by), (x1 - 1, by)], fill=PAL["bandana"][0], width=1)
        d.line([(x0 + 1, by + 2), (x1 - 1, by + 2)], fill=PAL["bandana"][2], width=1)
        d.point((x0 + 2, by + 1), fill=PAL["bandana"][3])
        d.point((x0 + 5, by + 1), fill=PAL["bandana"][3])
        kx = x0 - 1
        d.rectangle([kx - 1, by, kx + 1, by + 2], fill=PAL["bandana"][1])
        d.line([(kx, by + 2), (kx - 2.5 - int(scarf_stream * 0.4), by + 5.5)], fill=PAL["bandana"][1], width=2)
        d.line([(kx, by + 2), (kx - 1 - int(scarf_stream * 0.4), by + 5)], fill=PAL["bandana"][2], width=1)

    if ant_tip:
        ax, ay = int(ant_tip[0]), int(ant_tip[1])
        d.point((ax, ay), fill=(180, 255, 240, 255))
        if anim in ("attack3", "run") or f % 2 == 0:
            d.point((ax, ay - 1), fill=PAL["teal"][0])
            d.point((ax - 1, ay), fill=PAL["teal"][0])
            d.point((ax + 1, ay), fill=PAL["teal"][0])

    sx, sy = sword_hand if sword_hand else (cx + 8, hip_y - 4)
    draw_blade(d, sx, sy, blade_ang, blade_len)
    # Arcos de tajo compactos que nunca salen del lienzo 56x56 (centro ~(28, hip_y-9), r_out<=20)
    scx, scy = cx * 0.35 + 28 * 0.65, hip_y - 9
    if anim == "attack1":
        if f == 1:
            slash_arc(img, scx, scy, 10, 18, 130 if direction != "up" else -200, 78 if direction != "up" else -150)
        elif f == 2:
            a0, a1 = (152, 8) if direction != "up" else (-188, -88)
            if direction == "side":
                a0, a1 = (158, -14)
            slash_arc(img, scx, scy, 9, 19, a0, a1)
    elif anim == "attack2":
        if f == 1:
            slash_arc(img, scx, scy, 10, 18, 110, 185, col=(255, 208, 110, 210))
        elif f == 2:
            slash_arc(img, scx, scy, 9, 19, 130, 275, col=(255, 208, 110, 225), core=(255, 248, 210, 250))
    elif anim == "attack3" and f in (1, 2, 3):
        off = (f - 1) * 120
        slash_arc(img, scx, scy, 10, 20, off, off + 130, col=(120, 248, 232, 220))
        slash_arc(img, scx, scy, 10, 20, off + 180, off + 290, col=(255, 208, 110, 210))

    return finish(img)


HERO_ANIMS = [
    ("idle", 4, 6, True),
    ("walk", 6, 11, True),
    ("run", 6, 15, True),
    ("dodge", 4, 15, False),
    ("attack1", 5, 24, False),
    ("attack2", 5, 24, False),
    ("attack3", 6, 20, False),
    ("hurt", 2, 10, False),
]


def write_sheet(key, anims, draw_fn, fw, fh):
    cols = max(a[1] for a in anims)
    rows = len(anims)
    sheet = Image.new("RGBA", (cols * fw, rows * fh), (0, 0, 0, 0))
    meta_anims = {}
    for r, (name, count, fps, loop) in enumerate(anims):
        meta_anims[name] = {"row": r, "frames": count, "fps": fps, "loop": loop}
        for c in range(count):
            frame = draw_fn(name, c, count)
            assert frame.size == (fw, fh), f"{key}/{name}: tamaño {frame.size} != {(fw, fh)}"
            if name != "die":
                assert_no_border_touch(frame, f"{key}/{name}[{c}]")
            sheet.paste(frame, (c * fw, r * fh))
    fname = f"{key}.png"
    sheet.save(os.path.join(SPR_DIR, fname), optimize=True)
    return {"file": fname, "frameW": fw, "frameH": fh, "cols": cols, "rows": rows, "anims": meta_anims}


# ------------------------------ NPCs ---------------------------------------

def npc_draw(kind):
    def _draw(anim, f, n):
        W = H = 56
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        bob = -1 if f in (1, 2) else 0
        wave = anim == "talk" and f in (1, 2)
        cx = 28
        hip_y = 37 + bob
        foot = 47

        if kind == "carmen":
            d.polygon([(cx - 5, hip_y - 12), (cx + 5, hip_y - 12), (cx + 9, foot - 2), (cx - 9, foot - 2)],
                      fill=(44, 132, 164, 255))
            d.polygon([(cx + 2, hip_y - 12), (cx + 5, hip_y - 12), (cx + 9, foot - 2), (cx + 4, foot - 2)],
                      fill=(30, 96, 128, 255))
            for fx, fy in [(-4, -8), (3, -6), (-2, -2), (5, 3), (-5, 4), (1, 5)]:
                px, py = cx + fx, hip_y + fy
                d.point((px, py), fill=(255, 214, 120, 255))
                d.point((px + 1, py), fill=(255, 168, 196, 255))
            d.rectangle([cx - 6, foot - 3, cx - 2, foot], fill=(88, 48, 36, 255))
            d.rectangle([cx + 2, foot - 3, cx + 6, foot], fill=(88, 48, 36, 255))
        elif kind == "berto":
            for sgn, lx in ((-1, cx - 3), (1, cx + 3)):
                shaded_limb(d, cx + sgn * 2, hip_y, lx, foot - 2, 4, PAL["pants"])
                d.rectangle([lx - 2, foot - 2, lx + 2, foot], fill=(70, 48, 34, 255))
        else:
            for sgn, lx in ((-1, cx - 3), (1, cx + 3)):
                leg_pal = PAL["pants"] if kind == "andres" else PAL["skin"]
                shaded_limb(d, cx + sgn * 2, hip_y, lx, foot - 1, 3.2, leg_pal)
                d.rectangle([lx - 2, foot - 2, lx + 2, foot],
                            fill=(242, 240, 236, 255) if kind == "maria" else PAL["boot"][1])

        if kind == "maria":
            shirt_p = [(255, 158, 128, 255), (232, 98, 84, 255), (188, 62, 62, 255), (128, 40, 48, 255)]
        elif kind == "andres":
            shirt_p = PAL["teal"]
        else:
            shirt_p = PAL["shirt"]
        d.polygon([(cx - 6, hip_y - 12), (cx + 6, hip_y - 12), (cx + 5, hip_y + 1), (cx - 5, hip_y + 1)], fill=shirt_p[1])
        d.polygon([(cx + 2, hip_y - 12), (cx + 6, hip_y - 12), (cx + 5, hip_y + 1), (cx + 2, hip_y + 1)], fill=shirt_p[2])
        if kind == "berto":
            for yy in range(hip_y - 11, hip_y, 3):
                d.line([(cx - 5, yy), (cx + 4, yy)], fill=(98, 156, 198, 255), width=1)

        skin_p = PAL["skin_dark"] if kind == "berto" else PAL["skin"]
        wy = hip_y - 15 if wave else hip_y - 4
        shaded_limb(d, cx + 6, hip_y - 11, cx + 9, wy, 3, shirt_p)
        d.ellipse([cx + 8, wy - 2, cx + 11, wy + 1], fill=skin_p[1])
        shaded_limb(d, cx - 6, hip_y - 11, cx - 8, hip_y - 3, 3, shirt_p)
        d.ellipse([cx - 10, hip_y - 4, cx - 7, hip_y - 1], fill=skin_p[1])

        if kind == "carmen" and anim == "talk":
            d.line([(cx + 9, wy), (cx + 6, hip_y - 16)], fill=(60, 64, 76, 255), width=2)
            d.ellipse([cx + 4, hip_y - 19, cx + 8, hip_y - 15], fill=(120, 130, 148, 255))

        neck_y = hip_y - 15
        skin_head = PAL["skin_dark"] if kind == "berto" else PAL["skin"]
        d.rectangle([cx - 2, neck_y - 1, cx + 2, neck_y + 2], fill=skin_head[2])
        head_y = neck_y - 5
        ellipse_shaded(d, cx, head_y, 5.2, 5.1, skin_head)
        d.rectangle([cx - 3, head_y, cx - 2, head_y + 1], fill=(34, 24, 38, 255))
        d.rectangle([cx + 2, head_y, cx + 3, head_y + 1], fill=(34, 24, 38, 255))
        if anim == "talk" and f % 2 == 1:
            d.rectangle([cx - 1, head_y + 3, cx + 1, head_y + 4], fill=(110, 48, 48, 255))
        else:
            d.point((cx, head_y + 3), fill=(176, 96, 78, 255))

        if kind == "carmen":
            hair_p = [(236, 236, 244, 255), (184, 186, 204, 255), (130, 132, 154, 255), (82, 84, 104, 255)]
            ellipse_shaded(d, cx, head_y - 4, 6, 4.4, hair_p)
            ellipse_shaded(d, cx - 1, head_y - 7.5, 3.4, 2.8, hair_p)
            d.point((cx - 6, head_y + 3), fill=PAL["gold"][1])
            d.point((cx + 6, head_y + 3), fill=PAL["gold"][1])
            d.arc([cx - 5, neck_y - 1, cx + 5, neck_y + 6], start=10, end=170, fill=PAL["copper"][1], width=2)
            d.rectangle([cx - 5, neck_y + 2, cx - 3, neck_y + 5], fill=(52, 48, 64, 255))
            d.rectangle([cx + 3, neck_y + 2, cx + 5, neck_y + 5], fill=(52, 48, 64, 255))
        elif kind == "berto":
            d.ellipse([cx - 10, head_y - 4, cx + 10, head_y + 1], fill=PAL["straw"][1])
            d.ellipse([cx - 10, head_y - 5, cx + 9, head_y], fill=PAL["straw"][0])
            ellipse_shaded(d, cx, head_y - 5.5, 5.5, 3.2, PAL["straw"])
            d.rectangle([cx - 5, head_y - 4, cx + 5, head_y - 3], fill=(92, 58, 38, 255))
            d.rectangle([cx - 3, head_y + 2, cx + 3, head_y + 3], fill=(222, 218, 212, 255))
            d.arc([cx - 9, hip_y - 14, cx - 1, hip_y - 4], start=60, end=300, fill=(206, 176, 118, 255), width=2)
        elif kind == "maria":
            ellipse_shaded(d, cx, head_y - 3, 6, 4.4, PAL["hair_brown"])
            d.ellipse([cx - 7, head_y - 2, cx - 3, head_y + 7], fill=PAL["hair_brown"][2])
            for yy in range(head_y, head_y + 8, 2):
                d.point((cx - 5, yy), fill=PAL["hair_brown"][0])
        else:
            ellipse_shaded(d, cx, head_y - 3, 6, 4, PAL["bandana"])
            d.rectangle([cx - 2, head_y - 3, cx + 8, head_y - 2], fill=PAL["bandana"][1])
            ellipse_shaded(d, cx - 2, head_y - 7, 3.0, 2.4, PAL["hair"])

        return finish(img)
    return _draw


# --------------------- Enemigos ficticios (no humanos reales) ----------------

def rumor_draw(anim, f, n):
    W = H = 56
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    t = (f / n) * math.tau
    float_y = math.sin(t) * 1.8
    lunge = 0
    open_mouth = False
    if anim == "attack":
        lunge = [0, -2, 3, 2][min(f, 3)]
        open_mouth = f in (1, 2, 3)
    elif anim == "hurt":
        lunge = -3 if f == 0 else -1
    cx = 28 + lunge
    cy = 27 + float_y

    for k in range(4):
        a = t + k * 1.7
        bx = cx - 7 + math.cos(a) * 4 - lunge * 0.4
        by = cy + 8 + math.sin(a) * 3
        r = 3.4 - k * 0.6
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=PAL["violet"][3])

    pal = PAL["violet"]
    ellipse_shaded(d, cx, cy, 11, 9.8, pal)
    for ang in range(0, 360, 45):
        a = math.radians(ang) + t * 0.3
        bx, by = cx + math.cos(a) * 9.5, cy + math.sin(a) * 8
        rr = 3.2 if ang % 90 else 3.8
        d.ellipse([bx - rr, by - rr, bx + rr, by + rr], fill=pal[2] if ang > 180 else pal[1])
    ellipse_shaded(d, cx - 1, cy - 2, 8, 6.8, pal)
    d.ellipse([cx - 5, cy + 1, cx + 5, cy + 6], fill=(164, 208, 92, 255))
    d.ellipse([cx - 3, cy + 2, cx + 3, cy + 4], fill=(206, 242, 108, 255))

    d.ellipse([cx - 7, cy - 5, cx - 1, cy + 1], fill=(240, 255, 178, 255))
    d.rectangle([cx - 3, cy - 2, cx - 3, cy - 1], fill=(38, 22, 54, 255))
    d.ellipse([cx + 3, cy - 4, cx + 7, cy], fill=(240, 255, 178, 255))
    d.point((cx + 5, cy - 2), fill=(38, 22, 54, 255))

    if open_mouth:
        d.polygon([(cx - 6, cy + 2), (cx, cy), (cx + 7, cy + 2), (cx + 4, cy + 9), (cx - 3, cy + 9)], fill=(28, 14, 42, 255))
        for mx in range(-4, 5, 3):
            d.line([(cx + mx, cy + 3), (cx + mx + 1, cy + 7)], fill=(246, 236, 210, 255), width=1)
    else:
        d.line([(cx - 4, cy + 3), (cx - 1, cy + 4), (cx + 2, cy + 3), (cx + 5, cy + 4)], fill=(28, 14, 42, 255), width=1)

    for k in range(3):
        a = t + k * 2.1
        px = cx + math.cos(a) * 13.5
        py = cy - 3 + math.sin(a) * 9
        tilt = int(round(math.sin(a) * 1.5))
        d.polygon([(px - 2.5, py - 2), (px + 2.5, py - 2 + tilt), (px + 2.5, py + 2 + tilt), (px - 2.5, py + 2)],
                  fill=PAL["paper"][1])
        d.line([(px - 1.5, py), (px + 1.5, py + tilt * 0.5)], fill=(64, 48, 66, 255), width=1)

    if anim == "die":
        fade = [1.0, 0.78, 0.48, 0.2][min(f, 3)]
        img.putalpha(img.getchannel("A").point(lambda v: int(v * fade)))
        return img
    return finish(img, rim=False)


def watcher_draw(anim, f, n):
    W = H = 64
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    t = (f / n) * math.tau
    cy = 24 + math.sin(t) * 1.8
    cx = 32

    for k in range(4):
        bx = cx - 8 + k * 5.3
        pts = []
        for s in range(8):
            yy = cy + 8 + s * 2.2
            xx = bx + math.sin(s * 0.7 + t + k) * (1.8 + s * 0.25)
            pts.append((xx, yy))
        d.line(pts, fill=(26, 22, 38, 255), width=3)
        d.line([(p[0] - 0.5, p[1]) for p in pts], fill=(70, 54, 92, 255), width=1)

    d.polygon([(cx - 8, cy - 10), (cx + 8, cy - 10), (cx + 10, cy - 5), (cx - 10, cy - 5)], fill=PAL["brass"][2])
    d.line([(cx - 8, cy - 10), (cx + 8, cy - 10)], fill=PAL["brass"][0], width=1)
    d.rectangle([cx - 3, cy - 14, cx + 3, cy - 10], fill=PAL["brass"][1])
    d.ellipse([cx - 4, cy - 16, cx + 4, cy - 11], outline=PAL["verdigris"][1], width=2)
    d.rounded_rectangle([cx - 10, cy - 5, cx + 10, cy + 10], radius=4, fill=(34, 40, 56, 255))
    d.rounded_rectangle([cx - 8, cy - 4, cx + 8, cy + 8], radius=3, fill=(58, 84, 96, 255))
    hot = anim in ("windup", "attack")
    iris = (255, 92, 56, 255) if hot else (255, 188, 68, 255)
    r_eye = 7 if hot else 6
    d.ellipse([cx - r_eye, cy + 2 - r_eye * 0.8, cx + r_eye, cy + 2 + r_eye * 0.8], fill=iris)
    pupil_w = 1.2 if anim == "windup" else 2.2
    d.ellipse([cx - pupil_w, cy - 0.5, cx + pupil_w, cy + 4.5], fill=(30, 16, 26, 255))
    d.point((cx - 2, cy), fill=(255, 252, 224, 255))
    for bx in (cx - 9, cx, cx + 8):
        d.line([(bx, cy - 5), (bx, cy + 10)], fill=PAL["verdigris"][1] if bx != cx else PAL["brass"][2], width=1)
    d.polygon([(cx - 11, cy + 10), (cx + 11, cy + 10), (cx + 7, cy + 15), (cx - 7, cy + 15)], fill=PAL["brass"][2])
    d.line([(cx - 11, cy + 10), (cx + 11, cy + 10)], fill=PAL["brass"][1], width=1)

    if hot:
        glow_col = (255, 120, 64, 180) if anim == "attack" else (255, 190, 80, 150)
        d.ellipse([cx - 13, cy - 8, cx + 13, cy + 14], outline=glow_col, width=1)

    if anim == "die":
        fade = [1.0, 0.75, 0.45, 0.18][min(f, 3)]
        img.putalpha(img.getchannel("A").point(lambda v: int(v * fade)))
        return img
    return finish(img, rim=False)


# --------------------------------- JEFE -------------------------------------

def boss_draw(anim, f, n):
    W = H = 128
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    t = (f / n) * math.tau
    float_y = math.sin(t) * 2.5
    cx = 64
    base_y = 110
    brume = PAL["brume"]
    salt = PAL["salt"]

    phase_flash = anim == "phase"
    eye_col = (255, 110, 176, 255) if phase_flash else (120, 248, 238, 255)
    crystal_hi = (255, 196, 232, 255) if phase_flash else salt[0]
    crystal_mid = (224, 128, 196, 255) if phase_flash else salt[1]

    for k in range(6):
        yy = base_y - k * 7 + float_y * 0.4
        rx = 24 - k * 2.6 + math.sin(t + k) * 2.5
        d.ellipse([cx - rx - 4, yy - 6, cx + rx + 4, yy + 6], fill=brume[3 if k < 2 else 2])
        d.ellipse([cx - rx, yy - 5, cx + rx * 0.7, yy + 4], fill=brume[1 if k % 2 == 0 else 2])
    for k in range(5):
        ang = k * 1.25 + t * 0.6
        x0 = cx + math.cos(ang) * 12
        y0 = base_y - 6 + math.sin(ang) * 4
        x1 = cx + math.cos(ang + 0.8) * (24 + 3 * math.sin(t + k))
        y1 = base_y + 2 + math.sin(ang + 0.8) * 4
        d.line([(x0, y0), ((x0 + x1) / 2, y0 + 4), (x1, y1)], fill=(20, 22, 38, 255), width=4)
        d.line([(x0, y0 - 1), (x1, y1 - 1)], fill=brume[1], width=1)

    l_hand = (cx - 33, base_y - 38 + float_y)
    r_hand = (cx + 33, base_y - 38 + float_y)
    body_tilt = 0
    if anim == "slam":
        if f == 0:
            l_hand, r_hand = (cx - 28, base_y - 50), (cx + 28, base_y - 50)
        elif f == 1:
            l_hand, r_hand = (cx - 22, base_y - 76), (cx + 22, base_y - 76)
        elif f == 2:
            l_hand, r_hand = (cx - 24, base_y - 80), (cx + 24, base_y - 80)
        elif f == 3:
            l_hand, r_hand = (cx - 20, base_y - 12), (cx + 20, base_y - 12)
            body_tilt = 6
            for rx in range(18, 46, 4):
                d.arc([cx - rx, base_y - 6 - rx * 0.2, cx + rx, base_y + 5 + rx * 0.2], start=180, end=360,
                      fill=PAL["salt"][1], width=2)
        elif f == 4:
            l_hand, r_hand = (cx - 25, base_y - 20), (cx + 25, base_y - 20)
            body_tilt = 4
        else:
            l_hand, r_hand = (cx - 33, base_y - 36), (cx + 33, base_y - 36)
    elif anim == "sweep":
        if f in (0, 1):
            r_hand = (cx + 44, base_y - 46)
            l_hand = (cx - 20, base_y - 30)
        elif f in (2, 3):
            r_hand = (cx - 34, base_y - 22)
            l_hand = (cx - 15, base_y - 34)
            slash_arc(img, cx + 4, base_y - 32, 26, 44, -58, 62, col=(112, 218, 226, 210), core=(236, 255, 250, 250))
        else:
            r_hand = (cx - 24, base_y - 30)
    elif anim in ("summon", "phase"):
        spread = 40 + (f % 3) * 3 if anim == "summon" else 44
        lift = 56 if anim == "phase" else 50
        l_hand = (cx - spread, base_y - lift + math.sin(t * 2) * 3)
        r_hand = (cx + spread, base_y - lift + math.cos(t * 2) * 3)

    shoulder_y = base_y - 56 + float_y
    for sx, (hx, hy) in (((cx - 16), l_hand), ((cx + 16), r_hand)):
        mx, my = (sx + hx) * 0.5, min(shoulder_y, hy) - 9
        d.line([(sx, shoulder_y), (mx, my), (hx, hy)], fill=brume[2], width=11)
        d.line([(sx, shoulder_y - 2), (mx, my - 2), (hx, hy - 2)], fill=brume[1], width=6)
        for g in (-1, 0, 1):
            gx = hx + g * 4.2
            gy = hy + 2
            d.polygon([(gx - 2.5, gy - 4), (gx + 2.5, gy - 4), (gx + g * 1.4, gy + 8)], fill=salt[1])
            d.line([(gx - 1.5, gy - 3), (gx + g * 1.4 - 0.5, gy + 6)], fill=crystal_hi, width=1)

    rng = random.Random(4242)
    sh_y = shoulder_y - 2
    strips = 15
    for i in range(strips):
        u = (i / (strips - 1)) * 2 - 1
        sx = cx + u * 20 + body_tilt * 0.3
        length = 30 + (1 - abs(u)) * 12 + rng.uniform(-3, 3)
        sway = math.sin(t + i * 0.7) * (2.5 + abs(u) * 2)
        ex = sx + u * 6 + sway
        ey = sh_y + length + body_tilt * 0.5
        w0 = 5.2
        col = PAL["paper"][0] if i % 3 == 0 else PAL["paper"][1]
        if phase_flash and i % 3 == 1:
            col = (236, 200, 224, 255)
        poly = [(sx - w0, sh_y - 2), (sx + w0, sh_y - 2), (ex + w0 * 0.9, ey - 3), (ex + 1, ey + 2), (ex - w0 * 0.8, ey - 1)]
        d.polygon(poly, fill=col)
        d.line([(sx + w0 - 1, sh_y), (ex + w0 * 0.8, ey - 3)], fill=PAL["paper"][2], width=1)
        for line_y in range(int(sh_y + 5), int(ey - 3), 5):
            lx0 = sx - 3 + (ex - sx) * ((line_y - sh_y) / max(1, length))
            lx1 = lx0 + 5
            if (i * 7 + line_y) % 3 == 0:
                d.line([(lx0 - 1, line_y), (lx1 + 1, line_y)], fill=(36, 26, 40, 255), width=2)
            else:
                d.line([(lx0, line_y), (lx1, line_y)], fill=PAL["paper"][2], width=1)

    ellipse_shaded(d, cx + body_tilt * 0.3, sh_y + 3, 22, 9, salt)
    mx = cx + body_tilt * 0.3
    my = sh_y - 15
    for ox, h in [(-14, 11), (-8, 16), (0, 20), (8, 17), (14, 12)]:
        bx, by = mx + ox, my - 8
        d.polygon([(bx - 4, by), (bx + 4, by), (bx + ox * 0.12, by - h)], fill=crystal_mid)
        d.polygon([(bx - 4, by), (bx - 0.5, by), (bx + ox * 0.12 - 0.5, by - h)], fill=crystal_hi)
    d.polygon([(mx - 14, my - 12), (mx + 14, my - 12), (mx + 15, my + 2), (mx + 8, my + 13), (mx - 7, my + 13), (mx - 15, my + 2)],
              fill=(224, 208, 188, 255))
    d.polygon([(mx - 14, my - 12), (mx, my - 12), (mx - 1, my + 12), (mx - 7, my + 13), (mx - 15, my + 2)], fill=(244, 234, 216, 255))
    d.polygon([(mx + 4, my - 12), (mx + 14, my - 12), (mx + 15, my + 2), (mx + 8, my + 13), (mx + 2, my + 13)], fill=(174, 156, 138, 255))
    d.line([(mx + 1, my - 11), (mx - 2, my - 3), (mx + 2, my + 3), (mx - 1, my + 11)], fill=(92, 76, 74, 255), width=1)
    d.polygon([(mx - 11, my - 4), (mx - 3, my - 2), (mx - 4, my + 3), (mx - 10, my + 2)], fill=(26, 22, 36, 255))
    d.polygon([(mx + 4, my - 2), (mx + 11, my - 4), (mx + 10, my + 2), (mx + 5, my + 3)], fill=(26, 22, 36, 255))
    d.rectangle([mx - 9, my - 2, mx - 5, my], fill=eye_col)
    d.rectangle([mx + 6, my - 2, mx + 9, my], fill=eye_col)
    d.point((mx - 7, my - 2), fill=(255, 255, 255, 255))
    d.point((mx + 7, my - 2), fill=(255, 255, 255, 255))
    d.rectangle([mx - 6, my + 7, mx + 6, my + 8], fill=(44, 32, 44, 255))
    for sx_b in (-4, 0, 4):
        d.point((mx + sx_b, my + 7), fill=(210, 196, 180, 255))

    if anim == "hurt" and f == 0:
        a = img.getchannel("A")
        red = Image.new("RGBA", img.size, (255, 110, 110, 0))
        red.putalpha(a.point(lambda v: int(v * 0.38)))
        img.alpha_composite(red)

    if anim in ("phase", "summon"):
        for k in range(8):
            a = k * math.tau / 8 + t
            px, py = cx + math.cos(a) * 42, my + 12 + math.sin(a) * 26
            d.point((px, py), fill=eye_col)
            d.point((px + 1, py), fill=crystal_hi)

    return finish(img)


# ------------------------- Retrato e iconos CC0 -----------------------------

def make_portrait():
    img = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y in range(64):
        for x in range(64):
            dx, dy = x - 32, y - 32
            if dx * dx + dy * dy <= 30 * 30:
                t = y / 64
                img.putpixel((x, y), (int(32 + 190 * t), int(72 + 90 * t), int(96 - 30 * t), 255))
    d.ellipse([2, 2, 61, 61], outline=PAL["gold"][2], width=2)
    d.ellipse([4, 4, 59, 59], outline=PAL["gold"][0], width=1)
    d.polygon([(10, 62), (16, 46), (48, 46), (54, 62)], fill=PAL["shirt"][1])
    d.polygon([(36, 46), (48, 46), (54, 62), (38, 62)], fill=PAL["shirt"][2])
    d.line([(26, 48), (25, 62)], fill=PAL["shirt"][0], width=1)
    d.polygon([(20, 44), (44, 44), (38, 54), (26, 54)], fill=PAL["scarf"][1])
    d.line([(22, 45), (42, 45)], fill=PAL["scarf"][0], width=1)
    d.line([(26, 52), (20, 60)], fill=PAL["scarf"][2], width=3)
    d.rectangle([27, 39, 37, 46], fill=PAL["skin"][2])
    ellipse_shaded(d, 20, 16, 8.5, 7.5, PAL["hair"])
    ellipse_shaded(d, 32, 24, 15, 14, PAL["hair"])
    ellipse_shaded(d, 33, 28, 11, 11.5, PAL["skin"])
    for ex in (28, 38):
        d.rectangle([ex - 2, 28, ex + 1, 30], fill=(30, 20, 34, 255))
        d.point((ex + 1, 28), fill=(255, 252, 240, 255))
        d.line([(ex - 2, 26), (ex + 2, 26)], fill=(42, 26, 40, 255), width=1)
    d.point((25, 33), fill=(240, 130, 118, 255))
    d.point((41, 33), fill=(240, 130, 118, 255))
    d.line([(30, 36), (33, 37), (36, 36)], fill=(150, 72, 64, 255), width=1)
    for bx, by in [(22, 21), (27, 19), (33, 19), (39, 20), (44, 23)]:
        ellipse_shaded(d, bx, by, 4.5, 3.6, PAL["hair"])
    d.rectangle([19, 15, 47, 20], fill=PAL["bandana"][1])
    d.line([(21, 16), (45, 16)], fill=PAL["bandana"][0], width=1)
    d.line([(20, 19), (46, 19)], fill=PAL["bandana"][2], width=1)
    for px in (24, 29, 35, 40):
        d.point((px, 17), fill=PAL["bandana"][3])
    ellipse_shaded(d, 19, 19, 3.2, 3.0, PAL["bandana"])
    d.line([(18, 21), (13, 29)], fill=PAL["bandana"][1], width=3)
    d.arc([42, 20, 52, 36], start=-90, end=90, fill=PAL["copper"][1], width=2)
    d.rectangle([45, 28, 49, 35], fill=(40, 52, 66, 255))
    d.point((47, 30), fill=PAL["teal"][0])
    mask = Image.new("L", (64, 64), 0)
    ImageDraw.Draw(mask).ellipse([2, 2, 61, 61], fill=255)
    out = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    out.save(os.path.join(SPR_DIR, "portrait-sol.png"), optimize=True)


def make_icons():
    icons = {}

    def shift_draw(d, ox, oy):
        class S:
            def line(self, pts, **kw):
                d.line([(x + ox, y + oy) for x, y in pts], **kw)

            def polygon(self, pts, **kw):
                d.polygon([(x + ox, y + oy) for x, y in pts], **kw)

            def ellipse(self, box, **kw):
                d.ellipse([box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy], **kw)

            def rectangle(self, box, **kw):
                d.rectangle([box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy], **kw)

            def rounded_rectangle(self, box, radius=0, **kw):
                d.rounded_rectangle([box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy], radius=radius, **kw)

            def arc(self, box, **kw):
                d.arc([box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy], **kw)

            def point(self, xy, **kw):
                d.point((xy[0] + ox, xy[1] + oy), **kw)
        return S()

    def compass(img, d):
        d.ellipse([4, 4, 27, 27], fill=PAL["gold"][2])
        d.ellipse([6, 6, 25, 25], fill=(26, 52, 66, 255))
        d.polygon([(16, 6), (19, 16), (16, 25), (13, 16)], fill=PAL["scarf"][1])
        d.polygon([(6, 16), (16, 13), (25, 16), (16, 19)], fill=PAL["gold"][1])
        d.rectangle([15, 15, 17, 17], fill=(255, 250, 220, 255))

    def antenna(img, d):
        d.line([(16, 27), (16, 5)], fill=PAL["copper"][1], width=3)
        d.line([(15, 26), (15, 6)], fill=PAL["copper"][0], width=1)
        d.arc([8, 4, 24, 18], start=200, end=250, fill=PAL["teal"][0], width=2)
        d.arc([8, 4, 24, 18], start=290, end=340, fill=PAL["teal"][0], width=2)
        d.arc([3, 0, 29, 24], start=205, end=245, fill=PAL["teal"][1], width=1)
        d.arc([3, 0, 29, 24], start=295, end=335, fill=PAL["teal"][1], width=1)
        d.rectangle([11, 24, 21, 28], fill=PAL["teal"][2])
        d.point((16, 5), fill=(220, 255, 245, 255))

    def lantern(img, d):
        d.rectangle([11, 4, 21, 8], fill=PAL["copper"][1])
        d.rectangle([9, 8, 23, 24], fill=PAL["copper"][2])
        d.rectangle([11, 10, 21, 22], fill=(255, 224, 120, 255))
        d.ellipse([13, 13, 19, 21], fill=(255, 250, 210, 255))
        d.rectangle([9, 24, 23, 27], fill=PAL["copper"][1])
        d.arc([12, 1, 20, 8], start=180, end=360, fill=PAL["gold"][1], width=1)

    def saltstar(img, d):
        d.polygon([(16, 3), (19, 12), (28, 12), (21, 18), (24, 28), (16, 22), (8, 28), (11, 18), (4, 12), (13, 12)],
                  fill=PAL["salt"][1])
        d.polygon([(16, 3), (16, 22), (11, 18), (4, 12), (13, 12)], fill=PAL["salt"][0])

    def conch(img, d):
        d.polygon([(6, 24), (10, 12), (20, 6), (26, 10), (24, 20), (14, 26)], fill=(244, 178, 152, 255))
        d.polygon([(10, 22), (14, 13), (20, 9), (22, 13), (16, 22)], fill=(255, 224, 204, 255))
        for k in range(4):
            d.line([(12 + k * 3, 12 - k), (16 + k * 3, 21 - k)], fill=(204, 116, 102, 255), width=1)
        d.polygon([(6, 24), (12, 20), (14, 26)], fill=(206, 96, 96, 255))

    def hibiscus(img, d):
        for a in range(0, 360, 72):
            rad = math.radians(a)
            cx, cy = 16 + math.cos(rad) * 6, 16 + math.sin(rad) * 6
            ellipse_shaded(d, cx, cy, 6, 6, PAL["scarf"])
        d.ellipse([13, 13, 19, 19], fill=PAL["gold"][1])
        d.line([(16, 15), (23, 7)], fill=PAL["gold"][0], width=2)
        for px, py in ((23, 7), (25, 8), (22, 5)):
            d.point((px, py), fill=(255, 240, 140, 255))

    def cassette(img, d):
        d.rounded_rectangle([4, 8, 28, 24], radius=2, fill=(44, 52, 72, 255))
        d.rectangle([6, 10, 26, 16], fill=PAL["paper"][1])
        d.rectangle([8, 18, 24, 22], fill=(28, 24, 36, 255))
        for cx in (12, 20):
            d.ellipse([cx - 3, 15, cx + 3, 21], fill=PAL["paper"][0])
            d.ellipse([cx - 1, 17, cx + 1, 19], fill=(44, 52, 72, 255))

    def suncoin(img, d):
        d.ellipse([5, 5, 27, 27], fill=PAL["gold"][2])
        d.ellipse([7, 7, 25, 25], fill=PAL["gold"][1])
        d.ellipse([11, 11, 21, 21], fill=PAL["gold"][0])
        for a in range(0, 360, 45):
            r = math.radians(a)
            d.line([(16 + math.cos(r) * 8, 16 + math.sin(r) * 8), (16 + math.cos(r) * 11, 16 + math.sin(r) * 11)],
                   fill=PAL["gold"][3], width=1)

    def anchor(img, d):
        d.ellipse([12, 3, 20, 11], outline=PAL["steel"][1], width=2)
        d.line([(16, 9), (16, 26)], fill=PAL["steel"][1], width=3)
        d.line([(9, 13), (23, 13)], fill=PAL["steel"][1], width=2)
        d.arc([6, 15, 26, 28], start=0, end=180, fill=PAL["steel"][1], width=3)

    def eye(img, d):
        d.polygon([(3, 16), (10, 9), (22, 9), (29, 16), (22, 23), (10, 23)], fill=PAL["salt"][1])
        d.ellipse([11, 11, 21, 21], fill=PAL["teal"][1])
        d.ellipse([13, 13, 19, 19], fill=(24, 28, 42, 255))
        d.point((15, 14), fill=(255, 255, 255, 255))

    # Hibiscus usa ellipse_shaded directamente sobre el canvas: margen extra integrado
    for name, fn in [("compass", compass), ("antenna", antenna), ("lantern", lantern),
                     ("saltstar", saltstar), ("conch", conch), ("hibiscus", hibiscus),
                     ("cassette", cassette), ("suncoin", suncoin), ("anchor", anchor), ("eye", eye)]:
        img = Image.new("RGBA", (36, 36), (0, 0, 0, 0))
        fn(img, shift_draw(ImageDraw.Draw(img), 2, 2) if name != "hibiscus" else _HibiscusCtx(ImageDraw.Draw(img)))
        assert_no_border_touch(img, f"icon/{name}")
        out = finish(img)
        out.save(os.path.join(ICON_DIR, f"{name}.png"), optimize=True)
        icons[name] = f"assets/icons/{name}.png"
    return icons


class _HibiscusCtx:
    def __init__(self, d):
        self.d = d

    def ellipse(self, box, **kw):
        self.d.ellipse([box[0] + 2, box[1] + 2, box[2] + 2, box[3] + 2], **kw)

    def line(self, pts, **kw):
        self.d.line([(x + 2, y + 2) for x, y in pts], **kw)

    def point(self, xy, **kw):
        self.d.point((xy[0] + 2, xy[1] + 2), **kw)


def make_favicon():
    img = Image.new("RGBA", (36, 36), (0, 0, 0, 0))
    d0 = ImageDraw.Draw(img)
    d = shift_fav(d0)
    d.ellipse([2, 22, 30, 30], fill=PAL["teal"][2])
    d.polygon([(5, 24), (12, 21), (22, 21), (28, 24)], fill=(92, 88, 84, 255))
    d.polygon([(12, 22), (14, 8), (18, 8), (20, 22)], fill=PAL["shirt"][1])
    d.polygon([(13, 14), (19, 14), (19.5, 17), (12.8, 17)], fill=PAL["scarf"][1])
    d.rectangle([13, 5, 19, 8], fill=PAL["gold"][0])
    d.polygon([(11, 5), (16, 1), (21, 5)], fill=PAL["scarf"][2])
    d.polygon([(8, 5), (13, 5), (13, 8)], fill=(255, 236, 150, 170))
    d.polygon([(24, 5), (19, 5), (19, 8)], fill=(255, 236, 150, 170))
    out = finish(img)
    out.save(os.path.join(ROOT, "public", "favicon.png"), optimize=True)


def shift_fav(d):
    class F:
        def ellipse(self, box, **kw):
            d.ellipse([box[0] + 2, box[1] + 2, box[2] + 2, box[3] + 2], **kw)

        def polygon(self, pts, **kw):
            d.polygon([(x + 2, y + 2) for x, y in pts], **kw)

        def rectangle(self, box, **kw):
            d.rectangle([box[0] + 2, box[1] + 2, box[2] + 2, box[3] + 2], **kw)
    return F()


def main():
    sheets = {}
    for dname in ("down", "side", "up"):
        sheets[f"hero-{dname}"] = write_sheet(
            f"hero-{dname}", HERO_ANIMS,
            lambda anim, f, n, dn=dname: hero_frame(dn, anim, f, n),
            56, 56,
        )

    for npc_id in ("carmen", "berto", "maria", "andres"):
        sheets[f"npc-{npc_id}"] = write_sheet(
            f"npc-{npc_id}",
            [("idle", 4, 4, True), ("talk", 4, 7, True)],
            npc_draw(npc_id), 56, 56,
        )

    sheets["enemy-rumor"] = write_sheet(
        "enemy-rumor",
        [("move", 4, 9, True), ("attack", 4, 14, False), ("hurt", 2, 12, False), ("die", 4, 16, False)],
        rumor_draw, 56, 56,
    )
    sheets["enemy-watcher"] = write_sheet(
        "enemy-watcher",
        [("move", 4, 8, True), ("windup", 3, 9, True), ("attack", 3, 14, False), ("hurt", 2, 12, False), ("die", 4, 16, False)],
        watcher_draw, 64, 64,
    )
    sheets["boss-censor"] = write_sheet(
        "boss-censor",
        [("idle", 6, 8, True), ("slam", 6, 10, False), ("sweep", 6, 12, False),
         ("summon", 6, 10, False), ("hurt", 2, 12, False), ("phase", 6, 12, False)],
        boss_draw, 128, 128,
    )

    make_portrait()
    icons = make_icons()
    make_favicon()

    manifest = {"sheets": sheets, "icons": icons, "portrait": "assets/sprites/portrait-sol.png", "license": "CC0-1.0"}
    with open(os.path.join(SPR_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"OK: {len(sheets)} hojas, retrato, {len(icons)} iconos y favicon (sin píxeles en bordes de frame).")


if __name__ == "__main__":
    main()
