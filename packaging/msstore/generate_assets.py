#!/usr/bin/env python3
"""Generate crisp dark-glass Microsoft Store PNG icons and tiles for WaveDock."""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent / "Assets"
BG = (7, 10, 18, 255)
PILL_BG = (14, 20, 34, 255)
PILL_BORDER = (96, 165, 250, 140)
EMERALD = (52, 211, 153, 255)
CYAN = (34, 211, 238, 255)
BLUE = (96, 165, 250, 255)
PURPLE = (192, 132, 252, 255)


def draw_wavedock_mark(width: int, height: int, transparent_bg: bool = False) -> Image.Image:
    # Supersample 4x for crisp anti-aliased edges
    ss = 4
    w, h = width * ss, height * ss
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0) if transparent_bg else BG)
    draw = ImageDraw.Draw(img)

    unit = min(w, h)
    pill_w = min(int(w * 0.78), int(unit * 1.35))
    pill_h = int(pill_w * 0.42)
    px0 = (w - pill_w) // 2
    py0 = (h - pill_h) // 2
    px1 = px0 + pill_w
    py1 = py0 + pill_h
    radius = pill_h // 2

    # Soft outer glow
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    pad = max(2, int(pill_h * 0.14))
    gd.rounded_rectangle(
        [px0 - pad, py0 - pad, px1 + pad, py1 + pad],
        radius=radius + pad,
        fill=(37, 99, 235, 55),
    )
    img = Image.alpha_composite(img, glow)
    draw = ImageDraw.Draw(img)

    # Capsule shell
    draw.rounded_rectangle(
        [px0, py0, px1, py1],
        radius=radius,
        fill=PILL_BG,
        outline=PILL_BORDER,
        width=max(2, pill_h // 22),
    )

    # Left status dot (AUX Emerald)
    dot_r = max(2, int(pill_h * 0.16))
    dot_cx = px0 + int(pill_h * 0.5)
    dot_cy = (py0 + py1) // 2
    draw.ellipse(
        [dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r],
        fill=EMERALD,
    )

    # Audio equalizer wave bars on the right half
    bars = [
        (0.40, BLUE),
        (0.68, CYAN),
        (0.92, EMERALD),
        (0.56, BLUE),
        (0.76, PURPLE),
    ]
    bar_area_x0 = px0 + int(pill_w * 0.36)
    bar_area_x1 = px1 - int(pill_h * 0.38)
    bar_span = max(10, bar_area_x1 - bar_area_x0)
    bar_w = max(2, int(bar_span / (len(bars) * 1.9)))
    step = bar_span / len(bars)
    max_bar_h = int(pill_h * 0.54)
    cy = (py0 + py1) // 2

    for idx, (ratio, col) in enumerate(bars):
        bh = max(bar_w, int(max_bar_h * ratio))
        bx0 = int(bar_area_x0 + idx * step + (step - bar_w) / 2)
        by0 = cy - bh // 2
        draw.rounded_rectangle(
            [bx0, by0, bx0 + bar_w, by0 + bh],
            radius=max(1, bar_w // 2),
            fill=col,
        )

    return img.resize((width, height), Image.Resampling.LANCZOS)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    specs = [
        ("Square44x44Logo.png", 44, 44, True),
        ("Square44x44Logo.scale-200.png", 88, 88, True),
        ("Square44x44Logo.targetsize-48_altform-unplated.png", 48, 48, True),
        ("Square44x44Logo.targetsize-256_altform-unplated.png", 256, 256, True),
        ("Square150x150Logo.png", 150, 150, False),
        ("Square150x150Logo.scale-200.png", 300, 300, False),
        ("LargeTile.png", 310, 310, False),
        ("Wide310x150Logo.png", 310, 150, False),
        ("StoreLogo.png", 50, 50, False),
        ("StoreLogo.scale-400.png", 200, 200, False),
        ("SplashScreen.png", 620, 300, False),
        ("StoreListingIcon_300x300.png", 300, 300, False),
    ]
    for name, w, h, trans in specs:
        out_path = OUT_DIR / name
        draw_wavedock_mark(w, h, transparent_bg=trans).save(out_path, format="PNG")
        print(f"Generated {name} ({w}x{h})")


if __name__ == "__main__":
    main()
