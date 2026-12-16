"""
Side-by-side contact sheet of Kankotri PDFs: for each name, page 1 of the BEFORE and AFTER file.
  python scripts/contact-sheet.py test-results/pdf/before test-results/pdf/after out.png name1 name2 ...
"""
import sys
from pathlib import Path
import pymupdf

before, after, out, names = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), sys.argv[4:]
W = 220
tiles = []
for n in names:
    row = []
    for folder in (before, after):
        pg = pymupdf.open(folder / f"{n}.pdf")[0]
        z = W / pg.rect.width
        row.append(pg.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False))
    tiles.append((n, row))
import numpy as np
from PIL import Image

H = max(p.height for _, r in tiles for p in r)
cols = 3
cell_w, cell_h = 2 * W + 18, H + 22
rows = (len(tiles) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), "white")
for i, (n, pair) in enumerate(tiles):
    x0, y0 = (i % cols) * cell_w + 6, (i // cols) * cell_h + 18
    for j, pm in enumerate(pair):
        img = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
        sheet.paste(img, (x0 + j * (W + 6), y0))
sheet.save(out)
print("saved", out, f"{len(tiles)} designs, left = before, right = after")
