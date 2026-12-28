import * as THREE from 'three';
import { NycGeoBuilder } from './geometry';
import { NYC_PALETTE, type ColorRGB } from './types';

/**
 * Realistic procedural 3D trees built using industry-standard game/arch-viz techniques:
 * - Multi-level curved, tapering trunks -> primary limbs -> secondary forks -> tertiary twigs
 * - Hundreds of outward-oriented curved alpha-cutout botanical leaf-sprig cards
 *   (NO toy spheres, NO icosahedra, NO solid smooth cones!)
 * - Bent crown-radial vertex normals so foliage catches smooth volumetric daylight
 * - Strictly monochrome neutral grayscale values with deep inner-crown AO
 */

export type TreeSpeciesId = 'elm' | 'maple' | 'plane' | 'conifer';

export interface TreeArchetype {
  id: TreeSpeciesId;
  trunkGeo: THREE.BufferGeometry;
  foliageGeo: THREE.BufferGeometry;
  baseLeafColor: ColorRGB;
  partCount: number;
}

function rand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a high-detail procedural monochrome alpha-cutout broadleaf twig sprig
 * texture (256x256) on an offscreen HTML canvas for `alphaTest: 0.42`.
 */
export function createLeafSprigTexture(kind: 'broadleaf' | 'pine'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  const rng = rand(kind === 'broadleaf' ? 88123 : 44917);

  if (kind === 'broadleaf') {
    // Central woody twig + lateral forks
    ctx.strokeStyle = 'rgb(115,115,115)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 246);
    ctx.quadraticCurveTo(122, 165, 130, 56);
    ctx.stroke();

    const subTwigs: Array<[number, number, number, number]> = [
      [126, 200, 62, 148],
      [126, 196, 198, 144],
      [126, 152, 54, 96],
      [127, 148, 204, 92],
      [128, 108, 78, 52],
      [129, 105, 182, 50],
    ];
    ctx.lineWidth = 2.6;
    for (const [x0, y0, x1, y1] of subTwigs) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Draw 34 crisp overlapping elliptical pointed leaves in varied monochrome grays
    const drawLeaf = (cx: number, cy: number, ang: number, len: number, wid: number, tone: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.5);
      ctx.quadraticCurveTo(wid, -len * 0.1, 0, len * 0.5);
      ctx.quadraticCurveTo(-wid, -len * 0.1, 0, -len * 0.5);
      ctx.closePath();
      const g = Math.max(95, Math.min(238, Math.round(tone)));
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fill();
      // Crisp central midrib shading
      ctx.strokeStyle = `rgb(${Math.max(60, g - 42)},${Math.max(60, g - 42)},${Math.max(60, g - 42)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.42);
      ctx.lineTo(0, len * 0.46);
      ctx.stroke();
      ctx.restore();
    };

    for (let i = 0; i < 34; i++) {
      const a = rng() * Math.PI * 2;
      const dist = Math.pow(rng(), 0.7) * 78;
      const lx = 128 + Math.cos(a) * dist;
      const ly = 126 + Math.sin(a) * dist * 0.92;
      const len = 32 + rng() * 28;
      const wid = len * (0.42 + rng() * 0.22);
      const tone = 138 + (1 - dist / 90) * 28 + rng() * 64;
      drawLeaf(lx, ly, a + (rng() - 0.5) * 0.8 + Math.PI * 0.5, len, wid, tone);
    }
    // Outer silhouette tip leaves so card edges read crisp & botanical!
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const lx = 128 + Math.cos(a) * 86;
      const ly = 126 + Math.sin(a) * 82;
      drawLeaf(lx, ly, a + Math.PI * 0.5, 36 + rng() * 14, 15 + rng() * 6, 178 + rng() * 48);
    }
  } else {
    // Detailed feathery pine/spruce needle bough silhouette
    ctx.strokeStyle = 'rgb(95,95,95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 246);
    ctx.lineTo(128, 28);
    ctx.stroke();

    const drawNeedleFan = (ox: number, oy: number, dirAng: number, len: number, tone: number) => {
      const g = Math.max(85, Math.min(225, Math.round(tone)));
      ctx.strokeStyle = `rgb(${g},${g},${g})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let k = -6; k <= 6; k++) {
        const na = dirAng + k * 0.14 + (rng() - 0.5) * 0.06;
        const nl = len * (0.72 + (1 - Math.abs(k) / 7) * 0.35);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(na) * nl, oy + Math.sin(na) * nl);
        ctx.stroke();
      }
    };

    for (let y = 232; y >= 38; y -= 14) {
      const t = (y - 38) / 194; // 0 top, 1 base
      const spread = 24 + t * 76;
      const tone = 118 + (1 - t) * 58 + rng() * 38;
      drawNeedleFan(128, y, Math.PI - 0.42 - rng() * 0.18, spread, tone);
      drawNeedleFan(128, y, 0.42 + rng() * 0.18, spread, tone);
      drawNeedleFan(128, y, -Math.PI * 0.5 + (rng() - 0.5) * 0.25, 28 + t * 18, tone + 16);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface LeafGeoCollector {
  positions: number[];
  normals: number[];
  uvs: number[];
  colors: number[];
  count: number;
}

function makeLeafCollector(): LeafGeoCollector {
  return { positions: [], normals: [], uvs: [], colors: [], count: 0 };
}

/**
 * Adds a subtly folded V-shaped double-quad botanical leaf-sprig card oriented outward,
 * bending vertex normals away from the canopy center for soft volumetric lighting!
 */
function addLeafCard(
  c: LeafGeoCollector,
  pos: THREE.Vector3,
  crownCenter: THREE.Vector3,
  width: number,
  height: number,
  rx: number,
  ry: number,
  rz: number,
  shade: number
): void {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const fold = width * 0.18;

  // Slightly bowed botanical sprig quad (4 triangles -> V-folded so never vanishes edge-on!)
  const localVerts = [
    new THREE.Vector3(-hw, -hh, fold),
    new THREE.Vector3(0, -hh, -fold * 0.4),
    new THREE.Vector3(0, hh, -fold * 0.4),
    new THREE.Vector3(-hw, hh, fold),
    new THREE.Vector3(hw, -hh, fold),
    new THREE.Vector3(hw, hh, fold),
  ];
  const localUvs = [
    [0, 0],
    [0.5, 0],
    [0.5, 1],
    [0, 1],
    [1, 0],
    [1, 1],
  ];
  const tris = [
    [0, 1, 2],
    [0, 2, 3],
    [1, 4, 5],
    [1, 5, 2],
  ];

  const euler = new THREE.Euler(rx, ry, rz);
  const worldVerts = localVerts.map((v) => v.clone().applyEuler(euler).add(pos));

  for (const [a, b, d] of tris) {
    for (const idx of [a, b, d]) {
      const wv = worldVerts[idx];
      c.positions.push(wv.x, wv.y, wv.z);
      // Bent normal pointing gently outward & slightly skyward from crown center
      const n = new THREE.Vector3().subVectors(wv, crownCenter);
      n.y += 1.6;
      if (n.lengthSq() < 0.001) n.set(0, 1, 0);
      n.normalize();
      c.normals.push(n.x, n.y, n.z);
      c.uvs.push(localUvs[idx][0], localUvs[idx][1]);
      c.colors.push(shade, shade, shade);
      c.count++;
    }
  }
}

function finalizeLeafGeo(c: LeafGeoCollector): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(c.positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(c.normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(c.uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c.colors, 3));
  g.computeBoundingSphere();
  return g;
}

/**
 * Adds a tapering cylindrical woody branch segment between two 3D points.
 */
function addTaperedBranch(
  b: NycGeoBuilder,
  a: THREE.Vector3,
  end: THREE.Vector3,
  rBottom: number,
  rTop: number,
  segs: number,
  col: ColorRGB
): void {
  const dir = new THREE.Vector3().subVectors(end, a);
  const len = dir.length();
  if (len < 0.05) return;
  const g = new THREE.CylinderGeometry(rTop, rBottom, len, segs, 1);
  const mid = new THREE.Vector3().addVectors(a, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  b.addGeoMatrix(g, mat, col, 0.92);
  g.dispose();
}

export function createTreeArchetypes(): Record<TreeSpeciesId, TreeArchetype> {
  // ── 1. American Elm (Tall arched vase trunk -> forked limbs -> layered leaf-sprig cards) ──
  const elmTrunk = new NycGeoBuilder();
  const elmLeaves = makeLeafCollector();
  const elmRng = rand(101);
  const elmCenter = new THREE.Vector3(0, 9.6, 0);

  // Flared root buttresses + curved main trunk
  addTaperedBranch(elmTrunk, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.15, 2.2, -0.1), 0.72, 0.50, 7, NYC_PALETTE.bark);
  addTaperedBranch(elmTrunk, new THREE.Vector3(0.15, 2.0, -0.1), new THREE.Vector3(-0.08, 4.4, 0.05), 0.52, 0.40, 7, NYC_PALETTE.bark);
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.3;
    addTaperedBranch(
      elmTrunk,
      new THREE.Vector3(Math.cos(ra) * 0.95, -0.1, Math.sin(ra) * 0.95),
      new THREE.Vector3(Math.cos(ra) * 0.25, 1.3, Math.sin(ra) * 0.25),
      0.24,
      0.16,
      5,
      NYC_PALETTE.bark
    );
  }

  // 5 sweeping arched vase-shaped primary limbs + 2 secondary twigs each
  const elmTipCount = 15;
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + (elmRng() - 0.5) * 0.28;
    const mid = new THREE.Vector3(Math.cos(ang) * 1.4, 6.8 + elmRng() * 0.7, Math.sin(ang) * 1.4);
    const tip = new THREE.Vector3(Math.cos(ang) * 3.1, 9.6 + elmRng() * 1.1, Math.sin(ang) * 3.1);
    addTaperedBranch(elmTrunk, new THREE.Vector3(-0.05, 4.2, 0.04), mid, 0.28, 0.17, 6, NYC_PALETTE.bark);
    addTaperedBranch(elmTrunk, mid, tip, 0.17, 0.09, 5, NYC_PALETTE.bark);

    // Sub-twigs branching outward
    for (let j = -1; j <= 1; j += 2) {
      const subAng = ang + j * (0.48 + elmRng() * 0.22);
      const subTip = new THREE.Vector3(
        mid.x + Math.cos(subAng) * 2.1,
        mid.y + 1.8 + elmRng() * 1.4,
        mid.z + Math.sin(subAng) * 2.1
      );
      addTaperedBranch(elmTrunk, mid, subTip, 0.13, 0.06, 4, NYC_PALETTE.bark);

      // Cluster overlapping alpha-cutout leaf cards around each twig tip
      for (let k = 0; k < 5; k++) {
        const off = new THREE.Vector3((elmRng() - 0.5) * 2.0, (elmRng() - 0.3) * 1.4, (elmRng() - 0.5) * 2.0);
        const shade = 0.58 + (off.y + 0.6) * 0.14 + elmRng() * 0.18;
        addLeafCard(
          elmLeaves,
          subTip.clone().add(off),
          elmCenter,
          2.6 + elmRng() * 1.1,
          2.6 + elmRng() * 1.0,
          (elmRng() - 0.5) * 1.2,
          elmRng() * Math.PI * 2,
          (elmRng() - 0.5) * 1.1,
          Math.min(0.92, shade)
        );
      }
    }

    for (let k = 0; k < 5; k++) {
      const off = new THREE.Vector3((elmRng() - 0.5) * 2.2, (elmRng() - 0.2) * 1.6, (elmRng() - 0.5) * 2.2);
      const shade = 0.64 + (off.y + 0.6) * 0.14 + elmRng() * 0.16;
      addLeafCard(
        elmLeaves,
        tip.clone().add(off),
        elmCenter,
        2.8 + elmRng() * 1.1,
        2.7 + elmRng() * 1.1,
        (elmRng() - 0.5) * 1.1,
        elmRng() * Math.PI * 2,
        (elmRng() - 0.5) * 1.0,
        Math.min(0.94, shade)
      );
    }
  }
  // Upper crown apex leaf sprays
  for (let k = 0; k < 12; k++) {
    const a = elmRng() * Math.PI * 2;
    const rad = elmRng() * 1.8;
    const p = new THREE.Vector3(Math.cos(a) * rad, 11.4 + elmRng() * 1.5, Math.sin(a) * rad);
    addLeafCard(elmLeaves, p, elmCenter, 2.9, 2.7, (elmRng() - 0.5) * 0.9, elmRng() * Math.PI * 2, (elmRng() - 0.5) * 0.9, 0.78 + elmRng() * 0.15);
  }

  // ── 2. Sugar Maple / Oak (Broad asymmetric irregular spreading crown) ──
  const mapleTrunk = new NycGeoBuilder();
  const mapleLeaves = makeLeafCollector();
  const mapRng = rand(202);
  const mapCenter = new THREE.Vector3(0, 7.8, 0);

  addTaperedBranch(mapleTrunk, new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.1, 3.2, 0.12), 0.62, 0.40, 7, NYC_PALETTE.birchBark);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + (mapRng() - 0.5) * 0.4;
    const reach = 2.0 + mapRng() * 1.3;
    const mid = new THREE.Vector3(Math.cos(ang) * reach * 0.55, 5.2 + mapRng() * 1.2, Math.sin(ang) * reach * 0.55);
    const tip = new THREE.Vector3(Math.cos(ang) * reach, 7.4 + mapRng() * 2.2, Math.sin(ang) * reach);
    addTaperedBranch(mapleTrunk, new THREE.Vector3(-0.08, 3.0, 0.08), mid, 0.23, 0.13, 5, NYC_PALETTE.birchBark);
    addTaperedBranch(mapleTrunk, mid, tip, 0.13, 0.07, 4, NYC_PALETTE.birchBark);

    for (let k = 0; k < 8; k++) {
      const off = new THREE.Vector3((mapRng() - 0.5) * 2.4, (mapRng() - 0.35) * 2.0, (mapRng() - 0.5) * 2.4);
      const p = (k < 4 ? tip : mid).clone().add(off);
      const shade = 0.55 + Math.max(0, (p.y - 4.5) / 6.0) * 0.30 + mapRng() * 0.12;
      addLeafCard(
        mapleLeaves,
        p,
        mapCenter,
        2.5 + mapRng() * 1.0,
        2.5 + mapRng() * 0.9,
        (mapRng() - 0.5) * 1.25,
        mapRng() * Math.PI * 2,
        (mapRng() - 0.5) * 1.2,
        Math.min(0.95, shade)
      );
    }
  }
  for (let k = 0; k < 10; k++) {
    const p = new THREE.Vector3((mapRng() - 0.5) * 2.5, 9.2 + mapRng() * 1.6, (mapRng() - 0.5) * 2.5);
    addLeafCard(mapleLeaves, p, mapCenter, 2.6, 2.5, (mapRng() - 0.5) * 1.0, mapRng() * Math.PI * 2, (mapRng() - 0.5) * 1.0, 0.80 + mapRng() * 0.15);
  }

  // ── 3. London Plane Street Tree (Tall clear straight trunk for Manhattan avenues) ──
  const planeTrunk = new NycGeoBuilder();
  const planeLeaves = makeLeafCollector();
  const plnRng = rand(303);
  const plnCenter = new THREE.Vector3(0, 8.6, 0);

  addTaperedBranch(planeTrunk, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06, 4.9, -0.04), 0.46, 0.30, 7, NYC_PALETTE.bark);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.35 + (plnRng() - 0.5) * 0.3;
    const tip = new THREE.Vector3(Math.cos(ang) * 2.0, 7.6 + plnRng() * 1.1, Math.sin(ang) * 2.0);
    addTaperedBranch(planeTrunk, new THREE.Vector3(0.04, 4.7, -0.03), tip, 0.18, 0.08, 5, NYC_PALETTE.bark);
    for (let k = 0; k < 7; k++) {
      const off = new THREE.Vector3((plnRng() - 0.5) * 1.9, (plnRng() - 0.35) * 1.5, (plnRng() - 0.5) * 1.9);
      const p = tip.clone().add(off);
      addLeafCard(
        planeLeaves,
        p,
        plnCenter,
        2.3 + plnRng() * 0.8,
        2.3 + plnRng() * 0.8,
        (plnRng() - 0.5) * 1.2,
        plnRng() * Math.PI * 2,
        (plnRng() - 0.5) * 1.1,
        0.60 + Math.max(0, (p.y - 6) * 0.08) + plnRng() * 0.14
      );
    }
  }
  for (let k = 0; k < 8; k++) {
    const p = new THREE.Vector3((plnRng() - 0.5) * 1.8, 9.2 + plnRng() * 1.2, (plnRng() - 0.5) * 1.8);
    addLeafCard(planeLeaves, p, plnCenter, 2.4, 2.3, (plnRng() - 0.5) * 0.9, plnRng() * Math.PI * 2, (plnRng() - 0.5) * 0.9, 0.78 + plnRng() * 0.14);
  }

  // ── 4. Conifer / Norway Spruce (Straight spire + 7 tiered drooping needle bough whorls!) ──
  const conTrunk = new NycGeoBuilder();
  const conLeaves = makeLeafCollector();
  const conRng = rand(404);
  const conCenter = new THREE.Vector3(0, 6.8, 0);

  addTaperedBranch(conTrunk, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 11.8, 0), 0.48, 0.08, 7, NYC_PALETTE.bark);
  const whorls = 7;
  for (let w = 0; w < whorls; w++) {
    const t = w / (whorls - 1); // 0 bottom, 1 top
    const wy = 2.0 + t * 8.6;
    const maxLen = 3.2 * (1 - t * 0.76);
    const branchCount = Math.max(4, Math.round(7 - t * 3));
    for (let i = 0; i < branchCount; i++) {
      const ang = (i / branchCount) * Math.PI * 2 + w * 0.55 + (conRng() - 0.5) * 0.2;
      const tip = new THREE.Vector3(
        Math.cos(ang) * maxLen,
        wy - (1 - t) * 0.65,
        Math.sin(ang) * maxLen
      );
      addTaperedBranch(conTrunk, new THREE.Vector3(0, wy, 0), tip, 0.09, 0.04, 4, NYC_PALETTE.bark);
      // Place 2 feathery drooping needle bough cards along each woody branch!
      for (const frac of [0.55, 0.92]) {
        const bp = new THREE.Vector3(tip.x * frac, wy + (tip.y - wy) * frac, tip.z * frac);
        const shade = 0.48 + t * 0.28 + conRng() * 0.14;
        addLeafCard(
          conLeaves,
          bp,
          conCenter,
          1.7 + maxLen * 0.52,
          2.0 + maxLen * 0.45,
          0.95 + (1 - t) * 0.22,
          -ang + Math.PI * 0.5,
          (conRng() - 0.5) * 0.25,
          Math.min(0.88, shade)
        );
      }
    }
  }
  // Pointed evergreen leader top sprig
  addLeafCard(conLeaves, new THREE.Vector3(0, 11.4, 0), conCenter, 1.5, 2.2, 0, 0, 0, 0.82);
  addLeafCard(conLeaves, new THREE.Vector3(0, 11.4, 0), conCenter, 1.5, 2.2, 0, Math.PI * 0.5, 0, 0.82);

  void elmTipCount;

  return {
    elm: {
      id: 'elm',
      trunkGeo: elmTrunk.toBufferGeometry(),
      foliageGeo: finalizeLeafGeo(elmLeaves),
      baseLeafColor: NYC_PALETTE.leafElm,
      partCount: 16,
    },
    maple: {
      id: 'maple',
      trunkGeo: mapleTrunk.toBufferGeometry(),
      foliageGeo: finalizeLeafGeo(mapleLeaves),
      baseLeafColor: NYC_PALETTE.leafMaple,
      partCount: 12,
    },
    plane: {
      id: 'plane',
      trunkGeo: planeTrunk.toBufferGeometry(),
      foliageGeo: finalizeLeafGeo(planeLeaves),
      baseLeafColor: NYC_PALETTE.leafElm,
      partCount: 10,
    },
    conifer: {
      id: 'conifer',
      trunkGeo: conTrunk.toBufferGeometry(),
      foliageGeo: finalizeLeafGeo(conLeaves),
      baseLeafColor: NYC_PALETTE.leafPine,
      partCount: 28,
    },
  };
}
