import * as THREE from 'three';
import { PartCollector } from './geometryUtils';

/**
 * Generates ultra-detailed pure monochrome untextured architectural vegetation & street seating:
 * - Multi-limb branching broadleaf oak/maple (no spheres!)
 * - Tiered irregular drooping conifer spruce
 * - Sculptural urban sidewalk tree inside circular tree grate & vertical iron guard cage
 * - Weeping willow with cascading drooping branch curtains
 * - Bare sculptural skeletal branch tree
 * - Arched Royal Palm
 * - Modern slatted bentwood-profile park bench/chair
 * All share the single neutral gray clay material with vertex-baked AO shading.
 */

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Adds an angled tapered branch segment from A to B */
function addBranchSegment(
  c: PartCollector,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  rStart: number,
  rEnd: number,
  segs: number,
  shade: number
): void {
  const start = new THREE.Vector3(ax, ay, az);
  const end = new THREE.Vector3(bx, by, bz);
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.02) return;
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  const geo = new THREE.CylinderGeometry(rEnd, rStart, len, segs);
  c.addGeometryMatrix(geo, mat, shade);
  geo.dispose();
}

/** Adds a small crisp angled leaf-cluster sprig fan (layered flat facets, NOT spheres!) */
function addLeafClusterSprig(
  c: PartCollector,
  cx: number,
  cy: number,
  cz: number,
  radius: number,
  rng: () => number,
  bladeCount = 5,
  shadeBase = 0.88
): void {
  for (let i = 0; i < bladeCount; i++) {
    const yaw = (i / bladeCount) * Math.PI * 2 + (rng() - 0.5) * 0.7;
    const pitch = (rng() - 0.42) * 0.88;
    const roll = (rng() - 0.5) * 0.65;
    const bw = radius * (0.72 + rng() * 0.52);
    const bd = radius * (0.64 + rng() * 0.48);
    const ox = (rng() - 0.5) * radius * 0.62;
    const oy = (rng() - 0.5) * radius * 0.48;
    const oz = (rng() - 0.5) * radius * 0.62;
    const s = shadeBase + (rng() - 0.42) * 0.16;
    c.addBox(bw, 0.11, bd, cx + ox, cy + oy, cz + oz, pitch, yaw, roll, s);
  }
}

export function buildBranchingBroadleafOakGeo(seed = 11): THREE.BufferGeometry {
  const c = new PartCollector();
  const rng = seededRand(seed);

  // Flared root buttresses & tapered curved trunk
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + rng() * 0.3;
    addBranchSegment(c, Math.cos(a) * 0.56, 0.0, Math.sin(a) * 0.56, Math.cos(a) * 0.18, 1.05, Math.sin(a) * 0.18, 0.17, 0.09, 5, 0.54);
  }
  addBranchSegment(c, 0, 0, 0, 0.08, 2.2, 0.04, 0.42, 0.31, 7, 0.58);
  addBranchSegment(c, 0.08, 2.1, 0.04, -0.04, 4.1, -0.02, 0.31, 0.23, 7, 0.61);
  addBranchSegment(c, -0.04, 4.0, -0.02, 0.06, 6.2, 0.05, 0.22, 0.13, 6, 0.63);

  // 7 diverging primary limbs splitting into secondary twigs + layered foliage fans
  const limbCount = 7;
  for (let i = 0; i < limbCount; i++) {
    const baseY = 2.6 + (i / limbCount) * 3.1;
    const ang = (i / limbCount) * Math.PI * 2.35 + (rng() - 0.5) * 0.35;
    const reach = 2.4 + (1.0 - i / limbCount) * 1.45 + rng() * 0.6;
    const lift = 1.9 + rng() * 1.5;
    const mx = Math.cos(ang) * reach * 0.54;
    const my = baseY + lift * 0.58;
    const mz = Math.sin(ang) * reach * 0.54;
    const tx = Math.cos(ang) * reach;
    const ty = baseY + lift;
    const tz = Math.sin(ang) * reach;

    addBranchSegment(c, 0, baseY, 0, mx, my, mz, 0.14, 0.09, 5, 0.60);
    addBranchSegment(c, mx, my, mz, tx, ty, tz, 0.09, 0.045, 4, 0.64);
    addLeafClusterSprig(c, tx, ty + 0.15, tz, 1.38 + rng() * 0.35, rng, 6, 0.90);

    // 2 secondary sub-branches per primary limb
    for (let j = -1; j <= 1; j += 2) {
      const subAng = ang + j * (0.48 + rng() * 0.28);
      const subReach = 1.35 + rng() * 0.72;
      const subLift = 0.85 + rng() * 0.8;
      const sx = mx + Math.cos(subAng) * subReach;
      const sy = my + subLift;
      const sz = mz + Math.sin(subAng) * subReach;
      addBranchSegment(c, mx, my, mz, sx, sy, sz, 0.075, 0.032, 4, 0.65);
      addLeafClusterSprig(c, sx, sy + 0.1, sz, 1.24 + rng() * 0.32, rng, 5, 0.94);
    }
  }
  // Crown apex leader & sunlit top clusters
  addBranchSegment(c, 0.06, 6.1, 0.05, 0.14, 8.8, -0.06, 0.13, 0.04, 5, 0.66);
  addLeafClusterSprig(c, 0.14, 8.9, -0.06, 1.65, rng, 7, 1.02);
  addLeafClusterSprig(c, -0.85, 7.6, 0.65, 1.48, rng, 6, 0.97);
  addLeafClusterSprig(c, 0.95, 7.4, -0.58, 1.45, rng, 6, 0.96);

  return c.toBufferGeometry();
}

export function buildUrbanGrateTreeGeo(seed = 29): THREE.BufferGeometry {
  const c = new PartCollector();
  const rng = seededRand(seed);

  // Circular sidewalk iron tree grate disk + radial slot ribs
  c.addCylBottom(1.22, 1.24, 0.08, 16, 0, 0, 0, 0, 0, 0, 0.66);
  c.addCylBottom(0.54, 0.56, 0.10, 14, 0, 0.01, 0, 0, 0, 0, 0.42);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.addBox(1.18, 0.04, 0.06, Math.cos(a) * 0.64, 0.09, Math.sin(a) * 0.64, 0, -a, 0, 0.50);
  }
  // Vertical protective iron tree guard cage (matching images__21__35cb5c8d.jpeg)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const gx = Math.cos(a) * 0.42;
    const gz = Math.sin(a) * 0.42;
    addBranchSegment(c, gx, 0.08, gz, gx * 1.18, 1.45, gz * 1.18, 0.025, 0.025, 4, 0.46);
  }
  c.addCyl(0.46, 0.46, 0.06, 14, 0, 0.85, 0, 0, 0, 0, 0.48);
  c.addCyl(0.50, 0.50, 0.06, 14, 0, 1.38, 0, 0, 0, 0, 0.48);

  // Graceful slightly asymmetric multi-stem urban boulevard tree
  addBranchSegment(c, 0, 0, 0, 0.14, 2.2, 0.06, 0.24, 0.18, 6, 0.58);
  // Twin fork rising into open airy crown
  const forks: Array<[number, number, number, number]> = [
    [-0.95, 5.1, 0.35, 1.15],
    [0.85, 5.4, -0.28, 1.10],
    [0.18, 6.2, 0.65, 1.25],
    [-0.38, 6.6, -0.55, 1.20],
  ];
  for (const [fx, fy, fz, rad] of forks) {
    addBranchSegment(c, 0.14, 2.15, 0.06, fx * 0.62, (fy + 2.15) * 0.52, fz * 0.62, 0.12, 0.075, 5, 0.60);
    addBranchSegment(c, fx * 0.62, (fy + 2.15) * 0.52, fz * 0.62, fx, fy, fz, 0.075, 0.036, 4, 0.64);
    addLeafClusterSprig(c, fx, fy + 0.12, fz, rad, rng, 6, 0.90);
    // Airy side twigs reaching out like images__21
    for (let s = 0; s < 3; s++) {
      const sa = rng() * Math.PI * 2;
      const sx = fx + Math.cos(sa) * (0.95 + rng() * 0.65);
      const sy = fy + 0.35 + rng() * 0.85;
      const sz = fz + Math.sin(sa) * (0.95 + rng() * 0.65);
      addBranchSegment(c, fx * 0.82, fy - 0.5, fz * 0.82, sx, sy, sz, 0.045, 0.022, 4, 0.66);
      addLeafClusterSprig(c, sx, sy, sz, 0.88 + rng() * 0.28, rng, 5, 0.96);
    }
  }
  return c.toBufferGeometry();
}

export function buildDetailedConiferSpruceGeo(seed = 43): THREE.BufferGeometry {
  const c = new PartCollector();
  const rng = seededRand(seed);

  // Tall straight central spruce trunk rising to 16.5m
  addBranchSegment(c, 0, 0, 0, 0, 16.4, 0, 0.42, 0.06, 7, 0.56);

  // 11 tiered irregular drooping branch whorls with needle cluster fans (images__22 center!)
  const tiers = 11;
  for (let t = 0; t < tiers; t++) {
    const frac = t / (tiers - 1);
    const y = 2.0 + frac * 13.0;
    const maxLen = (1.0 - frac * 0.82) * 3.8 + 0.55;
    const count = t < 7 ? 6 : 5;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + t * 0.72 + (rng() - 0.5) * 0.26;
      const len = maxLen * (0.82 + rng() * 0.34);
      const droop = (1.0 - frac * 0.65) * 0.95;
      const mx = Math.cos(ang) * len * 0.58;
      const my = y - droop * 0.55;
      const mz = Math.sin(ang) * len * 0.58;
      const tx = Math.cos(ang) * len;
      const ty = y - droop * 0.12;
      const tz = Math.sin(ang) * len;

      addBranchSegment(c, 0, y, 0, mx, my, mz, 0.095, 0.055, 4, 0.58);
      addBranchSegment(c, mx, my, mz, tx, ty, tz, 0.055, 0.025, 4, 0.62);
      // Needle frond flat fan sprays along branch
      addLeafClusterSprig(c, mx, my + 0.14, mz, 0.72 + (1 - frac) * 0.32, rng, 4, 0.82 + frac * 0.12);
      addLeafClusterSprig(c, tx, ty + 0.12, tz, 0.62 + (1 - frac) * 0.28, rng, 4, 0.88 + frac * 0.12);
    }
  }
  addLeafClusterSprig(c, 0, 16.4, 0, 0.65, rng, 5, 1.02);
  return c.toBufferGeometry();
}

export function buildWeepingWillowGeo(seed = 67): THREE.BufferGeometry {
  const c = new PartCollector();
  const rng = seededRand(seed);

  // Leaning twisted trunk
  addBranchSegment(c, 0, 0, 0, 0.42, 2.3, 0.12, 0.48, 0.34, 7, 0.56);
  addBranchSegment(c, 0.42, 2.2, 0.12, 0.18, 4.4, -0.08, 0.33, 0.22, 6, 0.59);

  // 8 wide arching primary branches with vertical cascading willow curtains (images__19 left!)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const reach = 3.2 + rng() * 1.1;
    const apexY = 5.4 + rng() * 1.4;
    const mx = 0.22 + Math.cos(ang) * reach * 0.55;
    const my = apexY;
    const mz = -0.04 + Math.sin(ang) * reach * 0.55;
    const tx = 0.22 + Math.cos(ang) * reach;
    const ty = apexY - 0.9 - rng() * 0.5;
    const tz = -0.04 + Math.sin(ang) * reach;

    addBranchSegment(c, 0.22, 3.8, -0.04, mx, my, mz, 0.14, 0.08, 5, 0.60);
    addBranchSegment(c, mx, my, mz, tx, ty, tz, 0.08, 0.035, 4, 0.64);
    addLeafClusterSprig(c, mx, my + 0.2, mz, 1.05, rng, 5, 0.92);

    // Cascading hanging frond curtains down toward ground
    for (let k = 0; k < 4; k++) {
      const f = 0.35 + k * 0.22;
      const cx = THREE.MathUtils.lerp(mx, tx, f) + (rng() - 0.5) * 0.4;
      const cy = THREE.MathUtils.lerp(my, ty, f);
      const cz = THREE.MathUtils.lerp(mz, tz, f) + (rng() - 0.5) * 0.4;
      const drop = 2.6 + rng() * 1.6;
      c.addBox(0.24, drop, 0.18, cx, cy - drop * 0.5, cz, (rng() - 0.5) * 0.08, ang, (rng() - 0.5) * 0.08, 0.86 + rng() * 0.10);
    }
  }
  addLeafClusterSprig(c, 0.22, 6.2, -0.04, 1.45, rng, 6, 1.00);
  return c.toBufferGeometry();
}

export function buildBareSculpturalTreeGeo(seed = 83): THREE.BufferGeometry {
  const c = new PartCollector();
  const rng = seededRand(seed);

  const growBranch = (
    x: number,
    y: number,
    z: number,
    dir: THREE.Vector3,
    len: number,
    rad: number,
    depth: number
  ) => {
    const end = new THREE.Vector3(x, y, z).addScaledVector(dir, len);
    addBranchSegment(c, x, y, z, end.x, end.y, end.z, rad, rad * 0.62, depth > 1 ? 5 : 4, 0.56 + (3 - depth) * 0.05);
    if (depth <= 0) return;
    const kids = depth === 3 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const nextDir = dir.clone();
      nextDir.x += (rng() - 0.5) * 0.95;
      nextDir.z += (rng() - 0.5) * 0.95;
      nextDir.y += 0.25 + rng() * 0.35;
      nextDir.normalize();
      growBranch(end.x, end.y, end.z, nextDir, len * (0.68 + rng() * 0.12), rad * 0.64, depth - 1);
    }
  };
  growBranch(0, 0, 0, new THREE.Vector3(0.04, 1, 0.02).normalize(), 2.9, 0.36, 3);
  return c.toBufferGeometry();
}

function buildPalmGeometry(): THREE.BufferGeometry {
  const c = new PartCollector();
  c.addCylBottom(0.32, 0.42, 3.6, 7, 0.0, 0.0, 0.0, 0.0, 0.0, -0.04, 0.72);
  c.addCylBottom(0.24, 0.32, 3.4, 7, 0.16, 3.5, 0.04, 0.02, 0.0, -0.05, 0.76);
  c.addCylBottom(0.18, 0.24, 3.0, 7, 0.34, 6.8, 0.08, 0.03, 0.0, -0.04, 0.80);
  c.addCylBottom(0.32, 0.22, 0.9, 8, 0.44, 9.6, 0.12, 0, 0, 0, 0.88);

  const topX = 0.44;
  const topY = 10.3;
  const topZ = 0.12;
  const rings = [
    { count: 5, pitchLift: 1.55, reach: 3.1, droop: 0.4, w: 0.82, shade: 0.98 },
    { count: 7, pitchLift: 0.65, reach: 4.3, droop: 1.9, w: 0.76, shade: 0.88 },
  ];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.count; i++) {
      const ang = (i / ring.count) * Math.PI * 2 + ri * 0.45;
      const fx = Math.cos(ang);
      const fz = Math.sin(ang);
      const midX = topX + fx * ring.reach * 0.52;
      const midY = topY + ring.pitchLift;
      const midZ = topZ + fz * ring.reach * 0.52;
      const tipX = topX + fx * ring.reach;
      const tipY = topY + ring.pitchLift - ring.droop;
      const tipZ = topZ + fz * ring.reach;
      c.addSegmentBox(topX, topY, topZ, midX, midY, midZ, ring.w, 0.16, ring.shade);
      c.addSegmentBox(midX, midY, midZ, tipX, tipY, tipZ, ring.w * 0.62, 0.12, ring.shade * 0.94);
    }
  });
  return c.toBufferGeometry();
}

/** Modern bentwood slatted park bench matching images__23__965496c5.jpeg */
export function buildSlattedParkBenchGeo(): THREE.BufferGeometry {
  const c = new PartCollector();
  const benchLen = 2.4;
  const slatCount = 5;
  const slatDepth = 0.14;
  const seatZ0 = -0.32;
  // Curved L-profile slats (5 distinct backrest + seat slats with crisp gaps!)
  for (let i = 0; i < slatCount; i++) {
    const x = -benchLen * 0.5 + ((i + 0.5) / slatCount) * benchLen;
    const slatW = (benchLen / slatCount) * 0.82;
    // Horizontal seat deck
    c.addBox(slatW, 0.06, 0.66, x, 0.48, 0.02, 0.0, 0, 0, 0.94);
    // Angled backrest curving cleanly from seat rear
    c.addBox(slatW, 0.58, 0.06, x, 0.78, seatZ0 - 0.04, -0.14, 0, 0, 0.96);
    // Subtle curved bend transition fillet at seat/back joint
    c.addBox(slatW, 0.09, 0.11, x, 0.51, seatZ0 + 0.03, -0.65, 0, 0, 0.90);
  }
  // Bent steel/timber A-legs & cross-rail underneath
  for (const side of [-0.92, 0.92]) {
    // Front leg angled slightly outward
    addBranchSegment(c, side, 0.0, 0.30, side, 0.46, 0.24, 0.045, 0.048, 6, 0.62);
    // Rear leg angled slightly backward
    addBranchSegment(c, side, 0.0, -0.36, side, 0.46, -0.22, 0.045, 0.048, 6, 0.60);
    // Horizontal underside support bar
    c.addBox(0.08, 0.07, 0.62, side, 0.43, 0.0, 0, 0, 0, 0.56);
    void slatDepth;
  }
  c.addBox(1.88, 0.06, 0.06, 0, 0.41, 0.0, 0, 0, 0, 0.54);
  return c.toBufferGeometry();
}

export interface MaquetteVegetationGroup {
  group: THREE.Group;
  dispose: () => void;
}

export function buildMonochromeVegetation(
  clayMaterial: THREE.MeshStandardMaterial,
  heightAt: (x: number, z: number) => number,
  isFlatMode = false
): MaquetteVegetationGroup {
  const group = new THREE.Group();
  group.name = isFlatMode ? 'urban_street_trees_and_benches' : 'island_vegetation_and_benches';
  const rng = seededRand(isFlatMode ? 55211 : 88123);

  const oakGeo = buildBranchingBroadleafOakGeo(17);
  const grateTreeGeo = buildUrbanGrateTreeGeo(31);
  const spruceGeo = buildDetailedConiferSpruceGeo(47);
  const willowGeo = buildWeepingWillowGeo(61);
  const bareGeo = buildBareSculpturalTreeGeo(89);
  const palmGeo = buildPalmGeometry();
  const benchGeo = buildSlattedParkBenchGeo();

  const buckets: Record<string, THREE.Matrix4[]> = {
    oak: [],
    grate: [],
    spruce: [],
    willow: [],
    bare: [],
    palm: [],
    bench: [],
  };
  const dummy = new THREE.Object3D();

  const pushInst = (key: string, x: number, y: number, z: number, scale: number, rotY: number) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    buckets[key].push(dummy.matrix.clone());
  };

  if (isFlatMode) {
    // ── CURATED URBAN SIDEWALK TREES (IRON GRATES) & SLATTED BENCHES ─────────
    // Exact alignment with buildKeyLentoBoulevardDistrict (centerX = -220)
    const centerX = -220;
    const crossZs = [680, 520, 360, 200, 40, -120, -280];
    const nearCrossZ = (z: number) => crossZs.some((cz) => Math.abs(z - cz) < 22);

    // Grand Central Boulevard (roadW=24, sidewalks x = centerX ± [12..16.2])
    // Place sculptural grate trees & slatted benches along outer curb edge (zero road overlap!)
    for (let z = 780; z >= -260; z -= 34) {
      if (nearCrossZ(z)) continue;
      // Alternating left & right sculptural grate trees on curb apron
      pushInst('grate', centerX - 15.6, 0.24, z, 0.96 + rng() * 0.22, rng() * Math.PI * 2);
      pushInst('grate', centerX + 15.6, 0.24, z, 0.96 + rng() * 0.22, rng() * Math.PI * 2);
      // Modern slatted bentwood park benches nestled cleanly on sidewalk facing avenue
      if (Math.abs(z) % 68 < 34) {
        pushInst('bench', centerX - 17.8, 0.24, z + 11, 1.0, Math.PI * 0.5);
        pushInst('bench', centerX + 17.8, 0.24, z - 11, 1.0, -Math.PI * 0.5);
      }
    }

    // Secondary parallel avenues (x = centerX ± 86, ± 172; roadW=14/16, sw=2.8)
    const secAvenues: Array<[number, number]> = [
      [centerX - 86, 8.8],
      [centerX + 86, 8.8],
      [centerX - 172, 9.8],
      [centerX + 172, 9.8],
    ];
    for (const [ax, offset] of secAvenues) {
      for (let z = 740; z >= -240; z -= 52) {
        if (nearCrossZ(z)) continue;
        const pick = rng() < 0.55 ? 'grate' : 'oak';
        pushInst(pick, ax - offset, 0.22, z, 0.88 + rng() * 0.24, rng() * Math.PI * 2);
        pushInst(pick, ax + offset, 0.22, z - 18, 0.88 + rng() * 0.24, rng() * Math.PI * 2);
      }
    }

    // Civic North Plaza & corner accent trees (oak, weeping willow, bare sculptural, conifer spruce!)
    const plazaSpots: Array<[string, number, number, number]> = [
      ['oak', centerX - 42, -310, 1.08],
      ['willow', centerX + 42, -310, 0.96],
      ['bare', centerX - 28, -315, 0.98],
      ['spruce', centerX + 28, -315, 0.86],
      ['oak', centerX - 22, 650, 0.94],
      ['spruce', centerX + 22, 650, 0.82],
      ['willow', centerX - 22, 490, 0.88],
      ['bare', centerX + 22, 330, 0.92],
    ];
    for (const [k, px, pz, sc] of plazaSpots) {
      pushInst(k, px, 0.22, pz, sc, rng() * Math.PI * 2);
    }
  } else {
    // ── FULL RECONSTRUCTED ISLAND BIOME FORESTS ──────────────────────────────
    // Scatter realistic branching trees across land guided by actual elevation!
    for (let i = 0; i < 620; i++) {
      const x = (rng() - 0.5) * 2100;
      const z = (rng() - 0.5) * 2250;
      const y = heightAt(x, z);
      if (y < 2.2 || y > 132.0) continue; // Keep off water, beaches & alpine snow peak

      // Leave clear space inside the central downtown city footprint
      if (Math.abs(x) < 165 && Math.abs(z - 120) < 185) continue;

      if (y > 46.0) {
        // Mount Kalaga upland slopes -> towering tiered conifer spruce forest
        pushInst('spruce', x, y - 0.3, z, 0.95 + rng() * 0.65, rng() * Math.PI * 2);
      } else if (z > 650 || Math.abs(x) > 560) {
        // Coastal barrier keys & southern shoreline (Goose Key, Key Lento) -> Royal Palms
        pushInst('palm', x, y - 0.2, z, 0.9 + rng() * 0.45, rng() * Math.PI * 2);
      } else if (y < 9.0 && rng() < 0.25) {
        // Low wetland banks & river channels -> weeping willows
        pushInst('willow', x, y - 0.25, z, 0.85 + rng() * 0.42, rng() * Math.PI * 2);
      } else {
        // Rolling mainland hills & plains -> mix of branching oaks, spruces & sculptural bare accent
        const r = rng();
        const kind = r < 0.62 ? 'oak' : r < 0.88 ? 'spruce' : 'bare';
        pushInst(kind, x, y - 0.25, z, 0.88 + rng() * 0.55, rng() * Math.PI * 2);
      }
    }
  }

  const geoMap: Array<[string, THREE.BufferGeometry]> = [
    ['oak', oakGeo],
    ['grate', grateTreeGeo],
    ['spruce', spruceGeo],
    ['willow', willowGeo],
    ['bare', bareGeo],
    ['palm', palmGeo],
    ['bench', benchGeo],
  ];

  for (const [key, geo] of geoMap) {
    const mats = buckets[key];
    if (mats.length === 0) continue;
    const mesh = new THREE.InstancedMesh(geo, clayMaterial, mats.length);
    mesh.name = `${key}_${isFlatMode ? 'urban' : 'island'}_instanced`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mats.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }

  return {
    group,
    dispose: () => {
      oakGeo.dispose();
      grateTreeGeo.dispose();
      spruceGeo.dispose();
      willowGeo.dispose();
      bareGeo.dispose();
      palmGeo.dispose();
      benchGeo.dispose();
    },
  };
}
