import * as THREE from 'three';
import { PartCollector } from './geometryUtils';

/**
 * 9 Ultra-Detailed Monochrome Untextured Architectural Archetypes
 * modeled closely after the newly supplied building references:
 *  1. Sleek Armored Curved-Visor Futuristic Skyscraper (`images__30__0badfb62.jpeg`)
 *  2. Modernist Vertical-Pier Grid Apartment Tower (`images__27__663b30b1.jpeg`)
 *  3. 3-Story Cantilevered Open-Loggia Townhouse (`images__29__406af09e.jpeg`)
 *  4. Sci-Fi Helical-Coil & Portal Spire Mega-Tower (`images__32__467c7cd7.jpeg`)
 *  5. Organic Bio-Futuristic Sculpted Aperture Monolith (`images__31__f110589b.jpeg`)
 *  6. Perforated Mesh-Screen Modern Cube Building (`images__28__6f8a9a55.jpeg`)
 *  7. Sawtooth Deep-Loggia Terraced Highrise (`images__26__b235da05.jpeg`)
 *  8. Luxury 2-Story Cantilevered Flat-Roof Villa (`images__25__05163982.jpeg`)
 *  9. Classic Corner Renaissance Palazzo w/ Rusticated Arcade (`images__24__acca048c.jpeg`)
 * Plus rooftop solar panel rack helper (`download_5a3b2997.jpeg`).
 */

function localTransform(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number
): {
  box: (w: number, h: number, d: number, lx: number, ly: number, lz: number, shade?: number, extraRy?: number) => void;
  boxRot: (w: number, h: number, d: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade?: number) => void;
  cyl: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, shade?: number) => void;
  cylRot: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade?: number) => void;
  torus: (radius: number, tube: number, rSeg: number, tSeg: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade?: number, scaleY?: number) => void;
} {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const toW = (lx: number, lz: number): [number, number] => [cx + lx * cos + lz * sin, cz - lx * sin + lz * cos];

  return {
    box: (w, h, d, lx, ly, lz, shade = 0.94, extraRy = 0) => {
      const [wx, wz] = toW(lx, lz);
      c.addBoxBottom(w, h, d, wx, y + ly, wz, ry + extraRy, shade);
    },
    boxRot: (w, h, d, lx, ly, lz, rx, extraRy, rz, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      const g = new THREE.BoxGeometry(w, h, d);
      c.addGeometry(g, wx, y + ly, wz, rx, ry + extraRy, rz, 1, 1, 1, shade);
      g.dispose();
    },
    cyl: (rt, rb, h, segs, lx, ly, lz, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      c.addCylBottom(rt, rb, h, segs, wx, y + ly, wz, 0, ry, 0, shade);
    },
    cylRot: (rt, rb, h, segs, lx, ly, lz, rx, extraRy, rz, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      const g = new THREE.CylinderGeometry(rt, rb, h, segs);
      c.addGeometry(g, wx, y + ly, wz, rx, ry + extraRy, rz, 1, 1, 1, shade);
      g.dispose();
    },
    torus: (radius, tube, rSeg, tSeg, lx, ly, lz, rx, extraRy, rz, shade = 0.96, scaleY = 1) => {
      const [wx, wz] = toW(lx, lz);
      const g = new THREE.TorusGeometry(radius, tube, rSeg, tSeg);
      c.addGeometry(g, wx, y + ly, wz, rx, ry + extraRy, rz, 1, scaleY, 1, shade);
      g.dispose();
    },
  };
}

/** Optional rooftop solar array racks matching download_5a3b2997.jpeg */
export function addRooftopSolarArray(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  rows = 3,
  cols = 4
): void {
  const lt = localTransform(c, cx, y, cz, ry);
  for (let r = 0; r < rows; r++) {
    const lz = (r - (rows - 1) * 0.5) * 2.5;
    for (let col = 0; col < cols; col++) {
      const lx = (col - (cols - 1) * 0.5) * 2.1;
      lt.box(0.18, 0.55, 0.18, lx - 0.6, 0, lz, 0.54);
      lt.box(0.18, 0.55, 0.18, lx + 0.6, 0, lz, 0.54);
      lt.boxRot(1.85, 0.08, 1.35, lx, 0.58, lz, -0.34, 0, 0, 0.44);
      lt.boxRot(1.88, 0.04, 0.06, lx, 0.58, lz, -0.34, 0, 0, 0.72);
    }
  }
}

/** 1. Sleek Armored Curved-Visor Futuristic Skyscraper (`images__30__0badfb62.jpeg`) */
export function addSleekArmoredVisorSkyscraper(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 20,
  seed = 1
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const fh = 3.2;
  const totalH = floors * fh;
  const w = 15.6;
  const d = 13.8;

  // Heavy flared armored plinth podium with angled intake bays
  lt.box(w + 2.8, 4.2, d + 2.6, 0, 0, 0, 0.90);
  lt.boxRot(w + 1.4, 2.2, 5.2, 0, 3.6, d * 0.48, -0.45, 0, 0, 0.96);

  // Inner dark recessed curtain-wall core cylinder/box
  lt.cyl(w * 0.39, w * 0.41, totalH + 1.5, 24, 0, 3.2, 0, 0.46);
  for (let f = 1; f < floors; f++) {
    const fy = 3.2 + f * fh;
    lt.cyl(w * 0.405, w * 0.405, 0.24, 24, 0, fy, 0, 0.68);
  }

  // Sweeping white armor shell blades wrapping sides & diagonal belt collar
  for (const s of [-1, 1]) {
    lt.box(2.4, totalH * 0.92, d * 0.72, s * (w * 0.38), 2.4, -0.8, 0.98);
    lt.box(1.8, totalH * 0.78, d * 0.56, s * (w * 0.42), 5.6, 1.4, 0.94);
    // Horizontal armored chevron louver gills midway up tower
    for (let g = 0; g < 4; g++) {
      lt.box(w + 1.2, 0.55, 2.8, 0, totalH * 0.38 + g * 1.45, d * 0.36, 0.96);
    }
  }
  // Diagonal slanted armor crown visor cap
  lt.boxRot(w * 0.88, 4.6, d * 0.82, 0, totalH + 2.0, -0.6, 0.24, 0, 0, 1.00);
  // Twin asymmetric comms antenna spires
  lt.cyl(0.18, 0.52, 9.8, 8, -2.4, totalH + 3.4, -1.2, 0.76);
  lt.cyl(0.10, 0.26, 13.5, 8, 2.6, totalH + 3.8, -0.4, 0.82);
}

/** 2. Modernist Vertical-Pier Grid Apartment Tower (`images__27__663b30b1.jpeg`) */
export function addModernistGridPierTower(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 12,
  seed = 2
): void {
  const lt = localTransform(c, cx, y, cz, ry);
  const fh = 3.1;
  const totalH = floors * fh;
  const w = 18.2;
  const d = 14.4;

  // Ground colonnade retail base
  lt.box(w + 0.8, 4.2, d + 0.6, 0, 0, 0, 0.80);
  for (let bx = -2; bx <= 2; bx++) {
    lt.box(0.85, 4.2, 1.1, bx * 3.8, 0, d * 0.5 + 0.1, 0.88);
    lt.box(3.0, 3.3, 0.3, bx * 3.8 + 1.9, 0.2, d * 0.48, 0.42);
  }

  // Main stepped shaft (upper setback after 4th floor creates terrace deck!)
  const midH = Math.max(2, Math.floor(floors * 0.35)) * fh;
  lt.box(w, midH, d, 0, 4.2, 0, 0.90);
  lt.box(w - 2.6, totalH - midH, d - 1.2, -1.2, 4.2 + midH, -0.4, 0.92);

  // Projecting bold vertical structural piers across front & sides
  const pierXs = [-7.8, -4.6, -1.4, 1.8, 5.0, 8.2];
  for (let pi = 0; pi < pierXs.length; pi++) {
    const px = pierXs[pi];
    const hCap = px > 6.2 ? midH + 0.8 : totalH + 0.8;
    lt.box(0.68, hCap, 0.86, px, 4.2, d * 0.5 + 0.22, 0.98);
    lt.box(0.68, hCap, 0.86, px, 4.2, -d * 0.5 - 0.22, 0.96);
  }
  // Horizontal projecting grid spandrel bands + varied window mullion panels
  for (let f = 1; f <= floors; f++) {
    const fy = 4.2 + f * fh;
    const isLow = fy <= 4.2 + midH + 0.5;
    const bandW = isLow ? w + 0.8 : w - 1.8;
    const bandX = isLow ? 0 : -1.2;
    lt.box(bandW, 0.36, d + (isLow ? 0.9 : -0.4), bandX, fy - 0.18, isLow ? 0 : -0.4, 0.99);
    // Alternating deeply recessed window panels per bay
    for (let b = 0; b < 5; b++) {
      if (!isLow && b === 4) continue;
      const bx = (pierXs[b] + pierXs[b + 1]) * 0.5;
      const offsetShift = ((f + b + seed) % 3) * 0.45 - 0.45;
      lt.box(1.55, fh - 0.65, 0.42, bx + offsetShift, fy - fh + 0.28, d * 0.5 - (isLow ? 0.05 : 0.65), 0.40);
      lt.box(0.95, fh - 0.65, 0.42, bx - offsetShift * 0.6, fy - fh + 0.28, -d * 0.5 + (isLow ? 0.05 : 0.65), 0.42);
    }
  }
  // Terrace parapet & rooftop mechanical penthouse
  lt.box(3.0, 1.0, d - 0.4, 7.6, 4.2 + midH, 0, 0.96);
  lt.box(7.2, 2.8, 6.0, -3.2, 4.2 + totalH, -1.2, 0.86);
  addRooftopSolarArray(c, cx, y + 4.2 + totalH, cz, ry, 2, 3);
}

/** 3. Modern 3-Story Cantilevered Open-Loggia Townhouse (`images__29__406af09e.jpeg`) */
export function addCantileverTownhouse(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  seed = 3
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const w = 10.6;
  const d = 14.8;

  // Ground recessed carport / entry courtyard flanked by slender side wings
  lt.box(w, 0.24, d + 1.4, 0, 0, 0.6, 0.84);
  lt.box(1.0, 3.8, d, -w * 0.5 + 0.5, 0.2, 0, 0.96);
  lt.box(1.0, 3.8, d - 2.0, w * 0.5 - 0.5, 0.2, -1.0, 0.96);
  lt.box(w - 1.6, 3.8, d - 4.4, 0, 0.2, -2.0, 0.88);
  // Clerestory ribbon window + double pivot door inside carport
  lt.box(5.0, 0.72, 0.28, -1.2, 2.4, 2.15, 0.36);
  lt.box(2.1, 2.8, 0.26, 2.4, 0.2, 2.15, 0.62);

  // 2nd Floor cantilevered balcony slab + recessed full-height glass wall & rail
  lt.box(w + 0.4, 0.48, d + 1.8, 0, 3.8, 0.9, 0.98);
  lt.box(w - 0.8, 3.3, d - 3.0, 0, 4.25, -1.2, 0.92);
  lt.box(5.0, 2.75, 0.28, 1.8, 4.35, 3.25, 0.36);
  lt.box(2.4, 2.1, 0.28, -2.6, 4.95, 3.25, 0.38);
  // Planter box + horizontal guardrail on L2 terrace
  lt.box(3.4, 0.75, 1.1, -3.0, 4.25, 5.2, 0.76);
  lt.box(w - 0.4, 0.08, 0.08, 0, 5.15, 6.2, 0.52);
  for (let p = -4; p <= 4; p += 2) {
    lt.box(0.06, 0.9, 0.06, p * 1.1, 4.25, 6.2, 0.52);
  }

  // 3rd Floor dramatic floating frame box with deep slatted ceiling soffit!
  lt.box(w * 0.86, 0.52, d * 0.98, -0.7, 7.5, 1.2, 0.99);
  lt.box(w * 0.86, 0.54, d * 0.98, -0.7, 11.4, 1.2, 1.00);
  lt.box(0.62, 3.9, d * 0.98, -w * 0.5 + 0.3, 7.5, 1.2, 0.98);
  lt.box(0.62, 3.9, d * 0.98, w * 0.36 - 0.7, 7.5, 1.2, 0.98);
  // Slatted wood-profile ceiling soffit louvers inside open upper loggia
  for (let s = 0; s < 10; s++) {
    lt.box(0.18, 0.14, 4.6, -4.0 + s * 0.72, 11.2, 4.8, 0.68);
  }
  // Recessed glass wall + narrow vertical stair slot window
  lt.box(w * 0.80, 3.6, d * 0.58, -0.7, 7.8, -1.5, 0.90);
  lt.box(5.6, 2.95, 0.28, -0.8, 7.9, 2.55, 0.38);
  lt.box(1.1, 3.2, 0.28, 3.85, 7.8, 2.0, 0.38);
  lt.box(w * 0.76, 0.08, 0.08, -0.7, 8.95, 6.0, 0.50);
}

/** 4. Sci-Fi Helical-Coil & Portal Spire Mega-Tower (`images__32__467c7cd7.jpeg`) */
export function addSciFiCoilMegaTower(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 22,
  seed = 4
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const totalH = floors * 3.4;

  // Wide terraced sci-fi plinth deck
  lt.box(22.0, 3.6, 17.0, 0, 0, 0, 0.90);
  // Left portal monolith slab with nested oval oculi cutouts
  lt.box(8.8, totalH * 0.86, 8.2, -5.8, 3.4, 0, 0.96);
  lt.torus(2.6, 0.58, 10, 22, -5.8, totalH * 0.28, 4.05, 0, 0, 0, 0.74, 1.55);
  lt.cyl(2.2, 2.2, 1.0, 18, -5.8, totalH * 0.28, 3.85, 0.36);
  lt.torus(1.9, 0.48, 10, 20, -5.8, totalH * 0.68, 4.05, 0, 0, 0, 0.76, 1.15);
  lt.cyl(1.6, 1.6, 1.0, 16, -5.8, totalH * 0.68, 3.85, 0.36);

  // Right drum tower wrapped in an iconic continuous helical coil ramp!
  const drumH = totalH * 0.66;
  lt.cyl(4.4, 4.6, drumH, 24, 5.2, 3.4, 0.4, 0.90);
  const coilSegs = 96;
  const coilTurns = 5.5;
  for (let i = 0; i < coilSegs; i++) {
    const t = i / coilSegs;
    const ang = t * Math.PI * 2 * coilTurns;
    const cy = 5.2 + t * (drumH - 3.2);
    const rx = 5.2 + Math.cos(ang) * 5.25;
    const rz = 0.4 + Math.sin(ang) * 5.25;
    lt.boxRot(3.1, 0.88, 1.38, rx, cy, rz, 0, -ang + Math.PI * 0.5, 0, 0.36);
    lt.boxRot(3.2, 0.34, 1.62, rx, cy - 0.54, rz, 0, -ang + Math.PI * 0.5, 0, 1.00);
  }
  // Connecting skybridges & soaring central spire shaft
  lt.box(4.8, 1.8, 5.4, 0, totalH * 0.48, -1.8, 0.96);
  lt.box(3.4, totalH * 1.12, 3.4, 0.2, 3.4, -3.2, 0.88);
  lt.cyl(0.42, 0.92, 18.0, 10, 0.2, totalH * 1.12 + 2.8, -3.2, 0.94);
}

/** 5. Organic Bio-Futuristic Sculpted Aperture Monolith (`images__31__f110589b.jpeg`) */
export function addBioFuturisticSculptedTower(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 24,
  seed = 5
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const totalH = floors * 3.5;

  // Sweeping layered terraced podium base plates
  for (let p = 0; p < 3; p++) {
    const pw = 25.0 - p * 3.4;
    const pd = 19.0 - p * 2.4;
    lt.cyl(pw * 0.48, pw * 0.52, 1.6, 20, 0, p * 1.45, 0, 0.94 + p * 0.02);
    lt.box(pw * 0.9, 0.8, pd * 0.82, 0, p * 1.45, 0, 0.92);
  }

  // Sculpted hourglass outer blade frame silhouette (smoothly flared top & bottom)
  const tiers = 22;
  const sliceH = (totalH - 4.2) / tiers + 0.65;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const ty = 4.2 + t * (totalH - 4.2);
    const waist = 1.0 - Math.sin(t * Math.PI) * 0.24 + Math.pow(t, 2.2) * 0.16;
    const tw = 14.8 * waist;
    const td = 8.4 * waist;
    // Recessed dark glass core cylinder
    lt.cyl(tw * 0.36, tw * 0.36, sliceH, 20, 0, ty, -0.4, 0.36);
    // Flanking sinuous smooth white ribbon ribs framing front glazing
    lt.box(2.1, sliceH + 0.35, td * 0.78, -tw * 0.44, ty, -0.2, 0.98);
    lt.box(2.1, sliceH + 0.35, td * 0.78, tw * 0.44, ty, -0.2, 0.98);
    lt.box(tw * 0.84, 0.28, td * 0.74, 0, ty, -0.2, 0.88);
  }

  // Lower & Upper iconic concentric oval aperture portals pushed PROUD onto front face!
  lt.torus(3.2, 0.68, 12, 28, 0, totalH * 0.26, 4.9, 0, 0, 0, 1.00, 1.72);
  lt.torus(2.3, 0.46, 10, 24, 0, totalH * 0.26, 5.25, 0, 0, 0, 0.70, 1.65);
  lt.cylRot(2.1, 2.1, 0.9, 20, 0, totalH * 0.26, 4.45, Math.PI * 0.5, 0, 0, 0.26);

  // Flared overhanging observation brow balcony above mid-height
  lt.boxRot(16.6, 1.6, 7.2, 0, totalH * 0.66, 3.8, -0.22, 0, 0, 1.00);
  // Concentric crown vortex oculus rings clearly visible on upper facade!
  for (let r = 0; r < 3; r++) {
    lt.torus(2.9 + r * 1.15, 0.50, 10, 26, 0, totalH * 0.84, 4.6 + r * 0.25, 0.12, 0, 0, 0.94 + r * 0.03, 1.22);
  }
  lt.cylRot(2.4, 2.4, 0.9, 18, 0, totalH * 0.84, 4.1, Math.PI * 0.5, 0, 0, 0.24);
}

/** 6. Perforated Mesh-Screen Modern Cube Building (`images__28__6f8a9a55.jpeg`) */
export function addMeshScreenCubeBuilding(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 5,
  seed = 6
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const fh = 3.2;
  const w = 19.6;
  const d = 14.2;
  const upperH = (floors - 1) * fh;

  // Raised plinth & recessed ground glazed lobby
  lt.box(w + 1.0, 0.9, d + 1.0, 0, 0, 0, 0.94);
  lt.box(w - 2.4, fh, d - 2.2, 0, 0.9, 0, 0.44);
  for (let px = -2; px <= 2; px++) {
    lt.box(0.65, fh, 0.65, px * 4.2, 0.9, d * 0.44, 0.94);
    lt.box(0.65, fh, 0.65, px * 4.2, 0.9, -d * 0.44, 0.94);
  }

  // Main upper volume wrapped in crisp horizontal floor-slab shadow bands + vertical micro-ribs
  const y0 = 0.9 + fh;
  lt.box(w - 0.8, upperH, d - 0.8, 0, y0, 0, 0.62);
  for (let f = 0; f < floors; f++) {
    lt.box(w + 0.3, 0.28, d + 0.3, 0, y0 + f * fh, 0, 0.96);
  }
  // Fine vertical louvered screen ribs on front & rear faces (high architectural texture in monochrome!)
  const ribCount = 26;
  for (let r = 0; r < ribCount; r++) {
    const rx = -w * 0.49 + (r / (ribCount - 1)) * w * 0.98;
    lt.box(0.18, upperH + 0.1, 0.34, rx, y0, d * 0.5 + 0.08, 0.94);
    lt.box(0.18, upperH + 0.1, 0.34, rx, y0, -d * 0.5 - 0.08, 0.92);
  }
  // Recessed side loggia cutaway bay stairs/balconies (`images__28` left facade!)
  for (let f = 0; f < floors - 1; f++) {
    lt.box(1.8, 0.95, 3.6, -w * 0.5 + 0.1, y0 + f * fh + 0.28, 3.6, 0.96);
  }
}

/** 7. Deep-Loggia Sawtooth Terraced Highrise (`images__26__b235da05.jpeg`) */
export function addSawtoothLoggiaHighrise(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 16,
  seed = 7
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const fh = 3.1;
  const totalH = floors * fh;
  const w = 13.8;
  const d = 15.6;

  // Classic rusticated adjacent low annex podium
  lt.box(w + 7.0, 12.2, d - 1.2, 3.5, 0, -0.4, 0.88);
  for (let f = 0; f < 3; f++) {
    lt.box(w + 7.4, 0.32, d - 0.8, 3.5, 3.8 + f * 3.8, -0.4, 0.96);
  }

  // Main slender vertical tower shaft with dramatic angled sawtooth corner loggia bays
  lt.box(w, totalH, d, -2.0, 0, 0, 0.78);
  for (let f = 1; f < floors; f++) {
    const fy = f * fh;
    const stepShrink = f > floors - 4 ? (f - (floors - 4)) * 1.1 : 0;
    const curW = w - stepShrink;
    // Projecting slab ledges + diagonal fin ribs
    lt.box(curW + 0.9, 0.32, d + 0.9, -2.0, fy, 0, 0.96);
    lt.box(curW - 1.2, fh - 0.45, d - 1.6, -2.0, fy - fh + 0.32, 0, 0.40);
    // Corner triangular projecting balcony tooth bays
    for (const sz of [-1, 1]) {
      lt.boxRot(3.4, 0.92, 3.2, -2.0 + curW * 0.46, fy + 0.32, sz * (d * 0.34), 0, Math.PI * 0.25, 0, 0.98);
      lt.boxRot(3.4, 0.92, 3.2, -2.0 - curW * 0.46, fy + 0.32, sz * (d * 0.34), 0, Math.PI * 0.25, 0, 0.96);
    }
  }
  // Steeply raked diagonal architectural parapet crown
  lt.boxRot(w * 0.92, 3.2, d * 0.88, -2.0, totalH + 1.2, 0, 0.28, 0, 0, 0.98);
}

/** 8. Luxury 2-Story Cantilevered Flat-Roof Modern Villa (`images__25__05163982.jpeg`) */
export function addFlatRoofModernVilla(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  seed = 8
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const w = 15.6;
  const d = 12.6;

  // Raised pool terrace deck slab in front + stepping stones
  lt.box(w + 1.6, 0.42, d + 5.8, 0, 0, 2.2, 0.90);
  lt.box(7.8, 0.56, 4.4, -0.4, 0.2, 6.2, 0.96);
  lt.box(7.0, 0.46, 3.6, -0.4, 0.32, 6.2, 0.58); // recessed pool basin

  // Ground recessed living room wing & deep cantilevered floating dark fascia overhang
  lt.box(w - 2.2, 3.4, d - 3.6, 0.6, 0.4, -0.8, 0.90);
  lt.box(4.6, 2.8, 0.28, -2.4, 0.6, 3.65, 0.36);
  lt.box(w + 1.4, 0.48, d + 1.6, 0, 3.8, 0.8, 0.54);

  // 2nd Floor cantilevered box offset to right with wrap-around balcony rail & deep floating eave
  lt.box(w * 0.72, 3.3, d * 0.74, 1.4, 4.25, -0.9, 0.96);
  lt.box(7.8, 2.75, 0.28, 0.4, 4.4, 3.7, 0.36);
  lt.box(w * 0.80, 0.50, d * 0.88, 1.4, 7.55, 0.6, 0.52);
  // Crisp thin glass balcony guardrails across both tiers
  lt.box(w - 0.6, 0.08, 0.08, 0, 5.2, 6.6, 0.48);
  lt.box(w * 0.76, 0.08, 0.08, 1.4, 8.6, 5.8, 0.48);
  // Architectural exterior side stairs connecting ground terrace to upper deck
  for (let s = 0; s < 8; s++) {
    lt.box(1.6, 0.22, 0.52, -5.8, 0.5 + s * 0.42, 3.6 - s * 0.55, 0.86);
  }
}

/** 9. Classic Corner Renaissance Palazzo (`images__24__acca048c.jpeg`) */
export function addRenaissanceCornerPalazzo(
  c: PartCollector,
  cx: number,
  y: number,
  cz: number,
  ry: number,
  floors = 4,
  seed = 9
): void {
  void seed;
  const lt = localTransform(c, cx, y, cz, ry);
  const w = 16.4;
  const d = 14.4;
  const gH = 4.6;
  const fh = 3.6;
  const upperH = (floors - 1) * fh;

  // Rusticated stone base podium w/ recessed round-arched arcade openings on BOTH corner faces
  lt.box(w, gH, d, 0, 0, 0, 0.84);
  for (const sx of [-1, 1]) {
    for (let z = -1; z <= 1; z++) {
      lt.box(0.36, 3.0, 2.1, sx * (w * 0.5 + 0.04), 0.3, z * 4.1, 0.38);
      lt.cylRot(1.05, 1.05, 0.38, 12, sx * (w * 0.5 + 0.04), 3.3, z * 4.1, 0, 0, Math.PI * 0.5, 0.38);
    }
  }
  for (const sz of [-1, 1]) {
    for (let x = -1; x <= 1; x++) {
      lt.box(2.1, 3.0, 0.36, x * 4.6, 0.3, sz * (d * 0.5 + 0.04), 0.38);
      lt.cylRot(1.05, 1.05, 0.38, 12, x * 4.6, 3.3, sz * (d * 0.5 + 0.04), Math.PI * 0.5, 0, 0, 0.38);
    }
  }

  // Heavy piano-nobile belt course cornice
  lt.box(w + 0.9, 0.55, d + 0.9, 0, gH, 0, 0.98);
  // Main upper brick/stucco palazzo volume
  lt.box(w - 0.3, upperH, d - 0.3, 0, gH + 0.5, 0, 0.90);

  // Iconic alternating rusticated corner quoins at ALL 4 building corners!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const qCount = Math.floor(upperH / 0.72);
      for (let q = 0; q < qCount; q++) {
        const longX = q % 2 === 0;
        lt.box(longX ? 1.15 : 0.72, 0.56, longX ? 0.72 : 1.15, sx * (w * 0.5 - 0.25), gH + 0.65 + q * 0.72, sz * (d * 0.5 - 0.25), 0.98);
      }
    }
  }

  // Pedimented piano-nobile windows + wrought-iron Juliet balconies on upper floors
  for (let f = 0; f < floors - 1; f++) {
    const fy = gH + 0.8 + f * fh;
    for (const sz of [-1, 1]) {
      for (let b = -1; b <= 1; b++) {
        const bx = b * 4.6;
        lt.box(1.55, 2.25, 0.28, bx, fy + 0.3, sz * (d * 0.5 - 0.02), 0.36);
        lt.box(1.95, 0.26, 0.52, bx, fy + 2.65, sz * (d * 0.5 + 0.14), 0.98); // projecting lintel
        if (f === 0 || f === 1) {
          // Classical triangular pediment gable crown on lower two noble stories
          lt.boxRot(1.18, 0.20, 0.52, bx - 0.42, fy + 3.0, sz * (d * 0.5 + 0.14), 0, 0, 0.42, 0.99);
          lt.boxRot(1.18, 0.20, 0.52, bx + 0.42, fy + 3.0, sz * (d * 0.5 + 0.14), 0, 0, -0.42, 0.99);
        }
        if (b === 0 && sz === 1) {
          // Center projecting stone balcony w/ corbel brackets
          lt.box(2.8, 0.26, 1.15, bx, fy + 0.08, sz * (d * 0.5 + 0.55), 0.98);
          lt.box(2.8, 0.92, 0.12, bx, fy + 0.34, sz * (d * 0.5 + 1.06), 0.54);
        }
      }
    }
    for (const sx of [-1, 1]) {
      for (let b = -1; b <= 1; b++) {
        const bz = b * 4.1;
        lt.box(0.28, 2.25, 1.55, sx * (w * 0.5 - 0.02), fy + 0.3, bz, 0.36);
        lt.box(0.52, 0.26, 1.95, sx * (w * 0.5 + 0.14), fy + 2.65, bz, 0.98);
      }
    }
  }

  // Deep overhanging Renaissance dentil cornice & modillion brackets all around roof!
  const roofY = gH + 0.5 + upperH;
  lt.box(w + 1.8, 0.62, d + 1.8, 0, roofY, 0, 0.99);
  for (let i = -7; i <= 7; i++) {
    lt.box(0.32, 0.44, 0.62, i * 1.1, roofY - 0.42, d * 0.5 + 0.42, 0.94);
    lt.box(0.32, 0.44, 0.62, i * 1.1, roofY - 0.42, -d * 0.5 - 0.42, 0.94);
  }
  for (let i = -6; i <= 6; i++) {
    lt.box(0.62, 0.44, 0.32, w * 0.5 + 0.42, roofY - 0.42, i * 1.1, 0.94);
    lt.box(0.62, 0.44, 0.32, -w * 0.5 - 0.42, roofY - 0.42, i * 1.1, 0.94);
  }
}
