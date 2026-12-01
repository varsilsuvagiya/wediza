import * as THREE from "three";

/**
 * Procedural 3D peony (Blush Bloom). Every petal is a parametric surface — cupped across its width,
 * curved along its length, with a rounded ruffled tip and a base-to-tip colour gradient — arranged
 * in rings that unfold from a closed bud. Pure three.js, no assets.
 *
 *   const p = createPeony({ petals: "full" }); scene.add(p.group); p.setBloom(0..1);
 */

export type PeonyColours = { base: string; mid: string; tip: string; heart: string; leaf: string };
export type PeonyQuality = "full" | "lite";

type Ring = { count: number; length: number; width: number; closed: number; open: number; cup: number; lift: number; delay: number };

// Outer rings open first and widest; inner rings stay cupped — the dense peony heart.
const RINGS: Ring[] = [
  { count: 7, length: 1.55, width: 1.45, closed: 0.1, open: 1.12, cup: 0.45, lift: 0.0, delay: 0.0 },
  { count: 7, length: 1.42, width: 1.32, closed: 0.08, open: 0.9, cup: 0.5, lift: 0.06, delay: 0.1 },
  { count: 8, length: 1.26, width: 1.18, closed: 0.07, open: 0.7, cup: 0.58, lift: 0.12, delay: 0.2 },
  { count: 8, length: 1.08, width: 1.02, closed: 0.06, open: 0.52, cup: 0.66, lift: 0.18, delay: 0.3 },
  { count: 9, length: 0.9, width: 0.86, closed: 0.05, open: 0.36, cup: 0.74, lift: 0.24, delay: 0.4 },
  { count: 9, length: 0.72, width: 0.7, closed: 0.04, open: 0.22, cup: 0.82, lift: 0.3, delay: 0.5 },
  { count: 8, length: 0.54, width: 0.56, closed: 0.03, open: 0.1, cup: 0.9, lift: 0.36, delay: 0.6 },
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A deterministic pseudo-random sequence so server, client and every render agree. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/**
 * Petal surface in local space: the base sits at the origin, the petal grows along +Y and bulges
 * toward +Z (its inner face). u ∈ [-1, 1] across, v ∈ [0, 1] along.
 */
function petalGeometry(length: number, width: number, cup: number, seed: number, segU: number, segV: number, colours: PeonyColours) {
  const r = rng(seed);
  const ruffleA = 0.05 + r() * 0.05;
  const ruffleF = 3 + r() * 2.5;
  const phase = r() * Math.PI * 2;
  const scallop = 0.035 + r() * 0.035;
  const waves = 2 + Math.round(r() * 2);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const base = new THREE.Color(colours.base);
  const mid = new THREE.Color(colours.mid);
  const tip = new THREE.Color(colours.tip);
  const c = new THREE.Color();
  for (let j = 0; j <= segV; j++) {
    const v = j / segV;
    // Peony petal: short narrow claw, then a broad fan widest near the top, closed by a round crown.
    const fan = v < 0.68 ? 0.16 + 0.84 * Math.pow(Math.sin((Math.PI / 2) * (v / 0.68)), 0.7) : Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.68) / 0.32, 2)));
    const w = width * 0.5 * Math.max(0.05, fan);
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      const x = u * w;
      // Lengthwise: the petal curls slightly back near its tip.
      // Frilled crown: the top edge is scalloped into soft waves (peony petals are never cut straight).
      const y = v * length - scallop * length * (1 - Math.cos(u * Math.PI * waves)) * 0.5 * smooth(0.78, 1, v);
      let z = -0.12 * length * Math.pow(v, 2.4);
      // Cup across the width (deeper mid-petal), plus ruffled edges near the tip.
      z += cup * width * 0.32 * (u * u) * Math.sin(Math.PI * Math.min(1, v * 1.15));
      z += ruffleA * smooth(0.55, 1, v) * Math.sin(u * ruffleF + phase) * (0.5 + 0.5 * Math.abs(u)) * length;
      pos.push(x, y, z);
      // Colour: warm heart at the base, blush body, paler luminous edge.
      if (v < 0.45) c.copy(base).lerp(mid, v / 0.45);
      else c.copy(mid).lerp(tip, (v - 0.45) / 0.55);
      c.lerp(tip, Math.abs(u) * 0.25);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      const b = a + 1;
      const d = a + segU + 1;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Broad leaf: a cupped lanceolate surface with a central vein fold. */
function leafGeometry(colour: string) {
  const segU = 12;
  const segV = 24;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c0 = new THREE.Color(colour);
  const c1 = new THREE.Color(colour).offsetHSL(0, 0, 0.12);
  for (let j = 0; j <= segV; j++) {
    const v = j / segV;
    const w = 0.62 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 0.6);
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      pos.push(u * w, v * 1.7, 0.3 * Math.abs(u) * w - 0.35 * v * v);
      const c = c0.clone().lerp(c1, Math.abs(u));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      idx.push(a, a + segU + 1, a + 1, a + 1, a + segU + 1, a + segU + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

type PetalNode = { pivot: THREE.Object3D; mesh: THREE.Mesh; ring: Ring; jitter: number };

export function createPeony({ colours, quality = "full" }: { colours: PeonyColours; quality?: PeonyQuality }) {
  const group = new THREE.Group();
  const flower = new THREE.Group();
  group.add(flower);
  const segU = quality === "full" ? 20 : 12;
  const segV = quality === "full" ? 34 : 18;
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.7,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(colours.tip),
  });
  const petals: PetalNode[] = [];
  const r = rng(7);
  const rings = quality === "full" ? RINGS : RINGS.filter((_, i) => i % 2 === 0 || i === RINGS.length - 1);
  rings.forEach((ring, ri) => {
    const count = quality === "full" ? ring.count : Math.max(5, Math.round(ring.count * 0.75));
    for (let k = 0; k < count; k++) {
      const jitter = r();
      const geo = petalGeometry(ring.length * (0.92 + jitter * 0.16), ring.width * (0.9 + r() * 0.2), ring.cup, 100 + ri * 31 + k, segU, segV, colours);
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = false;
      // pivot: rotate around the stem axis to its slot, then tilt outward (bloom) around local X.
      const pivot = new THREE.Object3D();
      pivot.rotation.y = (k / count) * Math.PI * 2 + ri * 0.37 + (jitter - 0.5) * 0.18;
      pivot.position.y = ring.lift;
      const tilt = new THREE.Object3D();
      tilt.add(mesh);
      // Concave face (+Z) looks toward the stem axis; tilting moves the tip outward (-Z).
      // Outer rings sit slightly further from the axis so petals radiate rather than intersect.
      mesh.position.z = -(0.03 + (rings.length - ri) * 0.045);
      tilt.rotation.z = (jitter - 0.5) * 0.35;
      pivot.add(tilt);
      flower.add(pivot);
      petals.push({ pivot: tilt, mesh, ring, jitter });
    }
  });
  // Golden stamens deep in the heart (visible as the inner rings open).
  const stamenGeo = new THREE.SphereGeometry(0.035, 8, 6);
  const stamenMat = new THREE.MeshStandardMaterial({ color: colours.heart, roughness: 0.4, emissive: new THREE.Color(colours.heart), emissiveIntensity: 0.25 });
  const stamens = new THREE.InstancedMesh(stamenGeo, stamenMat, quality === "full" ? 60 : 24);
  const m = new THREE.Matrix4();
  for (let i = 0; i < stamens.count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.22;
    m.makeTranslation(Math.cos(a) * d, 0.32 + r() * 0.12, Math.sin(a) * d);
    stamens.setMatrixAt(i, m);
  }
  flower.add(stamens);
  // Leaves under the bloom.
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75 });
  const leafGeo = leafGeometry(colours.leaf);
  const leaves: THREE.Object3D[] = [];
  [0.4, 2.3, 4.2].forEach((a, i) => {
    const holder = new THREE.Object3D();
    holder.rotation.y = a;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.rotation.x = Math.PI / 2 - 0.12 - i * 0.05;
    leaf.position.y = -0.05;
    leaf.scale.setScalar(1.1 - i * 0.1);
    holder.add(leaf);
    group.add(holder);
    leaves.push(holder);
  });

  /** 0 = tight bud, 1 = full bloom. Rings open in sequence (outer first). */
  function setBloom(t: number) {
    for (const p of petals) {
      const local = smooth(p.ring.delay * 0.6, p.ring.delay * 0.6 + 0.55, t);
      const angle = p.ring.closed + (p.ring.open - p.ring.closed) * local + (p.jitter - 0.5) * 0.08 * local;
      p.pivot.rotation.x = -angle;
    }
    const s = 0.55 + 0.45 * smooth(0, 0.6, t);
    flower.scale.setScalar(s);
    for (const l of leaves) l.scale.setScalar(0.6 + 0.4 * smooth(0, 0.5, t));
  }
  setBloom(0);

  function dispose() {
    for (const p of petals) p.mesh.geometry.dispose();
    material.dispose();
    stamenGeo.dispose();
    stamenMat.dispose();
    leafGeo.dispose();
    leafMat.dispose();
  }

  return { group, setBloom, dispose, petalCount: petals.length };
}
