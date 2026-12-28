import * as THREE from 'three';
import { PartCollector } from './geometryUtils';

/**
 * 20 Brand-New Strictly Unique 1-of-1 Architectural Building Models
 * created faithfully from the newly attached reference images:
 *  - images__33__629678fd.jpeg (coastal downtown mid-rises, bayfront motel, wide ribbed condo, resort courtyard)
 *  - images__34__0a104ac6.jpeg (sweeping skyscraper skyline: stepped apex bank, sky-notch tower, twin slabs, sky-hole highrise, cylindrical bay tower, sail tower)
 *  - Screenshot_20261228-223148 / 223212 / 223220 (barrel-vault open-deck parking garage w/ helical ramp)
 *  - Screenshot_20261228-223308 (concrete-frame skyscraper under construction)
 *  - Screenshot_20261228-163712 (glass curtain-wall showroom w/ open rooftop pergola)
 *  - Screenshot_20261228-223053 (elevated stilt timber pavilion)
 *
 * Every visible mesh uses pure achromatic vertex-baked AO and shares the single neutral gray clay material.
 */

function localTx(c: PartCollector, cx: number, y: number, cz: number, ry: number) {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const toW = (lx: number, lz: number): [number, number] => [cx + lx * cos + lz * sin, cz - lx * sin + lz * cos];
  return {
    box: (w: number, h: number, d: number, lx: number, ly: number, lz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      c.addBoxBottom(w, h, d, wx, y + ly, wz, ry, shade);
    },
    boxRot: (w: number, h: number, d: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      const g = new THREE.BoxGeometry(w, h, d);
      const qBuilding = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
      const qLocal = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, extraRy, rz, 'YXZ'));
      const qFinal = qBuilding.multiply(qLocal);
      const mat = new THREE.Matrix4().compose(new THREE.Vector3(wx, y + ly, wz), qFinal, new THREE.Vector3(1, 1, 1));
      c.addGeometryMatrix(g, mat, shade);
      g.dispose();
    },
    cyl: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      c.addCylBottom(rt, rb, h, segs, wx, y + ly, wz, 0, ry, 0, shade);
    },
    cylRot: (rt: number, rb: number, h: number, segs: number, lx: number, ly: number, lz: number, rx: number, extraRy: number, rz: number, shade = 0.94) => {
      const [wx, wz] = toW(lx, lz);
      const g = new THREE.CylinderGeometry(rt, rb, h, segs);
      const qBuilding = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry);
      const qLocal = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, extraRy, rz, 'YXZ'));
      const qFinal = qBuilding.multiply(qLocal);
      const mat = new THREE.Matrix4().compose(new THREE.Vector3(wx, y + ly, wz), qFinal, new THREE.Vector3(1, 1, 1));
      c.addGeometryMatrix(g, mat, shade);
      g.dispose();
    },
    seg: (ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, h: number, shade = 0.92) => {
      const [awx, awz] = toW(ax, az);
      const [bwx, bwz] = toW(bx, bz);
      c.addSegmentBox(awx, y + ay, awz, bwx, y + by, bwz, w, h, shade);
    },
  };
}

/** 01. Split-Wing Glass Hotel Midrise (`images__33` center-left) */
export function addU01CurtainWingHotel(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Low podium terrace base
  lt.box(24.0, 4.2, 18.0, 0, 0, 0, 0.86);
  lt.box(24.6, 0.45, 18.6, 0, 4.2, 0, 0.98);
  // Left glazed wing with cantilevered floor fins
  const floors = 9;
  const fh = 3.1;
  lt.box(10.8, floors * fh, 14.2, -5.8, 4.6, 0.6, 0.42);
  for (let f = 0; f <= floors; f++) {
    lt.box(12.2, 0.34, 15.6, -5.8, 4.6 + f * fh, 0.8, 0.98);
  }
  for (let m = -2; m <= 2; m++) {
    lt.box(0.28, floors * fh, 0.45, -5.8 + m * 2.4, 4.6, 8.2, 0.94);
    lt.box(0.28, floors * fh, 0.45, -5.8 + m * 2.4, 4.6, -6.6, 0.92);
  }
  // Right recessed white monolithic wing with narrow vertical window slots
  lt.box(9.8, (floors - 1) * fh, 13.0, 5.8, 4.6, -0.6, 0.95);
  for (let f = 0; f < floors - 1; f++) {
    for (let bx = -1; bx <= 1; bx++) {
      lt.box(1.4, 1.95, 0.32, 5.8 + bx * 2.8, 5.2 + f * fh, 5.95, 0.34);
      lt.box(1.4, 1.95, 0.32, 5.8 + bx * 2.8, 5.2 + f * fh, -7.15, 0.34);
    }
  }
  // Dark overhanging rooftop pergola crown on left wing
  lt.box(12.8, 0.9, 16.0, -5.8, 4.6 + floors * fh + 0.34, 0.8, 0.50);
  lt.box(6.4, 3.2, 6.2, 4.6, 4.6 + (floors - 1) * fh, -1.0, 0.84);
}

/** 02. Bright White Recessed-Groove Apartment Slab (`images__33` center) */
export function addU02WhiteRecessedApt(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 18.8;
  const d = 13.2;
  const floors = 8;
  const fh = 3.2;
  lt.box(w, 3.8, d, 0, 0, 0, 0.88);
  lt.box(w, floors * fh, d, 0, 3.8, 0, 0.98);
  for (let f = 0; f < floors; f++) {
    const fy = 3.8 + f * fh;
    lt.box(w + 0.4, 0.24, d + 0.4, 0, fy, 0, 1.02);
    for (let b = -3; b <= 3; b++) {
      lt.box(1.45, 2.05, 0.34, b * 2.4, fy + 0.58, d * 0.5 + 0.02, 0.34);
      lt.box(1.45, 2.05, 0.34, b * 2.4, fy + 0.58, -d * 0.5 - 0.02, 0.34);
    }
    for (let sz = -1; sz <= 1; sz++) {
      lt.box(0.34, 2.05, 2.1, -w * 0.5 - 0.02, fy + 0.58, sz * 3.8, 0.36);
      lt.box(0.34, 2.05, 2.1, w * 0.5 + 0.02, fy + 0.58, sz * 3.8, 0.36);
    }
  }
  // Recessed penthouse mechanical enclosure
  lt.box(w + 0.6, 0.95, d + 0.6, 0, 3.8 + floors * fh, 0, 1.00);
  lt.box(8.8, 3.2, 6.8, -1.8, 3.8 + floors * fh + 0.8, 0, 0.86);
  lt.box(4.2, 2.2, 4.4, 5.2, 3.8 + floors * fh + 0.8, -1.4, 0.78);
}

/** 03. Long Sweeping Bayfront Motel w/ Projecting Stair Fin (`images__33` foreground right) */
export function addU03CurvedBayfrontMotel(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Rounded terrace promenade plinth deck
  lt.box(28.0, 1.4, 15.6, 0, 0, 0, 0.92);
  lt.cyl(7.8, 8.0, 1.4, 20, 14.0, 0, 0, 0.92);
  // Long 4-story gallery bar
  const w = 27.2;
  const d = 11.4;
  const fh = 3.2;
  lt.box(w, 4 * fh, d, -1.2, 1.4, 0, 0.96);
  for (let f = 1; f <= 4; f++) {
    const fy = 1.4 + f * fh;
    lt.box(w + 1.2, 0.32, d + 2.4, -1.2, fy, 0.6, 1.00);
    if (f < 4) {
      // Deep gallery corridor shadows + balustrade rail
      lt.box(w - 1.2, fh - 0.6, 0.28, -1.2, fy + 0.3, d * 0.5 + 0.05, 0.36);
      lt.box(w + 0.8, 0.92, 0.14, -1.2, fy + 0.32, d * 0.5 + 1.65, 0.86);
      for (let bx = -5; bx <= 5; bx++) {
        lt.box(0.24, fh - 0.3, 1.5, -1.2 + bx * 2.4, fy + 0.3, d * 0.5 + 0.8, 0.94);
      }
    }
  }
  // Iconic projecting vertical stair/signage blade tower on right corner
  lt.box(4.4, 16.6, 6.2, 11.8, 1.4, 2.2, 0.98);
  lt.box(1.8, 14.4, 0.32, 11.8, 2.4, 5.35, 0.44);
  // Angled exterior stair ribbon
  lt.seg(8.2, 1.8, 5.6, 11.4, 9.8, 5.6, 1.2, 0.45, 0.94);
  lt.seg(11.4, 9.8, 5.6, 15.2, 1.8, 5.6, 1.2, 0.45, 0.90);
  // Rooftop louver skylight row
  for (let i = -4; i <= 4; i++) {
    lt.boxRot(2.0, 0.18, 2.8, -1.2 + i * 2.5, 1.4 + 4 * fh + 0.9, -0.6, -0.35, 0, 0, 0.52);
  }
}

/** 04. Arched Courtyard Resort Block (`images__33` far right midrise) */
export function addU04ArchedCourtyardResort(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 22.0;
  const d = 17.6;
  const floors = 5;
  const fh = 3.2;
  // U-shaped mass enclosing sunny rear terrace courtyard
  lt.box(w, floors * fh, 5.4, 0, 0, d * 0.5 - 2.7, 0.96);
  lt.box(5.6, floors * fh, d - 5.4, -w * 0.5 + 2.8, 0, -2.7, 0.94);
  lt.box(5.6, floors * fh, d - 5.4, w * 0.5 - 2.8, 0, -2.7, 0.94);
  // Recessed ground arcade openings along front facade
  for (let b = -3; b <= 3; b++) {
    lt.box(1.9, 2.8, 0.42, b * 2.8, 0.2, d * 0.5 + 0.02, 0.34);
    lt.cylRot(0.95, 0.95, 0.42, 10, b * 2.8, 3.0, d * 0.5 + 0.02, Math.PI * 0.5, 0, 0, 0.34);
  }
  // Upper window grid + heavy parapet cornice
  for (let f = 1; f < floors; f++) {
    const fy = f * fh;
    lt.box(w + 0.5, 0.26, 6.0, 0, fy, d * 0.5 - 2.7, 1.00);
    for (let b = -3; b <= 3; b++) {
      lt.box(1.5, 1.85, 0.32, b * 2.8, fy + 0.65, d * 0.5 + 0.05, 0.38);
    }
    for (let sz = -2; sz <= 2; sz++) {
      lt.box(0.32, 1.85, 1.6, -w * 0.5 - 0.04, fy + 0.65, sz * 3.0, 0.38);
      lt.box(0.32, 1.85, 1.6, w * 0.5 + 0.04, fy + 0.65, sz * 3.0, 0.38);
    }
  }
  lt.box(6.4, 3.8, 6.2, w * 0.5 - 3.2, floors * fh, d * 0.5 - 3.1, 0.92);
}

/** 05. Massive Wide Ribbed Beachfront Condo Slab (`images__33` upper right hero!) */
export function addU05WideRibbedCondo(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 31.0;
  const d = 14.8;
  const floors = 15;
  const fh = 3.1;
  const totalH = floors * fh;
  lt.box(w + 1.4, 4.4, d + 1.2, 0, 0, 0, 0.88);
  lt.box(w, totalH, d - 1.2, 0, 4.4, 0, 0.86);
  // Twin protruding central elevator shaft blades rising above roofline
  lt.box(5.4, totalH + 5.6, d + 1.6, 0, 4.4, 0.4, 0.98);
  lt.box(2.2, totalH + 3.2, 0.45, 0, 5.2, d * 0.5 + 1.1, 0.42);
  // Dense projecting horizontal balcony ribbons on BOTH flanks
  for (let f = 1; f <= floors; f++) {
    const fy = 4.4 + f * fh;
    lt.box(w + 0.8, 0.28, d + 0.6, 0, fy, 0, 1.00);
    if (f < floors) {
      for (let bx = -5; bx <= 5; bx++) {
        if (Math.abs(bx) < 1.2) continue;
        lt.box(2.1, fh - 0.58, 0.34, bx * 2.75, fy + 0.28, d * 0.5 - 0.45, 0.36);
        lt.box(2.1, fh - 0.58, 0.34, bx * 2.75, fy + 0.28, -d * 0.5 + 0.45, 0.38);
      }
    }
  }
  // Vertical shear fins dividing bays crisply
  for (let vx = -5; vx <= 5; vx += 2) {
    lt.box(0.45, totalH, d + 0.9, vx * 2.9, 4.4, 0, 0.96);
  }
  // Twin end rooftop penthouse bulkheads
  lt.box(6.4, 3.8, 7.6, -11.2, 4.4 + totalH, 0, 0.92);
  lt.box(6.4, 3.8, 7.6, 11.2, 4.4 + totalH, 0, 0.92);
}

/** 06. Low Horizontal Louvered Civic Depot (`images__33` left foreground) */
export function addU06LowLouveredDepot(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 24.4;
  const d = 15.6;
  lt.box(w, 5.2, d, 0, 0, 0, 0.90);
  lt.box(w + 1.8, 0.65, d + 1.8, 0, 5.2, 0, 1.00);
  // Upper floating louvered gallery box
  lt.box(w - 1.6, 5.8, d - 1.8, 0, 5.85, 0, 0.44);
  lt.box(w - 0.4, 0.55, d - 0.6, 0, 11.65, 0, 1.00);
  for (let i = -14; i <= 14; i++) {
    lt.box(0.20, 5.8, 0.55, i * 0.78, 5.85, d * 0.5 - 0.72, 0.96);
    lt.box(0.20, 5.8, 0.55, i * 0.78, 5.85, -d * 0.5 + 0.72, 0.94);
  }
  // Cantilevered entry canopy
  lt.box(9.6, 0.48, 4.4, -4.0, 4.4, d * 0.5 + 2.0, 0.98);
  lt.box(0.42, 4.4, 0.42, -8.2, 0, d * 0.5 + 3.6, 0.84);
  lt.box(0.42, 4.4, 0.42, 0.2, 0, d * 0.5 + 3.6, 0.84);
}

/** 07. L-Plan Stepped Terrace Urban Midrise (`images__33` midground) */
export function addU07TerraceStepMidrise(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const fh = 3.2;
  // Ground storefront base
  lt.box(22.0, 4.0, 16.0, 0, 0, 0, 0.82);
  lt.box(16.0, 3.0, 0.34, 0, 0.2, 7.95, 0.34);
  // Stepped mid tiers creating dramatic roof terraces
  lt.box(21.6, 3 * fh, 15.2, 0, 4.0, -0.2, 0.94);
  lt.box(14.8, 3 * fh, 12.2, -3.2, 4.0 + 3 * fh, -1.4, 0.98);
  for (let f = 0; f < 6; f++) {
    const fy = 4.0 + f * fh;
    const isTop = f >= 3;
    const bw = isTop ? 15.2 : 22.0;
    const bx = isTop ? -3.2 : 0;
    const bz = isTop ? 4.8 : 7.5;
    lt.box(bw, 0.28, 0.65, bx, fy + fh - 0.14, bz, 1.00);
    const cols = isTop ? 4 : 6;
    for (let k = 0; k < cols; k++) {
      const wx = bx - (bw - 3.6) * 0.5 + (k / (cols - 1)) * (bw - 3.6);
      lt.box(1.55, 1.9, 0.28, wx, fy + 0.65, bz - 0.15, 0.36);
    }
  }
  lt.box(7.2, 0.95, 0.22, 7.0, 4.0 + 3 * fh, 7.2, 0.66); // Terrace railing
}

/** 08. Slender Twin-Balcony Corner Condo Tower (`images__33` background left) */
export function addU08TwinBalconyTower(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 15.6;
  const d = 14.8;
  const floors = 14;
  const fh = 3.1;
  const h = floors * fh;
  lt.box(w + 1.0, 4.2, d + 1.0, 0, 0, 0, 0.88);
  lt.box(w, h, d, 0, 4.2, 0, 0.94);
  // Central vertical shear spine splitting symmetric balcony stacks
  lt.box(2.2, h + 2.8, d + 1.2, 0, 4.2, 0, 1.00);
  for (let f = 0; f <= floors; f++) {
    const fy = 4.2 + f * fh;
    lt.box(w + 1.4, 0.28, d + 1.4, 0, fy, 0, 0.98);
    if (f < floors) {
      for (const s of [-1, 1]) {
        lt.box(4.8, fh - 0.58, 0.36, s * 4.5, fy + 0.28, d * 0.5 + 0.02, 0.38);
        lt.box(4.8, fh - 0.58, 0.36, s * 4.5, fy + 0.28, -d * 0.5 - 0.02, 0.38);
        lt.box(5.0, 0.9, 0.14, s * 4.5, fy + 0.28, d * 0.5 + 0.62, 0.82);
      }
    }
  }
  lt.box(9.0, 3.2, 8.2, 0, 4.2 + h, 0, 0.86);
}

/** 09. Iconic Stepped-Apex Financial Skyscraper (`images__34` left-center pinnacle!) */
export function addU09SteppedApexBank(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const tiers: Array<[number, number, number, number]> = [
    [22.0, 20.0, 38.0, 0],
    [17.6, 16.4, 28.0, 38.0],
    [13.4, 12.6, 20.0, 66.0],
    [9.2, 8.8, 12.0, 86.0],
  ];
  for (const [tw, td, th, by] of tiers) {
    lt.box(tw, th, td, 0, by, 0, 0.92);
    // Vertical Art-Deco fluted limestone pilasters
    const count = Math.max(3, Math.floor(tw / 3.4));
    for (let i = 0; i < count; i++) {
      const px = -tw * 0.44 + (i / (count - 1)) * tw * 0.88;
      lt.box(0.55, th, 0.55, px, by, td * 0.5 + 0.06, 0.99);
      lt.box(0.55, th, 0.55, px, by, -td * 0.5 - 0.06, 0.97);
    }
    // Deep horizontal spandrel shadow grooves
    const bands = Math.floor(th / 3.6);
    for (let b = 1; b < bands; b++) {
      lt.box(tw + 0.35, 0.34, td + 0.35, 0, by + b * 3.6, 0, 0.42);
    }
    lt.box(tw + 0.7, 0.75, td + 0.7, 0, by + th, 0, 1.00);
  }
  // Tapered stepped beacon crown spire
  lt.cyl(0.28, 1.85, 22.0, 8, 0, 98.0, 0, 0.98);
}

/** 10. Chamfered Glass Tower w/ Sky-Portal Notch (`images__34` center hero!) */
export function addU10CutoutCornerTower(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 17.0;
  const d = 15.6;
  const h = 84.0;
  lt.box(w + 2.0, 7.0, d + 2.0, 0, 0, 0, 0.86);
  // Lower solid shaft
  lt.box(w, 42.0, d, 0, 7.0, 0, 0.52);
  // Dramatic asymmetrical sky-notch portal cutout above y=49!
  lt.box(w * 0.56, 16.0, d, -w * 0.22, 49.0, 0, 0.54);
  lt.box(2.2, 16.0, 2.2, w * 0.42, 49.0, d * 0.4, 0.98);
  lt.box(2.2, 16.0, 2.2, w * 0.42, 49.0, -d * 0.4, 0.98);
  // Upper full-width crown cantilevering back across sky notch!
  lt.box(w, h - 65.0, d, 0, 65.0, 0, 0.56);
  for (let fy = 7; fy <= h; fy += 3.4) {
    if (fy > 49 && fy < 65) {
      lt.box(w * 0.58 + 0.4, 0.28, d + 0.4, -w * 0.22, fy, 0, 0.98);
    } else {
      lt.box(w + 0.5, 0.28, d + 0.5, 0, fy, 0, 0.98);
    }
  }
  // Stepped double crown roof frame
  lt.box(w * 0.72, 4.8, d * 0.68, 0, h, 0, 0.96);
  lt.box(w + 0.6, 0.7, d + 0.6, 0, h + 4.8, 0, 1.00);
}

/** 11. Twin Slender Residential Slabs Linked by Skybridges (`images__34` center-right!) */
export function addU11TwinSlabHighrise(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  lt.box(26.0, 6.2, 18.0, 0, 0, 0, 0.88);
  const specs: Array<[number, number]> = [
    [-7.4, 88.0],
    [7.4, 72.0],
  ];
  for (const [tx, th] of specs) {
    lt.box(9.8, th, 13.6, tx, 6.2, 0, 0.48);
    for (let fy = 6.2; fy <= 6.2 + th; fy += 3.3) {
      lt.box(10.8, 0.30, 14.8, tx, fy, 0, 0.98);
    }
    for (const sz of [-1, 1]) {
      lt.box(0.55, th + 1.8, 1.2, tx - 4.9, 6.2, sz * 6.8, 1.00);
      lt.box(0.55, th + 1.8, 1.2, tx + 4.9, 6.2, sz * 6.8, 1.00);
    }
    lt.box(6.4, 3.6, 8.2, tx, 6.2 + th, 0, 0.92);
  }
  // Dramatic paired glass skybridges linking the twin towers!
  for (const by of [32.0, 56.0]) {
    lt.box(5.4, 3.6, 5.8, 0, by, 0, 0.46);
    lt.box(5.6, 0.45, 6.2, 0, by, 0, 1.00);
    lt.box(5.6, 0.45, 6.2, 0, by + 3.4, 0, 1.00);
  }
}

/** 12. Huge Open-Matrix Coastal Grid Skyscraper w/ Rectangular Sky-Hole (`images__34` hero right!) */
export function addU12CoastalGridHighrise(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 24.4;
  const d = 17.6;
  const h = 92.0;
  // Lower base before rectangular breeze-way sky cutout
  lt.box(w, 22.0, d, 0, 0, 0, 0.46);
  // Left & Right solid legs framing iconic rectangular sky-hole cutout!
  lt.box(w * 0.36, 12.0, d, -w * 0.32, 22.0, 0, 0.46);
  lt.box(w * 0.36, 12.0, d, w * 0.32, 22.0, 0, 0.46);
  // Massive main tower slab above sky-hole
  lt.box(w, h - 34.0, d, 0, 34.0, 0, 0.46);
  // Crisp dense horizontal balcony slabs + vertical white structural mullions
  for (let fy = 3.2; fy <= h; fy += 3.1) {
    if (fy > 22.0 && fy < 34.0) {
      lt.box(w * 0.38, 0.30, d + 0.8, -w * 0.32, fy, 0, 0.99);
      lt.box(w * 0.38, 0.30, d + 0.8, w * 0.32, fy, 0, 0.99);
    } else {
      lt.box(w + 0.8, 0.30, d + 0.8, 0, fy, 0, 0.99);
    }
  }
  for (let mx = -4; mx <= 4; mx++) {
    const px = mx * 2.7;
    if (Math.abs(px) < 3.6) {
      lt.box(0.38, 22.0, 0.55, px, 0, d * 0.5 + 0.25, 0.96);
      lt.box(0.38, h - 34.0, 0.55, px, 34.0, d * 0.5 + 0.25, 0.96);
      lt.box(0.38, h - 34.0, 0.55, px, 34.0, -d * 0.5 - 0.25, 0.94);
    } else {
      lt.box(0.42, h, 0.55, px, 0, d * 0.5 + 0.25, 0.96);
      lt.box(0.42, h, 0.55, px, 0, -d * 0.5 - 0.25, 0.94);
    }
  }
  lt.box(w + 0.9, 1.1, d + 0.9, 0, h, 0, 1.00);
  lt.box(10.0, 3.6, 8.8, -3.5, h + 1.0, 0, 0.88);
}

/** 13. Tall Cylindrical Bayfront Tower (`images__34` far right mid-tower!) */
export function addU13CylindricalBayTower(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const h = 68.0;
  lt.cyl(10.4, 10.8, 5.2, 28, 0, 0, 0, 0.90);
  lt.cyl(7.6, 7.8, h, 28, 0, 5.2, 0, 0.44);
  for (let fy = 5.2; fy <= 5.2 + h; fy += 3.2) {
    lt.cyl(8.45, 8.45, 0.36, 28, 0, fy, 0, 0.99);
  }
  // 8 vertical structural ribs accenting cylinder curvature
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    lt.boxRot(0.48, h, 0.72, Math.cos(a) * 8.1, 5.2, Math.sin(a) * 8.1, 0, -a, 0, 0.96);
  }
  lt.cyl(5.8, 6.2, 4.2, 24, 0, 5.2 + h, 0, 0.92);
  lt.cyl(2.2, 5.2, 2.8, 20, 0, 5.2 + h + 4.2, 0, 0.98);
}

/** 14. Minimalist Pinstriped Rectangular Monolith (`images__34` background left) */
export function addU14FlatCrownMonolith(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 15.8;
  const d = 14.2;
  const h = 76.0;
  lt.box(w + 1.4, 6.0, d + 1.4, 0, 0, 0, 0.88);
  lt.box(w, h, d, 0, 6.0, 0, 0.96);
  // Crisp deep vertical recessed curtain-wall pinstripes on ALL 4 sides
  for (let i = -3; i <= 3; i++) {
    lt.box(0.88, h - 2.0, 0.38, i * 2.0, 6.8, d * 0.5 + 0.04, 0.34);
    lt.box(0.88, h - 2.0, 0.38, i * 2.0, 6.8, -d * 0.5 - 0.04, 0.34);
    lt.box(0.38, h - 2.0, 0.88, -w * 0.5 - 0.04, 6.8, i * 1.8, 0.36);
    lt.box(0.38, h - 2.0, 0.88, w * 0.5 + 0.04, 6.8, i * 1.8, 0.36);
  }
  lt.box(w + 1.2, 1.4, d + 1.2, 0, 6.0 + h, 0, 1.00);
}

/** 15. Graceful Slanted Coastal Sail Skyscraper (`images__34` left-mid!) */
export function addU15SlantedSailTower(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const tiers = 20;
  const th = 3.6;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const ty = i * th;
    const tw = 16.5 - t * 5.2;
    const td = 13.8 - t * 2.4;
    const shiftX = Math.sin(t * Math.PI * 0.65) * 2.2;
    lt.box(tw, th - 0.35, td, shiftX, ty, 0, 0.44 + t * 0.06);
    lt.box(tw + 0.7, 0.34, td + 0.7, shiftX, ty + th - 0.35, 0, 0.99);
  }
  lt.boxRot(12.2, 3.8, 12.2, 1.9, tiers * th, 0, 0, 0, -0.22, 1.00);
}

/** 16. Twin Stepped Commercial Plaza Towers (`images__34` far-left!) */
export function addU16TwinTowerPlaza(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  // Wide multi-story retail colonnade podium
  lt.box(29.0, 9.2, 19.0, 0, 0, 0, 0.92);
  for (let i = -5; i <= 5; i++) {
    lt.box(0.8, 9.2, 0.9, i * 2.6, 0, 9.7, 1.00);
  }
  lt.box(29.6, 0.6, 19.6, 0, 9.2, 0, 0.98);
  // Asymmetric twin highrise towers atop plaza
  const towers: Array<[number, number, number, number]> = [
    [-7.6, 56.0, 11.2, 12.8],
    [7.8, 42.0, 11.0, 12.2],
  ];
  for (const [tx, th, tw, td] of towers) {
    lt.box(tw, th, td, tx, 9.8, -0.8, 0.88);
    for (let fy = 9.8; fy <= 9.8 + th; fy += 3.4) {
      lt.box(tw + 0.6, 0.36, td + 0.6, tx, fy, -0.8, 0.42);
    }
    lt.box(tw + 0.5, 1.1, td + 0.5, tx, 9.8 + th, -0.8, 1.00);
  }
}

/** 17. Monumental Barrel-Vaulted Open-Deck Parking Garage w/ Corner Helical Ramp (`Screenshot_223148/223212/223220`) */
export function addU17BarrelVaultCarpark(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 34.0;
  const d = 19.6;
  const levels = 6;
  const lh = 3.2;
  // Open concrete floor decks + crisp low bumper parapets
  for (let l = 0; l <= levels; l++) {
    const ly = l * lh;
    lt.box(w, 0.42, d, 0, ly, 0, 0.92);
    if (l < levels) {
      // Concrete barrier parapet walls wrapping front & rear open decks
      lt.box(w, 1.05, 0.32, 0, ly + 0.42, d * 0.5 - 0.16, 0.98);
      lt.box(w, 1.05, 0.32, 0, ly + 0.42, -d * 0.5 + 0.16, 0.96);
    }
  }
  // Open structural columns grid (completely see-through architectural parking garage!)
  for (let ix = -4; ix <= 4; ix++) {
    const px = ix * 4.0;
    for (const pz of [-d * 0.48, -d * 0.16, d * 0.16, d * 0.48]) {
      lt.box(0.62, levels * lh + 0.4, 0.62, px, 0, pz, 0.88);
    }
  }
  // Iconic cylindrical open-stack corner helical ramp drum (`223148` left foreground!)
  const rx = -w * 0.5 - 2.6;
  const rz = d * 0.25;
  for (let l = 0; l < levels; l++) {
    lt.cyl(5.2, 5.2, 0.36, 18, rx, l * lh + 0.8, rz, 0.96);
    lt.cyl(5.25, 5.25, 0.85, 18, rx, l * lh + 1.15, rz, 0.82);
  }
  // Helical center pier column
  lt.cyl(1.4, 1.4, levels * lh + 1.2, 12, rx, 0, rz, 0.72);
  // Sweeping curved barrel-vaulted glass skylight roof arcade along center ridge (exact arch chords!)
  const roofY = levels * lh + 0.42;
  const archSegs = 12;
  for (let s = 0; s < archSegs; s++) {
    const a0 = (s / archSegs) * Math.PI;
    const a1 = ((s + 1) / archSegs) * Math.PI;
    const z0 = Math.cos(a0) * 5.1;
    const y0 = roofY + Math.sin(a0) * 3.4;
    const z1 = Math.cos(a1) * 5.1;
    const y1 = roofY + Math.sin(a1) * 3.4;
    const mz = (z0 + z1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const chord = Math.hypot(z1 - z0, y1 - y0) + 0.08;
    const rxAngle = Math.atan2(-(y1 - y0), z1 - z0);
    lt.boxRot(w - 2.4, 0.16, chord, 0, my, mz, rxAngle, 0, 0, 0.52);
  }
  // Arched structural vault ribs cleanly spanning over the glass skylight
  for (let r = -4; r <= 4; r++) {
    const rxPos = r * 3.85;
    for (let s = 0; s < archSegs; s++) {
      const a0 = (s / archSegs) * Math.PI;
      const a1 = ((s + 1) / archSegs) * Math.PI;
      const z0 = Math.cos(a0) * 5.28;
      const y0 = roofY + Math.sin(a0) * 3.55;
      const z1 = Math.cos(a1) * 5.28;
      const y1 = roofY + Math.sin(a1) * 3.55;
      lt.seg(rxPos, y0, z0, rxPos, y1, z1, 0.36, 0.42, 0.98);
    }
  }
}

/** 18. Open Concrete-Frame Skyscraper Under Construction (`Screenshot_20261228-223308`) */
export function addU18ConstructionSkeleton(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const floors = 11;
  const fh = 3.4;
  // Solid lower annex podium deck
  lt.box(16.0, 7.6, 18.0, 10.0, 0, 2.0, 0.94);
  lt.box(16.6, 0.5, 18.6, 10.0, 7.6, 2.0, 1.00);
  // Exposed shear-wall elevator core tower on left flank
  lt.box(6.4, floors * fh + 3.2, 11.2, -9.8, 0, 0, 0.88);
  // Completely open raw poured-concrete column & slab construction skeleton!
  for (let f = 0; f <= floors; f++) {
    const fy = f * fh;
    const slabW = f > floors - 2 ? 18.0 : 22.8;
    const slabX = f > floors - 2 ? -2.0 : 0.4;
    lt.box(slabW, 0.38, 15.6, slabX, fy, 0, 0.98);
    // Partial safety guardrail framing on mid floors
    if (f === 4 || f === 5 || f === floors - 1) {
      lt.box(slabW, 0.9, 0.14, slabX, fy + 0.38, 7.75, 0.68);
      lt.box(slabW, 0.9, 0.14, slabX, fy + 0.38, -7.75, 0.68);
    }
  }
  // Exposed structural concrete column grid rising straight up through open slabs
  for (let cxIdx = -2; cxIdx <= 2; cxIdx++) {
    for (let czIdx = -1; czIdx <= 1; czIdx++) {
      const colH = cxIdx > 1 ? (floors - 1) * fh : floors * fh;
      lt.box(0.72, colH, 0.72, cxIdx * 4.8 + 0.4, 0, czIdx * 6.4, 0.92);
    }
  }
  // Rooftop partial mechanical steel frame
  lt.box(7.8, 2.8, 7.2, -4.2, floors * fh + 0.4, -1.2, 0.82);
}

/** 19. Sleek Corner Glass Curtain-Wall Showroom w/ Rooftop Pergola (`Screenshot_20261228-163712`) */
export function addU19GlassPergolaShowroom(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const w = 24.4;
  const d = 15.6;
  // Solid brick-tone end service cores framing double-height glass hall
  lt.box(3.8, 12.2, d, -w * 0.5 + 1.9, 0, 0, 0.88);
  lt.box(3.8, 12.2, d, w * 0.5 - 1.9, 0, 0, 0.88);
  // Double-height recessed curtain-wall glazing box
  lt.box(w - 7.6, 10.6, d - 1.2, 0, 0, 0, 0.34);
  // Crisp projecting solid mid-level spandrel fascia band wrapping corner
  lt.box(w + 0.6, 1.55, d + 0.6, 0, 4.8, 0, 0.98);
  // Fine vertical window mullions across ground & upper gallery levels
  for (let i = -5; i <= 5; i++) {
    lt.box(0.18, 10.6, 0.32, i * 1.55, 0, d * 0.5 - 0.5, 0.90);
    lt.box(0.18, 10.6, 0.32, i * 1.55, 0, -d * 0.5 + 0.5, 0.90);
  }
  // Dramatic tall open steel rooftop pergola trellis beams (`163712` signature roof!)
  for (let p = -6; p <= 6; p++) {
    const px = p * 1.65;
    lt.box(0.24, 3.2, 0.24, px, 10.6, d * 0.5 - 1.2, 0.52);
    lt.box(0.24, 3.2, 0.24, px, 10.6, -d * 0.5 + 1.2, 0.52);
    lt.box(0.24, 0.28, d - 1.4, px, 13.8, 0, 0.48);
  }
  lt.box(w - 4.0, 0.24, 0.24, 0, 13.8, d * 0.5 - 1.2, 0.46);
  lt.box(w - 4.0, 0.24, 0.24, 0, 13.8, -d * 0.5 + 1.2, 0.46);
}

/** 20. Detailed Elevated Stilt Timber Pavilion (`Screenshot_20261228-223053`) */
export function addU20StiltBoardwalkHouse(c: PartCollector, cx: number, y: number, cz: number, ry: number): void {
  const lt = localTx(c, cx, y, cz, ry);
  const deckY = 4.6;
  // Dense pilings grid + diagonal cross-braces
  for (let px = -3; px <= 3; px++) {
    for (let pz = -2; pz <= 2; pz++) {
      lt.cyl(0.22, 0.24, deckY, 8, px * 2.5, 0, pz * 2.8, 0.72);
    }
  }
  for (let px = -2; px <= 2; px += 2) {
    lt.seg(px * 2.5, 0.6, 5.6, (px + 1) * 2.5, deckY - 0.3, 5.6, 0.16, 0.16, 0.66);
    lt.seg(px * 2.5, 0.6, -5.6, (px + 1) * 2.5, deckY - 0.3, -5.6, 0.16, 0.16, 0.66);
  }
  // Wide planked cantilevered platform deck + side walkway railing
  lt.box(16.8, 0.36, 13.4, 0, deckY, 0, 0.94);
  for (let i = -7; i <= 7; i++) {
    lt.box(0.14, 1.05, 0.14, i * 1.1, deckY + 0.36, 6.5, 0.88);
    lt.box(0.14, 1.05, 0.14, i * 1.1, deckY + 0.36, -6.5, 0.88);
  }
  lt.box(16.6, 0.12, 0.16, 0, deckY + 1.38, 6.5, 0.92);
  lt.box(16.6, 0.12, 0.16, 0, deckY + 1.38, -6.5, 0.92);
  // Exterior angled boardwalk stairs descending to ground
  for (let s = 0; s < 10; s++) {
    const sy = (s / 10) * deckY;
    const sz = 6.8 + (1 - s / 10) * 5.2;
    lt.box(2.4, 0.18, 0.56, -4.6, sy, sz, 0.96);
  }
  lt.seg(-5.8, 0.9, 12.0, -5.8, deckY + 1.2, 6.8, 0.12, 0.12, 0.86);
  lt.seg(-3.4, 0.9, 12.0, -3.4, deckY + 1.2, 6.8, 0.12, 0.12, 0.86);
  // Main gabled shack cabin body sitting back on deck
  lt.box(11.6, 3.8, 8.8, 0.8, deckY + 0.36, -1.6, 0.90);
  // Recessed doorways & side shuttered windows
  lt.box(1.5, 2.5, 0.24, -1.6, deckY + 0.36, 2.84, 0.34);
  lt.box(1.8, 1.4, 0.24, 3.2, deckY + 1.5, 2.84, 0.36);
  lt.box(0.24, 1.4, 1.8, -5.04, deckY + 1.5, -1.4, 0.36);
  // Pitched corrugated-rib gabled roof
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const rx = cx + 0.8 * cos + (-1.6) * sin;
  const rz = cz - 0.8 * sin + (-1.6) * cos;
  c.addGabledRoof(12.6, 10.2, 2.6, rx, y + deckY + 4.16, rz, ry);
}
