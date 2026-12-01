// Lavender Dreams — procedural twilight lavender estate used to RENDER the template's artwork offline
// (scripts/render/render-lavender.mjs). Not loaded by the website. Original geometry only.
import * as THREE from "three";

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const SKY = {
  twilight: [[0, "#1c142d"], [0.18, "#33264c"], [0.3, "#5a4980"], [0.38, "#a083b4"], [0.43, "#e1b3c4"], [0.47, "#f3cfc9"], [0.6, "#3a2d48"], [1, "#2a2038"]],
  night: [[0, "#0a0917"], [0.22, "#171530"], [0.36, "#2c2d52"], [0.45, "#4f5180"], [0.6, "#232240"], [1, "#16152a"]],
};

function gradientTexture(stops) {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 512;
  const cx = cv.getContext("2d");
  const g = cx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  cx.fillStyle = g;
  cx.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft radial glow sprite (moon halo, fireflies). */
function glowTexture(inner, outer) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const cx = cv.getContext("2d");
  const g = cx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, inner);
  g.addColorStop(1, outer);
  cx.fillStyle = g;
  cx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A mountain ridge silhouette at depth z, coloured toward the sky with distance. */
function ridge(z, height, base, colour, seed, span = 400) {
  const r = rng(seed);
  const s = new THREE.Shape();
  s.moveTo(-span / 2, base - 20);
  let h = height * (0.5 + r() * 0.5);
  for (let x = -span / 2; x <= span / 2; x += span / 120) {
    h += (r() - 0.5) * height * 0.18;
    h = Math.max(height * 0.25, Math.min(height, h));
    const y = base + h * (0.75 + 0.25 * Math.sin(x * 0.02 + seed));
    s.lineTo(x, y);
  }
  s.lineTo(span / 2, base - 20);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: colour, fog: false }));
  mesh.position.z = z;
  return mesh;
}

/** One lavender spike: an elongated stack of buds (unit height). */
function spikeGeometry() {
  const g = new THREE.SphereGeometry(0.5, 7, 9);
  g.scale(0.045, 0.3, 0.045);
  g.translate(0, 0.82, 0);
  return g;
}

/**
 * Lavender bushes along curving rows that converge to the horizon.
 * Each bush: a dome of grey-green stems and violet spikes (instanced).
 */
function lavenderField({ rows, rowGap, zNear, zFar, seed, pathHalf, density = 1 }) {
  const r = rng(seed);
  const spikeGeo = spikeGeometry();
  const stemGeo = new THREE.CylinderGeometry(0.006, 0.01, 0.8, 4);
  stemGeo.translate(0, 0.4, 0);
  const spikeMat = new THREE.MeshStandardMaterial({ roughness: 0.75, color: "#ffffff" });
  const stemMat = new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#6f7a6a" });
  const bushes = [];
  for (let row = -rows; row <= rows; row++) {
    if (row === 0) continue; // the path runs down the middle
    const xBase = row * rowGap + Math.sign(row) * pathHalf;
    for (let z = zNear; z > zFar; z -= 0.42 + r() * 0.12) {
      const curve = Math.sin(z * 0.04) * 1.6;
      bushes.push([xBase + curve + (r() - 0.5) * 0.1, z, 0.36 + r() * 0.1]);
    }
  }
  const per = Math.round(34 * density);
  const spikes = new THREE.InstancedMesh(spikeGeo, spikeMat, bushes.length * per);
  const stems = new THREE.InstancedMesh(stemGeo, stemMat, bushes.length * per);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const purple = [new THREE.Color("#7d5aa6"), new THREE.Color("#9473c0"), new THREE.Color("#6a4a92"), new THREE.Color("#a78bd0")];
  let k = 0;
  for (const [bx, bz, rad] of bushes) {
    for (let i = 0; i < per; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
      p.set(bx + Math.cos(a) * d, 0, bz + Math.sin(a) * d * 0.7);
      // stems lean outward from the bush centre: a dome
      const lean = (d / rad) * 0.55;
      e.set(Math.sin(a) * lean * 0.7, 0, -Math.cos(a) * lean);
      q.setFromEuler(e);
      const h = 0.75 + r() * 0.35 - (d / rad) * 0.2;
      s.set(1, h, 1);
      m.compose(p, q, s);
      stems.setMatrixAt(k, m);
      spikes.setMatrixAt(k, m);
      const c = purple[Math.floor(r() * purple.length)].clone().offsetHSL(0, 0, (r() - 0.5) * 0.08 + (d / rad) * 0.05);
      spikes.setColorAt(k, c);
      k++;
    }
  }
  const g = new THREE.Group();
  g.add(stems, spikes);
  return g;
}

/** Warm fireflies along the path: additive glow sprites. */
function fireflies(count, seed, { zNear, zFar, spread }) {
  const r = rng(seed);
  const mat = new THREE.SpriteMaterial({ map: glowTexture("rgba(255,226,150,1)", "rgba(255,190,90,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const sp = new THREE.Sprite(mat);
    const z = zNear - r() * (zNear - zFar);
    sp.position.set((r() - 0.5) * spread, 0.35 + r() * 0.8, z);
    const sc = 0.12 + r() * 0.18;
    sp.scale.set(sc, sc, 1);
    g.add(sp);
  }
  return g;
}

/**
 * Builds one shot. Shots: field, path, closeup, night; layers for the opening:
 * layer-sky, layer-mountains, layer-field, layer-fore (transparent except sky).
 */
export function buildScene(renderer, shot) {
  const night = shot === "night";
  const layer = shot.startsWith("layer-") ? shot.slice(6) : null;
  const scene = new THREE.Scene();
  const show = (part) => !layer || layer === part;

  if (show("sky")) {
    scene.background = gradientTexture(night ? SKY.night : SKY.twilight);
    // moon + halo
    const moonY = night ? 30 : 16;
    const moon = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: night ? "#fffdf6" : "#fff9ee", fog: false, toneMapped: false }));
    moon.position.set(night ? 18 : 14, moonY, -180);
    scene.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,245,225,0.55)", "rgba(200,180,230,0)"), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    halo.position.copy(moon.position);
    halo.scale.set(48, 48, 1);
    scene.add(halo);
  }
  if (show("mountains")) {
    const cols = night ? ["#3a3d63", "#2c2d4f", "#1f1f3a"] : ["#8f7faf", "#6e5f8f", "#4f4170"];
    scene.add(ridge(-160, 26, -2, cols[0], 3), ridge(-120, 18, -2, cols[1], 7), ridge(-85, 11, -2, cols[2], 11));
  }

  scene.fog = new THREE.Fog(night ? "#2a2b4a" : "#8c7aa6", 18, 85);
  const moonLight = new THREE.DirectionalLight(night ? "#b9c3ff" : "#e9d9ff", night ? 1.4 : 2.0);
  moonLight.position.set(12, 14, -30);
  const warm = new THREE.DirectionalLight("#ffc7a8", night ? 0.15 : 0.55);
  warm.position.set(-20, 6, 10);
  scene.add(moonLight, warm, new THREE.HemisphereLight(night ? "#5a5f96" : "#b9a4d8", night ? "#141325" : "#2b2035", night ? 0.7 : 1.0));

  if (show("field") || show("fore")) {
    if (!layer) {
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: night ? "#1d1b2c" : "#3a3045", roughness: 1 }));
      ground.rotation.x = -Math.PI / 2;
      scene.add(ground);
      const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 160), new THREE.MeshStandardMaterial({ color: night ? "#5d5a6e" : "#b7a6a0", roughness: 1 }));
      path.rotation.x = -Math.PI / 2;
      path.position.set(0, 0.01, -60);
      scene.add(path);
    }
    if (layer !== "fore") scene.add(lavenderField({ rows: 9, rowGap: 1.25, zNear: layer ? 2 : 8, zFar: -95, seed: 5, pathHalf: 0.4 }));
    if (!layer || layer === "fore") scene.add(lavenderField({ rows: 3, rowGap: 1.25, zNear: 8, zFar: layer ? 2 : 8, seed: 9, pathHalf: 0.4, density: 1.3 }));
  }
  if (!layer && shot !== "closeup") scene.add(fireflies(night ? 60 : 36, 4, { zNear: 4, zFar: -40, spread: 9 }));

  const cam = new THREE.PerspectiveCamera(shot === "closeup" ? 30 : 40, 1, 0.05, 500);
  const shots = {
    field: [[0.4, 2.2, 10], [0, 1.6, -60]],
    night: [[0.4, 2.2, 10], [0, 3.4, -60]],
    path: [[0, 1.05, 4], [0, 1.0, -40]],
    closeup: [[1.9, 0.95, 6.4], [1.6, 0.9, 2]],
  };
  const [pos, look] = layer ? shots.field : shots[shot];
  cam.position.set(...pos);
  cam.lookAt(...look);
  if (shot === "closeup") scene.add(fireflies(10, 8, { zNear: 4, zFar: -6, spread: 4 }));
  return { scene, camera: cam };
}
