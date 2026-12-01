// Garden Romance — procedural 3D glasshouse used to RENDER the template's artwork offline
// (scripts/render/render-glasshouse.mjs). Not loaded by the website. Original geometry only.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const C = {
  iron: "#1f3a2e",
  ironHi: "#2e5242",
  glass: "#bcd9cf",
  stone: "#b5aa94",
  stoneDark: "#a59d8d",
  lawn: "#55703f",
  hedge: "#2f4a2a",
  water: "#3f5f58",
  leafA: "#2f5a35",
  leafB: "#4a7a3c",
  leafC: "#1f4029",
  trunk: "#6b5a44",
};

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A lanceolate leaf card (pointing +Y), lightly cupped. */
function leafGeo(len = 1, wid = 0.35) {
  const segU = 4, segV = 6, pos = [], idx = [];
  for (let j = 0; j <= segV; j++) {
    const v = j / segV, w = wid * Math.sin(Math.PI * Math.pow(v, 0.8));
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      pos.push(u * w * 0.5, v * len, 0.15 * Math.abs(u) * w - 0.12 * v * v * len);
    }
  }
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      idx.push(a, a + segU + 1, a + 1, a + 1, a + segU + 1, a + segU + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Many leaves as one instanced mesh: clumps (bushes/ferns) at given centres. */
function foliage(clumps, seed, opts = {}) {
  const r = rng(seed);
  const per = opts.per ?? 160;
  const geo = leafGeo(opts.len ?? 0.55, opts.wid ?? 0.22);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.65, side: THREE.DoubleSide, color: "#ffffff" });
  const mesh = new THREE.InstancedMesh(geo, mat, clumps.length * per);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const cols = [new THREE.Color(C.leafA), new THREE.Color(C.leafB), new THREE.Color(C.leafC)];
  let k = 0;
  for (const [cx, cy, cz, rad, h] of clumps) {
    for (let i = 0; i < per; i++) {
      const a = r() * Math.PI * 2;
      if (opts.crown) {
        // leaves on an ellipsoidal crown shell (trees, shrubs)
        const u = r() * 2 - 1, rr = Math.cbrt(0.55 + r() * 0.45);
        const sxz = Math.sqrt(1 - u * u) * rad * rr;
        p.set(cx + Math.cos(a) * sxz, cy + h * 0.5 + u * h * 0.5 * rr, cz + Math.sin(a) * sxz);
      } else {
        const d = Math.sqrt(r()) * rad, y = cy + r() * h;
        p.set(cx + Math.cos(a) * d, y, cz + Math.sin(a) * d);
      }
      e.set(-0.6 - r() * 0.9, a + Math.PI / 2 + (r() - 0.5), (r() - 0.5) * 0.6);
      q.setFromEuler(e);
      const sc = (opts.scale ?? 1) * (0.7 + r() * 0.7);
      s.set(sc, sc, sc);
      m.compose(p, q, s);
      mesh.setMatrixAt(k, m);
      // Fake occlusion: leaves deep inside / low in the clump are darker, outer ones catch light.
      const dx = p.x - cx, dz = p.z - cz;
      const outer = Math.min(1, Math.sqrt(dx * dx + dz * dz) / Math.max(0.01, rad));
      const high = Math.min(1, Math.max(0, (p.y - cy) / Math.max(0.01, h)));
      const shade = -0.16 + 0.2 * outer + 0.1 * high;
      mesh.setColorAt(k, cols[Math.floor(r() * 3)].clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, shade + (r() - 0.5) * 0.06));
      k++;
    }
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** A palm: curved trunk + arching fronds made of leaflet cards. */
function palm(x, z, h, seed) {
  const g = new THREE.Group();
  const r = rng(seed);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, h, 10), new THREE.MeshStandardMaterial({ color: C.trunk, roughness: 0.9 }));
  trunk.position.set(x, h / 2, z);
  trunk.castShadow = true;
  g.add(trunk);
  const leaflet = leafGeo(0.7, 0.12);
  const mat = new THREE.MeshStandardMaterial({ color: C.leafB, roughness: 0.6, side: THREE.DoubleSide });
  const count = 12 * 22;
  const inst = new THREE.InstancedMesh(leaflet, mat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  let k = 0;
  for (let f = 0; f < 12; f++) {
    const yaw = (f / 12) * Math.PI * 2 + r() * 0.3;
    for (let i = 0; i < 22; i++) {
      const t = i / 22, len = 2.2;
      const dx = Math.cos(yaw) * t * len, dz = Math.sin(yaw) * t * len, dy = 0.6 * t - 1.4 * t * t;
      for (const side of [-1, 1]) {
        if (k >= count) break;
        p.set(x + dx, h + dy, z + dz);
        e.set(0.4 - t, yaw + side * 1.2, side * 0.6);
        q.setFromEuler(e);
        m.compose(p, q, s.set(1 - t * 0.5, 1 - t * 0.5, 1));
        inst.setMatrixAt(k++, m);
      }
    }
  }
  inst.count = k;
  inst.castShadow = true;
  g.add(inst);
  return g;
}

/** Thin iron bar between two points. */
function bar(a, b, w, mat) {
  const d = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), mat);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  mesh.castShadow = true;
  return mesh;
}

/**
 * The glasshouse: a barrel-vaulted nave (along -Z) with an arched entrance pavilion facing +Z.
 * Returns { group, doors: { left, right } } — doors hinge on their outer edges.
 */
function glasshouse(env, { lit = false } = {}) {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: C.iron, roughness: 0.45, metalness: 0.55, envMap: env });
  const glass = new THREE.MeshPhysicalMaterial({ color: C.glass, roughness: 0.04, metalness: 0, transparent: true, opacity: lit ? 0.2 : 0.17, envMap: env, envMapIntensity: 3, side: THREE.DoubleSide, depthWrite: false });
  const W = 13, L = 22, H = 5.2, R = W / 2;
  // stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.5, L + 0.6), new THREE.MeshStandardMaterial({ color: C.stone, roughness: 0.85 }));
  plinth.position.set(0, 0.25, -L / 2);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);
  // side walls: glass + mullions
  for (const sx of [-R, R]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(L, H), glass);
    wall.position.set(sx, 0.5 + H / 2, -L / 2);
    wall.rotation.y = Math.PI / 2;
    g.add(wall);
    for (let z = 0; z <= L; z += 1.2) g.add(bar(new THREE.Vector3(sx, 0.5, -z), new THREE.Vector3(sx, 0.5 + H, -z), 0.07, iron));
    for (const y of [0.5, 0.5 + H * 0.55, 0.5 + H]) g.add(bar(new THREE.Vector3(sx, y, 0), new THREE.Vector3(sx, y, -L), 0.08, iron));
  }
  // barrel vault: glass half-cylinder + ribs + purlins
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 48, 1, true, -Math.PI / 2, Math.PI), glass);
  vault.rotation.x = Math.PI / 2;
  vault.rotation.z = Math.PI / 2;
  vault.position.set(0, 0.5 + H, -L / 2);
  g.add(vault);
  const arcPts = (z, rad = R, n = 32) => Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (i / n);
    return new THREE.Vector3(Math.cos(a) * rad, 0.5 + H + Math.sin(a) * rad, z);
  });
  for (let z = 0; z <= L; z += 1.2) {
    const pts = arcPts(-z);
    for (let i = 0; i < pts.length - 1; i++) g.add(bar(pts[i], pts[i + 1], 0.08, iron));
  }
  for (let i = 1; i < 12; i++) {
    const a = Math.PI * (i / 12);
    g.add(bar(new THREE.Vector3(Math.cos(a) * R, 0.5 + H + Math.sin(a) * R, 0), new THREE.Vector3(Math.cos(a) * R, 0.5 + H + Math.sin(a) * R, -L), 0.05, iron));
  }
  // back gable glass
  const gable = new THREE.Mesh(new THREE.CircleGeometry(R, 48, 0, Math.PI), glass);
  gable.position.set(0, 0.5 + H, -L);
  g.add(gable);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glass);
  backWall.position.set(0, 0.5 + H / 2, -L);
  g.add(backWall);

  // ── Entrance pavilion (front, z = 0..+3): taller arched porch with a lantern finial
  const PW = 6.4, PH = 6.6, PD = 3.4, pr = PW / 2;
  const porch = new THREE.Group();
  porch.position.set(0, 0, 0);
  for (const sx of [-pr, pr]) {
    for (const z of [0, PD]) g.add(bar(new THREE.Vector3(sx, 0.5, z), new THREE.Vector3(sx, 0.5 + PH, z), 0.14, iron));
    const side = new THREE.Mesh(new THREE.PlaneGeometry(PD, PH), glass);
    side.position.set(sx, 0.5 + PH / 2, PD / 2);
    side.rotation.y = Math.PI / 2;
    g.add(side);
  }
  // front arch (semicircle on top of the posts) + fanlight spokes
  const archPts = Array.from({ length: 33 }, (_, i) => {
    const a = Math.PI * (i / 32);
    return new THREE.Vector3(Math.cos(a) * pr, 0.5 + PH + Math.sin(a) * pr, PD);
  });
  for (let i = 0; i < archPts.length - 1; i++) g.add(bar(archPts[i], archPts[i + 1], 0.16, iron));
  for (let i = 1; i < 8; i++) {
    const a = Math.PI * (i / 8);
    g.add(bar(new THREE.Vector3(0, 0.5 + PH, PD), new THREE.Vector3(Math.cos(a) * pr, 0.5 + PH + Math.sin(a) * pr, PD), 0.05, iron));
  }
  const fan = new THREE.Mesh(new THREE.CircleGeometry(pr, 48, 0, Math.PI), glass);
  fan.position.set(0, 0.5 + PH, PD);
  g.add(fan);
  g.add(bar(new THREE.Vector3(-pr, 0.5 + PH, PD), new THREE.Vector3(pr, 0.5 + PH, PD), 0.12, iron));
  // porch roof vault
  const pv = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, PD, 32, 1, true, -Math.PI / 2, Math.PI), glass);
  pv.rotation.x = Math.PI / 2;
  pv.rotation.z = Math.PI / 2;
  pv.position.set(0, 0.5 + PH, PD / 2);
  g.add(pv);
  // finial lantern
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: "#c9b27e", metalness: 0.8, roughness: 0.3, envMap: env }));
  fin.position.set(0, 0.5 + PH + pr + 0.3, PD);
  g.add(fin);
  // side panels of the facade around the door
  const DW = 2.8, DH = 4.0;
  for (const sx of [-1, 1]) {
    g.add(bar(new THREE.Vector3((sx * DW) / 2, 0.5, PD), new THREE.Vector3((sx * DW) / 2, 0.5 + DH, PD), 0.1, iron));
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(pr - DW / 2, PH), glass);
    panel.position.set(sx * (DW / 2 + (pr - DW / 2) / 2), 0.5 + PH / 2, PD);
    g.add(panel);
    for (const y of [0.5 + PH * 0.33, 0.5 + PH * 0.66]) g.add(bar(new THREE.Vector3((sx * DW) / 2, y, PD), new THREE.Vector3(sx * pr, y, PD), 0.05, iron));
  }
  g.add(bar(new THREE.Vector3(-DW / 2, 0.5 + DH, PD), new THREE.Vector3(DW / 2, 0.5 + DH, PD), 0.1, iron));
  const transom = new THREE.Mesh(new THREE.PlaneGeometry(DW, PH - DH), glass);
  transom.position.set(0, 0.5 + DH + (PH - DH) / 2, PD);
  g.add(transom);
  // doors (hinged on outer edges)
  const door = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set((side * DW) / 2, 0.5, PD + 0.02);
    const dg = new THREE.Group();
    const w = DW / 2;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, DH - 0.12), glass);
    pane.position.set((-side * w) / 2, DH / 2, 0);
    dg.add(pane);
    const x0 = 0, x1 = -side * w;
    for (const [a, b] of [
      [[x0, 0], [x0, DH]], [[x1, 0], [x1, DH]], [[x0, 0], [x1, 0]], [[x0, DH], [x1, DH]],
      [[x0, DH * 0.62], [x1, DH * 0.62]], [[x0 + (x1 - x0) / 2, DH * 0.62], [x0 + (x1 - x0) / 2, DH]],
    ]) dg.add(bar(new THREE.Vector3(a[0], a[1], 0), new THREE.Vector3(b[0], b[1], 0), 0.07, iron));
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), fin.material);
    handle.position.set(x1 + side * 0.12, DH * 0.48, 0.05);
    dg.add(handle);
    pivot.add(dg);
    g.add(pivot);
    return pivot;
  };
  const left = door(-1), right = door(1);
  if (lit) {
    for (const [x, z] of [[0, -3], [0, -9], [0, -15], [0, 1.5]]) {
      const l = new THREE.PointLight("#ffc77a", 90, 14, 1.4);
      l.position.set(x, 3.2, z);
      g.add(l);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe9c4" }));
      bulb.position.copy(l.position);
      g.add(bulb);
    }
  }
  return { group: g, doors: { left, right }, dims: { W, L, H, PD, DW, DH } };
}

/** Builds the full scene for one shot. */
export function buildScene(renderer, shot) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const scene = new THREE.Scene();
  const golden = shot === "golden";
  const transparent = shot === "arch" || shot.startsWith("door");
  scene.environment = env;

  // Sky: vertical gradient texture.
  if (!transparent) {
    const cv = document.createElement("canvas");
    cv.width = 4; cv.height = 256;
    const cx = cv.getContext("2d");
    const gr = cx.createLinearGradient(0, 0, 0, 256);
    if (golden) { gr.addColorStop(0, "#3c4a5e"); gr.addColorStop(0.55, "#e9a46a"); gr.addColorStop(1, "#f7d6a0"); }
    else { gr.addColorStop(0, "#9fc3d6"); gr.addColorStop(0.6, "#dfeee9"); gr.addColorStop(1, "#f5f1e4"); }
    cx.fillStyle = gr; cx.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    scene.background = tex;
    scene.fog = new THREE.Fog(golden ? "#e8b07a" : "#dfe9e0", 22, 70);
  }

  // Light
  const sun = new THREE.DirectionalLight(golden ? "#ffb070" : "#ffe9c4", golden ? 2.4 : 3.8);
  sun.position.set(golden ? -18 : -10, golden ? 6 : 16, golden ? 6 : 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun, new THREE.HemisphereLight(golden ? "#ffd2a0" : "#e4f1ff", "#2f3d25", golden ? 0.6 : 0.75));

  // Ground, path, pool
  if (!transparent) {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: C.lawn, roughness: 0.95 }));
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    scene.add(lawn);
    const pathMat = new THREE.MeshStandardMaterial({ color: C.stone, roughness: 0.9 });
    const r = rng(11);
    for (let z = 22; z > -17; z -= 0.75) {
      const stone = new THREE.Mesh(new THREE.BoxGeometry(2.0 + r() * 0.3, 0.06, 0.66), pathMat);
      stone.position.set((r() - 0.5) * 0.12, z < 3 && z > -18 ? 0.53 : 0.03, z);
      stone.receiveShadow = true;
      scene.add(stone);
    }
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7), new THREE.MeshPhysicalMaterial({ color: C.water, roughness: 0.02, metalness: 0.1, envMap: env, envMapIntensity: 1.6, clearcoat: 1 }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.56, -11);
    scene.add(pool);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 7.4), new THREE.MeshStandardMaterial({ color: C.stoneDark, roughness: 0.8 }));
    rim.position.set(0, 0.5, -11);
    scene.add(rim);
  }

  const gh = glasshouse(env, { lit: golden });
  scene.add(gh.group);
  const open = shot === "door-frame" ? null : shot === "door-left" || shot === "door-right" ? 0 : 1.15;
  if (open !== null) {
    gh.doors.left.rotation.y = -open;
    gh.doors.right.rotation.y = open;
  }
  if (shot === "door-frame") { gh.doors.left.visible = false; gh.doors.right.visible = false; }
  if (shot === "door-left") { gh.group.children.forEach((c) => (c.visible = c === gh.doors.left)); }
  if (shot === "door-right") { gh.group.children.forEach((c) => (c.visible = c === gh.doors.right)); }

  if (!transparent) {
    // Interior plants: beds either side of the path, palms, ferns.
    scene.add(foliage([[-3.8, 0.5, -2, 1.8, 1.8], [3.8, 0.5, -2, 1.8, 1.8], [-4.2, 0.5, -7, 2.2, 2.6], [4.2, 0.5, -7, 2.2, 2.6], [-4.4, 0.5, -17, 2, 2.2], [4.4, 0.5, -17, 2, 2.2], [-3.2, 0.5, -12, 1.1, 1.1], [3.2, 0.5, -12, 1.1, 1.1], [0, 0.5, -20.5, 4.5, 3.2], [-2.6, 0.5, -19.5, 1.4, 4], [2.6, 0.5, -19.5, 1.4, 4]], 3, { per: 1300, len: 0.42, wid: 0.18 }));
    for (const [x, z, h, sd] of [[-4.4, -4, 6.4, 1], [4.4, -9, 7.2, 2], [-4.2, -14, 6.8, 3], [4.6, -18, 6, 4]]) scene.add(palm(x, z, h, sd));
    // Outside: clipped hedges along the approach, trees behind.
    // Low clipped borders along the approach (dense small leaves), set back from the path.
    const borders = [];
    for (const sx of [-1, 1]) for (let z = 6; z < 15; z += 1.2) borders.push([sx * 2.8, 0, z, 0.6, 0.55]);
    scene.add(foliage(borders, 21, { per: 520, len: 0.16, wid: 0.08, crown: true }));
    scene.add(foliage([[-17, 2.5, -10, 4.5, 8], [16, 2.5, -14, 5, 9], [-12, 3, -28, 6, 10], [13, 3, -30, 6, 11], [-21, 1.5, 6, 3.5, 6], [21, 1.5, 4, 3.5, 6]], 9, { per: 4200, len: 0.45, wid: 0.2, crown: true }));
    for (const [x, z, h] of [[-17, -10, 3], [16, -14, 3], [-21, 6, 2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, h * 2, 8), new THREE.MeshStandardMaterial({ color: C.trunk, roughness: 0.9 })); t.position.set(x, h, z); t.castShadow = true; scene.add(t); }
  }

  // Cameras
  const cam = new THREE.PerspectiveCamera(transparent ? 24 : 42, 1, 0.1, 200);
  const shots = {
    exterior: [[6.5, 1.6, 17], [0.6, 4.6, 0]],
    golden: [[6.5, 1.6, 17], [0.6, 4.6, 0]],
    interior: [[0.3, 1.5, 1.2], [0, 1.6, -16]],
    ceiling: [[0.3, 1.8, -6], [0, 9.5, -8.5]],
    arch: [[0, 4.6, 28], [0, 4.6, 3.4]],
    "door-frame": [[0, 2.2, 14], [0, 2.2, 3]],
    "door-left": [[0, 2.2, 14], [0, 2.2, 3]],
    "door-right": [[0, 2.2, 14], [0, 2.2, 3]],
  };
  const [pos, look] = shots[shot];
  cam.position.set(...pos);
  cam.lookAt(...look);
  return { scene, camera: cam };
}
