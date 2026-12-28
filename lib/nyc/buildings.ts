import { NycGeoBuilder, shadeColor } from './geometry';
import { NYC_PALETTE, type ColorRGB } from './types';

/**
 * Ultra-detailed monochrome architectural NYC housing & commercial typologies:
 * 1. Pre-War Art Deco / Beaux-Arts Skyscraper (vertical stone pilasters, stepped cornice, 4 crowns, hooped water tank)
 * 2. Modernist Glass Curtain-Wall Tower (dense vertical mullions + horizontal floor spandrels + lobby colonnade)
 * 3. SoHo Cast-Iron Loft Building (arched ground bays, dentil cornice, zigzag fire escapes + diagonal stairs)
 * 4. Classic NYC Brownstone Rowhouse (rusticated basement, stoop + wrought-iron rail, bay window, cornice, skylight)
 * 5. Pre-War Mid-Rise Apartment / Tenement (parapet coping, pilasters, recessed window bays, water tower)
 * 6. Brooklyn / DUMBO Brick Industrial Warehouse (skylight monitor, steel lintels, water tower)
 */

function rand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function addWaterTower(b: NycGeoBuilder, x: number, y: number, z: number): void {
  // 4 steel trestle legs + cross bracing + hooped stave tank + conical cap!
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      b.addSegment(x + sx, y, z + sz, x + sx * 0.72, y + 3.2, z + sz * 0.72, 0.14, 0.14, NYC_PALETTE.darkConcrete);
    }
  }
  b.addBoxBottom(2.2, 0.22, 2.2, NYC_PALETTE.darkConcrete, x, y + 3.1, z);
  b.addCylBottom(1.32, 1.38, 2.95, 12, NYC_PALETTE.woodTank, x, y + 3.3, z);
  // Steel tension hoops circling tank
  for (const hy of [3.7, 4.4, 5.1, 5.8]) {
    b.addCylBottom(1.42, 1.42, 0.12, 12, NYC_PALETTE.darkConcrete, x, y + hy, z);
  }
  b.addCylBottom(0.10, 1.52, 1.35, 12, NYC_PALETTE.slateStone, x, y + 6.25, z);
}

function addWindowBands(
  b: NycGeoBuilder,
  w: number,
  d: number,
  baseY: number,
  floors: number,
  floorH: number,
  x: number,
  z: number,
  rotY: number,
  winColor: ColorRGB,
  colsW = 4,
  colsD = 3
): void {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, lz: number): [number, number] => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];

  for (let f = 0; f < floors; f++) {
    const cy = baseY + f * floorH + floorH * 0.24;
    const wh = floorH * 0.62;

    for (let i = 0; i < colsW; i++) {
      const lx = -w * 0.37 + (colsW === 1 ? 0 : (w * 0.74 * i) / (colsW - 1));
      const ww = (w * 0.54) / Math.max(1, colsW);
      const [fx, fz] = toW(lx, d * 0.5 + 0.05);
      const [bx, bz] = toW(lx, -d * 0.5 - 0.05);
      b.addBoxBottom(ww, wh, 0.16, winColor, fx, cy, fz, rotY, 0.72);
      b.addBoxBottom(ww, wh, 0.16, winColor, bx, cy, bz, rotY, 0.72);
      // Crisp projecting stone window sill catching sunlight!
      if (f % 2 === 0 && wh > 1.3) {
        b.addBoxBottom(ww + 0.18, 0.18, 0.28, NYC_PALETTE.steelLight, fx, cy - 0.12, fz, rotY);
        b.addBoxBottom(ww + 0.18, 0.18, 0.28, NYC_PALETTE.steelLight, bx, cy - 0.12, bz, rotY);
      }
    }
    for (let j = 0; j < colsD; j++) {
      const lz = -d * 0.36 + (colsD === 1 ? 0 : (d * 0.72 * j) / (colsD - 1));
      const wd = (d * 0.54) / Math.max(1, colsD);
      const [rx, rz] = toW(w * 0.5 + 0.05, lz);
      const [lx2, lz2] = toW(-w * 0.5 - 0.05, lz);
      b.addBoxBottom(0.16, wh, wd, winColor, rx, cy, rz, rotY, 0.72);
      b.addBoxBottom(0.16, wh, wd, winColor, lx2, cy, lz2, rotY, 0.72);
    }
  }
}

export function addArtDecoSkyscraper(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  totalH: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const stone = pick(rng, [
    NYC_PALETTE.limestone,
    NYC_PALETTE.warmSandstone,
    NYC_PALETTE.concrete,
    NYC_PALETTE.ochreBrick,
    NYC_PALETTE.terracotta,
  ]);
  const trim = shadeColor(stone, 1.08);
  const crownType = Math.floor(rng() * 4);
  const h1Frac = 0.44 + rng() * 0.18;
  const h2Frac = 0.22 + rng() * 0.12;
  const h1 = totalH * h1Frac;
  const h2 = totalH * h2Frac;
  const h3 = Math.max(6, totalH - h1 - h2);

  // Dark granite ground arcade base + lintel
  b.addBoxBottom(w + 0.25, 4.6, d + 0.25, NYC_PALETTE.darkConcrete, x, y, z, rotY);
  b.addBoxBottom(w, h1, d, stone, x, y + 4.6, z, rotY);
  b.addBoxBottom(w + 1.0, 0.95, d + 1.0, trim, x, y + 4.6 + h1, z, rotY);

  // Vertical corner & intermediate stone pilasters framing main body!
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, lz: number): [number, number] => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
  for (const sx of [-w * 0.48, w * 0.48]) {
    for (const sz of [-d * 0.48, d * 0.48]) {
      const [px, pz] = toW(sx, sz);
      b.addBoxBottom(1.0, h1 + 0.5, 1.0, trim, px, y + 4.6, pz, rotY, 1.04);
    }
  }

  // Second setback tier
  const w2 = w * (0.72 + rng() * 0.12);
  const d2 = d * (0.72 + rng() * 0.12);
  b.addBoxBottom(w2, h2, d2, shadeColor(stone, 0.97), x, y + 5.55 + h1, z, rotY);
  b.addBoxBottom(w2 + 0.8, 0.85, d2 + 0.8, trim, x, y + 5.55 + h1 + h2, z, rotY);

  // Third crown tier — 4 distinct classic NYC silhouettes
  const tier3Y = y + 6.4 + h1 + h2;
  if (crownType === 0) {
    b.addBoxBottom(w2 * 0.62, h3 * 0.72, d2 * 0.62, stone, x, tier3Y, z, rotY);
    b.addBoxBottom(w2 * 0.38, 3.8, d2 * 0.38, NYC_PALETTE.darkConcrete, x, tier3Y + h3 * 0.72, z, rotY);
    addWaterTower(b, x + 2.2, tier3Y + h3 * 0.72, z - 1.4);
  } else if (crownType === 1) {
    // Central Park West Twin-Tower / San Remo dual pavilions
    b.addBoxBottom(w2 * 0.88, h3 * 0.4, d2 * 0.88, stone, x, tier3Y, z, rotY);
    for (const side of [-1, 1]) {
      b.addBoxBottom(w2 * 0.34, h3 * 0.82, d2 * 0.44, stone, x + side * w2 * 0.24, tier3Y + h3 * 0.4, z, rotY);
      b.addCylBottom(0.5, w2 * 0.22, 4.5, 4, NYC_PALETTE.slateStone, x + side * w2 * 0.24, tier3Y + h3 * 1.22, z, 0, Math.PI * 0.25, 0);
    }
  } else if (crownType === 2) {
    // Beaux-Arts hipped mansard crown
    b.addBoxBottom(w2 * 0.82, h3 * 0.45, d2 * 0.82, stone, x, tier3Y, z, rotY);
    b.addCylBottom(w2 * 0.18, w2 * 0.56, 7.2, 4, NYC_PALETTE.slateStone, x, tier3Y + h3 * 0.45, z, 0, Math.PI * 0.25, 0);
  } else {
    b.addBoxBottom(w2 * 0.56, h3, d2 * 0.56, shadeColor(stone, 1.02), x, tier3Y, z, rotY);
    b.addBoxBottom(w2 * 0.32, 3.6, d2 * 0.32, NYC_PALETTE.darkConcrete, x, tier3Y + h3, z, rotY);
    b.addCylBottom(0.14, 0.45, 9.5, 6, NYC_PALETTE.steelLight, x, tier3Y + h3 + 3.6, z);
  }

  addWindowBands(b, w, d, y + 6.0, Math.max(4, Math.floor((h1 - 2) / 4.8)), 4.6, x, z, rotY, NYC_PALETTE.glassDark, 5, 3);
  addWindowBands(b, w2, d2, y + 6.8 + h1, Math.max(2, Math.floor((h2 - 2) / 4.8)), 4.6, x, z, rotY, NYC_PALETTE.glassDark, 3, 2);
}

export function addGlassCurtainTower(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  totalH: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const glass = pick(rng, [NYC_PALETTE.glassBlue, NYC_PALETTE.glassTeal, NYC_PALETTE.glassBronze]);
  const trim = NYC_PALETTE.steelLight;
  const hasSetback = rng() > 0.42;

  // Double-height recessed lobby colonnade
  b.addBoxBottom(w + 0.15, 6.2, d + 0.15, NYC_PALETTE.darkConcrete, x, y, z, rotY);
  const shaftH = hasSetback ? totalH * 0.72 : totalH;
  b.addBoxBottom(w - 0.35, shaftH - 6.2, d - 0.35, glass, x, y + 6.2, z, rotY, 0.85);

  // Horizontal aluminum floor spandrel fins
  const bands = Math.max(5, Math.floor((shaftH - 7) / 5.0));
  for (let i = 0; i <= bands; i++) {
    const by = y + 6.2 + (i / bands) * (shaftH - 7.0);
    b.addBoxBottom(w + 0.35, 0.44, d + 0.35, trim, x, by, z, rotY, 1.02);
  }
  // Dense vertical curtain-wall mullions
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, lz: number): [number, number] => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
  for (const frac of [-0.46, -0.23, 0, 0.23, 0.46]) {
    const [fx, fz] = toW(frac * w, d * 0.5 + 0.1);
    const [bx, bz] = toW(frac * w, -d * 0.5 - 0.1);
    b.addBoxBottom(0.32, shaftH - 6.2, 0.28, trim, fx, y + 6.2, fz, rotY, 1.02);
    b.addBoxBottom(0.32, shaftH - 6.2, 0.28, trim, bx, y + 6.2, bz, rotY, 1.02);
    const [rx, rz] = toW(w * 0.5 + 0.1, frac * d);
    const [lx2, lz2] = toW(-w * 0.5 - 0.1, frac * d);
    b.addBoxBottom(0.28, shaftH - 6.2, 0.32, trim, rx, y + 6.2, rz, rotY, 1.02);
    b.addBoxBottom(0.28, shaftH - 6.2, 0.32, trim, lx2, y + 6.2, lz2, rotY, 1.02);
  }

  if (hasSetback) {
    const topH = totalH - shaftH;
    b.addBoxBottom(w * 0.78, topH, d * 0.78, glass, x, y + shaftH, z, rotY, 0.9);
    b.addBoxBottom(w * 0.82, 0.8, d * 0.82, trim, x, y + totalH, z, rotY);
    b.addBoxBottom(w * 0.52, 4.4, d * 0.52, NYC_PALETTE.darkConcrete, x, y + totalH + 0.8, z, rotY);
  } else {
    b.addBoxBottom(w * 0.68, 4.8, d * 0.68, NYC_PALETTE.darkConcrete, x, y + totalH, z, rotY);
  }
}

export function addBrownstoneRowhouse(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const w = 7.6;
  const d = 15.0;
  const h = 11.2 + Math.floor(rng() * 3) * 2.9;
  const bodyCol = pick(rng, [
    NYC_PALETTE.brownstone,
    NYC_PALETTE.brownstoneDark,
    NYC_PALETTE.redBrick,
    NYC_PALETTE.ochreBrick,
    NYC_PALETTE.warmSandstone,
  ]);
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toW = (lx: number, lz: number): [number, number] => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];

  // Rusticated base + main townhouse volume
  b.addBoxBottom(w, 2.2, d, NYC_PALETTE.darkConcrete, x, y, z, rotY);
  b.addBoxBottom(w, h, d, bodyCol, x, y + 2.2, z, rotY);

  // Projecting parlor bay window on half the rowhouses
  if (rng() > 0.45) {
    const [bwx, bwz] = toW(w * 0.16, d * 0.5 + 0.7);
    b.addBoxBottom(w * 0.44, h - 1.2, 1.4, shadeColor(bodyCol, 1.06), bwx, y + 2.4, bwz, rotY);
  }

  // Bracketed Italianate cornice
  b.addBoxBottom(w + 0.2, 1.2, d + 1.05, NYC_PALETTE.steelLight, x, y + 2.2 + h, z, rotY, 1.05);

  // Stepped elevated stoop staircase + wrought-iron railing
  const [sx, sz] = toW(-w * 0.25, d * 0.5 + 1.8);
  b.addBoxBottom(2.0, 2.5, 3.6, shadeColor(bodyCol, 0.9), sx, y, sz, rotY);
  b.addBoxBottom(0.24, 3.5, 3.8, NYC_PALETTE.darkConcrete, sx - 0.95 * cos, y, sz + 0.95 * sin, rotY);
  b.addBoxBottom(0.24, 3.5, 3.8, NYC_PALETTE.darkConcrete, sx + 0.95 * cos, y, sz - 0.95 * sin, rotY);

  const floors = Math.max(3, Math.round(h / 3.0));
  addWindowBands(b, w, d, y + 2.6, floors, h / floors, x, z, rotY, NYC_PALETTE.glassDark, 3, 2);

  // Rooftop stair bulkhead + skylight
  b.addBoxBottom(2.8, 1.9, 3.2, NYC_PALETTE.concrete, x, y + 3.4 + h, z, rotY);
  b.addBoxBottom(2.2, 0.65, 2.2, NYC_PALETTE.steelLight, x + 1.6, y + 3.4 + h, z - 2.0, rotY);
}

export function addSohoCastIronLoft(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const col = pick(rng, [NYC_PALETTE.limestone, NYC_PALETTE.warmSandstone, NYC_PALETTE.concrete]);
  const h = 19 + Math.floor(rng() * 3) * 3.8;

  b.addBoxBottom(w + 0.15, 4.2, d + 0.15, NYC_PALETTE.darkConcrete, x, y, z, rotY);
  b.addBoxBottom(w, h - 4.2, d, col, x, y + 4.2, z, rotY);
  b.addBoxBottom(w + 1.0, 1.45, d + 1.0, NYC_PALETTE.steelLight, x, y + h, z, rotY);
  addWindowBands(b, w, d, y + 4.8, Math.floor((h - 5) / 3.5), 3.35, x, z, rotY, NYC_PALETTE.glassDark, 5, 3);

  // Detailed zigzag iron fire escape balconies + diagonal stairs!
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  for (let fl = 1; fl < 4; fl++) {
    const fx = x + (d * 0.5 + 0.6) * sin;
    const fz = z + (d * 0.5 + 0.6) * cos;
    const fy = y + fl * 3.8 + 1.4;
    b.addBoxBottom(4.2, 0.22, 1.15, NYC_PALETTE.glassDark, fx, fy, fz, rotY);
    b.addBoxBottom(4.2, 0.95, 0.14, NYC_PALETTE.glassDark, fx, fy + 0.22, fz, rotY);
    if (fl < 3) {
      b.addSegment(fx - 1.5 * cos, fy + 0.2, fz + 1.5 * sin, fx + 1.5 * cos, fy + 3.9, fz - 1.5 * sin, 0.22, 0.22, NYC_PALETTE.glassDark);
    }
  }
  addWaterTower(b, x - w * 0.2, y + h + 1.45, z - d * 0.2);
}

export function addPreWarMidrise(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const col = pick(rng, [NYC_PALETTE.redBrick, NYC_PALETTE.warmSandstone, NYC_PALETTE.concrete, NYC_PALETTE.terracotta]);
  const h = 23 + Math.floor(rng() * 4) * 4.5;

  b.addBoxBottom(w + 0.15, 3.6, d + 0.15, NYC_PALETTE.darkConcrete, x, y, z, rotY);
  b.addBoxBottom(w, h - 3.6, d, col, x, y + 3.6, z, rotY);
  b.addBoxBottom(w + 0.85, 1.2, d + 0.85, NYC_PALETTE.steelLight, x, y + h, z, rotY);
  addWindowBands(b, w, d, y + 4.0, Math.floor((h - 4) / 3.8), 3.6, x, z, rotY, NYC_PALETTE.glassDark, 4, 3);
  b.addBoxBottom(4.4, 3.0, 4.4, NYC_PALETTE.concrete, x + 2.0, y + h + 1.2, z, rotY);
  if (rng() > 0.35) {
    addWaterTower(b, x - 3.2, y + h + 1.2, z - 2.0);
  }
}

export function addBrooklynWarehouse(
  b: NycGeoBuilder,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  rotY: number,
  seed: number
): void {
  const rng = rand(seed);
  const col = pick(rng, [NYC_PALETTE.redBrick, NYC_PALETTE.brownstone, NYC_PALETTE.concrete]);
  const h = 13 + Math.floor(rng() * 3) * 4.2;
  b.addBoxBottom(w, h, d, col, x, y, z, rotY);
  b.addBoxBottom(w + 0.7, 0.95, d + 0.7, NYC_PALETTE.darkConcrete, x, y + h, z, rotY);
  addWindowBands(b, w, d, y + 3.0, Math.floor((h - 3) / 3.6), 3.4, x, z, rotY, NYC_PALETTE.glassDark, 5, 3);
  if (rng() > 0.35) {
    addWaterTower(b, x + 2.2, y + h + 0.95, z - 1.5);
  }
  b.addBoxBottom(w * 0.34, 1.5, d * 0.25, NYC_PALETTE.steelLight, x - w * 0.16, y + h + 0.95, z + d * 0.12, rotY);
}
