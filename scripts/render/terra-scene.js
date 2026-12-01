// Terra Modern — procedural sandstone and terracotta architecture used to RENDER the template's
// artwork offline (scripts/render/render-terra.mjs). Not loaded by the website. Original geometry only.
// The sun always comes from the upper left (warm), so every shot shares one light direction.
import * as THREE from "three";

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Plaster / sandstone grain: soft mottling plus fine speckle, tinted around a base colour. */
function grainTexture(base, seed, { scale = 1, strength = 0.07, repeat = 4 } = {}) {
  const N = 512;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const cx = cv.getContext("2d");
  cx.fillStyle = base;
  cx.fillRect(0, 0, N, N);
  const r = rng(seed);
  // soft mottles
  for (let i = 0; i < 260 * scale; i++) {
    const x = r() * N, y = r() * N, rad = 20 + r() * 90;
    const g = cx.createRadialGradient(x, y, 0, x, y, rad);
    const light = r() > 0.5;
    g.addColorStop(0, light ? `rgba(255,248,235,${strength})` : `rgba(90,60,40,${strength * 0.8})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = g;
    cx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // speckle
  const img = cx.getImageData(0, 0, N, N);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 22 * strength * 6;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  cx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

function skyTexture(stops) {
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

/** Arch outline (rectangle + semicircle) as a path, centred on x=0, sitting on y=0. */
function archPath(path, w, h) {
  const r = w / 2;
  path.moveTo(-r, 0);
  path.lineTo(-r, h - r);
  path.absarc(0, h - r, r, Math.PI, 0, true);
  path.lineTo(r, 0);
  path.lineTo(-r, 0);
  return path;
}

/** A thick wall with an arched opening (extruded, bevelled edges catch the sun). */
function archWall({ wallW, wallH, openW, openH, depth, mat, x = 0 }) {
  const s = new THREE.Shape();
  s.moveTo(-wallW / 2, 0);
  s.lineTo(wallW / 2, 0);
  s.lineTo(wallW / 2, wallH);
  s.lineTo(-wallW / 2, wallH);
  s.lineTo(-wallW / 2, 0);
  const hole = archPath(new THREE.Path(), openW, openH);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 48 });
  g.translate(x, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Free-standing sculptural arch (two piers + semicircular head), like an installation. */
function archFrame({ w, h, thick, depth, mat }) {
  const s = archPath(new THREE.Shape(), w + thick * 2, h + thick);
  s.holes.push(archPath(new THREE.Path(), w, h));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Rolling dunes: displaced plane, coloured toward the sky with distance by fog. */
function dunes(seed, colour, z, height = 3) {
  const g = new THREE.PlaneGeometry(400, 80, 160, 40);
  const r = rng(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const h = Math.sin(x * 0.035 + ph[0]) * 0.6 + Math.sin(x * 0.09 + y * 0.05 + ph[1]) * 0.3 + Math.sin(x * 0.015 + ph[2]) * 0.8;
    pos.setZ(i, Math.max(0, h + 0.6) * height * (0.3 + (y + 40) / 80));
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, -0.05, z);
  m.receiveShadow = true;
  return m;
}

/** Terracotta vessel (lathe) with a small olive branch. */
function vessel(mat, leafMat, seed) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector2(0.18 + Math.sin(t * Math.PI) * 0.32 + (t > 0.85 ? (t - 0.85) * 0.6 : 0), t * 1.1));
  }
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat);
  pot.castShadow = pot.receiveShadow = true;
  g.add(pot);
  const r = rng(seed);
  const stemMat = new THREE.MeshStandardMaterial({ color: "#6b5a44", roughness: 0.9 });
  const leaf = new THREE.SphereGeometry(1, 8, 6);
  leaf.scale(0.035, 0.012, 0.11);
  for (let b = 0; b < 3; b++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.0, 0),
      new THREE.Vector3((b - 1) * 0.25, 1.6, (r() - 0.5) * 0.2),
      new THREE.Vector3((b - 1) * 0.6 + 0.1, 2.2 + r() * 0.3, (r() - 0.5) * 0.3),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.012, 5), stemMat);
    stem.castShadow = true;
    g.add(stem);
    for (let i = 0; i < 26; i++) {
      const t = 0.2 + (i / 26) * 0.8;
      const p = curve.getPoint(t);
      const l = new THREE.Mesh(leaf, leafMat);
      l.position.copy(p);
      l.rotation.set(r() * Math.PI, r() * Math.PI, r() * Math.PI);
      l.castShadow = true;
      g.add(l);
    }
  }
  return g;
}

const SKIES = {
  day: [[0, "#e6cdb2"], [0.45, "#f1dfc8"], [0.62, "#f7eadb"], [1, "#f7eadb"]],
  golden: [[0, "#c98a68"], [0.4, "#e7aa82"], [0.6, "#f3cba2"], [1, "#f3cba2"]],
};

/**
 * Shots: arch (hero: monumental sandstone arch wall, dunes through it), arcade (terracotta
 * arches receding with sun patterns), golden (the arch at golden hour), detail (sunlit plaster
 * with the olive vessel and an arch shadow), and opening layers layer-sky (sky + dunes + distant
 * arches) and layer-wall (the wall with a transparent opening).
 */
export function buildScene(renderer, shot) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const golden = shot === "golden";
  const layer = shot.startsWith("layer-") ? shot.slice(6) : null;
  const scene = new THREE.Scene();

  // Extruded meshes use world-unit UVs (tiny repeats); planes use 0–1 UVs.
  const sand = new THREE.MeshStandardMaterial({ map: grainTexture("#dcc4a1", 3, { repeat: 0.05, strength: 0.03 }), roughness: 0.95 });
  const sandFloor = new THREE.MeshStandardMaterial({ map: grainTexture("#d8bf9c", 4, { repeat: 6, strength: 0.05 }), roughness: 1 });
  const plaster = new THREE.MeshStandardMaterial({ map: grainTexture("#eee3d2", 5, { strength: 0.05, repeat: 3 }), roughness: 1 });
  const terracotta = new THREE.MeshStandardMaterial({ map: grainTexture("#b9694c", 7, { strength: 0.06, repeat: 0.18 }), roughness: 0.92 });
  const clay = new THREE.MeshStandardMaterial({ map: grainTexture("#d3906f", 9, { strength: 0.05, repeat: 0.18 }), roughness: 0.92 });
  const clayPlane = new THREE.MeshStandardMaterial({ map: grainTexture("#d3906f", 10, { strength: 0.05, repeat: 3 }), roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#73785a", roughness: 0.8 });

  // Sun from upper left, warm; hemisphere fill keeps shadows warm, never grey.
  const sun = new THREE.DirectionalLight(golden ? "#ffc796" : "#fff0dc", golden ? 3.2 : 3.0);
  sun.position.set(golden ? -26 : -18, golden ? 9 : 16, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera;
  sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -10; sc.near = 1; sc.far = 90;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun, new THREE.HemisphereLight(golden ? "#f6c9a4" : "#f6e6d2", golden ? "#8a5a44" : "#a07a5e", golden ? 1.0 : 1.15));

  const showSky = !layer || layer === "sky";
  const showWall = !layer || layer === "wall";
  if (showSky) {
    scene.background = skyTexture(golden ? SKIES.golden : SKIES.day);
    scene.fog = new THREE.Fog(golden ? "#efc29c" : "#f1e1cc", 30, 160);
  }

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 500);

  if (shot === "arcade") {
    // Terracotta arcade receding to the right; sun slants through the openings onto a limestone floor.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), plaster);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const back = new THREE.Mesh(new THREE.BoxGeometry(80, 9, 0.4), clayPlane);
    back.position.set(10, 4.5, -3.2);
    back.receiveShadow = true;
    scene.add(back);
    for (let i = 0; i < 12; i++) {
      const a = archFrame({ w: 2.6, h: 4.6, thick: 0.55, depth: 0.7, mat: terracotta });
      a.rotation.y = Math.PI / 2;
      a.position.set(-2 + i * 3.7, 0, 1.2);
      scene.add(a);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(80, 0.6, 5.2), clayPlane);
    roof.position.set(10, 5.95, -0.8);
    roof.castShadow = true;
    scene.add(roof);
    const v = vessel(clay, leafMat, 4);
    v.position.set(4.2, 0, -1.8);
    scene.add(v);
    sun.position.set(-10, 14, 20);
    sc.left = -30; sc.right = 40;
    cam.position.set(-4.5, 1.7, 9.5);
    cam.lookAt(6, 2.3, -1);
    return { scene, camera: cam };
  }

  if (shot === "detail") {
    // Sunlit plaster wall: an arch-shaped patch of sunlight thrown by an unseen opening, olive vessel.
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), plaster);
    wall.position.set(0, 8, -1);
    wall.receiveShadow = true;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), sandFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 4;
    floor.receiveShadow = true;
    sun.position.set(-24, 9, 16);
    sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -5;
    const v = vessel(terracotta, leafMat, 2);
    v.scale.setScalar(1.6);
    v.position.set(2.6, 0, 0.6);
    scene.add(wall, floor, v);
    cam.position.set(0.6, 2.6, 13);
    cam.lookAt(0.6, 3.2, 0);
    return { scene, camera: cam };
  }

  // Main architecture: monumental sandstone wall with a tall arched opening; dunes and distant arches beyond.
  if (showSky) {
    scene.add(dunes(11, golden ? "#d39a72" : "#d9b893", -80, 4), dunes(17, golden ? "#c9876a" : "#d3a585", -48, 2.2));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), sandFloor);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -8);
    ground.receiveShadow = true;
    scene.add(ground);
    // distant sculptural arches standing in the sand
    [[-9, -26, 0.9], [7, -34, 1.1], [16, -22, 0.7]].forEach(([x, z, s], i) => {
      const a = archFrame({ w: 2.4, h: 4.2, thick: 0.5, depth: 0.6, mat: i === 1 ? clay : terracotta });
      a.scale.setScalar(s);
      a.position.set(x, 0, z);
      a.rotation.y = (i - 1) * 0.35;
      scene.add(a);
    });
  }
  if (showWall) {
    const wall = archWall({ wallW: 44, wallH: 26, openW: 6.2, openH: 10.4, depth: 1.6, mat: sand, x: -2.2 });
    wall.position.z = 2;
    scene.add(wall);
    // limestone threshold and floor in front
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), plaster);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.01, 12);
    floor.receiveShadow = true;
    scene.add(floor);
    if (!layer) {
      const v = vessel(terracotta, leafMat, 6);
      v.scale.setScalar(1.7);
      v.position.set(3.4, 0, 4.2);
      scene.add(v);
    }
  }
  if (layer === "wall") {
    // keep the sky transparent: the wall layer is composited over layer-sky
    scene.background = null;
    scene.fog = null;
  }
  cam.position.set(golden ? 0.6 : 0.2, 4.2, 19);
  cam.lookAt(golden ? -1.0 : -0.8, 5.0, 0);
  return { scene, camera: cam };
}
