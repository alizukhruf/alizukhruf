"""Turn profile/avatar.png into the 40x40 square portrait used by the header.

Writes avatar-grid.json (brightness levels, -1 = empty background cell) and
avatar-colors.json (real sampled colours, null = empty). The header card
uses the colours for maximum visibility.

Only needed when the photo changes. Requires Pillow: pip install pillow
The photo should have its background removed (transparent PNG), with stray
marks cleaned so only the person remains. Crop fractions below frame a
close head-and-shoulders shot for the current photo; adjust them if a new
photo is framed differently.
"""
import json
from pathlib import Path

from PIL import Image, ImageEnhance

here = Path(__file__).parent
im = Image.open(here / "avatar.png").convert("RGBA")
w, h = im.size
crop = im.crop((int(w * 0.222), int(h * 0.195), int(w * 0.688), int(h * 0.410)))

# Visibility boost: richer colour, stronger contrast, a little brighter.
crop = ImageEnhance.Color(crop).enhance(1.25)
crop = ImageEnhance.Contrast(crop).enhance(1.12)
crop = ImageEnhance.Brightness(crop).enhance(1.08)

small = crop.resize((40, 40), Image.LANCZOS)
px = list(small.getdata())

grid, colors = [], []
for y in range(40):
    grow, crow = [], []
    for x in range(40):
        r, g, b, a = px[y * 40 + x]
        if a < 90:  # mostly background -> leave the square empty
            grow.append(-1)
            crow.append(None)
        else:
            lum = round(0.299 * r + 0.587 * g + 0.114 * b)
            grow.append(max(0, min(6, round(lum / 255 * 6))))
            crow.append(f"#{r:02x}{g:02x}{b:02x}")
    grid.append(grow)
    colors.append(crow)

(here / "avatar-grid.json").write_text(json.dumps(grid))
(here / "avatar-colors.json").write_text(json.dumps(colors))
print("avatar grid + colours written — now run: node profile/build.mjs")
