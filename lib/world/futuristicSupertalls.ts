import * as THREE from 'three';
import { PartCollector } from './geometryUtils';

/**
 * 10 Brand-New, Strictly Unique 1-of-1 Ultra-Tall Futuristic Supertalls (136m – 212m)
 * Designed from scratch with zero duplicated silhouettes or copied layouts:
 *  - Pure untextured single neutral-gray clay geometry with deep achromatic vertex-baked AO
 *  - Rich multi-tier architectural micro-detail: exoskeleton ribs, sky-rings, skybridges,
 *    recessed curtain-wall voids, cantilevered terraces, radial fins, outriggers & spires
 *  - Every rotated sub-part applies local orientation FIRST (YXZ) before building yaw (ry)
 */

function localTx(c: PartCollector, cx: number, y: number, cz: number, ry: number) {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const qBuilding = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
  const toW = (lx: number, lz: number): [number, number] => [cx + lx * cos + lz * sin, cz - lx * sin + lz * cos];

  const applyLocal = (
    g: THREE.BufferGeometry,
    lx: number,
    ly: number,
    lz: number,
    rx: number,
    extraRy: number,
    rz: number,
    shade: number
  ) => {
    const [wx, wz] = toW(lx, lz);
    const qLocal = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, extraRy, rz, 'YXZ'));
    const qFinal = qBuilding.clone().multiply(qLocal);
    const mat = new THREE.Matrix4().compose(new THREE.Vector3(wx, y + ly, wz), qFinal, new THREE.Vector3(1, 1, 1));
    c.addGeometryMatrix(g, mat, shade);
    g.dispose();
  };

  return {
    box: (w: number, h: number, d: number, lx: number, ly: number, lz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      c.addBoxBottom(w, h, d, wx, y + ly, wz, ry, shade);
    },
    boxRot: (w: number, h: number, d: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade = 0.94) => {
      applyLocal(new THREE.BoxGeometry(w, h, d), lx, ly, lz, rx, extraRy, rz, shade);
    },
    cyl: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      c.addCylBottom(rt, rb, h, segs, wx, y + ly, wz, 0, ry, 0, shade);
    },
    cylRot: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade = 0.94) => {
      applyLocal(new THREE.CylinderGeometry(rt, rb, h, segs), lx, ly, lz, rx, extraRy, rz, shade);
    },
    torus: (radius: number, tube: number, radialSegs: number, tubularSegs: number, lx: number, ly: number, lz: number, shade = 0.98) => {
      const g = new THREE.TorusGeometry(radius, tube, radialSegs, tubularSegs);
      applyLocal(g, lx, ly, lz, Math.PI * 0.5, 0, 0, shade);
    },
    seg: (ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, h: number, shade = 0.92) => {
      const [awx, awz] = toW(ax, az);
      const [bwx, bwz] = toW(bx, bz);
      c.addSegmentBox(awx, y + ay, awz, bwx, y + by, bwz, w, h, shade);
    },
  };
}

/** S01. Hyperion Needle — 212m Tri-Flanged Landmark Supertall w/ 3 Flying Sky-Rings & Tapered Spire */
export function addS01HyperionNeedle(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Wide stepped ceremonial podium plaza
  lt.cyl(26, 29, 2.0, 24, 0, 0, 0, 0.98);
  lt.cyl(21, 24, 5.2, 24, 0, 2.0, 0, 0.88);
  lt.cyl(22.5, 22.5, 0.8, 24, 0, 7.2, 0, 1.04);

  // Colonnade fins wrapping podium perimeter
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    lt.boxRot(0.75, 7.4, 2.8, Math.cos(a) * 20.5, 3.7, Math.sin(a) * 20.5, 0, -a, 0, 0.96);
  }

  // Main 172m tapering tri-flanged core + dark recessed glass flutes
  const tiers = 32;
  const bodyH = 166;
  const tierH = bodyH / tiers;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const fy = 8.0 + t * tierH;
    const rad = THREE.MathUtils.lerp(13.8, 3.8, Math.pow(f, 0.78));
    // Dark recessed curtain-wall core drum
    lt.cyl(rad * 0.88, rad * 0.92, tierH - 0.15, 18, 0, fy, 0, 0.34);
    // Crisp projecting floor plate slab ring
    lt.cyl(rad * 1.02, rad * 1.02, 0.42, 18, 0, fy, 0, 0.98);

    // 3 sweeping aerodynamic wing flanges curving upward with dramatic shadow relief
    for (let w = 0; w < 3; w++) {
      const baseA = (w / 3) * Math.PI * 2 + f * 0.55;
      const flangeLen = THREE.MathUtils.lerp(16.5, 5.2, Math.pow(f, 0.82));
      const flangeW = THREE.MathUtils.lerp(4.4, 1.35, f);
      const fx = Math.cos(baseA) * (flangeLen * 0.45);
      const fz = Math.sin(baseA) * (flangeLen * 0.45);
      lt.boxRot(flangeLen, tierH + 0.1, flangeW, fx, fy + tierH * 0.5, fz, 0, -baseA, 0, w % 2 === 0 ? 1.02 : 0.94);
    }
  }

  // 3 monumental flying outrigger sky-rings & cantilevered observation decks
  const rings = [
    { h: 66, r: 17.5, tube: 1.5 },
    { h: 112, r: 14.0, tube: 1.25 },
    { h: 150, r: 10.6, tube: 1.05 },
  ];
  for (const rg of rings) {
    lt.torus(rg.r, rg.tube, 10, 28, 0, rg.h, 0, 1.04);
    lt.cyl(rg.r * 0.96, rg.r * 0.72, 1.8, 24, 0, rg.h - 2.2, 0, 0.84);
    lt.cyl(rg.r * 0.92, rg.r * 0.92, 0.5, 24, 0, rg.h + 1.0, 0, 0.44);
    // Diagonal tension struts tying ring to central core
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      lt.seg(Math.cos(a) * (rg.r * 0.35), rg.h - 10, Math.sin(a) * (rg.r * 0.35), Math.cos(a) * rg.r, rg.h, Math.sin(a) * rg.r, 0.55, 0.55, 0.96);
    }
  }

  // Soaring 38m stepped broadcast needle crown (total apex = 212m!)
  lt.cyl(3.2, 5.2, 9.0, 16, 0, 174, 0, 1.02);
  lt.cyl(1.9, 3.0, 7.0, 14, 0, 183, 0, 0.96);
  lt.cyl(0.85, 1.6, 11.0, 12, 0, 190, 0, 1.06);
  lt.cyl(0.18, 0.65, 11.5, 8, 0, 200.5, 0, 1.08);
  lt.torus(4.2, 0.35, 8, 20, 0, 182.5, 0, 1.04);
}

/** S02. Obsidian Ziggurat Mega-Tower — 174m Terraced Brutalist-Futurist Arcology */
export function addS02ObsidianZigguratMega(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Deep stepped base plinth
  lt.box(46, 3.6, 38, 0, 0, 0, 0.88);
  lt.box(44, 0.8, 36, 0, 3.6, 0, 1.02);

  // 6 massive asymmetrically recessed ziggurat tiers with double-height shadowed sky-terraces
  const tierSpecs = [
    { w: 40, d: 32, h: 30, ox: 0, oz: 0 },
    { w: 35, d: 28, h: 28, ox: -2.2, oz: 1.5 },
    { w: 30, d: 24, h: 26, ox: 2.0, oz: -1.6 },
    { w: 25, d: 20, h: 24, ox: -1.8, oz: 1.4 },
    { w: 19, d: 16, h: 24, ox: 1.4, oz: -1.0 },
    { w: 13.5, d: 12.5, h: 22, ox: -0.6, oz: 0.4 },
  ];

  let curY = 4.4;
  tierSpecs.forEach((ts, ti) => {
    // Dark recessed curtain-wall core box
    lt.box(ts.w - 1.8, ts.h, ts.d - 1.8, ts.ox, curY, ts.oz, 0.30);
    // Horizontal crisp slab bands + deep planter terrace rim ledges (no trees!)
    const floors = Math.floor(ts.h / 3.8);
    for (let f = 0; f <= floors; f++) {
      const fy = curY + f * 3.8;
      lt.box(ts.w + (f === floors ? 1.2 : 0.3), f === floors ? 0.95 : 0.42, ts.d + (f === floors ? 1.2 : 0.3), ts.ox, fy, ts.oz, f === floors ? 1.02 : 0.94);
    }
    // Deep vertical structural mullion fins
    const countX = Math.max(3, Math.floor(ts.w / 5.2));
    for (let ix = -countX; ix <= countX; ix++) {
      const mx = ts.ox + (ix / countX) * (ts.w * 0.46);
      lt.box(0.55, ts.h, 0.9, mx, curY, ts.oz + ts.d * 0.49, 0.96);
      lt.box(0.55, ts.h, 0.9, mx, curY, ts.oz - ts.d * 0.49, 0.94);
    }
    // Bold diagonal corner buttress megacolumns bracing each setback
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        lt.seg(
          ts.ox + sx * (ts.w * 0.56),
          curY,
          ts.oz + sz * (ts.d * 0.56),
          ts.ox + sx * (ts.w * 0.42),
          curY + ts.h,
          ts.oz + sz * (ts.d * 0.42),
          1.45,
          1.45,
          ti % 2 === 0 ? 1.00 : 0.92
        );
      }
    }
    curY += ts.h;
  });

  // Recessed illuminated-style lantern crown + angled radar gantry (total = 174m)
  lt.box(9.8, 7.6, 9.2, -0.6, curY, 0.4, 0.38);
  lt.box(11.4, 1.1, 10.8, -0.6, curY + 7.6, 0.4, 1.04);
  lt.cyl(0.45, 0.95, 11.2, 10, -0.6, curY + 8.7, 0.4, 1.06);
  lt.torus(5.6, 0.45, 8, 22, -0.6, curY + 12.2, 0.4, 0.98);
}

/** S03. Tri-Split Sky Portal — 166m Three-Blade Triangular Megatower Stitched by 4 Skybridges */
export function addS03TriSplitSkyPortal(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Sculpted triangular podium terrace
  lt.cyl(26, 28, 3.8, 6, 0, 0, 0, 0.92);
  lt.cyl(24, 24, 0.9, 6, 0, 3.8, 0, 1.04);

  const bladePositions = [
    { x: -11.5, z: 7.2, h: 152, a: 0.35 },
    { x: 11.5, z: 7.2, h: 142, a: -0.35 },
    { x: 0, z: -12.8, h: 162, a: Math.PI },
  ];

  bladePositions.forEach((bp, idx) => {
    // Slender vertical blade tower with tapered crown
    const segs = 28;
    const sh = bp.h / segs;
    for (let s = 0; s < segs; s++) {
      const t = s / (segs - 1);
      const w = THREE.MathUtils.lerp(13.5, 8.2, t * 0.65);
      const d = THREE.MathUtils.lerp(8.2, 5.2, t * 0.55);
      const fy = 4.7 + s * sh;
      lt.boxRot(w - 0.8, sh - 0.14, d - 0.8, bp.x, fy + sh * 0.5, bp.z, 0, bp.a, 0, 0.32);
      lt.boxRot(w + 0.6, 0.38, d + 0.6, bp.x, fy, bp.z, 0, bp.a, 0, idx === 2 ? 1.02 : 0.96);
    }
    // Crisp projecting corner edge ribs
    for (const sx of [-1, 1]) {
      const lx = bp.x + Math.cos(bp.a) * (sx * 5.2);
      const lz = bp.z - Math.sin(bp.a) * (sx * 5.2);
      lt.boxRot(0.85, bp.h, 1.2, lx, 4.7 + bp.h * 0.5, lz, 0, bp.a, 0, 1.04);
    }
  });

  // 4 dramatic staggered enclosed skybridges stitching the hollow central portal void!
  const bridgeHeights = [46, 80, 114, 138];
  for (let b = 0; b < bridgeHeights.length; b++) {
    const by = bridgeHeights[b];
    const pA = bladePositions[b % 3];
    const pB = bladePositions[(b + 1) % 3];
    lt.seg(pA.x, by, pA.z, pB.x, by, pB.z, 5.8, 4.6, 0.98);
    lt.seg(pA.x, by + 2.4, pA.z, pB.x, by + 2.4, pB.z, 6.2, 0.55, 0.42);
    lt.seg(pA.x, by - 2.4, pA.z, pB.x, by - 2.4, pB.z, 6.2, 0.55, 1.04);
  }

  // Sweeping unifying rooftop halo ring crowning the tri-tower void
  lt.torus(14.5, 1.15, 10, 28, 0, 152, 0.6, 1.02);
  lt.cyl(0.42, 0.95, 14, 10, 0, 156, -12.8, 1.08);
}

/** S04. Helix Ribbed Colossus — 182m Continuously Twisting Oval Skyscraper w/ 6 Helical Ribs */
export function addS04HelixRibbedColossus(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.cyl(23, 25, 2.6, 28, 0, 0, 0, 0.92);
  lt.cyl(19.5, 21, 5.4, 28, 0, 2.6, 0, 0.86);

  const floors = 42;
  const fh = 3.9;
  const twistTotal = Math.PI * 0.78;
  const baseY = 8.0;

  for (let f = 0; f < floors; f++) {
    const t = f / (floors - 1);
    const fy = baseY + f * fh;
    const rot = t * twistTotal;
    const scale = THREE.MathUtils.lerp(1.06, 0.62, Math.pow(t, 1.15));
    const w = 26 * scale;
    const d = 14.5 * scale;
    // Recessed glass floor slice
    lt.boxRot(w - 0.8, fh - 0.45, d - 0.8, 0, fy + fh * 0.5, 0, 0, rot, 0, 0.34);
    // Bright projecting twisting floor slab rim
    lt.boxRot(w + 0.7, 0.52, d + 0.7, 0, fy, 0, 0, rot, 0, 0.98 + (f % 4 === 0 ? 0.04 : 0));
  }

  // 6 dramatic continuous helical steel exoskeleton ribs sweeping seamlessly bottom-to-top
  const ribs = 6;
  const ribSteps = 22;
  for (let r = 0; r < ribs; r++) {
    const rBase = (r / ribs) * Math.PI * 2;
    for (let s = 0; s < ribSteps; s++) {
      const t0 = s / ribSteps;
      const t1 = (s + 1) / ribSteps;
      const sc0 = THREE.MathUtils.lerp(1.08, 0.64, Math.pow(t0, 1.15));
      const sc1 = THREE.MathUtils.lerp(1.08, 0.64, Math.pow(t1, 1.15));
      const a0 = rBase + t0 * twistTotal;
      const a1 = rBase + t1 * twistTotal;
      const rx0 = Math.cos(a0) * (13.4 * sc0);
      const rz0 = Math.sin(a0) * (7.9 * sc0);
      const rx1 = Math.cos(a1) * (13.4 * sc1);
      const rz1 = Math.sin(a1) * (7.9 * sc1);
      lt.seg(rx0, baseY + t0 * floors * fh, rz0, rx1, baseY + t1 * floors * fh, rz1, 0.82, 1.15, 1.04);
    }
  }

  // Beveled circular halo crown + twin pinnacle fins (total ~182m)
  const topY = baseY + floors * fh;
  lt.torus(10.5, 1.25, 10, 26, 0, topY + 2.4, 0, 1.04);
  lt.cyl(3.4, 5.0, 6.2, 16, 0, topY, 0, 0.88);
  lt.cyl(0.28, 0.72, 10.5, 8, 0, topY + 6.2, 0, 1.08);
}

/** S05. Cantilever Blade Arc — 158m Offset Hanging Sky-Volumes w/ Diagonal Tension Trusses */
export function addS05CantileverBladeArc(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.box(38, 3.6, 28, 0, 0, 0, 0.90);

  // Heavy structural monolithic rear spine shaft
  lt.box(11.5, 146, 13.5, -5.5, 3.6, -2.5, 0.92);
  lt.box(12.2, 144, 3.4, -5.5, 3.6, -9.8, 0.82);

  // 5 bold alternating cantilevered sky-volumes jutting out across open air!
  const volumes = [
    { y: 18, h: 20, w: 28, d: 18, ox: 7.5, oz: 1.5 },
    { y: 44, h: 22, w: 24, d: 17, ox: -9.0, oz: 2.2 },
    { y: 72, h: 22, w: 30, d: 18, ox: 9.2, oz: -0.6 },
    { y: 100, h: 20, w: 25, d: 16, ox: -8.2, oz: 2.0 },
    { y: 125, h: 19, w: 29, d: 16, ox: 8.6, oz: 0.4 },
  ];

  for (const v of volumes) {
    // Dark recessed curtain-wall core + bright exoskeleton slab frame
    lt.box(v.w - 1.2, v.h - 1.2, v.d - 1.2, v.ox, v.y + 0.6, v.oz, 0.30);
    const floors = Math.floor(v.h / 3.6);
    for (let f = 0; f <= floors; f++) {
      lt.box(v.w + 0.5, f === 0 || f === floors ? 0.95 : 0.36, v.d + 0.5, v.ox, v.y + f * 3.6, v.oz, 1.00);
    }
    // Vertical sunshade louver ribs on front facade
    for (let mx = -3; mx <= 3; mx++) {
      lt.box(0.32, v.h - 0.8, 0.6, v.ox + mx * (v.w * 0.13), v.y + 0.4, v.oz + v.d * 0.51, 0.96);
    }
    // Dramatic diagonal tension truss struts anchoring underside back into spine shaft
    const tipX = v.ox > 0 ? v.ox + v.w * 0.36 : v.ox - v.w * 0.36;
    lt.seg(-5.5, v.y - 8.5, v.oz + v.d * 0.25, tipX, v.y, v.oz + v.d * 0.25, 0.95, 0.95, 1.02);
    lt.seg(-5.5, v.y - 8.5, v.oz - v.d * 0.25, tipX, v.y, v.oz - v.d * 0.25, 0.95, 0.95, 0.98);
  }

  // Sweeping angled solar-louver wing crowning the spire (total ~158m)
  lt.boxRot(28, 1.2, 15, 2.0, 148, 0, 0, 0, -0.24, 1.02);
  lt.cyl(0.28, 0.68, 12.0, 8, -5.5, 146, -2.5, 1.08);
}

/** S06. Orbital Ring Citadel — 148m Twin Leaning Pylons Cradling a 36m Horizontal Sky-Disc */
export function addS06OrbitalRingCitadel(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.cyl(27, 29, 3.2, 28, 0, 0, 0, 0.94);

  // Twin dramatic inward-leaning tapered sci-fi pylons
  const tiers = 26;
  const hTotal = 136;
  const th = hTotal / tiers;
  for (const side of [-1, 1]) {
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1);
      const fy = 3.2 + t * th;
      const px = side * THREE.MathUtils.lerp(18.5, 10.5, Math.pow(f, 0.85));
      const w = THREE.MathUtils.lerp(11.5, 6.2, f);
      const d = THREE.MathUtils.lerp(15.5, 9.2, f);
      lt.box(w - 0.8, th - 0.14, d - 0.8, px, fy, 0, 0.32);
      lt.box(w + 0.5, 0.42, d + 0.5, px, fy, 0, 0.98);
      lt.box(1.1, th + 0.05, d * 0.88, px + side * (w * 0.48), fy, 0, 1.02);
    }
  }

  // Mid-level suspended sky-concourse bridge deck at 58m
  lt.box(26, 5.4, 14, 0, 56, 0, 0.96);
  lt.box(24, 3.2, 14.4, 0, 57.1, 0, 0.34);

  // ICONIC 36m HORIZONTAL FLOATING ORBITAL DISC ATRIUM at 106m height!
  lt.cyl(18.5, 16.5, 4.6, 32, 0, 104, 0, 0.98);
  lt.cyl(18.0, 18.0, 3.4, 32, 0, 108.6, 0, 0.30);
  lt.cyl(19.2, 19.2, 1.4, 32, 0, 112.0, 0, 1.04);
  lt.torus(18.8, 0.95, 10, 34, 0, 108.8, 0, 1.02);

  // Crisp vertical radial mullion fins around the orbital atrium glass band
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    lt.boxRot(0.38, 4.6, 1.6, Math.cos(a) * 18.0, 109.8, Math.sin(a) * 18.0, 0, -a, 0, 1.00);
  }

  // Upper unifying arch bridge & twin spire needles (total = 148m)
  lt.box(24, 3.2, 9.6, 0, 136.5, 0, 1.00);
  lt.cyl(0.24, 0.58, 9.5, 8, -9.8, 139.2, 0, 1.06);
  lt.cyl(0.24, 0.58, 9.5, 8, 9.8, 139.2, 0, 1.06);
}

/** S07. Diagrid Cathedral Spire — 194m Faceted Octagonal Crystal Supertall w/ Twin Pinnacle */
export function addS07DiagridCathedralSpire(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.cyl(24, 26, 4.0, 8, 0, 0, 0, 0.92);

  const levels = 30;
  const bodyH = 158;
  const lh = bodyH / levels;
  for (let l = 0; l < levels; l++) {
    const t = l / (levels - 1);
    const fy = 4.0 + l * lh;
    // Dramatic swelling mid-waist tapering into a sharp crystal spire
    const rad = THREE.MathUtils.lerp(17.2, 5.4, Math.pow(t, 1.05)) + Math.sin(t * Math.PI) * 1.8;
    lt.cyl(rad * 0.94, rad * 0.98, lh - 0.14, 8, 0, fy, 0, 0.30);
    lt.cyl(rad * 1.02, rad * 1.02, 0.36, 8, 0, fy, 0, 0.98);
  }

  // Bold 3D protruding diamond diagrid exoskeleton crossing every 2 floors
  const diagSteps = 14;
  for (let s = 0; s < diagSteps; s++) {
    const t0 = s / diagSteps;
    const t1 = (s + 1) / diagSteps;
    const y0 = 4.0 + t0 * bodyH;
    const y1 = 4.0 + t1 * bodyH;
    const r0 = THREE.MathUtils.lerp(17.6, 5.8, Math.pow(t0, 1.05)) + Math.sin(t0 * Math.PI) * 1.8;
    const r1 = THREE.MathUtils.lerp(17.6, 5.8, Math.pow(t1, 1.05)) + Math.sin(t1 * Math.PI) * 1.8;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + (s % 2) * (Math.PI / 8);
      const aNext = a + Math.PI / 8;
      const aPrev = a - Math.PI / 8;
      lt.seg(Math.cos(a) * r0, y0, Math.sin(a) * r0, Math.cos(aNext) * r1, y1, Math.sin(aNext) * r1, 0.65, 0.65, 1.02);
      lt.seg(Math.cos(a) * r0, y0, Math.sin(a) * r0, Math.cos(aPrev) * r1, y1, Math.sin(aPrev) * r1, 0.65, 0.65, 0.94);
    }
  }

  // Twin-pronged Gothic-futurist pinnacle spire crown (total = 194m)
  lt.cyl(3.2, 6.2, 16, 8, 0, 162, 0, 0.96);
  lt.seg(-3.2, 160, 0, -1.0, 192, 0, 0.85, 0.85, 1.06);
  lt.seg(3.2, 160, 0, 1.0, 194, 0, 0.85, 0.85, 1.06);
  lt.torus(6.0, 0.48, 8, 18, 0, 166, 0, 1.02);
}

/** S08. Cascade Fin Megablock — 136m Sinuous Wave-Sculpted Horizontal Fin Skyscraper */
export function addS08CascadeFinMegablock(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.box(38, 4.4, 24, 0, 0, 0, 0.88);
  // Deep podium arcade colonnade
  for (let i = -6; i <= 6; i++) {
    lt.box(0.75, 4.4, 1.2, i * 2.8, 0, 11.8, 1.00);
  }

  const floors = 32;
  const fh = 3.8;
  for (let f = 0; f < floors; f++) {
    const t = f / (floors - 1);
    const fy = 4.4 + f * fh;
    // Recessed dark core with 3 carved sky-lobby notches
    const isNotch = f === 9 || f === 10 || f === 20 || f === 21;
    const w = isNotch ? 28 : 34;
    const d = isNotch ? 13 : 17.5;
    lt.box(w, fh - 0.4, d, 0, fy, 0, isNotch ? 0.24 : 0.34);

    // Sculpted sinuous sinusoidal wave fin projections across front & rear!
    const wave = Math.sin(t * Math.PI * 3.0) * 2.6 + (1 - t) * 1.4;
    lt.box(w + 1.4, 0.52, d + 1.4 + wave * 1.6, 0, fy, wave * 0.45, 0.98);
  }

  // Tall dramatic vertical structural blade ribs framing the wave facade
  for (const sx of [-16.8, -8.4, 0, 8.4, 16.8]) {
    lt.box(0.85, floors * fh + 6.0, 2.2, sx, 4.4, 10.6, 1.02);
    lt.box(0.85, floors * fh + 4.0, 2.2, sx, 4.4, -10.2, 0.94);
  }

  // Stepped louvered penthouse crest (total = 136m)
  const topY = 4.4 + floors * fh;
  lt.box(28, 7.2, 14, 0, topY, -1.0, 0.90);
  lt.box(30, 1.1, 15.8, 0, topY + 7.2, -1.0, 1.04);
  lt.cyl(0.32, 0.65, 8.0, 8, 9.0, topY + 8.3, -1.0, 1.06);
}

/** S09. Prism Canyon Split — 162m Sliced Monolith w/ Diagonal Void & 5 Aerial Footbridges */
export function addS09PrismCanyonSplit(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.box(36, 4.2, 26, 0, 0, 0, 0.90);

  const floors = 36;
  const fh = 3.9;
  for (let f = 0; f < floors; f++) {
    const t = f / (floors - 1);
    const fy = 4.2 + f * fh;
    // Curving diagonal canyon split slicing clean through the monolith!
    const gapCenter = Math.sin(t * Math.PI * 1.15 - 0.4) * 4.5;
    const gapW = 5.4 + Math.sin(t * Math.PI) * 2.2;
    const leftEdge = -16.5;
    const rightEdge = 16.5;
    const leftW = Math.max(4.5, gapCenter - gapW * 0.5 - leftEdge);
    const rightW = Math.max(4.5, rightEdge - (gapCenter + gapW * 0.5));
    const leftCx = leftEdge + leftW * 0.5;
    const rightCx = rightEdge - rightW * 0.5;

    lt.box(leftW, fh - 0.35, 19.5, leftCx, fy, 0, 0.32);
    lt.box(leftW + 0.5, 0.42, 20.5, leftCx, fy, 0, 0.98);
    lt.box(rightW, fh - 0.35, 19.5, rightCx, fy, 0, 0.36);
    lt.box(rightW + 0.5, 0.42, 20.5, rightCx, fy, 0, 0.94);

    // Bold bright frame piers defining the sliced canyon walls
    lt.box(0.85, fh + 0.08, 18.8, leftEdge + leftW - 0.2, fy, 0, 1.04);
    lt.box(0.85, fh + 0.08, 18.8, rightEdge - rightW + 0.2, fy, 0, 1.04);
  }

  // 5 slender aerial steel footbridges leaping straight across the sliced central void!
  for (const bf of [7, 13, 19, 25, 31]) {
    const t = bf / (floors - 1);
    const by = 4.2 + bf * fh;
    const gapCenter = Math.sin(t * Math.PI * 1.15 - 0.4) * 4.5;
    lt.box(10.8, 1.4, 4.4, gapCenter, by, 1.2, 1.02);
    lt.box(10.8, 0.35, 4.8, gapCenter, by + 1.4, 1.2, 0.46);
  }

  // Razor-edged canted sculptural roof cap uniting both halves (total = 162m)
  const topY = 4.2 + floors * fh;
  lt.boxRot(35, 1.8, 22, 0, topY + 7.5, 0, 0, 0, 0.16, 1.04);
  lt.box(34, 6.2, 16, 0, topY, 0, 0.84);
  lt.cyl(0.28, 0.65, 11.0, 8, -11.5, topY + 5.2, 0, 1.08);
}

/** S10. Solar Crown Spire — 178m Fluted Star-Podium Tower w/ 12 Tall Radial Crown Fins */
export function addS10SolarCrownSpire(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Star-shaped stepped podium terrace
  lt.cyl(24, 27, 2.2, 12, 0, 0, 0, 0.96);
  lt.cyl(18, 21, 5.2, 12, 0, 2.2, 0, 0.88);

  // Fluted core cylinder climbing to 146m with crisp collar rings
  const levels = 32;
  const bodyH = 138;
  const lh = bodyH / levels;
  for (let l = 0; l < levels; l++) {
    const t = l / (levels - 1);
    const fy = 7.4 + l * lh;
    const rad = THREE.MathUtils.lerp(13.2, 9.8, t * 0.65);
    lt.cyl(rad - 0.6, rad - 0.6, lh - 0.18, 24, 0, fy, 0, 0.30);
    lt.cyl(rad + 0.5, rad + 0.5, 0.42, 24, 0, fy, 0, 0.98);
    if (l % 8 === 0 && l > 0) {
      lt.torus(rad + 1.4, 0.85, 8, 26, 0, fy, 0, 1.04);
    }
  }

  // 12 bold vertical fins running full height & flaring outward into a dramatic solar crown!
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const finRad = 13.6;
    lt.boxRot(3.6, 134, 0.92, Math.cos(a) * finRad, 7.4 + 67, Math.sin(a) * finRad, 0, -a, 0, i % 2 === 0 ? 1.02 : 0.92);
    // Dramatic flared crown wing-fin leaping skyward past roof parapet!
    lt.seg(
      Math.cos(a) * 11.4,
      138,
      Math.sin(a) * 11.4,
      Math.cos(a) * 16.5,
      166,
      Math.sin(a) * 16.5,
      0.95,
      2.4,
      1.04
    );
    lt.seg(
      Math.cos(a) * 16.5,
      166,
      Math.sin(a) * 16.5,
      Math.cos(a) * 7.2,
      175,
      Math.sin(a) * 7.2,
      0.72,
      1.4,
      0.98
    );
  }

  // Central rooftop collector dish + spire (total = 178m)
  lt.cyl(9.2, 6.2, 4.6, 20, 0, 145.4, 0, 0.92);
  lt.torus(14.8, 0.72, 8, 28, 0, 166, 0, 1.04);
  lt.cyl(0.22, 0.75, 22, 10, 0, 150, 0, 1.08);
}
