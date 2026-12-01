/**
 * Patola motif library. Ikat motifs are designed on a grid (each cell is a dyed section of thread),
 * so they are stored here as pixel maps and converted to compact SVG paths.
 *
 * All motifs are original drawings for Wediza on traditional Patola themes.
 * Cell codes map to palette roles, so motifs follow any palette:
 *   r = accent (madder ruby)   g = accent2 (parrot green)   i = text (indigo)
 *   y = line (turmeric gold)   w = surface (ivory)          . = empty
 */

export type MotifName =
  "ratan" | "phul" | "pan" | "popat" | "kunjar" | "kalash" | "chhabdi";
export type CellRole = "r" | "g" | "i" | "y" | "w";

export const motifs: Record<MotifName, string[]> = {
  // Ratan chok: the jewel square, concentric stepped diamonds.
  ratan: [
    "....y....",
    "...yry...",
    "..yrwry..",
    ".yrwiwry.",
    "yrwiyiwry",
    ".yrwiwry.",
    "..yrwry..",
    "...yry...",
    "....y....",
  ],
  // Phul: an eight-petalled flower.
  phul: [
    "....r....",
    ".r.rrr.r.",
    "..rryrr..",
    ".rryiyrr.",
    "rryiwiyrr",
    ".rryiyrr.",
    "..rryrr..",
    ".r.rrr.r.",
    "....r....",
  ],
  // Pan: a heart-shaped leaf with a golden vein.
  pan: [
    ".gg...gg.",
    "gggg.gggg",
    "ggggygggg",
    "ggggygggg",
    ".gggyggg.",
    "..ggygg..",
    "...gyg...",
    "....g....",
    "....y....",
  ],
  // Popat: a parrot facing right, golden wing, ruby beak.
  popat: [
    "......gggg..",
    ".....ggggigr",
    ".....gggggrr",
    "....ggggg...",
    "...gggggg...",
    "..ggyyggg...",
    ".ggyyyggg...",
    "gggyygggg...",
    "g..gggg.....",
    "......y.y...",
  ],
  // Kunjar: an elephant facing right, ruby saddle cloth with gold trim.
  kunjar: [
    "....iiiiii....",
    "...iiiiiiiiii.",
    "..irrrrrriiiii",
    ".iryyyyyriiiii",
    ".irrrrrrriiwii",
    "iiiiiiiiiiiiii",
    ".iiiiiiiiiiiyi",
    ".ii.ii.ii.ii.i",
    ".ii.ii.ii.ii.i",
    ".yy.yy.yy.yy..",
  ],
  // Kalash: the auspicious pot with mango leaves and coconut.
  kalash: [
    ".g..y..g.",
    "..g.y.g..",
    "...yyy...",
    "..rrrrr..",
    ".rrryrrr.",
    "rrryiyrrr",
    "rrrryrrrr",
    ".rrrrrrr.",
    "..rrrrr..",
    "...yyy...",
    "..yyyyy..",
  ],
  // Chhabdi: a woven basket holding three flowers.
  chhabdi: [
    ".r...r...r.",
    "ryr.ryr.ryr",
    ".r.g.r.g.r.",
    "yyyyyyyyyyy",
    "iyiyiyiyiyi",
    ".iyiyiyiyi.",
    "..iyiyiyi..",
    "...yyyyy...",
  ],
};

export type BandRoles = { top: CellRole; bottom: CellRole };

/**
 * One repeat of a Patola border band, as a pixel map: a stripe with ikat "teeth", a gold thread,
 * a field of motifs on ivory, then the mirror image in the second colour.
 */
export function bandTile(
  seq: MotifName[],
  { top, bottom }: BandRoles,
): { map: string[]; w: number; h: number } {
  const field = 12;
  const gap = 2;
  const h = 20;
  const w = seq.reduce((sum, n) => sum + motifSize(n).w + gap, 0);
  const grid = Array.from({ length: h }, () => Array<string>(w).fill("w"));
  const row = (y: number, f: (x: number) => string) =>
    grid[y].forEach((_, x) => (grid[y][x] = f(x)));
  row(0, () => top);
  row(1, () => top);
  row(2, () => "y");
  row(3, (x) => (x % 2 === 0 ? top : "w"));
  row(16, (x) => (x % 2 === 1 ? bottom : "w"));
  row(17, () => "y");
  row(18, () => bottom);
  row(19, () => bottom);
  let x0 = gap / 2;
  for (const n of seq) {
    const { w: mw, h: mh } = motifSize(n);
    const oy = 4 + Math.floor((field - mh) / 2);
    motifs[n].forEach((r, y) =>
      [...r].forEach((c, x) => c !== "." && (grid[oy + y][x0 + x] = c)),
    );
    x0 += mw + gap;
  }
  return { map: grid.map((r) => r.join("")), w, h };
}

export function motifSize(name: MotifName): { w: number; h: number } {
  const m = motifs[name];
  return { w: Math.max(...m.map((r) => r.length)), h: m.length };
}

/**
 * Convert a pixel map to one SVG path per colour role, merging horizontal runs of equal cells
 * (far fewer nodes than one rect per cell). Coordinates are in cell units.
 */
export function pixelPaths(
  map: string[],
  ox = 0,
  oy = 0,
): Partial<Record<CellRole, string>> {
  const out: Partial<Record<CellRole, string>> = {};
  map.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let run = 1;
      while (x + run < row.length && row[x + run] === c) run++;
      if (c !== ".") {
        const role = c as CellRole;
        out[role] = `${out[role] ?? ""}M${ox + x} ${oy + y}h${run}v1h-${run}z`;
      }
      x += run;
    }
  });
  return out;
}

/**
 * Points of a diamond whose edges are staircases (the ikat stepped edge), in a 0..100 box.
 * `steps` = steps per edge. `k` scales about the centre: at k = steps / (steps + 1) the teeth of
 * neighbouring diamonds in a lattice meet tip to tip, leaving the stepped channel seen in ikat.
 */
export function steppedDiamondPoints(steps: number, k = 1): [number, number][] {
  const n = Math.max(1, Math.round(steps));
  const d = 50 / n;
  const pts: [number, number][] = [];
  // top → right
  for (let i = 0; i < n; i++)
    pts.push([50 + i * d, i * d], [50 + (i + 1) * d, i * d]);
  // right → bottom
  for (let i = 0; i < n; i++)
    pts.push([100 - i * d, 50 + i * d], [100 - i * d, 50 + (i + 1) * d]);
  // bottom → left
  for (let i = 0; i < n; i++)
    pts.push([50 - i * d, 100 - i * d], [50 - (i + 1) * d, 100 - i * d]);
  // left → top
  for (let i = 0; i < n; i++)
    pts.push([i * d, 50 - i * d], [i * d, 50 - (i + 1) * d]);
  const r = (v: number) => Math.round((50 + (v - 50) * k) * 100) / 100;
  return pts.map(([x, y]) => [r(x), r(y)]);
}

export const steppedDiamondClip = (steps: number, k = 1) =>
  `polygon(${steppedDiamondPoints(steps, k)
    .map(([x, y]) => `${x}% ${y}%`)
    .join(", ")})`;
export const steppedDiamondSvg = (steps: number, k = 1) =>
  steppedDiamondPoints(steps, k)
    .map(([x, y]) => `${x},${y}`)
    .join(" ");

/** Grid placement of item `i` in a diamond lattice with `cols` diamonds per row (1-based lines). */
export function latticeCell(
  i: number,
  cols: number,
): { col: number; row: number } {
  const j = i % cols;
  const r = Math.floor(i / cols);
  return { col: j + 1, row: 2 * r + (j % 2) + 1 };
}

/** Which motif marks which kind of function. */
export function eventMotif(kind: string): MotifName {
  return (
    (
      {
        haldi: "phul",
        mehndi: "pan",
        garba: "popat",
        sangeet: "popat",
        ceremony: "kalash",
        reception: "kunjar",
      } as Record<string, MotifName>
    )[kind] ?? "ratan"
  );
}
