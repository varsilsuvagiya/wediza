/** What the scratch-to-reveal date is covered with. Each material paints its own foil and leaves its own dust. */
export type Material = {
  dust: string[];
  /** Glyph on the scratching tool (omit for a fingertip). */
  tool?: string;
  brush: number;
  paint: (c: CanvasRenderingContext2D, w: number, h: number) => void;
};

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
