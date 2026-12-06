# usage: python3 -I boards.py <screenshots_dir> <board_name> <viewport desktop|mobile> <label=file>...
# Crops each image to its viewport (above the fold), scales, tiles into a labeled grid.
import sys
from PIL import Image, ImageDraw, ImageFont
root, name, vp, *pairs = sys.argv[1:]
W, H, cols = (720, 450, 3) if vp == "desktop" else (300, 650, 6)
font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
bar = 36
tiles = []
for p in pairs:
    label, f = p.split("=", 1)
    im = Image.open(f"{root}/{f}").convert("RGB")
    vh = int(im.width * (900 / 1440 if vp == "desktop" else 844 / 390))
    im = im.crop((0, 0, im.width, min(vh, im.height))).resize((W, int(W * min(vh, im.height) / im.width)))
    t = Image.new("RGB", (W, H + bar), "white")
    t.paste(im, (0, bar))
    d = ImageDraw.Draw(t)
    d.rectangle((0, 0, W, bar), fill="#111" if label.startswith("SUBJECT") else "#666")
    d.text((10, 6), label, fill="white", font=font)
    tiles.append(t)
rows = (len(tiles) + cols - 1) // cols
g = 12
board = Image.new("RGB", (cols * W + (cols + 1) * g, rows * (H + bar) + (rows + 1) * g), "#ddd")
for i, t in enumerate(tiles):
    board.paste(t, (g + (i % cols) * (W + g), g + (i // cols) * (H + bar + g)))
board.save(f"{root}/boards/{name}.webp", quality=80)
print(name, board.size)
