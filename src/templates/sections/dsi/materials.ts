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
};
