// Monochrome Love — procedural black-and-white architecture and couple silhouettes used to RENDER the
// template's artwork offline (scripts/render/render-mono.mjs). Not loaded by the website. Original
// geometry only; figures are deliberately silhouettes (no faces). Output is converted to greyscale.
import * as THREE from "three";

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Soft vertical gradient (alpha) used to fake a volumetric light beam. */
function beamTexture() {
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 256;
  const cx = cv.getContext("2d");
  const g = cx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(0.6, "rgba(255,255,255,0.18)");
  g.addColorStop(1, "rgba(255,255,255,0.0)");
  cx.fillStyle = g;
  cx.fillRect(0, 0, 64, 256);
  // soften the edges horizontally
  const h = cx.createLinearGradient(0, 0, 64, 0);
  h.addColorStop(0, "rgba(0,0,0,1)");
  h.addColorStop(0.3, "rgba(0,0,0,0)");
  h.addColorStop(0.7, "rgba(0,0,0,0)");
  h.addColorStop(1, "rgba(0,0,0,1)");
  cx.globalCompositeOperation = "destination-out";
  cx.fillStyle = h;
  cx.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(cv);
  return t;
}

/** Stone grain for walls and floors (keeps large surfaces from looking like flat CG). */
function stoneTexture(seed, base = 150, repeat = 4) {
  const N = 512;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const cx = cv.getContext("2d");
  cx.fillStyle = `rgb(${base},${base},${base})`;
  cx.fillRect(0, 0, N, N);
  const r = rng(seed);
  for (let i = 0; i < 220; i++) {
    const x = r() * N, y = r() * N, rad = 20 + r() * 80;
    const g = cx.createRadialGradient(x, y, 0, x, y, rad);
    const v = r() > 0.5 ? 255 : 0;
    g.addColorStop(0, `rgba(${v},${v},${v},0.05)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = g;
    cx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

/**
 * A couple in silhouette, facing each other and holding hands: the bride in a long flowing dress
 * with a veil, the groom in a long coat. Built from simple solids; read only as silhouettes.
 */
function couple(mat) {
  const g = new THREE.Group();
  const lathe = (pts, seg = 40) => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat);
    m.castShadow = true;
    return m;
  };
  // Bride (left), dress flares to the floor with a train
  const bride = new THREE.Group();
  bride.add(lathe([[0.0, 0], [0.62, 0], [0.5, 0.25], [0.32, 0.7], [0.2, 1.0], [0.15, 1.05], [0.17, 1.25], [0.19, 1.38], [0.12, 1.45], [0.06, 1.5], [0, 1.5]]));
  const train = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  train.scale.set(0.5, 0.04, 0.9);
  train.position.set(0, 0, -0.45);
  bride.add(train);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), mat);
  bHead.scale.set(0.9, 1.1, 1);
  bHead.position.y = 1.62;
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), mat);
  bun.position.set(-0.07, 1.65, 0);
  bride.add(bHead, bun);
  // veil flowing back
  const veil = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.25, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#000000", side: THREE.DoubleSide, transparent: true, opacity: 0.6 }));
  veil.position.set(-0.18, 1.08, 0);
  veil.rotation.z = 0.22;
  const limb = (r0, r1, len, x, y, rz) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, 10), mat);
    m.position.set(x, y, 0);
    m.rotation.z = rz;
    return m;
  };
  // shoulders and arms: outer arm hangs, inner arm reaches for his hand
  const bSh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat);
  bSh.scale.set(0.19, 0.07, 0.11);
  bSh.position.y = 1.38;
  bride.add(bSh, limb(0.035, 0.03, 0.6, -0.165, 1.09, 0.06), limb(0.035, 0.03, 0.5, 0.24, 1.12, -0.95));
  bride.position.x = -0.38;

  // Groom (right): sherwani to the knee, two legs, safa with a small fan, arms
  const groom = new THREE.Group();
  [-0.085, 0.085].forEach((x) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.7, 10), mat);
    l.position.set(x, 0.35, 0);
    groom.add(l);
  });
  groom.add(lathe([[0, 0.62], [0.27, 0.62], [0.24, 0.95], [0.22, 1.3], [0.27, 1.5], [0.22, 1.56], [0.08, 1.62], [0.06, 1.68], [0, 1.68]]));
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), mat);
  gHead.scale.set(0.95, 1.12, 1);
  gHead.position.y = 1.8;
  const safa = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  safa.scale.set(1.18, 1.05, 1.12);
  safa.position.y = 1.84;
  const fan = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 10), mat);
  fan.position.set(0.06, 2.0, 0);
  fan.rotation.z = -0.5;
  groom.add(gHead, safa, limb(0.045, 0.04, 0.6, 0.235, 1.2, -0.04), limb(0.045, 0.04, 0.5, -0.26, 1.12, 0.95));
  groom.position.x = 0.38;
  g.add(bride, groom);
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return g;
}

/** Tall arched opening in a thick wall (extruded), centred at x=0. */
function archWall(wallW, wallH, openW, openH, depth, mat) {
  const s = new THREE.Shape();
  s.moveTo(-wallW / 2, 0);
  s.lineTo(wallW / 2, 0);
  s.lineTo(wallW / 2, wallH);
  s.lineTo(-wallW / 2, wallH);
  s.lineTo(-wallW / 2, 0);
  const h = new THREE.Path();
  const r = openW / 2;
  h.moveTo(-r, 0);
  h.lineTo(-r, openH - r);
  h.absarc(0, openH - r, r, Math.PI, 0, true);
  h.lineTo(r, 0);
  h.lineTo(-r, 0);
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Shots: hall (hero: column hall, one hard beam from a high window, the couple in the light),
 * doorway (the couple in silhouette against a blazing arched doorway), stairs (sweeping stair with
 * hard shadows: the venue), window (light through a tall gridded window across the floor), and
 * portrait-b / portrait-g (bride / groom in silhouette, three-quarter light).
 */
export function buildScene(renderer, shot) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#050505");
  const stone = new THREE.MeshStandardMaterial({ map: stoneTexture(3, shot === "stairs" ? 70 : 120), roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ map: stoneTexture(5, 110, 8), roughness: 0.6, metalness: 0.1 });
  const ink = new THREE.MeshBasicMaterial({ color: "#000000" }); // silhouettes never catch light
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 400);
  scene.add(new THREE.AmbientLight("#ffffff", 0.04));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const beam = (x, z, topY, w, angle = 0, strength = 1) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, topY),
      new THREE.MeshBasicMaterial({ map: beamTexture(), transparent: true, opacity: 0.55 * strength, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    m.position.set(x, topY / 2, z);
    m.rotation.z = angle;
    return m;
  };

  if (shot === "hall" || shot === "portrait-b" || shot === "portrait-g") {
    // Two rows of square columns receding; a high window throws one hard beam onto the couple.
    for (let i = 0; i < 9; i++)
      for (const x of [-5, 5]) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12, 0.9), stone);
        c.position.set(x, 6, 4 - i * 4.2);
        c.castShadow = c.receiveShadow = true;
        scene.add(c);
      }
    // bright far end: everything in the hall reads as a silhouette against it
    const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ color: "#d9d9d9" }));
    back.position.set(0, 7, -34);
    back.receiveShadow = true;
    scene.add(back);
    const sun = new THREE.SpotLight("#ffffff", 2600, 0, 0.2, 0.3, 1.5);
    sun.position.set(-7, 18, 4);
    sun.target.position.set(0, 0, -2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight("#ffffff", 0.7);
    fill.position.set(6, 8, -30);
    scene.add(fill);
    scene.add(beam(-3.4, -2, 20, 4.2, -0.36, 1.6));
    const cp = couple(ink);
    cp.position.set(0, 0, -2);
    scene.add(cp);
    if (shot === "hall") {
      cam.position.set(0.3, 1.1, 8.5);
      cam.lookAt(0, 2.6, -6);
    } else {
      // tight portrait of one figure, cropped vertically
      const x = shot === "portrait-b" ? -0.42 : 0.42;
      cam.fov = 22;
      cam.position.set(x + (shot === "portrait-b" ? -2.2 : 2.2), 1.45, 4.2);
      cam.lookAt(x, 1.2, -2);
    }
    return { scene, camera: cam };
  }

  if (shot === "doorway") {
    // The couple in silhouette against a blazing arched doorway in a dark wall.
    const wall = archWall(40, 20, 3.6, 7.4, 1.2, stone);
    wall.position.z = -6;
    scene.add(wall);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    glow.position.set(0, 5, -8);
    scene.add(glow);
    const back = new THREE.PointLight("#ffffff", 120, 0, 1.4);
    back.position.set(0, 3, -7.2);
    back.castShadow = true;
    scene.add(back);
    // light spilling forward through the door onto the floor
    const spill = new THREE.SpotLight("#ffffff", 400, 0, 0.3, 0.6, 1.4);
    spill.position.set(0, 3.5, -7.5);
    spill.target.position.set(0, 0, 4);
    spill.castShadow = true;
    scene.add(spill, spill.target);
    const cp = couple(ink);
    cp.position.set(0, 0, -2.6);
    cp.scale.setScalar(1.15);
    scene.add(cp);
    cam.position.set(0, 1.6, 7);
    cam.lookAt(0, 2.4, -6);
    return { scene, camera: cam };
  }

  if (shot === "stairs") {
    // A sweeping stone stair rising to the right; raking light carves hard shadows.
    const stepMat = new THREE.MeshStandardMaterial({ map: stoneTexture(9, 175, 2), roughness: 0.8 });
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(8, 0.28, 0.9), stepMat);
      s.position.set(i * 0.25, 0.14 + i * 0.28, -i * 0.62);
      s.castShadow = s.receiveShadow = true;
      scene.add(s);
    }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 16, 30), stone);
    wall.position.set(-4.4, 8, -6);
    wall.receiveShadow = true;
    scene.add(wall);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), stone);
    back.position.set(0, 10, -14);
    back.receiveShadow = true;
    scene.add(back);
    // balustrade posts cast a comb of shadows
    for (let i = 0; i < 18; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), stepMat);
      p.position.set(4 + i * 0.25, 0.83 + i * 0.28, -i * 0.62);
      p.castShadow = true;
      scene.add(p);
    }
    const sun = new THREE.DirectionalLight("#ffffff", 5);
    sun.position.set(18, 5, -4);
    sun.target.position.set(0, 2, -5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -6, far: 60 });
    scene.add(sun, sun.target, new THREE.HemisphereLight("#ffffff", "#000000", 0.03));
    cam.position.set(-2.6, 2.2, 7.5);
    cam.lookAt(1.2, 3.2, -5);
    return { scene, camera: cam };
  }

  // window: tall gridded window, hard light lays the grid across the floor and a lone chair.
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 16, 40), stone);
  wall.position.set(-5, 8, -6);
  // cut a window by building the wall around it from boxes
  scene.remove(wall);
  const W = { y0: 1.2, y1: 9.5, z0: -8, z1: -2 };
  const parts = [
    [0.5, W.y0, 40, -5, W.y0 / 2, -6],
    [0.5, 16 - W.y1, 40, -5, (16 + W.y1) / 2, -6],
    [0.5, W.y1 - W.y0, 40 / 2 + W.z0 + 6, -5, (W.y0 + W.y1) / 2, (-26 + W.z0) / 2],
    [0.5, W.y1 - W.y0, 14 - W.z1, -5, (W.y0 + W.y1) / 2, (W.z1 + 14) / 2],
  ];
  parts.forEach(([w, h, d, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  });
  // mullions
  const mull = new THREE.MeshStandardMaterial({ color: "#222222" });
  for (let i = 1; i < 4; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.12, W.y1 - W.y0, 0.12), mull);
    v.position.set(-5, (W.y0 + W.y1) / 2, W.z0 + ((W.z1 - W.z0) * i) / 4);
    v.castShadow = true;
    scene.add(v);
  }
  for (let i = 1; i < 6; i++) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, W.z1 - W.z0), mull);
    h.position.set(-5, W.y0 + ((W.y1 - W.y0) * i) / 6, (W.z0 + W.z1) / 2);
    h.castShadow = true;
    scene.add(h);
  }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), stone);
  back.position.set(0, 8, -16);
  back.receiveShadow = true;
  scene.add(back);
  const sun = new THREE.DirectionalLight("#ffffff", 5);
  sun.position.set(-26, 16, -8);
  sun.target.position.set(0, 0, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 80 });
  scene.add(sun, sun.target, new THREE.HemisphereLight("#ffffff", "#000000", 0.22));
  scene.add(beam(-2, -5, 12, 6, 0.95, 0.6));
  cam.position.set(6, 2.4, 6);
  cam.lookAt(-1, 2.4, -6);
  return { scene, camera: cam };
}
