import { PartCollector } from './geometryUtils';
import {
  addStaggeredPlanterBoxTower,
  addFuturisticExoskeletonMonolith,
  addBrutalistFortressTower,
  addSpiralHelixAtriumTower,
  addParametricCurvedSkyscraper,
  addTorusRingOculusComplex,
  addLouverWedgePavilion,
  addBrickTenementFireEscape,
  addWaffleGridOfficeCampus,
  addDiagridOvoidTower,
  addSlopedCrownOfficeTower,
  addSatelliteDish,
  addFacadeAcCondenser,
} from './futuristicBuildings';
import {
  addSleekArmoredVisorSkyscraper,
  addModernistGridPierTower,
  addCantileverTownhouse,
  addSciFiCoilMegaTower,
  addBioFuturisticSculptedTower,
  addMeshScreenCubeBuilding,
  addSawtoothLoggiaHighrise,
  addFlatRoofModernVilla,
  addRenaissanceCornerPalazzo,
} from './extendedBuildings';
import {
  addU01CurtainWingHotel,
  addU02WhiteRecessedApt,
  addU03CurvedBayfrontMotel,
  addU04ArchedCourtyardResort,
  addU05WideRibbedCondo,
  addU06LowLouveredDepot,
  addU07TerraceStepMidrise,
  addU08TwinBalconyTower,
  addU09SteppedApexBank,
  addU10CutoutCornerTower,
  addU11TwinSlabHighrise,
  addU12CoastalGridHighrise,
  addU13CylindricalBayTower,
  addU14FlatCrownMonolith,
  addU15SlantedSailTower,
  addU16TwinTowerPlaza,
  addU17BarrelVaultCarpark,
  addU18ConstructionSkeleton,
  addU19GlassPergolaShowroom,
  addU20StiltBoardwalkHouse,
} from './uniqueCityBuildings';
import {
  addS01HyperionNeedle,
  addS02ObsidianZigguratMega,
  addS03TriSplitSkyPortal,
  addS04HelixRibbedColossus,
  addS05CantileverBladeArc,
  addS06OrbitalRingCitadel,
  addS07DiagridCathedralSpire,
  addS08CascadeFinMegablock,
  addS09PrismCanyonSplit,
  addS10SolarCrownSpire,
} from './futuristicSupertalls';
import * as THREE from 'three';

/**
 * High-detail procedural monochrome architectural builders.
 * Every visible surface shares a SINGLE neutral gray clay material — zero textures,
 * zero decals, zero color coding. Depth & window legibility come entirely from true
 * 3D recessed geometry (window frames, mullions, lintels, sills, loggias, balusters,
 * cornices, roof tile ribs, columns, pediments, and crisp diagonal shadows).
 */

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Adds a recessed window unit with perimeter frame, deep dark cavity backing,
 * cross mullions, projecting sill, and subtle top lintel hood.
 * Built in local facade space facing +Z at z = facadeZ, centered at (cx, cy).
 */
function addRecessedWindow(
  c: PartCollector,
  cx: number,
  cy: number,
  z: number,
  w: number,
  h: number,
  rotY = 0,
  originX = 0,
  originZ = 0,
  mullionCols = 2,
  mullionRows = 2,
  arched = false
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    originX + lx * cos + lz * sin,
    ly,
    originZ - lx * sin + lz * cos,
  ];

  // Outer frame jambs, head & sill
  const frameT = 0.16;
  const frameD = 0.28;
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBox(bw, bh, bd, wx, wy, wz, 0, rotY, 0, shade);
  };

  // Deep recessed window glazing cavity (baked achromatic AO shade = 0.30 so windows read crisply like Cycles clay!)
  place(cx, cy, z + 0.03, w - frameT * 0.5, h - frameT * 0.4, 0.08, 0.30);

  // Left & right jambs
  place(cx - w * 0.5 + frameT * 0.5, cy, z + frameD * 0.28, frameT, h, frameD, 1.04);
  place(cx + w * 0.5 - frameT * 0.5, cy, z + frameD * 0.28, frameT, h, frameD, 1.04);
  // Top lintel cornice (projects out farther for strong shadow line)
  place(cx, cy + h * 0.5 + frameT * 0.5, z + frameD * 0.52, w + 0.36, frameT * 1.45, frameD * 1.65, 1.08);
  // Bottom projecting sill
  place(cx, cy - h * 0.5 - frameT * 0.45, z + frameD * 0.7, w + 0.42, frameT * 1.25, frameD * 1.95, 1.06);

  // Recessed mullions inside cavity (bright crisp dividers over dark glazing recess!)
  for (let i = 1; i < mullionCols; i++) {
    const mx = cx - w * 0.5 + (w * i) / mullionCols;
    place(mx, cy, z + 0.09, 0.09, h - frameT, 0.1, 0.96);
  }
  for (let j = 1; j < mullionRows; j++) {
    const my = cy - h * 0.5 + (h * j) / mullionRows;
    place(cx, my, z + 0.09, w - frameT, 0.09, 0.1, 0.96);
  }

  // Optional arched fanlight transom on top of classical villas
  if (arched) {
    const [ax, ay, az] = toW(cx, cy + h * 0.5 + 0.14, z + frameD * 0.2);
    c.addCyl(w * 0.46, w * 0.46, 0.18, 12, ax, ay, az, Math.PI * 0.5, rotY, 0, 0.32);
    // Radial keystone
    const [kx, ky, kz] = toW(cx, cy + h * 0.5 + w * 0.48 + 0.14, z + frameD * 0.5);
    c.addBox(0.32, 0.38, 0.32, kx, ky, kz, 0, rotY, 0, 1.06);
  }
}

/**
 * Adds a cantilevered balcony with floor slab, corner piers, slender vertical balusters,
 * and continuous top handrail. Facing +Z in local coords.
 */
function addBalcony(
  c: PartCollector,
  cx: number,
  y: number,
  z: number,
  w: number,
  depth: number,
  rotY = 0,
  originX = 0,
  originZ = 0,
  railH = 1.05
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number) => {
    const wx = originX + lx * cos + lz * sin;
    const wz = originZ - lx * sin + lz * cos;
    c.addBox(bw, bh, bd, wx, ly, wz, 0, rotY, 0);
  };

  // Floor slab with molded underside fascia
  place(cx, y + 0.14, z + depth * 0.5, w, 0.28, depth);
  place(cx, y + 0.02, z + depth * 0.5, w + 0.14, 0.12, depth + 0.14);

  // Under-slab corbel brackets
  const brackets = Math.max(2, Math.floor(w / 2.2) + 1);
  for (let i = 0; i < brackets; i++) {
    const bx = cx - w * 0.42 + (w * 0.84 * i) / Math.max(1, brackets - 1);
    place(bx, y - 0.16, z + depth * 0.32, 0.22, 0.32, depth * 0.65);
  }

  // Top handrail (front + two sides)
  const frontZ = z + depth - 0.1;
  place(cx, y + railH + 0.14, frontZ, w, 0.12, 0.14);
  place(cx - w * 0.5 + 0.08, y + railH + 0.14, z + depth * 0.5, 0.14, 0.12, depth);
  place(cx + w * 0.5 - 0.08, y + railH + 0.14, z + depth * 0.5, 0.14, 0.12, depth);

  // Corner masonry piers
  place(cx - w * 0.5 + 0.13, y + railH * 0.5 + 0.14, frontZ, 0.26, railH, 0.26);
  place(cx + w * 0.5 - 0.13, y + railH * 0.5 + 0.14, frontZ, 0.26, railH, 0.26);

  // Vertical slender balusters along front edge
  const balCount = Math.max(4, Math.floor(w / 0.42));
  for (let i = 1; i < balCount; i++) {
    const bx = cx - w * 0.5 + 0.15 + ((w - 0.3) * i) / balCount;
    place(bx, y + railH * 0.5 + 0.14, frontZ, 0.07, railH - 0.12, 0.07);
  }
  // Side balusters
  const sideBal = Math.max(2, Math.floor(depth / 0.48));
  for (let i = 1; i < sideBal; i++) {
    const bz = z + (depth * i) / sideBal;
    place(cx - w * 0.5 + 0.08, y + railH * 0.5 + 0.14, bz, 0.07, railH - 0.12, 0.07);
    place(cx + w * 0.5 - 0.08, y + railH * 0.5 + 0.14, bz, 0.07, railH - 0.12, 0.07);
  }
}

/**
 * Adds a horizontal paneled garage door recessed into a frame.
 */
function addGarageDoor(
  c: PartCollector,
  cx: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rotY = 0,
  originX = 0,
  originZ = 0
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const wx = originX + lx * cos + lz * sin;
    const wz = originZ - lx * sin + lz * cos;
    c.addBox(bw, bh, bd, wx, ly, wz, 0, rotY, 0, shade);
  };

  // Surround pilasters + lintel
  place(cx - w * 0.5 - 0.16, y + h * 0.5, z + 0.16, 0.34, h + 0.2, 0.34, 1.04);
  place(cx + w * 0.5 + 0.16, y + h * 0.5, z + 0.16, 0.34, h + 0.2, 0.34, 1.04);
  place(cx, y + h + 0.18, z + 0.24, w + 0.78, 0.36, 0.48, 1.08);

  // Recessed darker garage door backing
  place(cx, y + h * 0.5, z + 0.02, w - 0.06, h - 0.08, 0.06, 0.46);

  // Horizontal paneled slat ribs catching sunlight across the bay
  const slats = 6;
  for (let i = 0; i < slats; i++) {
    const sy = y + 0.22 + ((h - 0.35) * i) / (slats - 1);
    place(cx, sy, z + 0.08, w - 0.12, 0.1, 0.1, 0.88);
  }
}

/**
 * Adds a neoclassical portico with stepped plinth, columns, entablature, and triangular pediment.
 */
function addPortico(
  c: PartCollector,
  cx: number,
  y: number,
  z: number,
  w: number,
  colH: number,
  depth: number,
  rotY = 0,
  originX = 0,
  originZ = 0,
  columns = 2
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    originX + lx * cos + lz * sin,
    ly,
    originZ - lx * sin + lz * cos,
  ];
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBox(bw, bh, bd, wx, wy, wz, 0, rotY, 0);
  };

  // Two-stepped plinth
  place(cx, y + 0.18, z + depth * 0.52, w + 0.8, 0.36, depth + 0.5);
  place(cx, y + 0.09, z + depth * 0.62, w + 1.3, 0.18, depth + 1.0);

  // Columns with base plinth & capital
  for (let i = 0; i < columns; i++) {
    const t = columns === 1 ? 0.5 : i / (columns - 1);
    const lx = cx - w * 0.42 + w * 0.84 * t;
    const lz = z + depth - 0.36;
    const [wx, wy, wz] = toW(lx, y + 0.36, lz);
    c.addBoxBottom(0.56, 0.3, 0.56, wx, wy, wz, rotY);
    c.addCylBottom(0.22, 0.25, colH - 0.55, 10, wx, wy + 0.3, wz);
    c.addBoxBottom(0.6, 0.25, 0.6, wx, wy + colH - 0.25, wz, rotY);
  }

  // Entablature frieze
  place(cx, y + 0.36 + colH + 0.28, z + depth * 0.5, w + 0.7, 0.56, depth + 0.4);
  // Triangular pediment gable roof projecting forward
  const [px, py, pz] = toW(cx, y + 0.36 + colH + 0.56, z + depth * 0.5);
  c.addGabledRoof(depth + 0.6, w + 0.85, 1.55, px, py, pz, rotY + Math.PI * 0.5);
}

/**
 * Adds a rooftop penthouse enclosure with parapet wall and HVAC condenser units.
 */
function addRooftopMechanicals(
  c: PartCollector,
  w: number,
  d: number,
  roofY: number,
  x: number,
  z: number,
  rotY: number,
  scale = 1
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number) => {
    const wx = x + lx * cos + lz * sin;
    const wz = z - lx * sin + lz * cos;
    c.addBoxBottom(bw, bh, bd, wx, ly, wz, rotY);
  };

  // Perimeter parapet coping wall
  const ph = 0.95 * scale;
  const pt = 0.42;
  place(0, roofY, d * 0.5 - pt * 0.5, w, ph, pt);
  place(0, roofY, -d * 0.5 + pt * 0.5, w, ph, pt);
  place(-w * 0.5 + pt * 0.5, roofY, 0, pt, ph, d - pt * 2);
  place(w * 0.5 - pt * 0.5, roofY, 0, pt, ph, d - pt * 2);

  // Stair / elevator bulkhead penthouse
  const bw = Math.min(w * 0.42, 6.2 * scale);
  const bd = Math.min(d * 0.38, 5.4 * scale);
  const bh = 3.2 * scale;
  place(-w * 0.14, roofY, -d * 0.1, bw, bh, bd);
  place(-w * 0.14, roofY + bh, -d * 0.1, bw + 0.38, 0.26, bd + 0.38);

  // Louvered penthouse door recess frame
  place(-w * 0.14, roofY + 0.2, -d * 0.1 + bd * 0.5 + 0.08, 1.3, 2.2, 0.16);

  // HVAC mechanical units
  place(w * 0.22, roofY, d * 0.14, 2.2 * scale, 1.15 * scale, 1.7 * scale);
  place(w * 0.22, roofY, -d * 0.16, 1.7 * scale, 0.95 * scale, 1.6 * scale);
  place(-w * 0.18, roofY, d * 0.26, 1.4 * scale, 0.85 * scale, 1.2 * scale);
}

/**
 * Adds recessed windows along all 4 sides of a rectangular box mass.
 */
function addFacadeWindowGrid(
  c: PartCollector,
  w: number,
  d: number,
  baseY: number,
  floors: number,
  floorH: number,
  x: number,
  z: number,
  rotY: number,
  addBalconies = false,
  winW = 2.0,
  winH = 1.9,
  archedTopFloor = false
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  const frontCols = Math.max(2, Math.floor((w - 2.6) / 3.2));
  const sideCols = Math.max(2, Math.floor((d - 2.6) / 3.4));

  for (let f = 0; f < floors; f++) {
    const cy = baseY + f * floorH + floorH * 0.54;
    const isArched = archedTopFloor && f === floors - 1;

    // Continuous subtle stringcourse cornice band between floors
    if (f > 0) {
      c.addBox(w + 0.42, 0.22, d + 0.42, x, baseY + f * floorH, z, 0, rotY, 0);
    }

    // Front (+Z) & Back (-Z) facades
    for (let i = 0; i < frontCols; i++) {
      const t = frontCols === 1 ? 0.5 : i / (frontCols - 1);
      const lx = -w * 0.36 + w * 0.72 * t;
      addRecessedWindow(c, lx, cy, d * 0.5, winW, winH, rotY, x, z, 2, 2, isArched && i === Math.floor(frontCols / 2));
      addRecessedWindow(c, lx, cy, -d * 0.5, winW, winH, rotY + Math.PI, x, z, 2, 2, false);
    }

    // Side (+X, -X) facades
    for (let j = 0; j < sideCols; j++) {
      const t = sideCols === 1 ? 0.5 : j / (sideCols - 1);
      const lz = -d * 0.34 + d * 0.68 * t;
      addRecessedWindow(c, lz, cy, w * 0.5, winW * 0.9, winH, rotY + Math.PI * 0.5, x, z, 2, 2, false);
      addRecessedWindow(c, lz, cy, -w * 0.5, winW * 0.9, winH, rotY - Math.PI * 0.5, x, z, 2, 2, false);
    }

    // Cantilevered rhythmic balconies on front & sides
    if (addBalconies && f >= 1) {
      if (f % 1 === 0) {
        addBalcony(c, -w * 0.24, baseY + f * floorH, d * 0.5, Math.min(4.8, w * 0.32), 1.55, rotY, x, z);
        addBalcony(c, w * 0.24, baseY + f * floorH, d * 0.5, Math.min(4.8, w * 0.32), 1.55, rotY, x, z);
      }
      // Corner wrap balconies on taller buildings
      if (floors >= 7) {
        addBalcony(c, 0, baseY + f * floorH, w * 0.5, Math.min(4.2, d * 0.28), 1.35, rotY + Math.PI * 0.5, x, z);
        addBalcony(c, 0, baseY + f * floorH, w * 0.5, Math.min(4.2, d * 0.28), 1.35, rotY - Math.PI * 0.5, x, z);
      }
    }

    void cos;
    void sin;
  }
}

/**
 * Archetype 1: Neoclassical Luxury Villa (2 stories, portico w/ columns & pediment,
 * ground-floor garage bay, hipped tiled roof, dormer, upper balcony w/ balusters).
 */
export function addNeoclassicalVilla(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  seed = 1
): void {
  const rng = seededRand(seed);
  const w = 15.5 + rng() * 2.2;
  const d = 13.0 + rng() * 2.0;
  const floorH = 3.7;
  const h = floorH * 2;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];

  // Elevated plinth foundation & low garden wall
  c.addBoxBottom(w + 1.0, 0.55, d + 1.0, x, y, z, rotY);
  const [gw1x, , gw1z] = toW(-w * 0.36, 0, d * 0.5 + 2.8);
  const [gw2x, , gw2z] = toW(w * 0.38, 0, d * 0.5 + 2.8);
  c.addBoxBottom(w * 0.28, 0.9, 0.34, gw1x, y, gw1z, rotY);
  c.addBoxBottom(w * 0.26, 0.9, 0.34, gw2x, y, gw2z, rotY);

  // Main 2-story core mass
  c.addBoxBottom(w, h, d, x, y + 0.55, z, rotY);
  // Corner quoins / vertical pilasters
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [qx, qy, qz] = toW(sx * (w * 0.5 - 0.12), y + 0.55, sz * (d * 0.5 - 0.12));
      c.addBoxBottom(0.55, h, 0.55, qx, qy, qz, rotY);
    }
  }
  // Eave cornice entablature
  c.addBoxBottom(w + 0.65, 0.45, d + 0.65, x, y + 0.55 + h, z, rotY);

  // Recessed facade windows on both floors
  addFacadeWindowGrid(c, w, d, y + 0.55, 2, floorH, x, z, rotY, false, 2.2, 2.0, true);

  // Double-height grand entry portico on left-center front
  addPortico(c, -w * 0.14, y + 0.55, d * 0.5, 5.4, h - 0.6, 2.4, rotY, x, z, 2);

  // Attached lower garage wing on right side
  const gW = 6.2;
  const gD = 8.4;
  const gH = 3.85;
  const [gx, , gz] = toW(w * 0.5 + gW * 0.42, 0, 1.2);
  c.addBoxBottom(gW, gH, gD, gx, y + 0.55, gz, rotY);
  c.addHippedRoof(gW + 1.0, gD + 1.0, 2.1, gx, y + 0.55 + gH, gz, rotY, true);
  addGarageDoor(c, w * 0.5 + gW * 0.42, y + 0.55, 1.2 + gD * 0.5, 4.4, 2.65, rotY, x, z);

  // Upper front balcony over side bay
  addBalcony(c, w * 0.28, y + 0.55 + floorH, d * 0.5, 4.6, 1.6, rotY, x, z);

  // Grand hipped tiled roof with subtle stepped courses & dormer window
  c.addHippedRoof(w + 1.3, d + 1.3, 4.4, x, y + 0.55 + h + 0.45, z, rotY, true);
  // Front dormer window breaking the roof slope
  const [dx, , dz] = toW(0, 0, d * 0.24);
  c.addBoxBottom(2.6, 2.0, 2.8, dx, y + 0.55 + h + 1.2, dz, rotY);
  c.addGabledRoof(2.8, 3.0, 1.15, dx, y + 0.55 + h + 3.2, dz, rotY + Math.PI * 0.5);
  addRecessedWindow(c, 0, y + 0.55 + h + 2.2, d * 0.24 + 1.4, 1.2, 1.25, rotY, x, z, 2, 2, false);
}

/**
 * Archetype 2: Hipped Courtyard Villa (2-story stepped L-plan with wrap balcony terrace,
 * multiple intersecting hipped roofs, garage wing, and recessed arched windows).
 */
export function addCourtyardVilla(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  seed = 2
): void {
  const rng = seededRand(seed);
  const w = 16.5 + rng() * 2.0;
  const d = 14.0 + rng() * 1.8;
  const floorH = 3.6;
  const h = floorH * 2;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];

  // Foundation plinth
  c.addBoxBottom(w + 0.8, 0.5, d + 0.8, x, y, z, rotY);
  // Main volume
  c.addBoxBottom(w, h, d, x, y + 0.5, z, rotY);
  c.addBoxBottom(w + 0.55, 0.4, d + 0.55, x, y + 0.5 + h, z, rotY);

  // Projecting front left gable wing
  const wingW = 7.2;
  const wingD = 4.6;
  const [wx, , wz] = toW(-w * 0.24, 0, d * 0.5 + wingD * 0.42);
  c.addBoxBottom(wingW, h, wingD, wx, y + 0.5, wz, rotY);
  c.addHippedRoof(wingW + 1.0, wingD + 1.0, 2.8, wx, y + 0.5 + h, wz, rotY, true);

  // Ground-floor wide garage on front wing
  addGarageDoor(c, -w * 0.24, y + 0.5, d * 0.5 + wingD * 0.92, 4.6, 2.55, rotY, x, z);

  // Upper wrap balcony right side
  addBalcony(c, w * 0.22, y + 0.5 + floorH, d * 0.5, 6.2, 1.8, rotY, x, z);

  // Ground floor recessed veranda piers on right side
  for (let i = 0; i < 3; i++) {
    const px = w * 0.05 + i * 2.8;
    const [cx, , cz] = toW(px, 0, d * 0.5 + 1.5);
    c.addBoxBottom(0.45, floorH, 0.45, cx, y + 0.5, cz, rotY);
  }

  // Arched + mullioned windows
  addFacadeWindowGrid(c, w, d, y + 0.5, 2, floorH, x, z, rotY, false, 2.1, 1.9, true);

  // Main intersecting hipped roof
  c.addHippedRoof(w + 1.2, d + 1.2, 4.2, x, y + 0.5 + h + 0.4, z, rotY, true);

  // Chimney stack rising beside roof
  const [chx, , chz] = toW(w * 0.36, 0, -d * 0.25);
  c.addBoxBottom(1.3, h + 4.9, 1.3, chx, y + 0.5, chz, rotY);
  c.addBoxBottom(1.65, 0.28, 1.65, chx, y + 0.5 + h + 4.9, chz, rotY);
}

/**
 * Archetype 3: Mid-Rise Apartment Block (4–7 stories, flat roof w/ parapet,
 * recessed loggia balconies, rhythmic cornices, rooftop stair penthouse + HVAC).
 */
export function addMidriseApartment(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 5,
  seed = 3
): void {
  const rng = seededRand(seed);
  const w = 18.0 + rng() * 3.5;
  const d = 15.0 + rng() * 2.5;
  const floorH = 3.55;
  const totalH = floors * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];

  // Solid podium base
  c.addBoxBottom(w + 0.8, 0.6, d + 0.8, x, y, z, rotY);
  c.addBoxBottom(w, totalH, d, x, y + 0.6, z, rotY);

  // Vertical structural pilasters defining rhythmic facade bays
  const pilCount = 4;
  for (let i = 0; i < pilCount; i++) {
    const px = -w * 0.48 + (w * 0.96 * i) / (pilCount - 1);
    const [fx, , fz] = toW(px, 0, d * 0.5);
    const [bx, , bz] = toW(px, 0, -d * 0.5);
    c.addBoxBottom(0.75, totalH, 0.55, fx, y + 0.6, fz, rotY);
    c.addBoxBottom(0.75, totalH, 0.55, bx, y + 0.6, bz, rotY);
  }

  // Ground-floor recessed lobby entrance canopy
  const [ex, , ez] = toW(0, 0, d * 0.5 + 1.15);
  c.addBoxBottom(6.4, 0.35, 2.5, ex, y + 0.6 + floorH - 0.35, ez, rotY);
  for (const sx of [-2.8, 2.8]) {
    const [px, , pz] = toW(sx, 0, d * 0.5 + 2.1);
    c.addBoxBottom(0.38, floorH - 0.35, 0.38, px, y + 0.6, pz, rotY);
  }

  // Windows, floor stringcourses & cantilevered balconies
  addFacadeWindowGrid(c, w, d, y + 0.6, floors, floorH, x, z, rotY, true, 2.15, 2.0, false);

  // Micro-details from ref (images__7__c31ce10a.jpeg): wall-mounted AC condensers & parabolic satellite dishes!
  for (let f = 1; f < floors; f++) {
    const fy = y + 0.6 + f * floorH + 1.4;
    if (f % 2 === 1) {
      const [sdx, , sdz] = toW(w * 0.28, 0, d * 0.5 + 0.16);
      addSatelliteDish(c, sdx, fy, sdz, rotY, 0.38);
      const [acx, , acz] = toW(w * 0.5 + 0.28, 0, -d * 0.18 + (f % 3) * 1.6);
      addFacadeAcCondenser(c, acx, fy - 0.3, acz, rotY + Math.PI * 0.5);
    } else {
      const [acx, , acz] = toW(-w * 0.5 - 0.28, 0, d * 0.18);
      addFacadeAcCondenser(c, acx, fy - 0.2, acz, rotY - Math.PI * 0.5);
    }
  }
  const [rSdx, , rSdz] = toW(-w * 0.24, 0, d * 0.35);
  addSatelliteDish(c, rSdx, y + 0.6 + totalH + 1.8, rSdz, rotY, 0.48);

  // Heavy crowning roof cornice + rooftop penthouse/HVAC + vent mast
  c.addBoxBottom(w + 0.85, 0.52, d + 0.85, x, y + 0.6 + totalH, z, rotY);
  addRooftopMechanicals(c, w, d, y + 0.6 + totalH + 0.52, x, z, rotY, 1.0);
  const [vx, , vz] = toW(w * 0.28, 0, -d * 0.24);
  c.addCylBottom(0.18, 0.22, 2.8, 8, vx, y + 0.6 + totalH + 0.52, vz, 0, 0, 0, 0.92);
}

/**
 * Archetype 4: High-Rise Residential Tower (10–14 stories, stepped podium base,
 * vertical structural fins, wrap-around corner balconies, mechanical crown & spire).
 */
export function addHighriseTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 11,
  seed = 4
): void {
  const rng = seededRand(seed);
  const w = 21.0 + rng() * 3.0;
  const d = 18.5 + rng() * 2.5;
  const floorH = 3.5;
  const podiumFloors = 2;
  const podiumH = podiumFloors * floorH;
  const towerH = floors * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];

  // Wide 2-story podium base with cornice AND full recessed window grid
  c.addBoxBottom(w + 2.8, podiumH, d + 2.8, x, y, z, rotY);
  c.addBoxBottom(w + 3.4, 0.55, d + 3.4, x, y + podiumH, z, rotY, 1.06);
  addFacadeWindowGrid(c, w + 2.8, d + 2.8, y, podiumFloors, floorH, x, z, rotY, false, 2.6, 2.2, false);

  // Main tower shaft
  const shaftY = y + podiumH + 0.55;
  c.addBoxBottom(w, towerH, d, x, shaftY, z, rotY);

  // Tall corner vertical pilasters accentuating crisp verticality in sunlight
  for (let i = 0; i < 5; i++) {
    const px = -w * 0.48 + (w * 0.96 * i) / 4;
    const [fx, , fz] = toW(px, 0, d * 0.5);
    const [bx, , bz] = toW(px, 0, -d * 0.5);
    c.addBoxBottom(0.85, towerH, 0.72, fx, shaftY, fz, rotY);
    c.addBoxBottom(0.85, towerH, 0.72, bx, shaftY, bz, rotY);
  }
  for (let j = 0; j < 4; j++) {
    const pz = -d * 0.46 + (d * 0.92 * j) / 3;
    const [rx, , rz] = toW(w * 0.5, 0, pz);
    const [lx, , lz] = toW(-w * 0.5, 0, pz);
    c.addBoxBottom(0.72, towerH, 0.85, rx, shaftY, rz, rotY);
    c.addBoxBottom(0.72, towerH, 0.85, lx, shaftY, lz, rotY);
  }

  // Deep recessed facade window grid & stacked balconies
  addFacadeWindowGrid(c, w, d, shaftY, floors, floorH, x, z, rotY, true, 2.1, 1.95, false);

  // Crown cornice + stepped rooftop penthouse + spire mast
  const roofY = shaftY + towerH;
  c.addBoxBottom(w + 1.2, 0.75, d + 1.2, x, roofY, z, rotY);
  addRooftopMechanicals(c, w, d, roofY + 0.75, x, z, rotY, 1.25);

  // Twin slender rooftop communication mast & elevator core crown
  const [mx, , mz] = toW(w * 0.25, 0, -d * 0.15);
  c.addCylBottom(0.14, 0.28, 7.5, 8, mx, roofY + 0.75, mz);
  c.addBoxBottom(3.8, 4.6, 3.8, x - w * 0.18, roofY + 0.75, z - d * 0.12, rotY);
}

/**
 * Adds a sleek monochrome streetlamp (tapered pole + curved cantilever arm + hood).
 */
export function addStreetLamp(c: PartCollector, x: number, y: number, z: number, facingDirX: number): void {
  c.addBoxBottom(0.5, 0.55, 0.5, x, y, z, 0);
  c.addCylBottom(0.09, 0.15, 7.2, 8, x, y + 0.55, z);
  c.addBox(1.85, 0.14, 0.16, x + facingDirX * 0.85, y + 7.65, z);
  c.addBox(0.72, 0.18, 0.34, x + facingDirX * 1.65, y + 7.55, z);
}

/**
 * Helper: Adds a deep projecting box-framed window surround (Ref 1 modern style)
 * protruding boldly outward from the facade with crisp recessed mullioned glazing.
 */
function addBoxFramedWindow(
  c: PartCollector,
  cx: number,
  cy: number,
  z: number,
  w: number,
  h: number,
  rotY = 0,
  originX = 0,
  originZ = 0,
  mullions = 2
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const wx = originX + lx * cos + lz * sin;
    const wz = originZ - lx * sin + lz * cos;
    c.addBox(bw, bh, bd, wx, ly, wz, 0, rotY, 0, shade);
  };
  const proj = 0.62;
  const ft = 0.22;
  // Deep recessed dark glazing cleanly proud of wall/cladding to prevent z-fighting at all distances
  place(cx, cy, z + 0.14, w - ft, h - ft, 0.08, 0.26);
  // Thick projecting 4-sided concrete casing box
  place(cx, cy + h * 0.5, z + proj * 0.5 + 0.04, w + ft, ft, proj, 1.08);
  place(cx, cy - h * 0.5, z + proj * 0.5 + 0.04, w + ft, ft, proj, 1.05);
  place(cx - w * 0.5, cy, z + proj * 0.5 + 0.04, ft, h + ft, proj, 1.04);
  place(cx + w * 0.5, cy, z + proj * 0.5 + 0.04, ft, h + ft, proj, 1.04);
  // Center vertical & transom mullions
  for (let i = 1; i < mullions; i++) {
    const mx = cx - w * 0.5 + (w * i) / mullions;
    place(mx, cy, z + 0.24, 0.1, h - ft * 0.5, 0.14, 0.96);
  }
  place(cx, cy + h * 0.16, z + 0.24, w - ft * 0.5, 0.08, 0.14, 0.96);
}

/**
 * Helper: Adds a wall-mounted AC condenser box with bracket (urban micro-detail).
 */
function addAcUnit(
  c: PartCollector,
  lx: number,
  ly: number,
  lz: number,
  rotY: number,
  originX: number,
  originZ: number
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const wx = originX + lx * cos + lz * sin;
  const wz = originZ - lx * sin + lz * cos;
  c.addBox(1.1, 0.72, 0.56, wx, ly, wz, 0, rotY, 0, 0.92);
  c.addCyl(0.24, 0.24, 0.1, 10, wx + sin * 0.28, ly, wz + cos * 0.28, Math.PI * 0.5, rotY, 0, 0.42);
}

/**
 * Archetype 5 (Ref 1): Framed Loggia Modern Mid-Rise (8–10 stories)
 * Features piloti stilt parking ground floor, low perimeter compound wall w/ slat gate,
 * thick projecting box-framed windows, deep structural cage loggia bay, and open rooftop portal frame!
 */
export function addFramedLoggiaMidrise(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 8,
  seed = 5
): void {
  const rng = seededRand(seed);
  const w = 18.5 + rng() * 3.0;
  const d = 15.5 + rng() * 2.5;
  const floorH = 3.35;
  const pilotiH = 3.9;
  const bodyH = (floors - 1) * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBoxBottom(bw, bh, bd, wx, wy, wz, rotY, shade);
  };

  // Low compound perimeter wall surrounding lot with slat gate recess
  const cw = w + 5.2;
  const cd = d + 4.8;
  place(0, y, -cd * 0.5, cw, 1.85, 0.45, 1.04);
  place(-cw * 0.5, y, 0, 0.45, 1.85, cd, 1.04);
  place(cw * 0.5, y, 0, 0.45, 1.85, cd, 1.04);
  // Front wall split for entry driveway gate
  place(-cw * 0.28, y, cd * 0.5, cw * 0.44, 1.85, 0.45, 1.04);
  place(cw * 0.34, y, cd * 0.5, cw * 0.32, 1.85, 0.45, 1.04);
  // Vertical gate fence slats
  for (let i = -2; i <= 2; i++) {
    place(cw * 0.06 + i * 0.65, y, cd * 0.5, 0.14, 1.75, 0.22, 0.78);
  }

  // Open-air stilt ground floor (piloti parking undercroft)
  place(0, y, -d * 0.14, w * 0.58, pilotiH, d * 0.62, 0.82); // Recessed core lobby
  place(0, y, -d * 0.14 + d * 0.31 + 0.05, 3.2, 2.8, 0.12, 0.28); // Dark glazed lobby door
  for (const px of [-w * 0.44, -w * 0.16, w * 0.16, w * 0.44]) {
    for (const pz of [-d * 0.42, d * 0.42]) {
      place(px, y, pz, 0.75, pilotiH, 0.75, 1.02);
    }
  }

  // Upper main residential slab mass (clean concrete volume)
  const startY = y + pilotiH;
  place(0, startY, 0, w, bodyH, d, 0.98);
  // Subtle recessed accent cladding strictly behind front balconies (zero overlap w/ window boxes!)
  place(w * 0.24, startY, d * 0.5 + 0.02, w * 0.44, bodyH, 0.06, 0.78);

  // Projecting deep concrete structural loggia cage bay on LEFT front corner
  const bayW = w * 0.38;
  const bayX = -w * 0.27;
  place(bayX, startY, d * 0.5 + 1.05, 0.48, bodyH + 0.5, 2.2, 1.06);
  place(bayX - bayW * 0.5, startY, d * 0.5 + 1.05, 0.48, bodyH + 0.5, 2.2, 1.06);
  place(bayX + bayW * 0.5, startY, d * 0.5 + 1.05, 0.48, bodyH + 0.5, 2.2, 1.06);

  for (let f = 0; f < floors - 1; f++) {
    const fy = startY + f * floorH;
    // Continuous subtle horizontal architectural cornice band around ALL 4 facades
    if (f > 0) {
      place(0, fy, 0, w + 0.36, 0.2, d + 0.36, 1.04);
    }
    // Deep recessed floor slab across loggia cage
    place(bayX, fy, d * 0.5 + 1.05, bayW + 0.5, 0.32, 2.25, 1.06);
    // Recessed balcony rail & dark sliding door inside bay
    place(bayX, fy + 0.32, d * 0.5 + 2.02, bayW, 1.02, 0.12, 0.52);
    place(bayX, fy + 0.32, d * 0.5 + 0.1, bayW - 0.8, floorH - 0.45, 0.12, 0.28);
    // Side balconies on right half
    addBalcony(c, w * 0.22, fy, d * 0.5 + 0.05, w * 0.44, 1.55, rotY, x, z, 1.0);
    // Projecting box-framed windows cleanly proud of ALL 4 facades
    addBoxFramedWindow(c, w * 0.14, fy + floorH * 0.54, d * 0.5 + 0.08, 2.2, 1.85, rotY, x, z, 2);
    addBoxFramedWindow(c, w * 0.36, fy + floorH * 0.54, d * 0.5 + 0.08, 2.2, 1.85, rotY, x, z, 2);
    addBoxFramedWindow(c, -w * 0.28, fy + floorH * 0.54, -d * 0.5, 2.4, 1.85, rotY + Math.PI, x, z, 2);
    addBoxFramedWindow(c, 0, fy + floorH * 0.54, -d * 0.5, 2.2, 1.85, rotY + Math.PI, x, z, 2);
    addBoxFramedWindow(c, w * 0.28, fy + floorH * 0.54, -d * 0.5, 2.4, 1.85, rotY + Math.PI, x, z, 2);
    addBoxFramedWindow(c, -d * 0.24, fy + floorH * 0.54, w * 0.5, 2.2, 1.8, rotY + Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, d * 0.24, fy + floorH * 0.54, w * 0.5, 2.2, 1.8, rotY + Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, -d * 0.22, fy + floorH * 0.54, -w * 0.5, 2.2, 1.8, rotY - Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, d * 0.22, fy + floorH * 0.54, -w * 0.5, 2.2, 1.8, rotY - Math.PI * 0.5, x, z, 2);
  }

  // Crowning slab + signature open portal pergola frame atop roof (Ref 1 iconic crown!)
  const roofY = startY + bodyH;
  place(0, roofY, 0, w + 0.7, 0.5, d + 0.7, 1.06);
  addRooftopMechanicals(c, w, d, roofY + 0.5, x, z, rotY, 0.95);
  // Towering rectangular open concrete arch frame
  place(-w * 0.24, roofY + 0.5, d * 0.26, 0.75, 4.6, 1.2, 1.08);
  place(w * 0.04, roofY + 0.5, d * 0.26, 0.75, 4.6, 1.2, 1.08);
  place(-w * 0.1, roofY + 5.1, d * 0.26, w * 0.34, 0.85, 1.4, 1.08);
}

/**
 * Archetype 6 (Ref 2): Contemporary Cantilevered Box Villa / Boutique Condo (5–6 stories)
 * Features asymmetrical brick-tone spine core, bold interlocking cantilevered frame boxes,
 * angled V-pilotis supporting corner wing, vertical brise-soleil slat louvers, and roof deck!
 */
export function addCantileverModernBlock(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 5,
  seed = 6
): void {
  const rng = seededRand(seed);
  const w = 19.0 + rng() * 2.5;
  const d = 14.5 + rng() * 2.0;
  const floorH = 3.6;
  const h = floors * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBoxBottom(bw, bh, bd, wx, wy, wz, rotY, shade);
  };

  // Stepped entry plinth deck
  place(0, y, 1.0, w + 4.0, 0.55, d + 4.0, 1.02);
  const base = y + 0.55;

  // Main stepped recessed volume
  place(-w * 0.08, base, 0, w * 0.78, h - floorH * 0.35, d * 0.86, 0.96);

  // Tall darker contrasting vertical stair/elevator spine core projecting forward (Ref 2!)
  place(-w * 0.14, base, d * 0.08, 4.2, h + 1.8, d * 0.96, 0.62);
  // Roof rail framing spine crown
  place(-w * 0.14, base + h + 1.8, d * 0.08, 4.4, 0.95, 0.18, 0.86);

  // Ground floor recessed glass showroom bay
  place(w * 0.06, base, d * 0.44, w * 0.44, floorH - 0.35, 0.15, 0.25);

  // Bold cantilevered RIGHT wing hovering over angled V-pilotis columns!
  const wingX = w * 0.38;
  const wingY = base + floorH * 1.15;
  place(wingX, wingY, 0.6, 8.8, floorH * 1.05, d * 0.78, 1.04);
  // Angled V-shaped support pilotis under cantilevered wing
  const [pBase1x, , pBase1z] = toW(wingX - 1.4, 0, 2.2);
  const [pTop1x, , pTop1z] = toW(wingX - 2.3, 0, 2.2);
  const [pBase2x, , pBase2z] = toW(wingX + 1.8, 0, 2.8);
  const [pTop2x, , pTop2z] = toW(wingX + 2.7, 0, 2.8);
  c.addSegmentBox(pBase1x, base, pBase1z, pTop1x, wingY, pTop1z, 0.42, 0.42, 0.92);
  c.addSegmentBox(pBase1x + 0.5 * cos, base, pBase1z - 0.5 * sin, pTop1x - 0.6 * cos, wingY, pTop1z + 0.6 * sin, 0.4, 0.4, 0.92);
  c.addSegmentBox(pBase2x, base, pBase2z, pTop2x, wingY, pTop2z, 0.42, 0.42, 0.92);

  // Interlocking cantilevered projection BOXES on alternating floors!
  const boxSpecs: Array<[number, number, number, number, number, number]> = [
    [-w * 0.48, base + floorH * 1.6, 0.5, 5.4, 3.8, 6.2], // Left jutting bay
    [w * 0.08, base + floorH * 3.1, d * 0.46, 8.6, 3.6, 4.2], // Top center bold frame
    [wingX + 0.4, base + floorH * 2.35, 1.2, 6.8, 3.4, 7.0], // Right upper floating box
  ];
  for (const [bx, by, bz, bw, bh, bd] of boxSpecs) {
    // Frame walls (hollow feel via dark glazing core)
    place(bx, by, bz, bw, 0.42, bd, 1.06);
    place(bx, by + bh - 0.42, bz, bw, 0.42, bd, 1.08);
    place(bx - bw * 0.5 + 0.25, by, bz, 0.5, bh, bd, 1.02);
    place(bx + bw * 0.5 - 0.25, by, bz, 0.5, bh, bd, 1.02);
    // Dark recessed curtain-wall glazing + vertical louver mullions inside box
    place(bx, by + 0.42, bz + bd * 0.36, bw - 1.1, bh - 0.84, 0.12, 0.24);
    for (let s = -2; s <= 2; s++) {
      place(bx + s * (bw * 0.14), by + 0.42, bz + bd * 0.44, 0.12, bh - 0.84, 0.16, 0.92);
    }
    // Signature vertical privacy louver slat screen on one side
    for (let l = 0; l < 5; l++) {
      place(bx + bw * 0.18 + l * 0.34, by + 0.42, bz + bd * 0.48, 0.1, bh - 0.84, 0.34, 0.72);
    }
  }

  // Curtain-wall windows across ALL 4 faces & subtle stringcourse cornice bands
  for (let f = 0; f < floors - 1; f++) {
    const fy = base + f * floorH + floorH * 0.52;
    if (f > 0) {
      place(-w * 0.08, base + f * floorH, 0, w * 0.78 + 0.34, 0.22, d * 0.86 + 0.34, 1.04);
    }
    addBoxFramedWindow(c, -w * 0.32, fy, d * 0.43, 3.0, 2.5, rotY, x, z, 3);
    addBoxFramedWindow(c, w * 0.12, fy, -d * 0.43, 3.6, 2.4, rotY + Math.PI, x, z, 3);
    addBoxFramedWindow(c, -w * 0.24, fy, -d * 0.43, 2.8, 2.4, rotY + Math.PI, x, z, 2);
    // Side facade windows on BOTH +X and -X walls so boulevard angles read richly!
    addBoxFramedWindow(c, -d * 0.18, fy, w * 0.31, 2.6, 2.3, rotY + Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, d * 0.18, fy, w * 0.31, 2.6, 2.3, rotY + Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, -d * 0.18, fy, w * 0.47, 2.4, 2.2, rotY - Math.PI * 0.5, x, z, 2);
    addBoxFramedWindow(c, d * 0.18, fy, w * 0.47, 2.4, 2.2, rotY - Math.PI * 0.5, x, z, 2);
  }

  // Stepped rooftop terrace deck balustrade rails
  const topY = base + h - floorH * 0.35;
  place(-w * 0.08, topY, d * 0.42, w * 0.78, 1.05, 0.16, 0.92);
  place(-w * 0.08, topY, -d * 0.42, w * 0.78, 1.05, 0.16, 0.92);
  place(wingX, wingY + floorH * 1.05, d * 0.39 + 0.6, 8.8, 1.05, 0.14, 0.92);
}

/**
 * Archetype 7 (Ref 3 bottom — Icono 60 inspired): Sleek Horizontal Ribbon High-Rise (16–21 stories)
 * Features stepped double-height lobby podium, continuous wrap-around horizontal cantilevered
 * balcony slab fins on every single floor, vertical core blade, and floating roof pergola crown!
 */
export function addRibbonHighriseTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 18,
  seed = 7
): void {
  const rng = seededRand(seed);
  const w = 22.0 + rng() * 3.0;
  const d = 17.5 + rng() * 2.5;
  const floorH = 3.35;
  const podH = 7.4;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const wx = x + lx * cos + lz * sin;
    const wz = z - lx * sin + lz * cos;
    c.addBoxBottom(bw, bh, bd, wx, ly, wz, rotY, shade);
  };

  // Stepped wide double-height podium base with recessed glazed colonnade
  place(0, y, 0, w + 5.6, 0.85, d + 4.8, 1.04);
  place(0, y + 0.85, -0.8, w + 2.6, podH, d + 1.4, 0.94);
  place(0, y + 0.85, d * 0.5 + 0.05, w - 1.5, podH - 1.1, 0.14, 0.24);
  for (let i = -3; i <= 3; i++) {
    place(i * 3.6, y + 0.85, d * 0.5 + 1.6, 0.65, podH, 0.65, 1.06);
  }
  place(0, y + 0.85 + podH, 0.4, w + 4.2, 0.65, d + 3.6, 1.08);

  // Inner dark recessed curtain-wall shaft
  const shaftY = y + 0.85 + podH + 0.65;
  const towerH = floors * floorH;
  place(0, shaftY, 0, w - 1.4, towerH, d - 1.4, 0.34);

  // Accent vertical shear core spine protruding cleanly up front/side
  place(-w * 0.32, shaftY, 0, 3.6, towerH + 3.2, d + 2.2, 1.02);

  // Sweeping CONTINUOUS wrap-around horizontal ribbon slab fins every floor!
  for (let f = 0; f <= floors; f++) {
    const fy = shaftY + f * floorH;
    const extend = f % 3 === 0 ? 1.8 : 1.35;
    place(0, fy, 0, w + extend * 2, 0.44, d + extend * 2, f % 3 === 0 ? 1.08 : 1.02);
    // Low balustrade lip wrapping every balcony ribbon
    if (f < floors) {
      place(0, fy + 0.44, d * 0.5 + extend - 0.12, w + extend * 2, 0.88, 0.12, 0.86);
      place(0, fy + 0.44, -d * 0.5 - extend + 0.12, w + extend * 2, 0.88, 0.12, 0.86);
      place(-w * 0.5 - extend + 0.12, fy + 0.44, 0, 0.12, 0.88, d + extend * 2, 0.86);
      place(w * 0.5 + extend - 0.12, fy + 0.44, 0, 0.12, 0.88, d + extend * 2, 0.86);
    }
  }

  // Slender vertical structural mullions punctuating the horizontal ribbons
  for (const mx of [-w * 0.12, w * 0.12, w * 0.34]) {
    place(mx, shaftY, d * 0.5 + 0.65, 0.36, towerH, 0.5, 0.96);
    place(mx, shaftY, -d * 0.5 - 0.65, 0.36, towerH, 0.5, 0.96);
  }

  // Floating double-tier open rooftop canopy pergola frame + mechanical core
  const roofY = shaftY + towerH + 0.44;
  place(0, roofY, 0, w * 0.62, 3.8, d * 0.56, 0.96);
  place(0, roofY + 3.8, 0, w + 4.4, 0.72, d + 4.0, 1.08);
  for (const sx of [-w * 0.48, w * 0.48]) {
    for (const sz of [-d * 0.48, d * 0.48]) {
      place(sx, roofY, sz, 0.68, 3.8, 0.68, 1.06);
    }
  }
}

/**
 * Archetype 8 (Ref 3 top): Compact Urban Corner Shophouse (3–4 stories)
 * Features raised corner apron, recessed storefront shutter bay, projecting awning fascia,
 * side AC condenser units, shuttered upper windows & rooftop vents!
 */
export function addCornerShophouse(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 3,
  seed = 8
): void {
  const rng = seededRand(seed);
  const w = 11.5 + rng() * 2.2;
  const d = 10.5 + rng() * 2.0;
  const floorH = 3.3;
  const h = floors * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const wx = x + lx * cos + lz * sin;
    const wz = z - lx * sin + lz * cos;
    c.addBoxBottom(bw, bh, bd, wx, ly, wz, rotY, shade);
  };

  // Raised concrete corner apron
  place(0, y, 0, w + 1.8, 0.38, d + 1.8, 1.04);
  const base = y + 0.38;

  // Main tight urban block mass
  place(0, base, 0, w, h, d, 0.98);

  // Recessed ground-floor storefront bay & rolling shutter opening
  place(-w * 0.1, base, d * 0.5 + 0.04, w * 0.58, 2.85, 0.12, 0.25);
  place(w * 0.32, base, d * 0.5 + 0.04, 1.6, 2.45, 0.12, 0.35);

  // Bold projecting fascia signage awning wrapping front & side corner!
  place(0, base + 2.95, d * 0.5 + 0.95, w + 0.6, 0.95, 1.9, 1.08);
  place(w * 0.5 + 0.65, base + 2.95, d * 0.12, 1.3, 0.95, d * 0.72, 1.06);

  // Upper floor windows + projecting sills + side AC condenser units
  for (let f = 1; f < floors; f++) {
    const cy = base + f * floorH + floorH * 0.54;
    addBoxFramedWindow(c, -w * 0.22, cy, d * 0.5, 2.4, 1.75, rotY, x, z, 2);
    addBoxFramedWindow(c, w * 0.24, cy, d * 0.5, 1.9, 1.75, rotY, x, z, 2);
    addRecessedWindow(c, 0, cy, -d * 0.5, 2.2, 1.7, rotY + Math.PI, x, z, 2, 2);
    addRecessedWindow(c, 0, cy, w * 0.5, 2.0, 1.65, rotY + Math.PI * 0.5, x, z, 2, 2);
    // Wall-mounted AC units on side wall for lived-in realism!
    addAcUnit(c, -w * 0.5 - 0.32, cy - 0.3, -d * 0.15 + f * 1.4, rotY - Math.PI * 0.5, x, z);
  }

  // Parapet coping & rooftop exhaust vents
  const roofY = base + h;
  place(0, roofY, d * 0.5 - 0.2, w, 0.85, 0.4, 1.04);
  place(0, roofY, -d * 0.5 + 0.2, w, 0.85, 0.4, 1.04);
  place(-w * 0.5 + 0.2, roofY, 0, 0.4, 0.85, d, 1.04);
  place(w * 0.5 - 0.2, roofY, 0, 0.4, 0.85, d, 1.04);
  place(-w * 0.2, roofY, -d * 0.15, 2.8, 1.8, 2.4, 0.94);
  c.addCylBottom(0.28, 0.28, 2.2, 8, x + cos * (w * 0.25), roofY, z - sin * (w * 0.25));
}

/**
 * Archetype 9 (Ref 4 left): Iconic Cylindrical Rotunda Drum Tower (13–16 stories)
 * Features stepped colonnade podium plinth, curved horizontal floor rings, vertical fin ribs,
 * recessed dark circular glazing, and open crowning rooftop pergola ring!
 */
export function addCylindricalDrumTower(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 14,
  seed = 9
): void {
  const rng = seededRand(seed);
  const rad = 10.5 + rng() * 1.6;
  const floorH = 3.25;
  const podH = 6.8;
  const towerH = floors * floorH;

  // Stepped wide podium plinth
  c.addBoxBottom(rad * 2.55, 0.8, rad * 2.55, x, y, z, rotY, 1.04);
  c.addBoxBottom(rad * 2.35, podH, rad * 2.35, x, y + 0.8, z, rotY, 0.98);
  c.addBoxBottom(rad * 2.48, 0.65, rad * 2.48, x, y + 0.8 + podH, z, rotY, 1.08);
  addFacadeWindowGrid(c, rad * 2.35, rad * 2.35, y + 0.8, 2, podH * 0.5, x, z, rotY, false, 2.6, 2.1, false);

  // Dark inner cylindrical glazing core
  const shaftY = y + 0.8 + podH + 0.65;
  c.addCylBottom(rad - 0.55, rad - 0.55, towerH, 28, x, shaftY, z, 0, 0, 0, 0.30);

  // Crisp wrap-around circular horizontal balcony slab rings every floor
  for (let f = 0; f <= floors; f++) {
    const fy = shaftY + f * floorH;
    c.addCylBottom(rad + 0.65, rad + 0.65, 0.42, 28, x, fy, z, 0, 0, 0, 1.05);
  }

  // Radial vertical structural fin ribs framing curved facade rhythm
  const ribCount = 16;
  for (let i = 0; i < ribCount; i++) {
    const ang = (i / ribCount) * Math.PI * 2;
    const fx = x + Math.cos(ang) * (rad + 0.12);
    const fz = z + Math.sin(ang) * (rad + 0.12);
    c.addBoxBottom(0.55, towerH, 0.95, fx, shaftY, fz, -ang + Math.PI * 0.5, 1.02);
  }

  // Crowning open-frame circular pergola ring + mechanical penthouse drum
  const roofY = shaftY + towerH + 0.42;
  c.addCylBottom(rad * 0.62, rad * 0.62, 3.6, 20, x, roofY, z, 0, 0, 0, 0.96);
  c.addCylBottom(rad + 0.75, rad + 0.75, 0.95, 28, x, roofY + 3.6, z, 0, 0, 0, 1.08);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const px = x + Math.cos(ang) * (rad - 0.1);
    const pz = z + Math.sin(ang) * (rad - 0.1);
    c.addBoxBottom(0.62, 3.6, 0.62, px, roofY, pz, -ang, 1.04);
  }
}

/**
 * Archetype 10 (Ref 4 right): Twin Tapered Landmark Skyscraper
 * Features stepped grand podium, twin tall slender towers with vertical fins & setback crowns,
 * elevated glass-enclosed skybridge, and twin spires!
 */
export function addTwinSpireSkyscraper(
  c: PartCollector,
  x: number,
  y: number,
  z: number,
  rotY: number,
  floors = 20,
  seed = 10
): void {
  const rng = seededRand(seed);
  const floorH = 3.4;
  const podH = 7.6;
  const shaftW = 13.5 + rng() * 1.4;
  const shaftD = 13.5 + rng() * 1.4;
  const sep = 10.6;
  const towerH = floors * floorH;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, ly: number, lz: number): [number, number, number] => [
    x + lx * cos + lz * sin,
    ly,
    z - lx * sin + lz * cos,
  ];
  const place = (lx: number, ly: number, lz: number, bw: number, bh: number, bd: number, shade = 1.0) => {
    const [wx, wy, wz] = toW(lx, ly, lz);
    c.addBoxBottom(bw, bh, bd, wx, wy, wz, rotY, shade);
  };

  // Broad stepped grand plaza podium connecting both towers
  place(0, y, 0, sep * 2 + shaftW + 4.5, 0.85, shaftD + 6.5, 1.04);
  place(0, y + 0.85, 0, sep * 2 + shaftW + 2.0, podH, shaftD + 3.2, 0.98);
  place(0, y + 0.85 + podH, 0, sep * 2 + shaftW + 3.0, 0.7, shaftD + 4.0, 1.08);
  addFacadeWindowGrid(c, sep * 2 + shaftW + 2.0, shaftD + 3.2, y + 0.85, 2, podH * 0.5, x, z, rotY, false, 2.8, 2.2, false);

  const shaftY = y + 0.85 + podH + 0.7;
  // Build twin matching tapered skyscraper shafts
  for (const side of [-1, 1]) {
    const tx = side * sep;
    const [wx, , wz] = toW(tx, 0, 0);
    // Main shaft
    place(tx, shaftY, 0, shaftW, towerH * 0.76, shaftD, 0.98);
    // Setback upper tier
    place(tx, shaftY + towerH * 0.76, 0, shaftW * 0.78, towerH * 0.16, shaftD * 0.78, 1.02);
    // Tapered pinnacle crown + spire mast
    place(tx, shaftY + towerH * 0.92, 0, shaftW * 0.52, towerH * 0.08, shaftD * 0.52, 1.06);
    c.addCylBottom(0.18, 0.55, 11.5, 8, wx, shaftY + towerH, wz, 0, 0, 0, 1.08);
    // Deep recessed vertical curtain-wall mullions
    addFacadeWindowGrid(c, shaftW, shaftD, shaftY, Math.floor(floors * 0.75), floorH, wx, wz, rotY, false, 2.1, 2.0, false);
    // Bold vertical corner ribs
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        place(tx + sx * (shaftW * 0.48), shaftY, sz * (shaftD * 0.48), 0.95, towerH * 0.76, 0.95, 1.06);
      }
    }
  }

  // Dramatic enclosed skybridge linking twin shafts at 62% height!
  const bridgeY = shaftY + towerH * 0.58;
  place(0, bridgeY, 0, sep * 1.15, 4.6, 5.2, 1.04);
  place(0, bridgeY + 0.9, 2.62, sep * 1.05, 2.7, 0.12, 0.25);
  place(0, bridgeY + 0.9, -2.62, sep * 1.05, 2.7, 0.12, 0.25);
}

export type UniqueBuildingId =
  // 10 Classic & Modern (architecture.ts)
  | 'villa'
  | 'courtyard'
  | 'midrise'
  | 'highrise'
  | 'framed_loggia'
  | 'cantilever'
  | 'ribbon_tower'
  | 'shophouse'
  | 'drum_tower'
  | 'twin_spire'
  // 11 Futuristic & Urban Icons (futuristicBuildings.ts)
  | 'planter_tower'
  | 'exo_monolith'
  | 'brutalist_fortress'
  | 'spiral_helix'
  | 'parametric_tower'
  | 'torus_oculus'
  | 'louver_wedge'
  | 'brick_tenement'
  | 'waffle_office'
  | 'diagrid_ovoid'
  | 'sloped_crown'
  // 9 Extended Reference Icons (extendedBuildings.ts)
  | 'sleek_visor'
  | 'grid_pier'
  | 'cantilever_townhouse'
  | 'scifi_coil'
  | 'bio_monolith'
  | 'mesh_cube'
  | 'sawtooth_highrise'
  | 'modern_villa'
  | 'renaissance_palazzo'
  // 20 Brand-New 1-of-1 Reference Models (uniqueCityBuildings.ts)
  | 'u01_curtain_wing_hotel'
  | 'u02_white_recessed_apt'
  | 'u03_curved_bayfront_motel'
  | 'u04_arched_courtyard_resort'
  | 'u05_wide_ribbed_condo'
  | 'u06_low_louvered_depot'
  | 'u07_terrace_step_midrise'
  | 'u08_twin_balcony_tower'
  | 'u09_stepped_apex_bank'
  | 'u10_cutout_corner_tower'
  | 'u11_twin_slab_highrise'
  | 'u12_coastal_grid_highrise'
  | 'u13_cylindrical_bay_tower'
  | 'u14_flat_crown_monolith'
  | 'u15_slanted_sail_tower'
  | 'u16_twin_tower_plaza'
  | 'u17_barrel_vault_carpark'
  | 'u18_construction_skeleton'
  | 'u19_glass_pergola_showroom'
  | 'u20_stilt_boardwalk_house'
  // 10 Brand-New Ultra-Tall Futuristic Supertalls (136m–212m, futuristicSupertalls.ts)
  | 's01_hyperion_needle'
  | 's02_obsidian_ziggurat_mega'
  | 's03_tri_split_sky_portal'
  | 's04_helix_ribbed_colossus'
  | 's05_cantilever_blade_arc'
  | 's06_orbital_ring_citadel'
  | 's07_diagrid_cathedral_spire'
  | 's08_cascade_fin_megablock'
  | 's09_prism_canyon_split'
  | 's10_solar_crown_spire';

export interface UniqueBuildingPlacement {
  id: UniqueBuildingId;
  x: number;
  z: number;
  rot: number;
  seed: number;
  floors?: number;
}

/**
 * Master layout manifest for ALL 50 strictly unique 1-of-1 buildings.
 * Centered symmetrically around x = 0 with zero repeated archetypes anywhere.
 * Every building sits cleanly inside its clear roadway block with zero clipping.
 */
export const UNIQUE_CITY_PLACEMENTS: UniqueBuildingPlacement[] = [
  // ── GROUP 1: North Civic Skyline Plaza (facing South straight down Grand Blvd) ──
  { id: 'torus_oculus', x: 0, z: -404, rot: 0, seed: 9001 },
  { id: 'u09_stepped_apex_bank', x: -104, z: -396, rot: 0.08, seed: 9002 },
  { id: 'u12_coastal_grid_highrise', x: 104, z: -396, rot: -0.08, seed: 9003 },
  { id: 'u11_twin_slab_highrise', x: -208, z: -392, rot: 0.14, seed: 9004 },
  { id: 'u15_slanted_sail_tower', x: 208, z: -392, rot: -0.14, seed: 9005 },
  { id: 'u16_twin_tower_plaza', x: -312, z: -386, rot: 0.18, seed: 9006 },
  { id: 'u14_flat_crown_monolith', x: 312, z: -386, rot: -0.18, seed: 9007 },

  // ── GROUP 2: Grand Blvd Inner West (x = -56, facing East toward Grand Blvd) ──
  { id: 'u17_barrel_vault_carpark', x: -56, z: 270, rot: Math.PI * 0.5, seed: 101 },
  { id: 'u19_glass_pergola_showroom', x: -56, z: 198, rot: Math.PI * 0.5, seed: 102 },
  { id: 'u03_curved_bayfront_motel', x: -56, z: 114, rot: Math.PI * 0.5, seed: 103 },
  { id: 'u01_curtain_wing_hotel', x: -56, z: 46, rot: Math.PI * 0.5, seed: 104 },
  { id: 'scifi_coil', x: -56, z: -46, rot: Math.PI * 0.5, seed: 105, floors: 22 },
  { id: 'diagrid_ovoid', x: -56, z: -116, rot: Math.PI * 0.5, seed: 106, floors: 8 },
  { id: 'bio_monolith', x: -56, z: -204, rot: Math.PI * 0.5, seed: 107, floors: 24 },
  { id: 'exo_monolith', x: -56, z: -272, rot: Math.PI * 0.5, seed: 108, floors: 24 },

  // ── GROUP 3: Grand Blvd Inner East (x = +56, facing West toward Grand Blvd) ──
  { id: 'u18_construction_skeleton', x: 56, z: 270, rot: -Math.PI * 0.5, seed: 201 },
  { id: 'renaissance_palazzo', x: 56, z: 198, rot: -Math.PI * 0.5, seed: 202, floors: 4 },
  { id: 'u04_arched_courtyard_resort', x: 56, z: 114, rot: -Math.PI * 0.5, seed: 203 },
  { id: 'u08_twin_balcony_tower', x: 56, z: 46, rot: -Math.PI * 0.5, seed: 204 },
  { id: 'spiral_helix', x: 56, z: -46, rot: -Math.PI * 0.5, seed: 205, floors: 15 },
  { id: 'sleek_visor', x: 56, z: -116, rot: -Math.PI * 0.5, seed: 206, floors: 21 },
  { id: 'planter_tower', x: 56, z: -204, rot: -Math.PI * 0.5, seed: 207, floors: 21 },
  { id: 'parametric_tower', x: 56, z: -272, rot: -Math.PI * 0.5, seed: 208, floors: 26 },

  // ── GROUP 4: Mid West Bay (x = -156, facing East) ──
  { id: 'u02_white_recessed_apt', x: -156, z: 270, rot: Math.PI * 0.5, seed: 301 },
  { id: 'u20_stilt_boardwalk_house', x: -156, z: 200, rot: Math.PI * 0.5, seed: 302 },
  { id: 'u07_terrace_step_midrise', x: -156, z: 114, rot: Math.PI * 0.5, seed: 303 },
  { id: 'waffle_office', x: -156, z: 44, rot: Math.PI * 0.5, seed: 304 },
  { id: 'u10_cutout_corner_tower', x: -156, z: -46, rot: Math.PI * 0.5, seed: 305 },
  { id: 'sloped_crown', x: -156, z: -116, rot: Math.PI * 0.5, seed: 306, floors: 18 },
  { id: 'brutalist_fortress', x: -156, z: -204, rot: Math.PI * 0.5, seed: 307, floors: 24 },
  { id: 'twin_spire', x: -156, z: -274, rot: Math.PI * 0.5, seed: 308, floors: 21 },

  // ── GROUP 5: Mid East Bay (x = +156, facing West) ──
  { id: 'u05_wide_ribbed_condo', x: 156, z: 270, rot: -Math.PI * 0.5, seed: 401 },
  { id: 'u06_low_louvered_depot', x: 156, z: 200, rot: -Math.PI * 0.5, seed: 402 },
  { id: 'u13_cylindrical_bay_tower', x: 156, z: 114, rot: -Math.PI * 0.5, seed: 403 },
  { id: 'sawtooth_highrise', x: 156, z: 44, rot: -Math.PI * 0.5, seed: 404, floors: 16 },
  { id: 'ribbon_tower', x: 156, z: -46, rot: -Math.PI * 0.5, seed: 405, floors: 18 },
  { id: 'drum_tower', x: 156, z: -116, rot: -Math.PI * 0.5, seed: 406, floors: 15 },
  { id: 'highrise', x: 156, z: -204, rot: -Math.PI * 0.5, seed: 407, floors: 14 },
  { id: 'grid_pier', x: 156, z: -274, rot: -Math.PI * 0.5, seed: 408, floors: 12 },

  // ── GROUP 6: Outer West Bay (x = -260, facing East) — Modern Residential & Urban Quarter ──
  { id: 'modern_villa', x: -260, z: 266, rot: Math.PI * 0.5, seed: 501 },
  { id: 'cantilever_townhouse', x: -260, z: 204, rot: Math.PI * 0.5, seed: 502 },
  { id: 'brick_tenement', x: -260, z: 110, rot: Math.PI * 0.5, seed: 503, floors: 6 },
  { id: 'mesh_cube', x: -260, z: 46, rot: Math.PI * 0.5, seed: 504, floors: 5 },
  { id: 'framed_loggia', x: -260, z: -80, rot: Math.PI * 0.5, seed: 505, floors: 9 },
  { id: 'louver_wedge', x: -260, z: -240, rot: Math.PI * 0.5, seed: 506 },

  // ── GROUP 7: Outer East Bay (x = +260, facing West) — Classic & Courtyard Quarter ──
  { id: 'villa', x: 260, z: 266, rot: -Math.PI * 0.5, seed: 601 },
  { id: 'courtyard', x: 260, z: 204, rot: -Math.PI * 0.5, seed: 602 },
  { id: 'shophouse', x: 260, z: 110, rot: -Math.PI * 0.5, seed: 603, floors: 4 },
  { id: 'cantilever', x: 260, z: 46, rot: -Math.PI * 0.5, seed: 604, floors: 6 },
  { id: 'midrise', x: 260, z: -80, rot: -Math.PI * 0.5, seed: 605, floors: 7 },

  // ── GROUP 8: Ultra-Tall Futuristic Supertall Crown (136m–212m, North Horizon & Outer Skyline Blvds) ──
  { id: 's01_hyperion_needle', x: 0, z: -526, rot: 0, seed: 9101 },
  { id: 's04_helix_ribbed_colossus', x: -116, z: -516, rot: 0.12, seed: 9102 },
  { id: 's07_diagrid_cathedral_spire', x: 116, z: -516, rot: -0.12, seed: 9103 },
  { id: 's02_obsidian_ziggurat_mega', x: -230, z: -512, rot: 0.18, seed: 9104 },
  { id: 's09_prism_canyon_split', x: 230, z: -512, rot: -0.18, seed: 9105 },
  { id: 's10_solar_crown_spire', x: -344, z: -514, rot: 0.24, seed: 9106 },
  { id: 's03_tri_split_sky_portal', x: 344, z: -514, rot: -0.24, seed: 9107 },
  { id: 's05_cantilever_blade_arc', x: -372, z: -238, rot: Math.PI * 0.5, seed: 9108 },
  { id: 's06_orbital_ring_citadel', x: 372, z: -238, rot: -Math.PI * 0.5, seed: 9109 },
  { id: 's08_cascade_fin_megablock', x: -372, z: 80, rot: Math.PI * 0.5, seed: 9110 },
];

export const PLACED_UNIQUE_BUILDING_IDS: UniqueBuildingId[] = UNIQUE_CITY_PLACEMENTS.map((p) => p.id);

/**
 * Exact front-wall offset (+Z local distance) per unique building ID so every building
 * receives a realistic recessed open double-door entrance portal cleanly flush on its facade.
 */
const BUILDING_DOOR_OFFSET: Record<UniqueBuildingId, number> = {
  villa: 8.6,
  courtyard: 11.2,
  midrise: 9.2,
  highrise: 10.6,
  framed_loggia: 9.8,
  cantilever: 9.4,
  ribbon_tower: 10.8,
  shophouse: 8.6,
  drum_tower: 11.4,
  twin_spire: 12.2,
  planter_tower: 10.4,
  exo_monolith: 11.4,
  brutalist_fortress: 12.0,
  spiral_helix: 12.8,
  parametric_tower: 13.0,
  torus_oculus: 19.5,
  louver_wedge: 10.4,
  brick_tenement: 8.4,
  waffle_office: 11.2,
  diagrid_ovoid: 11.8,
  sloped_crown: 10.8,
  sleek_visor: 11.2,
  grid_pier: 10.2,
  cantilever_townhouse: 7.4,
  scifi_coil: 12.2,
  bio_monolith: 12.6,
  mesh_cube: 8.8,
  sawtooth_highrise: 10.8,
  modern_villa: 8.2,
  renaissance_palazzo: 9.8,
  u01_curtain_wing_hotel: 9.0,
  u02_white_recessed_apt: 6.6,
  u03_curved_bayfront_motel: 7.8,
  u04_arched_courtyard_resort: 8.8,
  u05_wide_ribbed_condo: 8.2,
  u06_low_louvered_depot: 8.4,
  u07_terrace_step_midrise: 8.2,
  u08_twin_balcony_tower: 8.6,
  u09_stepped_apex_bank: 11.4,
  u10_cutout_corner_tower: 9.8,
  u11_twin_slab_highrise: 10.4,
  u12_coastal_grid_highrise: 9.6,
  u13_cylindrical_bay_tower: 9.8,
  u14_flat_crown_monolith: 9.0,
  u15_slanted_sail_tower: 10.6,
  u16_twin_tower_plaza: 11.2,
  u17_barrel_vault_carpark: 9.8,
  u18_construction_skeleton: 8.8,
  u19_glass_pergola_showroom: 8.4,
  u20_stilt_boardwalk_house: 6.8,
  s01_hyperion_needle: 21.8,
  s02_obsidian_ziggurat_mega: 19.0,
  s03_tri_split_sky_portal: 17.5,
  s04_helix_ribbed_colossus: 20.5,
  s05_cantilever_blade_arc: 14.0,
  s06_orbital_ring_citadel: 19.0,
  s07_diagrid_cathedral_spire: 19.5,
  s08_cascade_fin_megablock: 12.0,
  s09_prism_canyon_split: 13.0,
  s10_solar_crown_spire: 20.0,
};

/**
 * Adds a hyper-realistic exterior street-level entrance featuring:
 * - Deep dark shadowed recessed lobby interior cavity (visible right through the open doors!)
 * - Heavy architectural stone/concrete surround frame piers & lintel cornice
 * - TWO physical double doors swung visibly OPEN (~62°) with frame stiles & pull bars
 * - Cantilevered overhead canopy marquee supported by slim angled tension tie-rods
 * - Stepped threshold stairs seated flush on the flat ground (y = 0)
 * - Exterior flanking wall pilasters / entry curb bollards
 */
export function addOpenDoorwayPortal(
  c: PartCollector,
  cx: number,
  baseY: number,
  cz: number,
  ry: number,
  frontOffset: number,
  scale = 1.0
): void {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const qBldg = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
  const toW = (lx: number, lz: number): [number, number] => [cx + lx * cos + lz * sin, cz - lx * sin + lz * cos];

  const putLocalBox = (
    w: number,
    h: number,
    d: number,
    lx: number,
    ly: number,
    lz: number,
    shade: number,
    localRy = 0
  ) => {
    const [wx, wz] = toW(lx, lz);
    const g = new THREE.BoxGeometry(w, h, d);
    const qLocal = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), localRy);
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(wx, baseY + ly, wz),
      qBldg.clone().multiply(qLocal),
      new THREE.Vector3(1, 1, 1)
    );
    c.addGeometryMatrix(g, mat, shade);
    g.dispose();
  };

  const s = scale;
  const fz = frontOffset;
  const doorW = 3.8 * s;
  const doorH = 3.8 * s;
  const stepH = 0.22 * s;
  const floorY = stepH * 2;

  // Stepped entry threshold apron leading cleanly from flat street level into lobby
  putLocalBox(doorW + 3.4 * s, stepH, 3.2 * s, 0, stepH * 0.5, fz + 2.2 * s, 0.96);
  putLocalBox(doorW + 2.4 * s, stepH, 2.0 * s, 0, stepH * 1.5, fz + 1.4 * s, 1.00);
  putLocalBox(doorW + 1.8 * s, 0.14 * s, 3.0 * s, 0, floorY + 0.07 * s, fz + 0.2 * s, 0.62);

  // Deep shadowed interior vestibule cavity (back wall, side cheeks, ceiling) so door reads unmistakably OPEN
  putLocalBox(doorW + 0.2 * s, doorH + 0.4 * s, 0.28 * s, 0, floorY + doorH * 0.5, fz - 1.35 * s, 0.10);
  putLocalBox(0.24 * s, doorH + 0.4 * s, 1.9 * s, -doorW * 0.5 - 0.1 * s, floorY + doorH * 0.5, fz - 0.45 * s, 0.18);
  putLocalBox(0.24 * s, doorH + 0.4 * s, 1.9 * s, doorW * 0.5 + 0.1 * s, floorY + doorH * 0.5, fz - 0.45 * s, 0.18);
  putLocalBox(doorW + 0.4 * s, 0.22 * s, 2.0 * s, 0, floorY + doorH + 0.1 * s, fz - 0.45 * s, 0.22);
  // Subtle recessed inner floor reception desk sill inside the open portal for extra realism
  putLocalBox(doorW * 0.56, 0.95 * s, 0.55 * s, 0, floorY + 0.48 * s, fz - 0.95 * s, 0.34);

  // Thick exterior architectural portal jamb piers & overhead lintel surround
  const pierW = 0.72 * s;
  const pierD = 1.25 * s;
  putLocalBox(pierW, doorH + 1.15 * s, pierD, -(doorW * 0.5 + pierW * 0.5), floorY + (doorH + 1.15 * s) * 0.5, fz + 0.45 * s, 1.04);
  putLocalBox(pierW, doorH + 1.15 * s, pierD, doorW * 0.5 + pierW * 0.5, floorY + (doorH + 1.15 * s) * 0.5, fz + 0.45 * s, 1.04);
  // Overhead stone header & transom mullion bar
  putLocalBox(doorW + pierW * 2 + 0.35 * s, 0.85 * s, pierD + 0.22 * s, 0, floorY + doorH + 0.42 * s, fz + 0.52 * s, 1.06);
  putLocalBox(doorW + 0.15 * s, 0.22 * s, 0.28 * s, 0, floorY + doorH - 0.65 * s, fz + 0.35 * s, 0.92);

  // Physical DOUBLE DOORS swung wide OPEN outward (~62°!) with crisp frame stiles & pull bars
  const leafW = doorW * 0.48;
  const leafH = doorH - 0.75 * s;
  const openAngle = 1.08; // ~62 degrees swung wide open!
  for (const side of [-1, 1]) {
    const hingeX = side * (doorW * 0.49);
    const hingeZ = fz + 0.36 * s;
    const leafYaw = side === -1 ? openAngle : -openAngle;
    const dx = -side * Math.cos(openAngle) * (leafW * 0.5);
    const dz = Math.sin(openAngle) * (leafW * 0.5);
    // Main open door slab
    putLocalBox(leafW, leafH, 0.14 * s, hingeX + dx, floorY + leafH * 0.5, hingeZ + dz, 0.82, leafYaw);
    // Recessed inset panel dark frame inside each open door leaf
    putLocalBox(leafW * 0.68, leafH * 0.64, 0.18 * s, hingeX + dx, floorY + leafH * 0.56, hingeZ + dz, 0.36, leafYaw);
    // Crisp metallic-gray vertical pull handle on leading edge
    const hdx = -side * Math.cos(openAngle) * (leafW * 0.84);
    const hdz = Math.sin(openAngle) * (leafW * 0.84);
    putLocalBox(0.11 * s, 0.75 * s, 0.24 * s, hingeX + hdx, floorY + leafH * 0.46, hingeZ + hdz, 1.08, leafYaw);
  }

  // Cantilevered architectural entrance canopy marquee + slim diagonal tension rods
  const canopyY = floorY + doorH + 0.88 * s;
  putLocalBox(doorW + 3.2 * s, 0.34 * s, 3.4 * s, 0, canopyY, fz + 2.0 * s, 0.98);
  putLocalBox(doorW + 3.4 * s, 0.12 * s, 3.6 * s, 0, canopyY + 0.22 * s, fz + 2.0 * s, 1.08);
  for (const side of [-1, 1]) {
    const rx = side * (doorW * 0.5 + 0.95 * s);
    const [aWx, aWz] = toW(rx, fz + 0.45 * s);
    const [bWx, bWz] = toW(rx, fz + 3.1 * s);
    c.addSegmentBox(aWx, baseY + canopyY + 1.85 * s, aWz, bWx, baseY + canopyY + 0.12 * s, bWz, 0.10 * s, 0.10 * s, 0.92);
    // Flanking slim entry bollard posts
    putLocalBox(0.32 * s, 1.05 * s, 0.32 * s, side * (doorW * 0.5 + 1.45 * s), 0.525 * s, fz + 3.1 * s, 0.88);
  }
}

/**
 * Builds the flat monochrome architectural city centered around x = 0:
 * - Strictly pure roadways, sidewalks, curbs, crosswalks, lane markers, elevated skyway viaduct,
 *   streetlamps, and 50 strictly unique 1-of-1 buildings (ZERO duplicates, ZERO trees, ZERO terrain, ZERO water!).
 */
export function buildKeyLentoBoulevardDistrict(baseY = 0): {
  buildings: PartCollector;
  roads: PartCollector;
  details: PartCollector;
} {
  const buildings = new PartCollector();
  const roads = new PartCollector();
  const details = new PartCollector();

  const centerX = 0;
  const startZ = 470;
  const endZ = -350;
  const roadW = 28;
  const sidewalkW = 6.0;
  const curbH = 0.28;
  const totalLen = startZ - endZ;
  const midZ = (startZ + endZ) * 0.5;

  // Main straight 4-lane Grand Boulevard asphalt slab centered at x = 0
  roads.addBoxBottom(roadW, 0.22, totalLen, centerX, baseY, midZ, 0);

  // Raised tiled sidewalks with curbs & slab expansion seams on BOTH sides of Grand Blvd
  for (const side of [-1, 1]) {
    const swX = centerX + side * (roadW * 0.5 + sidewalkW * 0.5);
    roads.addBoxBottom(sidewalkW, curbH + 0.22, totalLen, swX, baseY, midZ, 0, 1.24);
    for (let z = endZ + 6; z <= startZ - 6; z += 12) {
      details.addBox(sidewalkW - 0.1, 0.04, 0.12, swX, baseY + curbH + 0.23, z, 0, 0, 0, 0.68);
    }
    details.addBox(0.16, 0.045, totalLen - 4, centerX + side * (roadW * 0.5 + 0.22), baseY + curbH + 0.23, midZ, 0, 0, 0, 1.15);
  }

  // Raised 3D dashed lane markers (4-lane Grand Boulevard with outer edge lines)
  const laneOffsets = [-9.2, -4.6, 0, 4.6, 9.2];
  for (let l = 0; l < laneOffsets.length; l++) {
    const lx = centerX + laneOffsets[l];
    if (l === 0 || l === 4) {
      details.addBox(0.24, 0.045, totalLen - 4, lx, baseY + 0.24, midZ, 0, 0, 0, 1.25);
    } else {
      for (let z = endZ + 8; z < startZ - 8; z += 14) {
        details.addBox(0.22, 0.045, 5.2, lx, baseY + 0.24, z, 0, 0, 0, 1.28);
      }
    }
  }

  // All 7 parallel N-S avenue descriptors sorted west -> east for clean sidewalk splitting
  const avenues = [
    { x: -312, roadW: 14, swW: 2.8, main: false },
    { x: -208, roadW: 16, swW: 3.0, main: false },
    { x: -104, roadW: 16, swW: 3.0, main: false },
    { x: 0, roadW, swW: sidewalkW, main: true },
    { x: 104, roadW: 16, swW: 3.0, main: false },
    { x: 208, roadW: 16, swW: 3.0, main: false },
    { x: 312, roadW: 14, swW: 2.8, main: false },
  ];

  // Build the 6 flanking parallel N-S avenues
  for (const av of avenues) {
    if (av.main) continue;
    roads.addBoxBottom(av.roadW, 0.2, totalLen - 16, av.x, baseY, midZ, 0);
    for (const side of [-1, 1]) {
      roads.addBoxBottom(av.swW, curbH + 0.18, totalLen - 16, av.x + side * (av.roadW * 0.5 + av.swW * 0.5), baseY, midZ, 0, 1.18);
    }
    for (let z = endZ + 22; z < startZ - 22; z += 18) {
      details.addBox(0.2, 0.04, 5.0, av.x, baseY + 0.22, z, 0, 0, 0, 1.22);
    }
  }

  // 5 Wide Cross streets terminating cleanly flush at outer Skyline Avenues (x = ±445)
  const crossZList = [320, 160, 0, -160, -320];
  const gridMinX = -445;
  const gridMaxX = 445;
  const gridSpanW = gridMaxX - gridMinX;

  // Outer West & East Skyline Connector Avenues at x = ±434 (linking cross streets to North Horizon Blvd!)
  for (const ox of [-434, 434]) {
    const outStartZ = 470;
    const outEndZ = -456;
    const outLen = outStartZ - outEndZ;
    const outMidZ = (outStartZ + outEndZ) * 0.5;
    roads.addBoxBottom(16, 0.2, outLen, ox, baseY, outMidZ, 0);
    for (const side of [-1, 1]) {
      roads.addBoxBottom(3.0, curbH + 0.18, outLen, ox + side * 9.5, baseY, outMidZ, 0, 1.18);
    }
    for (let z = outEndZ + 22; z < outStartZ - 22; z += 18) {
      details.addBox(0.2, 0.04, 5.0, ox, baseY + 0.22, z, 0, 0, 0, 1.22);
    }
  }

  // Grand North Horizon Boulevard (z = -456) serving the 7 towering North Supertalls (s01..s10)
  const nhZ = -456;
  roads.addBoxBottom(890, 0.22, 18, 0, baseY, nhZ, 0);
  for (const side of [-1, 1]) {
    roads.addBoxBottom(890, curbH + 0.2, 3.0, 0, baseY, nhZ + side * 10.5, 0, 1.18);
  }
  for (let x = -420; x <= 420; x += 18) {
    details.addBox(5.0, 0.04, 0.22, x, baseY + 0.24, nhZ, 0, 0, 0, 1.24);
  }

  const allAvenues = [
    { x: -434, roadW: 16, swW: 3.0, main: false },
    ...avenues,
    { x: 434, roadW: 16, swW: 3.0, main: false },
  ];

  const sidewalkSpans: Array<[number, number]> = [];
  let cursor = gridMinX;
  for (const av of allAvenues) {
    const avLeft = av.x - av.roadW * 0.5 - av.swW;
    const avRight = av.x + av.roadW * 0.5 + av.swW;
    if (avLeft - cursor > 1.0) sidewalkSpans.push([cursor, avLeft]);
    cursor = avRight;
  }
  if (gridMaxX - cursor > 1.0) sidewalkSpans.push([cursor, gridMaxX]);

  for (const cz of crossZList) {
    roads.addBoxBottom(gridSpanW, 0.2, 16, centerX, baseY, cz, 0);
    for (const [sx0, sx1] of sidewalkSpans) {
      const segW = sx1 - sx0;
      const segCx = (sx0 + sx1) * 0.5;
      for (const side of [-1, 1]) {
        roads.addBoxBottom(segW, curbH + 0.2, 3.0, segCx, baseY, cz + side * 9.5, 0, 1.18);
      }
      for (let lx = sx0 + 6; lx < sx1 - 6; lx += 14) {
        details.addBox(5.0, 0.04, 0.2, lx, baseY + 0.22, cz, 0, 0, 0, 1.22);
      }
    }
    // Zebra crosswalk bars cleanly on Grand Boulevard asphalt
    for (let cx = -11.5; cx <= 11.5; cx += 2.3) {
      details.addBox(1.15, 0.05, 4.2, cx, baseY + 0.245, cz + 10.6, 0, 0, 0, 1.25);
      details.addBox(1.15, 0.05, 4.2, cx, baseY + 0.245, cz - 10.6, 0, 0, 0, 1.25);
    }
  }

  // Elevated South Highway Skyway Viaduct Overpass (z = 398, y = 13.5 — inspired by reference #34!)
  const viaZ = 398;
  const viaY = baseY + 13.5;
  const viaLen = 920;
  const viaDeckW = 24;
  // Concrete box-girder soffit & dual asphalt roadbed
  details.addBoxBottom(viaLen, 2.2, viaDeckW - 1.6, 0, viaY - 2.2, viaZ, 0, 0.94);
  roads.addBoxBottom(viaLen, 0.45, viaDeckW, 0, viaY, viaZ, 0, 0.88);
  // Central jersey divider + outer concrete parapets
  details.addBoxBottom(viaLen, 1.15, 0.9, 0, viaY + 0.45, viaZ, 0, 1.18);
  for (const side of [-1, 1]) {
    details.addBoxBottom(viaLen, 1.25, 0.75, 0, viaY + 0.45, viaZ + side * (viaDeckW * 0.5 - 0.375), 0, 1.22);
    // Dashed carriageway lane lines on top of skyway deck
    for (let x = -viaLen * 0.5 + 14; x < viaLen * 0.5 - 14; x += 18) {
      details.addBox(6.0, 0.06, 0.22, x, viaY + 0.48, viaZ + side * 5.8, 0, 0, 0, 1.28);
    }
    // Overpass lamps every 68m along parapets
    for (let x = -408; x <= 408; x += 68) {
      addStreetLamp(details, x, viaY + 1.65, viaZ + side * (viaDeckW * 0.5 - 0.45), side > 0 ? 1 : -1);
    }
  }
  // Twin cylindrical concrete piers + hammerhead crossbeams strictly clear of all 9 N-S avenues!
  const pierXs = [-380, -260, -156, -56, 56, 156, 260, 380];
  for (const px of pierXs) {
    details.addBoxBottom(4.0, 1.8, viaDeckW - 3.0, px, viaY - 4.0, viaZ, 0, 0.86);
    for (const pzOff of [-6.8, 6.8]) {
      details.addCylBottom(1.35, 1.6, viaY - 3.9, 14, px, baseY, viaZ + pzOff, 0, 0, 0, 0.92);
      details.addBoxBottom(4.2, 0.55, 4.2, px, baseY, viaZ + pzOff, 0, 1.05);
    }
  }

  // Streetlamps spaced neatly along Grand Boulevard & first flanking avenues
  for (let z = startZ - 18; z >= endZ + 20; z -= 42) {
    if (crossZList.some((cz) => Math.abs(cz - z) < 16)) continue;
    if (Math.abs(z - viaZ) < 18) continue;
    addStreetLamp(details, -(roadW * 0.5 + 1.2), baseY + curbH + 0.22, z, 1);
    addStreetLamp(details, roadW * 0.5 + 1.2, baseY + curbH + 0.22, z, -1);
  }
  for (const ax of [-104, 104]) {
    for (let z = startZ - 32; z >= endZ + 32; z -= 68) {
      if (crossZList.some((cz) => Math.abs(cz - z) < 18)) continue;
      if (Math.abs(z - viaZ) < 18) continue;
      addStreetLamp(details, ax - 8.6, baseY + curbH + 0.18, z, 1);
      addStreetLamp(details, ax + 8.6, baseY + curbH + 0.18, z, -1);
    }
  }

  // Dispatch function placing each of the 50 unique 1-of-1 buildings strictly ONCE
  const placeUnique = (p: UniqueBuildingPlacement) => {
    switch (p.id) {
      case 'villa':
        addNeoclassicalVilla(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'courtyard':
        addCourtyardVilla(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'midrise':
        addMidriseApartment(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 7, p.seed);
        break;
      case 'highrise':
        addHighriseTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 14, p.seed);
        break;
      case 'framed_loggia':
        addFramedLoggiaMidrise(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 9, p.seed);
        break;
      case 'cantilever':
        addCantileverModernBlock(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 6, p.seed);
        break;
      case 'ribbon_tower':
        addRibbonHighriseTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 18, p.seed);
        break;
      case 'shophouse':
        addCornerShophouse(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 4, p.seed);
        break;
      case 'drum_tower':
        addCylindricalDrumTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 15, p.seed);
        break;
      case 'twin_spire':
        addTwinSpireSkyscraper(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 21, p.seed);
        break;
      case 'planter_tower':
        addStaggeredPlanterBoxTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 21, p.seed);
        break;
      case 'exo_monolith':
        addFuturisticExoskeletonMonolith(buildings, p.x, baseY, p.z, p.rot, (p.floors ?? 24) * 3.6, p.seed);
        break;
      case 'brutalist_fortress':
        addBrutalistFortressTower(buildings, p.x, baseY, p.z, p.rot, (p.floors ?? 24) * 3.6, p.seed);
        break;
      case 'spiral_helix':
        addSpiralHelixAtriumTower(buildings, p.x, baseY, p.z, p.rot, (p.floors ?? 15) * 3.5, p.seed);
        break;
      case 'parametric_tower':
        addParametricCurvedSkyscraper(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 26, p.seed);
        break;
      case 'torus_oculus':
        addTorusRingOculusComplex(buildings, p.x, baseY, p.z, p.rot, 1.0);
        break;
      case 'louver_wedge':
        addLouverWedgePavilion(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'brick_tenement':
        addBrickTenementFireEscape(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 6, p.seed);
        break;
      case 'waffle_office':
        addWaffleGridOfficeCampus(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'diagrid_ovoid':
        addDiagridOvoidTower(buildings, p.x, baseY, p.z, p.rot, (p.floors ?? 8) * 3.5, p.seed);
        break;
      case 'sloped_crown':
        addSlopedCrownOfficeTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 18, p.seed);
        break;
      case 'sleek_visor':
        addSleekArmoredVisorSkyscraper(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 21, p.seed);
        break;
      case 'grid_pier':
        addModernistGridPierTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 12, p.seed);
        break;
      case 'cantilever_townhouse':
        addCantileverTownhouse(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'scifi_coil':
        addSciFiCoilMegaTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 22, p.seed);
        break;
      case 'bio_monolith':
        addBioFuturisticSculptedTower(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 24, p.seed);
        break;
      case 'mesh_cube':
        addMeshScreenCubeBuilding(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 5, p.seed);
        break;
      case 'sawtooth_highrise':
        addSawtoothLoggiaHighrise(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 16, p.seed);
        break;
      case 'modern_villa':
        addFlatRoofModernVilla(buildings, p.x, baseY, p.z, p.rot, p.seed);
        break;
      case 'renaissance_palazzo':
        addRenaissanceCornerPalazzo(buildings, p.x, baseY, p.z, p.rot, p.floors ?? 4, p.seed);
        break;
      // 20 brand-new unique reference models (uniqueCityBuildings.ts)
      case 'u01_curtain_wing_hotel':
        addU01CurtainWingHotel(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u02_white_recessed_apt':
        addU02WhiteRecessedApt(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u03_curved_bayfront_motel':
        addU03CurvedBayfrontMotel(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u04_arched_courtyard_resort':
        addU04ArchedCourtyardResort(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u05_wide_ribbed_condo':
        addU05WideRibbedCondo(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u06_low_louvered_depot':
        addU06LowLouveredDepot(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u07_terrace_step_midrise':
        addU07TerraceStepMidrise(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u08_twin_balcony_tower':
        addU08TwinBalconyTower(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u09_stepped_apex_bank':
        addU09SteppedApexBank(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u10_cutout_corner_tower':
        addU10CutoutCornerTower(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u11_twin_slab_highrise':
        addU11TwinSlabHighrise(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u12_coastal_grid_highrise':
        addU12CoastalGridHighrise(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u13_cylindrical_bay_tower':
        addU13CylindricalBayTower(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u14_flat_crown_monolith':
        addU14FlatCrownMonolith(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u15_slanted_sail_tower':
        addU15SlantedSailTower(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u16_twin_tower_plaza':
        addU16TwinTowerPlaza(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u17_barrel_vault_carpark':
        addU17BarrelVaultCarpark(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u18_construction_skeleton':
        addU18ConstructionSkeleton(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u19_glass_pergola_showroom':
        addU19GlassPergolaShowroom(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 'u20_stilt_boardwalk_house':
        addU20StiltBoardwalkHouse(buildings, p.x, baseY, p.z, p.rot);
        break;
      // 10 brand-new ultra-tall futuristic supertalls (136m–212m)
      case 's01_hyperion_needle':
        addS01HyperionNeedle(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's02_obsidian_ziggurat_mega':
        addS02ObsidianZigguratMega(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's03_tri_split_sky_portal':
        addS03TriSplitSkyPortal(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's04_helix_ribbed_colossus':
        addS04HelixRibbedColossus(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's05_cantilever_blade_arc':
        addS05CantileverBladeArc(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's06_orbital_ring_citadel':
        addS06OrbitalRingCitadel(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's07_diagrid_cathedral_spire':
        addS07DiagridCathedralSpire(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's08_cascade_fin_megablock':
        addS08CascadeFinMegablock(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's09_prism_canyon_split':
        addS09PrismCanyonSplit(buildings, p.x, baseY, p.z, p.rot);
        break;
      case 's10_solar_crown_spire':
        addS10SolarCrownSpire(buildings, p.x, baseY, p.z, p.rot);
        break;
    }

    // Add realistic exterior recessed OPEN double-door portal + canopy + steps on EVERY building!
    const isSupertall = p.id.startsWith('s');
    const isMonument = p.id === 'torus_oculus' || p.id === 'u17_barrel_vault_carpark' || p.id === 'u09_stepped_apex_bank';
    const doorScale = isSupertall ? 1.42 : isMonument ? 1.24 : 1.0;
    addOpenDoorwayPortal(details, p.x, baseY, p.z, p.rot, BUILDING_DOOR_OFFSET[p.id], doorScale);
  };

  for (const placement of UNIQUE_CITY_PLACEMENTS) {
    placeUnique(placement);
  }

  return { buildings, roads, details };
}
