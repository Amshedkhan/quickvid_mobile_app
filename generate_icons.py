#!/usr/bin/env python3.11
"""
QuickVid Icon Generator
Generates all required mobile app icon assets with blue-cyan brand identity.
"""

import math
import os
from PIL import Image, ImageDraw, ImageFilter

ASSETS_DIR = "/Volumes/disk D/project/quickvid-mobile-app/assets"

BLUE        = (37, 99, 235, 255)      # #2563EB  Electric Blue
CYAN        = (6, 182, 212, 255)      # #06B6D4  Vibrant Cyan
NAVY        = (15, 23, 42, 255)       # #0F172A  Deep Navy
WHITE       = (255, 255, 255, 255)
TRANSPARENT = (0, 0, 0, 0)
DARK_BG     = (15, 23, 42, 255)       # #0F172A  Deep Navy


def draw_gradient_bg(img, size, top_color, bottom_color):
    """Vertical gradient background."""
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / size
        r = int(top_color[0] * (1 - t) + bottom_color[0] * t)
        g = int(top_color[1] * (1 - t) + bottom_color[1] * t)
        b = int(top_color[2] * (1 - t) + bottom_color[2] * t)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))


def _tube_arm(draw, x1, y1, x2, y2, radius, fill):
    """Draw a thick rounded line (tube) between two points."""
    angle = math.atan2(y2 - y1, x2 - x1)
    px = radius * math.sin(angle)
    py = -radius * math.cos(angle)
    pts = [
        (x1 + px, y1 + py), (x1 - px, y1 - py),
        (x2 - px, y2 - py), (x2 + px, y2 + py),
    ]
    draw.polygon(pts, fill=fill)
    draw.ellipse([x1 - radius, y1 - radius, x1 + radius, y1 + radius], fill=fill)
    draw.ellipse([x2 - radius, y2 - radius, x2 + radius, y2 + radius], fill=fill)


def draw_boomerang_3d(canvas, cx, cy, size):
    """
    Draw the original upward-pointing V / boomerang shape with 3D depth.
    Two thick rounded arms meeting at the top, blue-to-cyan gradient,
    with an inner white highlight and a soft drop shadow for depth.
    """
    r   = size * 0.088   # tube radius
    W, H = canvas.size

    # Key geometry — upward "V" (peak at top, arms spread down-left & down-right)
    peak_x, peak_y = cx, cy - size * 0.265
    left_x, left_y = cx - size * 0.355, cy + size * 0.28
    right_x, right_y = cx + size * 0.355, cy + size * 0.28

    # ── 1. Soft drop shadow ──────────────────────────────────────────────────
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    _tube_arm(sd, left_x + 6, left_y + 10, peak_x + 6, peak_y + 10, r * 1.1, (5, 15, 50, 160))
    _tube_arm(sd, peak_x + 6, peak_y + 10, right_x + 6, right_y + 10, r * 1.1, (5, 15, 50, 160))
    shadow = shadow.filter(ImageFilter.GaussianBlur(r * 0.7))
    canvas.alpha_composite(shadow)

    # ── 2. Base shape — build a shape mask then fill with gradient ───────────
    shape_mask = Image.new("L", (W, H), 0)
    sm = ImageDraw.Draw(shape_mask)
    _tube_arm(sm, left_x, left_y, peak_x, peak_y, r, 255)
    _tube_arm(sm, peak_x, peak_y, right_x, right_y, r, 255)

    # Vertical blue-to-cyan gradient covering the shape bounds
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    y_top  = max(0, int(peak_y - r))
    y_bot  = min(H, int(left_y + r))
    span   = max(y_bot - y_top, 1)
    for y in range(y_top, y_bot + 1):
        t  = (y - y_top) / span
        cr = int(BLUE[0] * (1 - t) + CYAN[0] * t)
        cg = int(BLUE[1] * (1 - t) + CYAN[1] * t)
        cb = int(BLUE[2] * (1 - t) + CYAN[2] * t)
        gd.line([(0, y), (W, y)], fill=(cr, cg, cb, 255))
    grad.putalpha(shape_mask)
    canvas.alpha_composite(grad)

    # ── 3. Inner highlight — smaller bright strip, slightly inward ───────────
    hl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    r_hl = r * 0.52
    # Offset inward (toward center of V) to simulate a lit front face
    ofs = r * 0.18
    _tube_arm(hd, left_x + ofs, left_y - ofs * 0.5,
              peak_x, peak_y + ofs * 0.3,
              r_hl, (255, 255, 255, 110))
    _tube_arm(hd, peak_x, peak_y + ofs * 0.3,
              right_x - ofs, right_y - ofs * 0.5,
              r_hl, (255, 255, 255, 110))
    hl = hl.filter(ImageFilter.GaussianBlur(r * 0.35))
    canvas.alpha_composite(hl)

    # ── 4. Bright tip highlight at the peak ─────────────────────────────────
    tip = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(tip)
    tr = r * 0.6
    td.ellipse([peak_x - tr, peak_y - tr, peak_x + tr, peak_y + tr],
               fill=(200, 230, 255, 160))
    tip = tip.filter(ImageFilter.GaussianBlur(r * 0.5))
    canvas.alpha_composite(tip)


# ── 1. icon.png  1024×1024 ───────────────────────────────────────────────────
def make_icon(path, size=1024):
    img = Image.new("RGBA", (size, size), TRANSPARENT)

    # Dark navy background with rounded corners (iOS style)
    bg = Image.new("RGBA", (size, size), TRANSPARENT)
    draw_gradient_bg(bg, size, NAVY[:3] + (255,), (20, 40, 80, 255))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
    img.paste(bg, mask=mask)

    draw_boomerang_3d(img, size / 2, size / 2, size * 0.72)
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── 2. favicon.png  48×48 ────────────────────────────────────────────────────
def make_favicon(path, size=48):
    img = Image.new("RGBA", (size, size), TRANSPARENT)
    bg  = Image.new("RGBA", (size, size), TRANSPARENT)
    draw_gradient_bg(bg, size, NAVY[:3] + (255,), (20, 40, 80, 255))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1], radius=int(size * 0.20), fill=255)
    img.paste(bg, mask=mask)
    draw_boomerang_3d(img, size / 2, size / 2, size * 0.72)
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── 3. splash-icon.png  512×512 ──────────────────────────────────────────────
def make_splash_icon(path, size=512):
    img = Image.new("RGBA", (size, size), TRANSPARENT)
    bg  = Image.new("RGBA", (size, size), TRANSPARENT)
    draw_gradient_bg(bg, size, NAVY[:3] + (255,), (20, 40, 80, 255))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
    img.paste(bg, mask=mask)
    draw_boomerang_3d(img, size / 2, size / 2, size * 0.70)
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── 4. android-icon-background.png  1024×1024 ────────────────────────────────
def make_android_bg(path, size=1024):
    img = Image.new("RGBA", (size, size), NAVY)
    # Subtle blue-to-navy vertical gradient
    draw_gradient_bg(img, size, (20, 40, 90, 255), NAVY[:3] + (255,))
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── 5. android-icon-foreground.png  1024×1024 ────────────────────────────────
def make_android_fg(path, size=1024):
    """Android adaptive foreground: shape centred in safe zone, transparent bg."""
    img = Image.new("RGBA", (size, size), TRANSPARENT)
    draw_boomerang_3d(img, size / 2, size / 2, size * 0.56)
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── 6. android-icon-monochrome.png  1024×1024 ────────────────────────────────
def make_android_mono(path, size=1024):
    """Android 13+ themed icon — white shape on transparent, OS applies tint."""
    img = Image.new("RGBA", (size, size), TRANSPARENT)
    mask = Image.new("L", (size, size), 0)
    md = ImageDraw.Draw(mask)
    r = size * 0.088
    cx, cy = size / 2, size / 2
    peak_x, peak_y = cx, cy - size * 0.56 * 0.265
    left_x,  left_y  = cx - size * 0.56 * 0.355, cy + size * 0.56 * 0.28
    right_x, right_y = cx + size * 0.56 * 0.355, cy + size * 0.56 * 0.28
    _tube_arm(md, left_x, left_y, peak_x, peak_y, r * 0.56, 255)
    _tube_arm(md, peak_x, peak_y, right_x, right_y, r * 0.56, 255)
    white_layer = Image.new("RGBA", (size, size), WHITE)
    white_layer.putalpha(mask)
    img.alpha_composite(white_layer)
    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {os.path.basename(path)}  {size}×{size}")


# ── Run ───────────────────────────────────────────────────────────────────────
print("\n🎨 Generating QuickVid icon assets (blue-cyan palette)...\n")
make_icon(         f"{ASSETS_DIR}/icon.png")
make_favicon(      f"{ASSETS_DIR}/favicon.png")
make_splash_icon(  f"{ASSETS_DIR}/splash-icon.png")
make_android_bg(   f"{ASSETS_DIR}/android-icon-background.png")
make_android_fg(   f"{ASSETS_DIR}/android-icon-foreground.png")
make_android_mono( f"{ASSETS_DIR}/android-icon-monochrome.png")
print("\n✅ All assets generated successfully.\n")
