import * as THREE from 'three';
import { PartCollector } from './geometryUtils';

/**
 * Ultra-detailed monochrome architectural builders inspired by all 13 user reference sheets:
 * - Zero textures, zero decals, zero color-coded materials (single neutral gray clay).
 * - Rich depth created strictly through deep recessed cavities, thin sharp mullions,
 *   projecting fins/ribs/louvers, diagrid lattices, exterior zig-zag fire escapes,
 *   hollow torus & spiral helix atriums, cantilevered planter boxes, AC units & satellite dishes.
 */

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makePlaceHelpers(x: number, z: number, rotY: number) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];
  const placeBottom = (
    c: PartCollector,
    lx: number,
    ly: number,
    lz: number,
    bw: number,
    bh: number,
    bd: number,
    shade = 1.0
  ) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBoxBottom(bw, bh, bd, wx, wy, wz, rotY, shade);
  };
  const placeCenter = (
    c: PartCollector,
    lx: number,
    ly: number,
    lz: number,
    bw: number,
    bh: number,
    bd: number,
    shade = 1.0,
    rx = 0,
    rz = 0
  ) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBox(bw, bh, bd, wx, wy, wz, rx, rotY, rz, shade);
  };
  const seg = (
    c: PartCollector,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    w: number,
    h: number,
    shade = 1.0
  ) => {
    const [pax, pay, paz] = toW(ax, ay, az);
    const [pbx, pby, pbz] = toW(bx, by, bz);
    c.addSegmentBox(pax, pay, paz, pbx, pby, pbz, w, h, shade);
  };
  return { cos, sin, toW, placeBottom, placeCenter, seg };
}

/**
 * Shared micro-detail: parabolic satellite dish mounted on a wall bracket.
 */
export function addSatelliteDish(
  c: PartCollector,
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  radius = 0.42
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  // Wall bracket arm
  c.addBox(0.08, 0.08, 0.42, wx + sin * 0.16, wy, wz + cos * 0.16, 0, rotY, 0, 0.72);
  // Concave dish approximated by thin flared disc + feed horn arm
  c.addCyl(
    radius,
    radius * 0.42,
    0.16,
    12,
    wx + sin * 0.36,
    wy + 0.12,
    wz + cos * 0.36,
    Math.PI * 0.36,
    rotY,
    0,
    1.04
  );
  c.addSegmentBox(
    wx + sin * 0.36,
    wy + 0.08,
    wz + cos * 0.36,
    wx + sin * 0.68,
    wy + 0.24,
    wz + cos * 0.68,
    0.04,
    0.04,
    0.6
  );
}

/**
 * Shared micro-detail: wall-mounted AC condenser box with fan grille recess.
 */
export function addFacadeAcCondenser(
  c: PartCollector,
  wx: number,
  wy: number,
  wz: number,
  rotY: number
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  c.addBox(1.05, 0.7, 0.52, wx, wy, wz, 0, rotY, 0, 0.94);
  c.addCyl(0.24, 0.24, 0.08, 10, wx + sin * 0.27, wy, wz + cos * 0.27, Math.PI * 0.5, rotY, 0, 0.28);
  c.addBox(0.32, 0.52, 0.06, wx - cos * 0.3, wy, wz + sin * 0.3, 0, rotY, 0, 0.52);
}

/**
 * Shared helper: Deeply recessed multi-pane double-hung window with stone lintel & sill.
 */
function addDeepClassicWindow(
  c: PartCollector,
  lx: number,
  ly: number,
  lz: number,
  w: number,
  h: number,
  rotY: number,
  ox: number,
  oz: number,
  cols = 2,
  rows = 2
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (dx: number, dy: number, dz: number, bw: number, bh: number, bd: number, shade: number) => {
    const wx = ox + (lx + dx) * cos + (lz + dz) * sin;
    const wz = oz - (lx + dx) * sin + (lz + dz) * cos;
    c.addBox(bw, bh, bd, wx, ly + dy, wz, 0, rotY, 0, shade);
  };
  // Deep dark glass pane backing
  place(0, 0, 0.04, w - 0.14, h - 0.14, 0.08, 0.20);
  // Crisp jamb reveals
  place(-w * 0.5 + 0.08, 0, 0.16, 0.16, h, 0.28, 0.96);
  place(w * 0.5 - 0.08, 0, 0.16, 0.16, h, 0.28, 0.96);
  // Heavy projecting lintel hood & window sill
  place(0, h * 0.5 + 0.12, 0.26, w + 0.38, 0.24, 0.44, 1.06);
  place(0, -h * 0.5 - 0.09, 0.3, w + 0.44, 0.18, 0.5, 1.04);
  // Fine inner mullions
  for (let i = 1; i < cols; i++) {
    place(-w * 0.5 + (w * i) / cols, 0, 0.12, 0.07, h - 0.16, 0.1, 0.92);
  }
  for (let j = 1; j < rows; j++) {
    place(0, -h * 0.5 + (h * j) / rows, 0.12, w - 0.16, 0.08, 0.1, 0.94);
  }
}

/**
 * 1. Staggered Cantilevered Planter-Box Tower (Ref: images__14__7c3fee6e.jpeg)
 * Tall vertical tower of alternating projecting hollow concrete drawer balconies
 * wrapping a recessed dark curtain-wall core (pure monochrome sculpture, zero foliage!).
 */
export function addStaggeredPlanterBoxTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 20,
  seed = 101
): void {
  const rng = seededRand(seed);
  const { placeBottom } = makePlaceHelpers(x, z, rotY);
  const w = 21.0 + rng() * 2.5;
  const d = 17.5 + rng() * 2.0;
  const floorH = 3.25;
  const podH = 5.4;

  // Ground recessed dark glazed podium lobby & perimeter colonnade piers
  placeBottom(c, 0, y, 0, w + 3.2, 0.7, d + 3.2, 1.02);
  placeBottom(c, 0, y + 0.7, 0, w - 1.6, podH, d - 1.6, 0.24);
  for (const px of [-w * 0.46, -w * 0.16, w * 0.16, w * 0.46]) {
    placeBottom(c, px, y + 0.7, d * 0.48, 0.85, podH, 0.85, 1.02);
    placeBottom(c, px, y + 0.7, -d * 0.48, 0.85, podH, 0.85, 1.02);
  }
  placeBottom(c, 0, y + 0.7 + podH, 0, w + 1.8, 0.65, d + 1.8, 1.06);

  // Dark inner structural glazed tower shaft
  const shaftY = y + 0.7 + podH + 0.65;
  const totalH = floors * floorH;
  placeBottom(c, 0, shaftY, 0, w - 2.2, totalH, d - 2.2, 0.24);

  // Alternating floor slabs + staggered cantilevered hollow concrete planter-box drawers!
  for (let f = 0; f < floors; f++) {
    const fy = shaftY + f * floorH;
    // Continuous recessed floor ring
    placeBottom(c, 0, fy, 0, w, 0.34, d, 0.98);

    // Build 3-4 cantilevered boxes per facade per floor with crisp deterministic stagger
    const frontCount = 3;
    for (let i = 0; i < frontCount; i++) {
      const boxW = w / frontCount - 0.55;
      const bx = -w * 0.5 + (i + 0.5) * (w / frontCount) + (rng() - 0.5) * 0.9;
      const proj = 1.6 + ((f + i) % 3) * 1.15 + rng() * 0.5;
      const rimH = 1.15 + ((f + i * 2) % 2) * 0.3;

      for (const side of [-1, 1]) {
        const bz = side * (d * 0.5 + proj * 0.5 - 0.4);
        // Box bottom slab
        placeBottom(c, bx, fy, bz, boxW, 0.36, proj, 1.04);
        // Hollow planter parapet front + side walls (dark cavity inside!)
        placeBottom(c, bx, fy + 0.36, side * (d * 0.5 + proj - 0.52), boxW, rimH, 0.24, 1.06);
        placeBottom(c, bx - boxW * 0.5 + 0.12, fy + 0.36, bz, 0.24, rimH, proj, 1.02);
        placeBottom(c, bx + boxW * 0.5 - 0.12, fy + 0.36, bz, 0.24, rimH, proj, 1.02);
        // Dark soil/interior recess lip
        placeBottom(c, bx, fy + 0.36, bz, boxW - 0.52, rimH * 0.55, proj - 0.52, 0.32);
        // Crisp recessed mullion dividers behind box
        placeBottom(c, bx, fy + 0.34, side * (d * 0.5 - 0.95), 0.14, floorH - 0.34, 0.22, 0.92);
      }
    }

    // Side cantilevered boxes (+X / -X) for full 360-degree sculptural silhouette
    for (let j = 0; j < 2; j++) {
      const boxD = d * 0.42;
      const bz = -d * 0.24 + j * d * 0.48 + (rng() - 0.5) * 0.6;
      const proj = 1.4 + ((f + j) % 2) * 1.25;
      for (const sx of [-1, 1]) {
        const bx = sx * (w * 0.5 + proj * 0.5 - 0.4);
        placeBottom(c, bx, fy, bz, proj, 0.36, boxD, 1.04);
        placeBottom(c, sx * (w * 0.5 + proj - 0.52), fy + 0.36, bz, 0.24, 1.15, boxD, 1.06);
        placeBottom(c, bx, fy + 0.36, bz - boxD * 0.5 + 0.12, proj, 1.15, 0.24, 1.0);
        placeBottom(c, bx, fy + 0.36, bz + boxD * 0.5 - 0.12, proj, 1.15, 0.24, 1.0);
      }
    }
  }

  // Crowning parapet terrace & recessed mechanical core
  const roofY = shaftY + totalH;
  placeBottom(c, 0, roofY, 0, w + 0.8, 1.35, d + 0.8, 1.06);
  placeBottom(c, 0, roofY + 1.35, -d * 0.12, w * 0.52, 4.2, d * 0.48, 0.92);
  placeBottom(c, 0, roofY + 5.55, -d * 0.12, w * 0.58, 0.45, d * 0.54, 1.06);
}

/**
 * 2. Futuristic Exoskeleton Blade Monolith (Ref: images__11__008bdaa1.jpeg left)
 * Tall sculpted high-tech white-clay blade tower with sweeping arched exoskeleton buttresses,
 * recessed dark cutaway mechanical atrium, louvered interior baffles & needle spire cluster.
 */
export function addFuturisticExoskeletonMonolith(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  height = 82,
  seed = 102
): void {
  void seed;
  const { placeBottom, seg } = makePlaceHelpers(x, z, rotY);

  // Broad stepped futuristic apron base with entry ramps
  placeBottom(c, 0, y, 0, 30, 1.4, 24, 1.02);
  placeBottom(c, -6, y + 1.4, 1.5, 16, 2.2, 16, 0.96);
  const base = y + 1.4;

  // Deep recessed dark armored core shaft
  placeBottom(c, 0, base, 0, 11.5, height * 0.94, 13.5, 0.28);
  // Internal horizontal mechanical louver baffles visible inside the cutaway notch
  for (let i = 0; i < 12; i++) {
    const ly = base + 12 + i * ((height * 0.56) / 12);
    placeBottom(c, 1.2, ly, 6.2, 7.2, 0.55, 2.0, 0.56);
    placeBottom(c, -1.2, ly, -6.2, 7.2, 0.55, 2.0, 0.56);
  }

  // Sculpted bright outer blade shell framing left & top (cleanly anchored solid prow crown!)
  placeBottom(c, -6.8, base, 0, 3.8, height * 0.96, 15.2, 1.05);
  placeBottom(c, -0.5, base + height * 0.88, 0, 14.8, height * 0.12, 15.6, 1.06);
  // Crisp tapered angular cap solidly resting on top of tower shaft
  seg(c, -7.8, base + height * 0.94, 0, 6.2, base + height * 1.02, 0, 15.6, 3.2, 1.06);
  // Upper overhanging armored visor slab
  placeBottom(c, 4.8, base + height * 0.68, 0, 5.2, height * 0.28, 15.8, 1.04);
  // Sweeping diagonal exoskeleton buttress ribs flaring outward to ground
  for (const sz of [-7.4, 7.4]) {
    seg(c, -6.8, base + height * 0.44, sz, 11.8, base + 0.4, sz, 1.8, 2.4, 1.04);
    seg(c, 6.6, base + height * 0.7, sz, 0.6, base + height * 0.34, sz, 1.5, 2.0, 1.04);
    seg(c, 6.6, base + height * 0.7, sz, 13.6, base + 0.4, sz, 1.6, 2.1, 1.0);
  }
  // Clustered side communication/spire needles flanking base wing
  const [mx1, , mz1] = makePlaceHelpers(x, z, rotY).toW(-12.5, 0, -4.5);
  const [mx2, , mz2] = makePlaceHelpers(x, z, rotY).toW(-11.0, 0, 5.0);
  const [mx3, , mz3] = makePlaceHelpers(x, z, rotY).toW(11.5, 0, -4.5);
  c.addCylBottom(0.14, 0.36, 36, 8, mx1, base, mz1, 0, 0, 0, 1.04);
  c.addCylBottom(0.12, 0.28, 26, 8, mx2, base, mz2, 0, 0, 0, 1.02);
  c.addCylBottom(0.16, 0.42, 42, 8, mx3, base, mz3, 0, 0, 0, 1.04);
  // Secondary stacked side podium deck
  placeBottom(c, -10.5, base, 0, 8.2, 8.6, 13.0, 0.98);
  for (let s = 0; s < 3; s++) {
    placeBottom(c, -10.5, base + 2.2 + s * 2.4, 6.6, 7.6, 0.42, 0.6, 1.06);
  }
}

/**
 * 3. Brutalist Notched Fortress Monolith (Ref: images__11__008bdaa1.jpeg right)
 * Heavy low-value industrial monolith with stepped vertical buttresses, deep vertical slot
 * cavities, angled battered base apron, armored blast portal, and tall exhaust stacks!
 */
export function addBrutalistFortressTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  height = 84,
  seed = 103
): void {
  void seed;
  const { placeBottom, seg, toW } = makePlaceHelpers(x, z, rotY);

  // Heavy battered dark fortress base apron
  placeBottom(c, 0, y, 0, 28, 1.2, 26, 0.72);
  const base = y + 1.2;
  placeBottom(c, 0, base, 0, 23, 12.0, 21, 0.56);
  // Recessed monumental entry bay
  placeBottom(c, -2.5, base, 10.6, 8.4, 9.2, 0.4, 0.20);
  // Armored angled buttress shoulders sloping up from plinth into main tower
  for (const sx of [-1, 1]) {
    seg(c, sx * 12.2, base + 1.2, 6.2, sx * 8.4, base + 18.0, 4.2, 4.4, 3.6, 0.66);
    seg(c, sx * 12.2, base + 1.2, -6.2, sx * 8.4, base + 18.0, -4.2, 4.4, 3.6, 0.66);
  }

  // Twin monumental notched vertical monolith slabs flanking a deep shadow slot!
  placeBottom(c, -5.6, base + 10.0, 0, 7.6, height - 10.0, 14.5, 0.64);
  placeBottom(c, 5.4, base + 10.0, -0.6, 8.8, height - 6.0, 15.8, 0.58);
  // Recessed central vertical dark spine notch
  placeBottom(c, -0.4, base + 10.0, -1.2, 4.2, height - 14.0, 11.2, 0.28);

  // Crisp industrial horizontal belt clamps & recessed louver grilles
  for (let i = 0; i < 6; i++) {
    const by = base + 22 + i * ((height - 30) / 6);
    placeBottom(c, -5.6, by, 7.4, 8.0, 0.75, 0.9, 0.78);
    placeBottom(c, 5.4, by + 1.8, 7.6, 9.2, 0.9, 1.1, 0.72);
    placeBottom(c, 5.4, by - 1.4, 7.45, 4.6, 2.2, 0.45, 0.22);
  }

  // Tall exterior cylindrical industrial exhaust stacks on east flank
  const [st1x, , st1z] = toW(11.8, 0, 3.2);
  const [st2x, , st2z] = toW(11.2, 0, -4.2);
  const [st3x, , st3z] = toW(-11.4, 0, -3.5);
  c.addCylBottom(0.85, 1.15, height * 0.78, 10, st1x, base, st1z, 0, 0, 0, 0.52);
  c.addCylBottom(0.65, 0.85, height * 0.54, 10, st2x, base, st2z, 0, 0, 0, 0.60);
  c.addCylBottom(0.55, 0.75, height * 0.46, 10, st3x, base, st3z, 0, 0, 0, 0.62);

  // Stepped armored crown cap
  placeBottom(c, 5.4, base + height + 4.0, -0.6, 7.4, 3.2, 13.8, 0.68);
  placeBottom(c, -5.6, base + height, 0, 6.2, 2.6, 12.2, 0.72);
}

/**
 * 4. Spiral Helix Atrium & Skyway Tower (Ref: images__12__48db597e.jpeg)
 * Cylindrical glass-and-ring tower enclosing a TRUE 3D helical interior ramp/stair,
 * sweeping cantilevered observation disc deck, elevated skyway piers, and domed canopy roof!
 */
export function addSpiralHelixAtriumTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  height = 54,
  seed = 104
): void {
  void seed;
  const { placeBottom, toW, seg } = makePlaceHelpers(x, z, rotY);

  // Raised circular arrival plaza plinth
  c.addCylBottom(16.5, 17.5, 1.0, 28, x, y, z, 0, 0, 0, 1.02);
  const base = y + 1.0;

  // Inner dark slender elevator core + outer cylindrical recessed floor bands
  const rad = 10.2;
  c.addCylBottom(rad * 0.34, rad * 0.34, height, 18, x, base, z, 0, 0, 0, 0.24);
  // Crisp structural perimeter columns supporting horizontal rings
  const cols = 10;
  for (let i = 0; i < cols; i++) {
    const a = (i / cols) * Math.PI * 2;
    const cx = x + Math.cos(a) * (rad - 0.35);
    const cz = z + Math.sin(a) * (rad - 0.35);
    c.addCylBottom(0.32, 0.36, height, 8, cx, base, cz, 0, 0, 0, 1.02);
  }
  // Open horizontal ring slabs wrapping the spiral atrium
  const ringCount = 9;
  for (let r = 0; r <= ringCount; r++) {
    const ry = base + (height * r) / ringCount;
    const torus = new THREE.TorusGeometry(rad, 0.38, 8, 28);
    torus.rotateX(Math.PI * 0.5);
    c.addGeometry(torus, x, ry, z, 0, 0, 0, 1, 1, 1, 1.06);
    torus.dispose();
  }

  // TRUE 3D HELICAL RAMP / STAIR wrapping smoothly with crisp level horizontal treads (zero twist roll!)
  const helixTurns = 3.2;
  const steps = 64;
  const rMid = rad * 0.65;
  const treadW = 3.2;
  const chordLen = (Math.PI * 2 * helixTurns * rMid) / steps + 0.35;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const a = t * Math.PI * 2 * helixTurns;
    const hy = base + 0.8 + t * (height - 2.6);
    c.addBox(
      treadW,
      0.34,
      chordLen,
      x + Math.cos(a) * rMid,
      hy,
      z + Math.sin(a) * rMid,
      0,
      -a,
      0,
      1.04
    );
    // Crisp thin outer handrail post every 2 treads
    if (i % 2 === 0) {
      c.addBox(
        0.1,
        1.15,
        0.1,
        x + Math.cos(a) * (rMid + treadW * 0.45),
        hy + 0.58,
        z + Math.sin(a) * (rMid + treadW * 0.45),
        0,
        -a,
        0,
        0.92
      );
    }
  }

  // Lower saucer gondola bowl cradling bottom of cylinder
  c.addCylBottom(rad + 1.8, rad * 0.65, 3.8, 26, x, base + 0.4, z, 0, 0, 0, 1.04);

  // Sweeping elevated skyway wing arm cantilevering out to a floating observation disc pod!
  const armY = base + height * 0.86;
  placeBottom(c, -15.5, armY, 0, 31.0, 2.2, 6.2, 1.06);
  placeBottom(c, -15.5, armY + 2.2, 2.9, 31.0, 0.9, 0.25, 0.96);
  placeBottom(c, -15.5, armY + 2.2, -2.9, 31.0, 0.9, 0.25, 0.96);
  const [podX, , podZ] = toW(-31.0, 0, 0);
  c.addCylBottom(9.2, 5.2, 3.6, 22, podX, armY - 1.2, podZ, 0, 0, 0, 1.06);
  c.addCylBottom(9.6, 9.6, 0.75, 22, podX, armY + 2.4, podZ, 0, 0, 0, 1.08);
  // Slender V-piers carrying skyway ramp toward plaza
  seg(c, -18.0, armY, 0, -24.5, base, 0, 0.9, 0.9, 0.98);
  seg(c, -28.0, armY - 1.2, 0, -29.5, base, 0, 1.1, 1.1, 0.98);

  // Crowning open domed pavilion canopy atop cylinder
  const crownY = base + height;
  c.addCylBottom(rad + 1.5, rad + 0.8, 1.8, 28, x, crownY, z, 0, 0, 0, 1.06);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.addCylBottom(0.18, 0.22, 4.4, 6, x + Math.cos(a) * (rad * 0.78), crownY + 1.8, z + Math.sin(a) * (rad * 0.78), 0, 0, 0, 1.0);
  }
  const domeGeo = new THREE.SphereGeometry(rad * 0.86, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.44);
  c.addGeometry(domeGeo, x, crownY + 4.4, z, 0, 0, 0, 1, 0.65, 1, 1.08);
  domeGeo.dispose();
}

/**
 * 5. Parametric Flaring Hourglass Skyscraper (Ref: images__15__192601b7.jpeg)
 * Organic tapering concave skyscraper with sweeping vertical structural fin ribs,
 * giant arched portal cutouts at base & mid-tower, and sleek sloped crown!
 */
export function addParametricCurvedSkyscraper(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 26,
  seed = 105
): void {
  const rng = seededRand(seed);
  const floorH = 3.45;
  const totalH = floors * floorH;
  const baseRx = 14.5 + rng() * 1.8;
  const baseRz = 11.2 + rng() * 1.4;
  const { placeBottom } = makePlaceHelpers(x, z, rotY);

  // Sculpted elliptical raised arrival plaza
  c.addCylBottom(baseRx + 4.5, baseRx + 5.2, 0.9, 28, x, y, z, 0, 0, 0, 1.04);
  const baseY = y + 0.9;

  // Stack concave tapering elliptical floor discs + recessed dark glazed core!
  for (let f = 0; f <= floors; f++) {
    const t = f / floors;
    // Concave hourglass flare widest at base, pinching gracefully toward 78% height
    const curve = 1.0 - 0.56 * Math.sin(t * Math.PI * 0.52) - 0.08 * t;
    const rx = baseRx * curve;
    const rz = baseRz * curve;
    const fy = baseY + f * floorH;

    // Slight sloped crown cut near top
    const slabGeo = new THREE.CylinderGeometry(rx, rx, 0.42, 24);
    c.addGeometry(slabGeo, x, fy + 0.21, z, 0, rotY, 0, 1, 1, rz / rx, 1.06);
    slabGeo.dispose();

    if (f < floors) {
      const coreGeo = new THREE.CylinderGeometry(rx * 0.92, rx * 0.95, floorH - 0.42, 24);
      c.addGeometry(coreGeo, x, fy + 0.42 + (floorH - 0.42) * 0.5, z, 0, rotY, 0, 1, 1, rz / rx, 0.24);
      coreGeo.dispose();
    }
  }

  // Sweeping vertical curving exoskeleton ribs hugging the concave facade silhouette!
  const ribs = 12;
  const segCount = 12;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * Math.PI * 2;
    const isHeroRib = i % 3 === 0;
    for (let s = 0; s < segCount; s++) {
      const t0 = s / segCount;
      const t1 = (s + 1) / segCount;
      const c0 = 1.0 - 0.56 * Math.sin(t0 * Math.PI * 0.52) - 0.08 * t0;
      const c1 = 1.0 - 0.56 * Math.sin(t1 * Math.PI * 0.52) - 0.08 * t1;
      const lx0 = Math.cos(a) * (baseRx * c0 + 0.22);
      const lz0 = Math.sin(a) * (baseRz * c0 + 0.22);
      const lx1 = Math.cos(a) * (baseRx * c1 + 0.22);
      const lz1 = Math.sin(a) * (baseRz * c1 + 0.22);
      c.addSegmentBox(
        x + lx0 * cosR + lz0 * sinR,
        baseY + t0 * totalH,
        z - lx0 * sinR + lz0 * cosR,
        x + lx1 * cosR + lz1 * sinR,
        baseY + t1 * totalH,
        z - lx1 * sinR + lz1 * cosR,
        isHeroRib ? 1.15 : 0.42,
        isHeroRib ? 1.25 : 0.55,
        isHeroRib ? 1.06 : 0.98
      );
    }
  }

  // Iconic giant recessed parabolic ARCHED PORTAL frames at base & mid-tower (front & back!)
  for (const side of [-1, 1]) {
    const archGeo = new THREE.TorusGeometry(6.2, 0.85, 8, 22, Math.PI);
    const awx = x + side * sinR * (baseRz * 0.96);
    const awz = z + side * cosR * (baseRz * 0.96);
    c.addGeometry(archGeo, awx, baseY + 0.2, awz, 0, rotY, 0, 1, 2.2, 1, 1.06);
    archGeo.dispose();

    // Recessed mid-tower sculptural oval oculus aperture ring
    const oculusGeo = new THREE.TorusGeometry(4.0, 0.58, 8, 20);
    const owx = x + side * sinR * (baseRz * 0.58);
    const owz = z + side * cosR * (baseRz * 0.58);
    c.addGeometry(oculusGeo, owx, baseY + totalH * 0.52, owz, 0, rotY, 0, 0.85, 1.65, 1, 1.06);
    oculusGeo.dispose();
  }

  // Sleek tapered rooftop fin crown
  placeBottom(c, 0, baseY + totalH, 0, 4.5, 4.2, 7.2, 1.04);
}

/**
 * 6. Monumental Interlocking Torus O-Ring Oculus Complex (Ref: images__13__969bdf01.jpeg)
 * Features colossal vertical circular O-ring building with crisp inner multi-floor atrium slabs
 * visible right through the center, horizontal oval stilt wing, and parabolic arch annex!
 */
export function addTorusRingOculusComplex(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  scale = 1.0
): void {
  const { placeBottom, toW, seg } = makePlaceHelpers(x, z, rotY);
  const s = scale;

  // Raised circular promenade deck
  placeBottom(c, 0, y, 0, 74 * s, 0.9, 34 * s, 1.02);
  const base = y + 0.9;

  // HERO: Monumental Vertical Circular O-Ring Torus Tower!
  const outerR = 19.5 * s;
  const ringTube = 4.6 * s;
  const ringCenterY = base + outerR + 0.4 * s;
  const ringGeo = new THREE.TorusGeometry(outerR, ringTube, 14, 38);
  c.addGeometry(ringGeo, x, ringCenterY, z, 0, rotY, 0, 1, 1, 1.65, 1.04);
  ringGeo.dispose();

  // Radial diagonal truss ribs wrapping the outer torus drum rim
  const trussCount = 24;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  for (let i = 0; i < trussCount; i++) {
    const a = (i / trussCount) * Math.PI * 2;
    const lx = Math.cos(a) * (outerR + ringTube * 0.92);
    const ly = ringCenterY + Math.sin(a) * (outerR + ringTube * 0.92);
    c.addSegmentBox(
      x + lx * cosR - 6.8 * s * sinR,
      ly,
      z - lx * sinR - 6.8 * s * cosR,
      x + lx * cosR + 6.8 * s * sinR,
      ly,
      z - lx * sinR + 6.8 * s * cosR,
      0.55 * s,
      0.55 * s,
      0.92
    );
  }

  // Internal multi-floor horizontal glazed grid slabs spanning right inside the circular O-ring!
  const innerR = outerR - ringTube * 0.72;
  for (let f = -3; f <= 3; f++) {
    const dy = f * (innerR * 0.28);
    const halfSpan = Math.sqrt(Math.max(1, innerR * innerR - dy * dy)) * 1.92;
    placeBottom(c, 0, ringCenterY + dy, 0, halfSpan, 0.55 * s, 10.5 * s, 1.0);
    // Dark recessed curtain-wall glazing slice
    if (f < 3) {
      placeBottom(c, 0, ringCenterY + dy + 0.55 * s, 0, halfSpan * 0.96, innerR * 0.28 - 0.55 * s, 8.8 * s, 0.26);
    }
  }
  // Vertical atrium mullions piercing inside the O-ring
  for (const mx of [-8 * s, 0, 8 * s]) {
    const dyH = Math.sqrt(Math.max(1, innerR * innerR - mx * mx)) * 1.92;
    placeBottom(c, mx, ringCenterY - dyH * 0.5, 4.9 * s, 0.45 * s, dyH, 0.55 * s, 1.02);
    placeBottom(c, mx, ringCenterY - dyH * 0.5, -4.9 * s, 0.45 * s, dyH, 0.55 * s, 1.02);
  }

  // Angled monumental front stair plinth anchoring O-ring bottom
  seg(c, -3.5 * s, base, 11.2 * s, -3.5 * s, base + 9.2 * s, 6.2 * s, 1.6 * s, 0.8 * s, 0.98);
  seg(c, 3.5 * s, base, 11.2 * s, 3.5 * s, base + 9.2 * s, 6.2 * s, 1.6 * s, 0.8 * s, 0.98);
  seg(c, 0, base, 10.8 * s, 0, base + 9.0 * s, 6.2 * s, 6.4 * s, 0.55 * s, 0.88);

  // LEFT WING: Horizontal Oval Torus Building lifted gracefully on sculptural stilts!
  const [wx, , wz] = toW(-28 * s, 0, 0);
  const ovalGeo = new THREE.TorusGeometry(9.6 * s, 3.4 * s, 12, 28);
  c.addGeometry(ovalGeo, wx, base + 14.2 * s, wz, 0, rotY, 0, 1.38, 0.62, 2.2, 1.04);
  ovalGeo.dispose();
  // Glazed interior deck inside oval wing
  placeBottom(c, -28 * s, base + 11.4 * s, 0, 22 * s, 5.2 * s, 11 * s, 0.28);
  placeBottom(c, -28 * s, base + 14.0 * s, 0, 23 * s, 0.48 * s, 12 * s, 1.02);
  // Twin rows of sculptural stilts holding up the oval torus wing
  for (const sx of [-35 * s, -28 * s, -21 * s]) {
    for (const sz of [-5.2 * s, 5.2 * s]) {
      placeBottom(c, sx, base, sz, 1.8 * s, 11.2 * s, 1.8 * s, 0.96);
    }
  }

  // RIGHT WING: Sweeping Parabolic Arch Canopy Annex curving cleanly into plaza!
  const [ax, , az] = toW(22 * s, 0, 0);
  const archGeo = new THREE.TorusGeometry(13.5 * s, 1.9 * s, 10, 26, Math.PI * 0.72);
  c.addGeometry(archGeo, ax, base - 2.0 * s, az, 0, rotY, -Math.PI * 0.14, 1.15, 1.0, 4.8, 1.06);
  archGeo.dispose();
  placeBottom(c, 22 * s, base, 0, 18 * s, 7.6 * s, 13.5 * s, 0.28);
  for (const lx of [16 * s, 21 * s, 26 * s]) {
    placeBottom(c, lx, base, 6.8 * s, 0.42 * s, 8.2 * s, 0.42 * s, 1.0);
    placeBottom(c, lx, base, -6.8 * s, 0.42 * s, 8.2 * s, 0.42 * s, 1.0);
  }
}

/**
 * 7. Sloped Louver Wedge Pavilion (Ref: images__9__54e19599.jpeg)
 * Modernist sloped hall wrapped inside a continuous sweeping thick white fascia band
 * housing a dense colonnade of tall vertical louver fins over dark recessed glazing!
 */
export function addLouverWedgePavilion(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  seed = 107
): void {
  void seed;
  const { placeBottom, seg } = makePlaceHelpers(x, z, rotY);
  const span = 34.0;
  const depth = 16.5;

  // Raised low plinth base pad
  placeBottom(c, 0, y, 0, span + 4.0, 0.55, depth + 4.0, 1.02);
  const base = y + 0.55;

  // Lower dark recessed wedge core body
  const lowH = 5.4;
  const highH = 14.2;
  const fins = 22;
  for (let i = 0; i < fins; i++) {
    const t = i / (fins - 1);
    const lx = -span * 0.46 + span * 0.92 * t;
    const bottomY = base + 0.4 + t * 5.2;
    const topY = base + lowH + t * (highH - lowH);
    const colH = topY - bottomY;

    // Dark recessed interior glazing behind louvers
    if (i < fins - 1) {
      const midX = lx + (span * 0.92) / (fins - 1) * 0.5;
      placeBottom(c, midX, bottomY + 0.15, 0, (span * 0.92) / (fins - 1) + 0.08, Math.max(1.2, colH - 0.3), depth - 2.6, 0.22);
    }
    // Deep rhythmic vertical louver blade fins along front & back
    placeBottom(c, lx, bottomY, depth * 0.5 - 0.55, 0.28, colH, 1.15, 1.04);
    placeBottom(c, lx, bottomY, -depth * 0.5 + 0.55, 0.28, colH, 1.15, 1.04);
  }

  // Dark sloped lower base plinth wedge underneath colonnade
  seg(c, -span * 0.48, base + 0.55, 0, span * 0.48, base + 5.3, 0, depth - 0.8, 1.25, 0.28);
  placeBottom(c, span * 0.16, base, 0, span * 0.68, 2.4, depth - 0.6, 0.32);

  // Signature continuous thick sweeping white fascia band wrapping top, nose & underside!
  seg(c, -span * 0.49, base + lowH + 0.35, 0, span * 0.46, base + highH + 0.55, 0, depth + 0.8, 1.25, 1.08);
  seg(c, -span * 0.49, base + 0.4, 0, span * 0.46, base + 5.4, 0, depth + 0.8, 1.1, 1.08);
  // Rounded overhanging prow nose connecting top and bottom fascia bands
  const noseX = span * 0.46 + 1.8;
  const noseY = base + (highH + 5.4) * 0.5 + 0.4;
  seg(c, span * 0.46, base + highH + 0.55, 0, noseX, noseY + 2.2, 0, depth + 0.8, 1.25, 1.08);
  seg(c, noseX, noseY + 2.2, 0, noseX, noseY - 1.8, 0, depth + 0.8, 1.25, 1.08);
  seg(c, noseX, noseY - 1.8, 0, span * 0.46, base + 5.4, 0, depth + 0.8, 1.1, 1.08);
  // Low horizontal rear wing return
  placeBottom(c, -span * 0.54, base, 0, 5.2, lowH + 0.9, depth + 0.6, 1.06);
}

/**
 * 8. Urban Brick-Proportion Tenement w/ Exterior Zig-Zag Fire Escape
 * (Ref: images__4__b3857775.jpeg & images__5__fe14e3bc.jpeg)
 * Detailed 4–6 story apartment/loft block with heavy bracketed overhanging cornice,
 * raised stone belt courses, deep multi-pane recessed windows, storefront bay,
 * rooftop mechanical clutter, and TRUE 3D exterior zig-zag steel fire escapes!
 */
export function addBrickTenementFireEscape(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 5,
  seed = 108
): void {
  const rng = seededRand(seed);
  const w = 12.6 + rng() * 2.8;
  const d = 14.5 + rng() * 2.2;
  const floorH = 3.45;
  const groundH = 4.25;
  const totalH = groundH + (floors - 1) * floorH;
  const { placeBottom, toW, seg } = makePlaceHelpers(x, z, rotY);

  // Raised sidewalk curb apron
  placeBottom(c, 0, y, 0, w + 0.9, 0.35, d + 0.9, 1.02);
  const base = y + 0.35;

  // Main upright masonry tenement volume
  placeBottom(c, 0, base, 0, w, totalH, d, 0.88);
  // Vertical corner stone quoin pilasters
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      placeBottom(c, sx * (w * 0.5 - 0.14), base, sz * (d * 0.5 - 0.14), 0.52, totalH, 0.52, 0.98);
    }
  }

  // Ground-floor commercial storefront bay with transom & recessed dark door
  placeBottom(c, 0, base + groundH - 0.35, d * 0.5 + 0.18, w + 0.5, 0.42, 0.56, 1.04);
  placeBottom(c, -w * 0.14, base + 0.25, d * 0.5 + 0.04, w * 0.52, groundH - 0.9, 0.12, 0.20);
  placeBottom(c, w * 0.3, base, d * 0.5 + 0.04, 1.8, 3.1, 0.12, 0.24);
  placeBottom(c, -w * 0.14, base + 0.85, d * 0.5 + 0.14, w * 0.52, 0.14, 0.22, 0.94);

  // Recessed double-hung windows, belt courses & vertical pilasters on ALL 4 sides
  const colsF = 3;
  const colsS = 4;
  for (let f = 1; f < floors; f++) {
    const fy = base + groundH + (f - 1) * floorH;
    const cy = fy + floorH * 0.54;

    // Continuous subtle stone belt course cornice on every floor for sharp shadow relief
    placeBottom(c, 0, fy - 0.08, 0, w + 0.42, 0.22, d + 0.42, 1.0);

    // Front (+Z) & Back (-Z) windows
    for (let i = 0; i < colsF; i++) {
      const lx = -w * 0.32 + (w * 0.64 * i) / (colsF - 1);
      addDeepClassicWindow(c, lx, cy, d * 0.5, 1.65, 2.05, rotY, x, z, 2, 2);
      addDeepClassicWindow(c, lx, cy, -d * 0.5, 1.65, 2.05, rotY + Math.PI, x, z, 2, 2);
    }
    // Side windows (richer 4-bay rhythm matching classic loft apartments)
    for (let j = 0; j < colsS; j++) {
      const lz = -d * 0.36 + (d * 0.72 * j) / (colsS - 1);
      addDeepClassicWindow(c, lz, cy, w * 0.5, 1.48, 1.98, rotY + Math.PI * 0.5, x, z, 2, 2);
      addDeepClassicWindow(c, lz, cy, -w * 0.5, 1.48, 1.98, rotY - Math.PI * 0.5, x, z, 2, 2);
    }

    // Window AC unit poking out on select bays
    if (f === 2 || f === 3) {
      const [acx, acy, acz] = toW(w * 0.32, cy - 0.68, d * 0.5 + 0.24);
      addFacadeAcCondenser(c, acx, acy, acz, rotY);
    }
  }

  // SIGNATURE: Multi-tier exterior ZIG-ZAG STEEL FIRE ESCAPE (front face!)
  const feX = -w * 0.14;
  const feW = w * 0.54;
  const feD = 1.65;
  for (let f = 1; f < floors; f++) {
    const fy = base + groundH + (f - 1) * floorH + 0.16;
    const fz = d * 0.5 + feD * 0.5;
    // Steel grating balcony platform
    placeBottom(c, feX, fy, fz, feW, 0.14, feD, 0.34);
    // Support wall brackets
    for (const bx of [feX - feW * 0.42, feX, feX + feW * 0.42]) {
      seg(c, bx, fy, d * 0.5 + feD - 0.1, bx, fy - 0.95, d * 0.5, 0.1, 0.1, 0.30);
    }
    // Railings (top bar + bottom + slender pickets)
    placeBottom(c, feX, fy + 1.05, d * 0.5 + feD - 0.08, feW, 0.08, 0.08, 0.30);
    placeBottom(c, feX - feW * 0.5 + 0.06, fy + 1.05, fz, 0.08, 0.08, feD, 0.30);
    placeBottom(c, feX + feW * 0.5 - 0.06, fy + 1.05, fz, 0.08, 0.08, feD, 0.30);
    const pickets = 9;
    for (let p = 0; p <= pickets; p++) {
      const px = feX - feW * 0.48 + (feW * 0.96 * p) / pickets;
      placeBottom(c, px, fy + 0.14, d * 0.5 + feD - 0.08, 0.06, 0.92, 0.06, 0.32);
    }
    // Diagonal zig-zag steel stair flight connecting up to next floor!
    if (f < floors - 1) {
      const nextY = fy + floorH;
      const dir = f % 2 === 1 ? 1 : -1;
      seg(c, feX - dir * feW * 0.32, fy + 0.14, fz, feX + dir * feW * 0.32, nextY, fz, 0.52, 0.12, 0.28);
      seg(c, feX - dir * feW * 0.32, fy + 0.85, fz + 0.28, feX + dir * feW * 0.32, nextY + 0.72, fz + 0.28, 0.06, 0.06, 0.30);
    }
  }

  // Heavy bracketed projecting overhanging roof cornice (classic tenement silhouette!)
  const roofY = base + totalH;
  placeBottom(c, 0, roofY, 0, w + 0.7, 0.48, d + 0.7, 0.92);
  placeBottom(c, 0, roofY + 0.48, 0, w + 1.5, 0.82, d + 1.5, 0.78);
  // Dentil corbel brackets under front & side eaves
  for (let i = 0; i < 6; i++) {
    const bx = -w * 0.44 + (w * 0.88 * i) / 5;
    placeBottom(c, bx, roofY - 0.28, d * 0.5 + 0.36, 0.3, 0.82, 0.65, 0.72);
    placeBottom(c, bx, roofY - 0.28, -d * 0.5 - 0.36, 0.3, 0.82, 0.65, 0.72);
  }
  // Rooftop stair bulkhead + HVAC unit + chimney stack + satellite dish!
  placeBottom(c, -w * 0.2, roofY + 1.3, -d * 0.18, 3.6, 2.8, 3.8, 0.84);
  placeBottom(c, w * 0.22, roofY + 1.3, d * 0.12, 2.2, 1.3, 1.8, 0.72);
  const [chx, , chz] = toW(w * 0.36, 0, -d * 0.32);
  c.addCylBottom(0.32, 0.36, 2.4, 8, chx, roofY + 1.3, chz, 0, 0, 0, 0.65);
  const [sdx, sdy, sdz] = toW(-w * 0.04, roofY + 2.6, d * 0.34);
  addSatelliteDish(c, sdx, sdy, sdz, rotY, 0.48);
}

/**
 * 9. Waffle-Grid Exoskeleton Office Campus (Ref: images__3__310eaed6.jpeg)
 * Twin stepped contemporary wings enclosed inside a deep crisp 3D structural concrete
 * waffle grid framing vast dark recessed floor-to-ceiling curtain-wall glazing!
 */
export function addWaffleGridOfficeCampus(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  seed = 109
): void {
  void seed;
  const { placeBottom } = makePlaceHelpers(x, z, rotY);

  // Broad stepped civic plaza plinth
  placeBottom(c, 0, y, 0, 44, 0.65, 36, 1.02);
  const base = y + 0.65;

  const buildWaffleWing = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    cols: number,
    rows: number,
    floorH: number
  ) => {
    const h = rows * floorH;
    // Recessed dark glass curtain-wall core
    placeBottom(c, cx, base, cz, w - 1.2, h - 0.6, d - 1.2, 0.22);
    // Deep horizontal structural exoskeleton bands (projecting crisp grid!)
    for (let r = 0; r <= rows; r++) {
      const fy = base + r * floorH;
      placeBottom(c, cx, fy, cz, w + 0.2, 0.48, d + 0.2, 1.06);
    }
    // Deep vertical structural exoskeleton fins along front, back & sides
    for (let i = 0; i <= cols; i++) {
      const lx = cx - w * 0.5 + (w * i) / cols;
      placeBottom(c, lx, base, cz + d * 0.5 - 0.45, 0.48, h + 0.48, 1.1, 1.06);
      placeBottom(c, lx, base, cz - d * 0.5 + 0.45, 0.48, h + 0.48, 1.1, 1.06);
    }
    const sideCols = Math.max(3, Math.round(cols * (d / w)));
    for (let j = 0; j <= sideCols; j++) {
      const lz = cz - d * 0.5 + (d * j) / sideCols;
      placeBottom(c, cx + w * 0.5 - 0.45, base, lz, 1.1, h + 0.48, 0.48, 1.06);
      placeBottom(c, cx - w * 0.5 + 0.45, base, lz, 1.1, h + 0.48, 0.48, 1.06);
    }
  };

  // Stepped 3-tier interlocking contemporary office campus
  buildWaffleWing(-11.5, 4.0, 18.0, 22.0, 6, 4, 3.85); // Low street-side atrium wing
  buildWaffleWing(-2.0, -3.5, 16.0, 18.0, 5, 7, 3.85); // Mid rising block
  buildWaffleWing(10.5, -5.0, 16.5, 22.0, 6, 11, 3.85); // Tall rear anchor tower!

  // Clean glass entrance cube protruding at corner plaza
  placeBottom(c, 5.5, base, 9.2, 6.2, 4.2, 5.2, 0.28);
  placeBottom(c, 5.5, base + 4.2, 9.2, 6.8, 0.35, 5.8, 1.06);
}

/**
 * 10. Diagrid Ovoid Glass & Lattice Pavilion (Ref: images__10__6950a89a.jpeg)
 * Sculptural curved barrel/ovoid glass drum wrapped ENTIRELY in a crisscrossing
 * 3D diamond diagrid steel exoskeleton lattice on a sweeping curved promenade plinth!
 */
export function addDiagridOvoidTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  height = 28,
  seed = 110
): void {
  void seed;
  const baseRad = 12.2;
  const maxRad = 15.8;
  const rings = 7;
  const segs = 18;

  // Sweeping curved lower promenade podium deck cleanly grounded flush
  c.addCylBottom(maxRad + 5.8, maxRad + 6.4, 0.9, 32, x, y, z, 0, 0, 0, 1.04);
  const deckGeo = new THREE.TorusGeometry(maxRad + 3.2, 1.25, 8, 32, Math.PI * 1.15);
  deckGeo.rotateX(Math.PI * 0.5);
  c.addGeometry(deckGeo, x, y + 0.95, z, 0, rotY + 0.4, 0, 1, 0.65, 1, 1.06);
  deckGeo.dispose();

  const base = y + 0.9;
  const getRadius = (t: number) => {
    // Sculptural outward-swelling ovoid barrel profile
    return baseRad + (maxRad - baseRad) * Math.sin(t * Math.PI * 0.88);
  };

  // Recessed dark curved floor slabs & glass curtain-wall core
  for (let r = 0; r < rings; r++) {
    const t0 = r / rings;
    const t1 = (r + 1) / rings;
    const r0 = getRadius(t0) * 0.92;
    const r1 = getRadius(t1) * 0.92;
    const hSeg = height / rings;
    const coreGeo = new THREE.CylinderGeometry(r1, r0, hSeg - 0.35, segs);
    c.addGeometry(coreGeo, x, base + t0 * height + hSeg * 0.5, z, 0, rotY, 0, 1, 1, 1, 0.20);
    coreGeo.dispose();

    // Recessed subtle dark floor slab edge visible behind crisp bright diagrid shell
    c.addCylBottom(r0 + 0.35, r0 + 0.35, 0.32, segs, x, base + t0 * height, z, 0, rotY, 0, 0.72);
  }

  // SEAMLESS 3D DIAGRID EXOSKELETON: alternating rings offset by halfStep form continuous crisscrossing diamonds!
  const halfStep = (Math.PI * 2) / (segs * 2);
  for (let r = 0; r < rings; r++) {
    const t0 = r / rings;
    const t1 = (r + 1) / rings;
    const rad0 = getRadius(t0) + 0.22;
    const rad1 = getRadius(t1) + 0.22;
    const y0 = base + t0 * height;
    const y1 = base + t1 * height;
    const phase0 = (r % 2) * halfStep;

    for (let i = 0; i < segs; i++) {
      const a0 = rotY + phase0 + (i / segs) * Math.PI * 2;
      const aL = a0 - halfStep;
      const aR = a0 + halfStep;

      const p0x = x + Math.cos(a0) * rad0;
      const p0z = z + Math.sin(a0) * rad0;
      const pLx = x + Math.cos(aL) * rad1;
      const pLz = z + Math.sin(aL) * rad1;
      const pRx = x + Math.cos(aR) * rad1;
      const pRz = z + Math.sin(aR) * rad1;

      c.addSegmentBox(p0x, y0, p0z, pLx, y1, pLz, 0.36, 0.36, 1.06);
      c.addSegmentBox(p0x, y0, p0z, pRx, y1, pRz, 0.36, 0.36, 1.06);
    }
  }

  // Crowning crisp top ring rim
  const topR = getRadius(1) + 0.25;
  const topTorus = new THREE.TorusGeometry(topR, 0.52, 8, 28);
  topTorus.rotateX(Math.PI * 0.5);
  c.addGeometry(topTorus, x, base + height, z, 0, 0, 0, 1, 1, 1, 1.08);
  topTorus.dispose();
}

/**
 * 11. Sloped-Crown Mullion-Fin Office Tower + L-Podium (Ref: images__8__3afddada.jpeg)
 * Sleek high-rise with angled slanted rooftop crown & low L-shaped podium wing,
 * uniformly wrapped in dense razor-sharp vertical mullion fins!
 */
export function addSlopedCrownOfficeTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 16,
  seed = 111
): void {
  void seed;
  const { placeBottom } = makePlaceHelpers(x, z, rotY);
  const floorH = 3.5;
  const podFloors = 3;
  const podH = podFloors * floorH;

  // Raised plaza deck
  placeBottom(c, 0, y, 0, 46, 0.55, 30, 1.02);
  const base = y + 0.55;

  // Horizontal L-shaped low podium wing extending left
  const podW = 36;
  const podD = 18;
  placeBottom(c, -4, base, 0, podW, podH, podD, 0.24);
  for (let f = 0; f <= podFloors; f++) {
    placeBottom(c, -4, base + f * floorH, 0, podW + 0.35, 0.38, podD + 0.35, 1.04);
  }
  const podCols = 16;
  for (let i = 0; i <= podCols; i++) {
    const lx = -4 - podW * 0.5 + (podW * i) / podCols;
    placeBottom(c, lx, base, podD * 0.5 + 0.14, 0.38, podH + 0.38, 0.52, 1.06);
    placeBottom(c, lx, base, -podD * 0.5 - 0.14, 0.38, podH + 0.38, 0.52, 1.06);
  }
  // Rooftop mechanical atrium box on podium
  placeBottom(c, -10, base + podH + 0.38, 0, 8.2, 3.2, 6.8, 0.32);

  // Main sleek high-rise shaft rising asymmetrically on RIGHT half with angled sloped crown!
  const tW = 24;
  const tD = 14.5;
  const tX = 6.5;
  const shaftBase = base + podH;
  const maxH = floors * floorH;
  const finCount = 15;
  for (let i = 0; i <= finCount; i++) {
    const t = i / finCount;
    const lx = tX - tW * 0.5 + tW * t;
    // Graceful diagonal slope rising higher on right corner (matching ref!)
    const finH = maxH * (0.76 + 0.24 * Math.pow(t, 0.85));

    // Recessed dark glass curtain-wall slice behind fin
    if (i < finCount) {
      const segW = tW / finCount;
      const midH = maxH * (0.76 + 0.24 * Math.pow((i + 0.5) / finCount, 0.85)) - 1.2;
      placeBottom(c, lx + segW * 0.5, shaftBase, 0, segW + 0.08, midH, tD - 0.8, 0.24);
    }
    // Tall projecting crisp vertical mullion fin blades front & back
    placeBottom(c, lx, shaftBase, tD * 0.5 - 0.1, 0.38, finH, 0.85, 1.06);
    placeBottom(c, lx, shaftBase, -tD * 0.5 + 0.1, 0.38, finH, 0.85, 1.06);
  }
  // Subtle horizontal floor spandrel bands across shaft
  for (let f = 1; f < floors; f++) {
    const fy = shaftBase + f * floorH;
    const frac = fy - shaftBase;
    if (frac <= maxH * 0.76) {
      placeBottom(c, tX, fy, 0, tW + 0.25, 0.3, tD + 0.15, 0.96);
    } else {
      const minT = Math.min(1, Math.max(0, (frac / maxH - 0.76) / 0.24));
      const span = tW * (1 - minT);
      if (span > 1.2) {
        placeBottom(c, tX + tW * 0.5 - span * 0.5, fy, 0, span + 0.2, 0.3, tD + 0.15, 0.96);
      }
    }
  }
  // Side wrap vertical mullion fins along right & left tower edges
  for (let j = 0; j <= 6; j++) {
    const lz = -tD * 0.5 + (tD * j) / 6;
    placeBottom(c, tX + tW * 0.5 + 0.1, shaftBase, lz, 0.72, maxH, 0.38, 1.06);
    placeBottom(c, tX - tW * 0.5 - 0.1, shaftBase, lz, 0.72, maxH * 0.76, 0.38, 1.06);
  }
}
