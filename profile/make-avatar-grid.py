"""Turn profile/avatar.png into a 40x40 brightness grid (avatar-grid.json).

Only needed when the photo changes. Requires Pillow: pip install pillow
The photo should have its background removed (transparent PNG): cells that
are mostly transparent become -1 and are left empty in the header card.
Crop fractions below frame the face (hair to chin) for the current photo;
adjust them if a new photo is framed differently.
"""
import json
from pathlib import Path

from PIL import Image, ImageEnhance

here = Path(__file__).parent
im = Image.open(here / "avatar.png").convert("RGBA")
w, h = im.size
crop = im.crop((int(w * 0.38), int(h * 0.05), int(w * 0.79), int(h * 0.52)))

gray = ImageEnhance.Contrast(
    crop.convert("L").point(lambda p: int(255 * (p / 255) ** 1.4))
).enhance(1.2)
alpha = crop.split()[3]

small_gray = list(gray.resize((40, 40), Image.LANCZOS).getdata())
small_alpha = list(alpha.resize((40, 40), Image.LANCZOS).getdata())

grid = []
for y in range(40):
    row = []
    for x in range(40):
        i = y * 40 + x
        if small_alpha[i] < 90:  # mostly background -> leave the square empty
            row.append(-1)
        else:
            row.append(max(0, min(6, round(small_gray[i] / 255 * 6))))
    grid.append(row)

(here / "avatar-grid.json").write_text(json.dumps(grid))
print("avatar-grid.json written — now run: node profile/build.mjs")
