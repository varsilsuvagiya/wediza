// Scene of go-anavaran.mjs. The silk is a real cloth: dropped over the block, then drawn off to the right.
import { drape, fbm, grid, mat, max, noise, put, rr, shoot, silk, T, tex } from "kit";

const X0 = -41, X1 = 34, TOP = 36, FLOOR = -92, Z1 = 14, Z0 = -40; // the block, world units
export const draw = (W, N) => shoot(W, N, (s) => {
  const nu = 170, nv = 170;
  const hit = (p) => {
    let f = 0;
    if (p.y < FLOOR + 0.5) { p.y = FLOOR + 0.5; f = 0.55; }
    const e = 0.9, ix = Math.min(p.x - (X0 - e), X1 + e - p.x), iz = Math.min(p.z - (Z0 - e), Z1 + e - p.z), iy = TOP + e - p.y;
    if (ix > 0 && iz > 0 && iy > 0) { if (iy <= ix && iy <= iz) { p.y = TOP + e; f = 0.7; } else if (iz < ix) p.z += p.z > (Z0 + Z1) / 2 ? iz : -iz; else p.x += p.x > (X0 + X1) / 2 ? ix : -ix; f = max(f, 0.1); }
    return f;
  };
  const SIZE = 108, TURN = -0.62, CX = 16, CZ = -13;
  const at = drape(nu, nv, (u, v) => { const a = (u - 0.5) * SIZE, b = (v - 0.5) * SIZE; return [CX + a * Math.cos(TURN) - b * Math.sin(TURN), TOP + 3 + 11 * fbm(u * 9 + v * 4, v * 3) + 2 * fbm(u * 24, v * 9), CZ + a * Math.sin(TURN) + b * Math.cos(TURN)]; }, hit, { steps: 430, g: 0.03, rounds: 14, keep: 0.975 });
  const g = grid(nu, nv, (u, v, i, j) => at(i, j));
  const weave = tex(128, 128, (c) => { c.fillStyle = "#808080"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? "#8c8c8c" : "#747474"; c.fillRect(0, i * 2, 128, 1.4); } }, { srgb: false, rep: [40, 40] });
  put(s, g, silk("#c99238", { roughness: 0.36, metalness: 0.5, sheenColor: new T.Color("#ffdf9a"), sheen: 0.7, bumpMap: weave, bumpScale: 0.25 }));
  // polished black stone with a thin gold inlay along its edge
  const stone = tex(1024, 2048, (c, w, h) => { c.fillStyle = "#0d0c0d"; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(${i % 3 ? "150,140,130" : "196,150,80"},${rr(0.02, 0.07)})`; c.lineWidth = rr(0.6, 2.6); c.beginPath(); let x = rr(0, w), y = rr(-200, h); c.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rr(-40, 110); y += rr(20, 150); c.quadraticCurveTo(x - rr(-30, 60), y - rr(10, 60), x, y); } c.stroke(); } });
  const black = new T.MeshPhysicalMaterial({ color: "#ffffff", map: stone, roughness: 0.3, specularIntensity: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.15, envMapIntensity: 0.35 });
  put(s, new T.BoxGeometry(X1 - X0, TOP - FLOOR, Z1 - Z0), black, new T.Vector3((X0 + X1) / 2, (TOP + FLOOR) / 2, (Z0 + Z1) / 2));
  const gold = mat("#e0a84c", { metalness: 1, roughness: 0.24, envMapIntensity: 1.1 }); for (const y of [TOP - 2.4, FLOOR + 4]) put(s, new T.BoxGeometry(X1 - X0 + 0.3, 0.35, Z1 - Z0 + 0.3), gold, new T.Vector3((X0 + X1) / 2, y, (Z0 + Z1) / 2));
  put(s, new T.PlaneGeometry(400, 260), new T.MeshPhysicalMaterial({ color: "#050405", roughness: 0.42, specularIntensity: 0.4, clearcoat: 0.15, envMapIntensity: 0.3 }), new T.Vector3(0, FLOOR, 30), [-Math.PI / 2, 0, 0]);
  put(s, grid(40, 40, (u, v) => [(u - 0.5) * 420, v * 300 - 110, -130 + 3 * noise(u * 9, v * 2)]), new T.MeshPhysicalMaterial({ color: "#0a0705", roughness: 1, specularIntensity: 0, envMapIntensity: 0.05, side: T.DoubleSide }));
}, { eye: [50, 74, 360], key: { at: [-90, 170, 150], size: 26, col: "#ffe3b0", i: 3.4 }, sky: { col: "#c0aa90", i: 0.22 }, room: [0.05, 0.042, 0.036], env: 1,
  panels: [[12, 44, -30, 18, 22, [1, 0.88, 0.66], 9], [9, 50, 34, 8, 12, [1, 0.8, 0.52], 5], [50, 8, 0, 42, 8, [1, 0.9, 0.7], 3]], expo: 1.02,
  paint: (g) => { // three beams from above
    g.globalCompositeOperation = "lighter"; g.filter = "blur(" + g.canvas.width / 130 + "px)";
    for (const [x0, x1, w, a] of [[28, 30, 17, 0.2], [55, 56, 20, 0.27], [84, 80, 16, 0.2]]) { const f = g.createLinearGradient(0, -6, 0, 92); f.addColorStop(0, `rgba(255,214,140,${a * 1.9})`); f.addColorStop(0.5, `rgba(255,200,120,${a * 0.75})`); f.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = f; g.beginPath(); g.moveTo(x0 - 2, -6); g.lineTo(x0 + 2, -6); g.lineTo(x1 + w, 92); g.lineTo(x1 - w, 92); g.fill(); }
    g.filter = "none"; let q = 5; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { const y = R() * 74, x = R() * 100; g.fillStyle = `rgba(255,222,160,${0.08 + 0.35 * R() ** 3})`; g.beginPath(); g.arc(x, y, 0.08 + 0.16 * R(), 0, 7); g.fill(); } g.globalCompositeOperation = "source-over"; } });
