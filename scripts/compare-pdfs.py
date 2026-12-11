"""
Compare two folders of Kankotri PDFs (made by tests/pdf/kankotri-render.test.ts) page by page.
  python scripts/compare-pdfs.py test-results/pdf/before test-results/pdf/after [diff-dir]
Per file it reports: page count and size, text equality (Gujarati/Hindi/English), embedded image count,
and the share of pixels that differ after rasterising each page at 72 dpi. Exit code 1 if anything differs.
"""
import json, sys
from pathlib import Path
import numpy as np
import pymupdf

THRESHOLD = 12        # per-channel difference that counts as "different"
MAX_DIFF_SHARE = 0.002  # more than 0.2% of pixels differing = a real change (anti-aliasing noise stays below)


def raster(page):
    pix = page.get_pixmap(dpi=72, alpha=False)
    return np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w, pix.n).astype(np.int16)


def compare(a: Path, b: Path, out: Path | None):
    notes, worst = [], 0.0
    da, db = pymupdf.open(a), pymupdf.open(b)
    if len(da) != len(db):
        return [f"page count {len(da)} -> {len(db)}"], 1.0
    for i, (pa, pb) in enumerate(zip(da, db), 1):
        if (round(pa.rect.width), round(pa.rect.height)) != (round(pb.rect.width), round(pb.rect.height)):
            notes.append(f"p{i} size {pa.rect.width:.0f}x{pa.rect.height:.0f} -> {pb.rect.width:.0f}x{pb.rect.height:.0f}")
        if pa.get_text().split() != pb.get_text().split():
            notes.append(f"p{i} text differs")
        ia, ib = len(pa.get_images()), len(pb.get_images())
        if ia != ib:
            notes.append(f"p{i} images {ia} -> {ib}")
        ra, rb = raster(pa), raster(pb)
        if ra.shape != rb.shape:
            continue
        share = float((np.abs(ra - rb).max(axis=2) > THRESHOLD).mean())
        worst = max(worst, share)
        if share > MAX_DIFF_SHARE:
            notes.append(f"p{i} {share:.2%} of pixels differ")
            if out:
                out.mkdir(parents=True, exist_ok=True)
                mask = (np.abs(ra - rb).max(axis=2) > THRESHOLD)
                img = np.full(ra.shape, 255, dtype=np.uint8)
                img[mask] = (220, 30, 30)
                pm = pymupdf.Pixmap(pymupdf.csRGB, ra.shape[1], ra.shape[0], img.tobytes(), False)
                pm.save(out / f"{a.stem}-p{i}.png")
    return notes, worst


def main():
    before, after = Path(sys.argv[1]), Path(sys.argv[2])
    out = Path(sys.argv[3]) if len(sys.argv) > 3 else None
    names = sorted(p.name for p in before.glob("*.pdf"))
    changed, missing, same = [], [], 0
    for n in names:
        if not (after / n).exists():
            missing.append(n)
            continue
        notes, worst = compare(before / n, after / n, out)
        if notes:
            changed.append((n, notes))
        else:
            same += 1
    extra = sorted(p.name for p in after.glob("*.pdf") if not (before / p.name).exists())
    print(f"compared {len(names)} | identical {same} | changed {len(changed)} | missing after {len(missing)} | new {len(extra)}")
    for n, notes in changed:
        print(f"  CHANGED {n}: " + "; ".join(notes))
    for n in missing:
        print(f"  MISSING {n}")
    sys.exit(1 if changed or missing else 0)


main()
