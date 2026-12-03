/** What the scratch-to-reveal date is covered with. Each material paints its own foil and leaves its own dust. */
export type Material = {
  dust: string[];
  /** Glyph on the scratching tool (omit for a fingertip). */
  tool?: string;
  brush: number;
  /** Paints the foil; `img` is the template's own painted cover once it has loaded (the drawn version is used until then). */
  paint: (c: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement | null) => void;
  /** Draws one flying bit of dust (default: a dot). `rot` is kept between frames. */
  bit?: (c: CanvasRenderingContext2D, b: { x: number; y: number; r: number; rot?: number }) => void;
};

/** Paints the template's own cover picture over the whole foil (like background-size: cover); false when it has not loaded. */
function paintCover(c: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement | null): boolean {
  if (!img || !img.naturalWidth) return false;
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  return true;
}

export const materials: Record<string, Material> = {
  /** Gold leaf scratched with a coin. */
  gold: {
    dust: ["#F3E0B4", "#D7B269", "#B3894C"],
    tool: "₹",
    brush: 44,
    paint(c, w, h) {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#B3894C");
      g.addColorStop(0.28, "#EBD49B");
      g.addColorStop(0.42, "#FBF1D4");
      g.addColorStop(0.58, "#D8B473");
      g.addColorStop(0.8, "#A87F42");
      g.addColorStop(1, "#E3C583");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 0.16;
      c.strokeStyle = "#7A5A28";
      c.lineWidth = 1; // beaten-leaf hairlines
      for (let i = -h; i < w; i += 7) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + h, h);
        c.stroke();
      }
      c.globalAlpha = 0.1;
      c.fillStyle = "#FFF8E2";
      for (let j = 0; j < 260; j++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      c.globalAlpha = 1;
    },
  },
  /** A sheet of old postage stamps rubbed away with a thumb; the bits that fly off are tiny torn stamps. */
  stamps: {
    dust: ["#7A1F24", "#1F4A36", "#D9B86A", "#F4E7CC", "#A8432F"],
    brush: 52,
    bit(c, b) {
      c.save();
      c.translate(b.x, b.y);
      b.rot = (b.rot ?? Math.random() * 6.283) + 0.09;
      c.rotate(b.rot);
      c.fillRect(-b.r * 1.6, -b.r * 2, b.r * 3.2, b.r * 4);
      c.restore();
    },
    paint(c, w, h, img) {
      if (paintCover(c, w, h, img)) return;
      const cols = ["#7A1F24", "#1F4A36", "#8C5A1E", "#2E3F6E", "#A8432F"], s = 46;
      c.fillStyle = "#EFE2C6";
      c.fillRect(0, 0, w, h); // a sheet of old stamps
      for (let y = 0; y < h; y += s * 1.2) {
        for (let x = 0; x < w; x += s) {
          c.fillStyle = cols[Math.floor(x / s + Math.floor(y / (s * 1.2)) * 2) % cols.length];
          c.fillRect(x + 6, y + 6, s - 12, s * 1.2 - 12);
          c.strokeStyle = "rgba(244,231,204,.7)";
          c.lineWidth = 1.5;
          c.strokeRect(x + 10, y + 10, s - 20, s * 1.2 - 20);
          c.fillStyle = "#EFE2C6"; // the perforations
          for (let p = x + 3; p < x + s; p += 6) {
            c.beginPath();
            c.arc(p, y + 1, 2, 0, 6.283);
            c.fill();
          }
        }
      }
    },
  },
  /** Emerald gift wrap with a gold-foil lattice, unwrapped by hand; the bits that fly off are torn shreds of paper. */
  giftwrap: {
    dust: ["#0E4A38", "#145C46", "#D9B86A", "#F3DFA2", "#0A3328"],
    brush: 52,
    bit(c, b) {
      c.save();
      c.translate(b.x, b.y);
      b.rot = b.rot ?? Math.random() * 6.283;
      c.rotate(b.rot);
      b.rot += 0.1;
      c.fillRect(-b.r * 2.2, -b.r * 0.9, b.r * 4.4, b.r * 1.8);
      c.restore();
    },
    paint(c, w, h, img) {
      if (paintCover(c, w, h, img)) return;
      const g = c.createLinearGradient(0, 0, w, h); // emerald paper
      g.addColorStop(0, "#0B3D2E");
      g.addColorStop(0.5, "#145C46");
      g.addColorStop(1, "#0A3328");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(217,184,106,.55)"; // a gold-foil damask lattice
      c.lineWidth = 1.2;
      for (let y = -20; y < h + 40; y += 36) {
        for (let x = ((y / 36) % 2) * 22 - 22; x < w + 44; x += 44) {
          c.beginPath();
          c.moveTo(x, y - 14);
          c.quadraticCurveTo(x + 11, y, x, y + 14);
          c.quadraticCurveTo(x - 11, y, x, y - 14);
          c.stroke();
          c.beginPath();
          c.arc(x, y, 2.2, 0, 6.283);
          c.fillStyle = "rgba(243,223,162,.6)";
          c.fill();
        }
      }
      const sh = c.createLinearGradient(0, h, w, 0); // a soft sheen across the creases
      sh.addColorStop(0, "rgba(255,255,255,0)");
      sh.addColorStop(0.5, "rgba(255,255,255,.14)");
      sh.addColorStop(0.62, "rgba(255,255,255,0)");
      c.fillStyle = sh;
      c.fillRect(0, 0, w, h);
    },
  },
  /** Red kumkum powder wiped away with a hand, swirled with a little chandan. */
  kumkum: {
    dust: ["#D7263D", "#B5172C", "#F2C14E", "#F7DC8F"],
    brush: 50,
    paint(c, w, h, img) {
      if (paintCover(c, w, h, img)) return;
      c.fillStyle = "#C81E33";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { // powdery red, with swirls of chandan
        c.globalAlpha = 0.12 + Math.random() * 0.2;
        c.fillStyle = Math.random() < 0.7 ? (Math.random() < 0.5 ? "#E23A4E" : "#9E1224") : "#F2C96B";
        c.beginPath();
        c.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
  /** The white salt crust of the Rann brushed away with a hand; the bits that fly off are little salt crystals. */
  salt: {
    dust: ["#FFFFFF", "#F4F7FB", "#E3EBF4", "#D3DFEC", "#FFF8EE"],
    brush: 54,
    bit(c, b) {
      c.save();
      c.translate(b.x, b.y);
      b.rot = (b.rot ?? Math.random() * 6.283) + 0.06;
      c.rotate(b.rot);
      c.beginPath();
      c.moveTo(0, -b.r * 1.6);
      c.lineTo(b.r * 1.1, 0);
      c.lineTo(0, b.r * 1.6);
      c.lineTo(-b.r * 1.1, 0);
      c.closePath();
      c.fill();
      c.restore();
    },
    paint(c, w, h, img) {
      if (paintCover(c, w, h, img)) return;
      c.fillStyle = "#EEF2F7";
      c.fillRect(0, 0, w, h); // white salt crust with hexagon ridges
      c.strokeStyle = "rgba(255,255,255,.95)";
      c.lineWidth = 5;
      const s = 42;
      for (let y = -s; y < h + s; y += s * 1.5) {
        for (let x = -s; x < w + s; x += s * 1.73) {
          const ox = Math.round(y / (s * 1.5)) % 2 ? s * 0.86 : 0;
          c.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = k * 1.047 + 0.52;
            c.lineTo(x + ox + Math.cos(a) * s, y + Math.sin(a) * s);
          }
          c.closePath();
          c.stroke();
        }
      }
      c.globalAlpha = 0.5;
      c.fillStyle = "#fff";
      for (let j = 0; j < 600; j++) c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
      c.globalAlpha = 1;
    },
  },
  /** Rose petals heaped on a marble slab, brushed away with a hand; the bits that fly off are little petals. */
  petals: {
    dust: ["#B5122E", "#D7263D", "#F4A6B8", "#F8C9D4", "#2F6B3F"],
    brush: 54,
    bit(c, b) {
      c.save();
      c.translate(b.x, b.y);
      b.rot = b.rot ?? Math.random() * 6.283;
      c.rotate(b.rot);
      b.rot += 0.08;
      c.beginPath();
      c.ellipse(0, 0, b.r * 2.4, b.r * 1.3, 0, 0, 6.283);
      c.fill();
      c.restore();
    },
    paint(c, w, h, img) {
      if (paintCover(c, w, h, img)) return;
      c.fillStyle = "#F3ECE4"; // the marble slab underneath
      c.fillRect(0, 0, w, h);
      const cols = ["#B5122E", "#C81E3A", "#D7263D", "#E35D78", "#F4A6B8", "#F8C9D4"];
      for (let i = 0; i < 420; i++) { // a thick heap of rose petals
        const x = Math.random() * w, y = Math.random() * h, r = 9 + Math.random() * 13;
        c.save();
        c.translate(x, y);
        c.rotate(Math.random() * 6.283);
        const g = c.createRadialGradient(-r * 0.3, -r * 0.2, 1, 0, 0, r * 1.4);
        g.addColorStop(0, cols[(Math.random() * cols.length) | 0]);
        g.addColorStop(1, i % 5 ? "#8E0E24" : "#E9A0B2");
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 0, r * 1.2, r * 0.8, 0, 0, 6.283);
        c.fill();
        c.restore();
      }
      c.globalAlpha = 0.9; // a few leaves
      c.fillStyle = "#2F6B3F";
      for (let j = 0; j < 14; j++) {
        c.save();
        c.translate(Math.random() * w, Math.random() * h);
        c.rotate(Math.random() * 6.283);
        c.beginPath();
        c.ellipse(0, 0, 12, 5, 0, 0, 6.283);
        c.fill();
        c.restore();
      }
      c.globalAlpha = 1;
    },
  },
  /** Rangoli powder swept aside with a hand: concentric rings of coloured dots round a glowing diya. */
  rangoli: {
    dust: ["#F4C03A", "#E2453B", "#F2A33C", "#6FBF73", "#F7E7A6"],
    brush: 50,
    paint(c, w, h) {
      const g = c.createLinearGradient(0, 0, w, h); // a swept floor, not a flag
      g.addColorStop(0, "#2B1430");
      g.addColorStop(0.55, "#3A1A2A");
      g.addColorStop(1, "#241026");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2;
      const cols = ["#F4C03A", "#E2453B", "#F2A33C", "#6FBF73", "#4C7FD1", "#F7E7A6"];
      for (let ring = 1; ring <= 6; ring++) {
        const rr = R * (ring / 6) * 1.15, n = 8 + ring * 7, col = cols[ring % cols.length], rad = Math.max(2.5, 8 - ring * 0.7);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + ring * 0.22;
          const x = cx + Math.cos(a) * rr * 1.35, y = cy + Math.sin(a) * rr * 0.8;
          const rg = c.createRadialGradient(x, y, 0, x, y, rad);
          rg.addColorStop(0, col);
          rg.addColorStop(0.55, col);
          rg.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = rg;
          c.beginPath();
          c.arc(x, y, rad, 0, 6.283);
          c.fill();
        }
      }
      const lamp = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); // the diya at the centre
      lamp.addColorStop(0, "rgba(255,214,120,.95)");
      lamp.addColorStop(0.35, "rgba(244,160,60,.35)");
      lamp.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = lamp;
      c.beginPath();
      c.arc(cx, cy, R * 0.5, 0, 6.283);
      c.fill();
      c.globalAlpha = 0.45; // loose powder
      for (let j = 0; j < 900; j++) {
        c.fillStyle = cols[(Math.random() * cols.length) | 0];
        c.beginPath();
        c.arc(Math.random() * w, Math.random() * h, Math.random() * 1.7, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
};
