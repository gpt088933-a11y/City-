import * as THREE from 'three';
import { NycGeoBuilder, shadeColor } from './geometry';
import { NYC_PALETTE } from './types';
import { MANHATTAN_GRADE_Y, PARK_WATER_LEVEL } from './terrain';

/**
 * High-detail monochrome architectural New York City landmarks sculpted from
 * researched real-world ratios (1 WTC 541.3m, ESB 443.2m, Central Park Tower 472m,
 * 432 Park 425.5m, Chrysler 319m, 30 Rock 259m, Woolworth 241m, Flatiron 87-93m,
 * Statue of Liberty 93m, Brooklyn Bridge 84.3m towers / 486.3m span).
 */

function createGothicBridgeTowerGeo(): THREE.BufferGeometry {
  // Extruded masonry tower wall with TWO authentic pointed Gothic arch openings!
  // Local coordinates: width along Z (-12.5..+12.5), height along Y (0..54), depth along X (extruded 9.6)
  const shape = new THREE.Shape();
  const hw = 12.6;
  const h = 54;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, h);
  shape.lineTo(-hw, h);
  shape.closePath();

  const makePointedArchHole = (cx: number, archW: number, springY: number, apexY: number) => {
    const hole = new THREE.Path();
    const r = archW * 0.5;
    hole.moveTo(cx - r, 17);
    hole.lineTo(cx + r, 17);
    hole.lineTo(cx + r, springY);
    hole.quadraticCurveTo(cx + r * 0.92, apexY - 2.6, cx, apexY);
    hole.quadraticCurveTo(cx - r * 0.92, apexY - 2.6, cx - r, springY);
    hole.closePath();
    return hole;
  };

  shape.holes.push(makePointedArchHole(-4.9, 5.4, 37.5, 45.8));
  shape.holes.push(makePointedArchHole(4.9, 5.4, 37.5, 45.8));

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 9.2,
    bevelEnabled: true,
    bevelThickness: 0.45,
    bevelSize: 0.35,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -4.6);
  geo.rotateY(Math.PI * 0.5); // Face spans East-West, arches pass along X!
  geo.computeVertexNormals();
  return geo;
}

export function buildAllNycLandmarks(getGroundY: (x: number, z: number) => number): {
  landmarks: NycGeoBuilder;
  landmarkCount: number;
} {
  const b = new NycGeoBuilder();

  // ── 1. ONE WORLD TRADE CENTER (541.3m real -> 206m model) at [-105, 560] ──
  {
    const x = -105;
    const z = 560;
    const y = getGroundY(x, z);
    const podH = 22;
    const shaftH = 136; // Roof at y + 158m
    const spireH = 48; // Pinnacle = 206m

    // Cubic blast-mitigation podium with dense vertical louver fins & cornice band
    b.addBoxBottom(38, podH, 38, NYC_PALETTE.darkConcrete, x, y, z, 0, 0.94);
    b.addBoxBottom(39.4, 1.4, 39.4, NYC_PALETTE.steelLight, x, y + podH - 1.4, z);
    for (let i = -16; i <= 16; i += 2.6) {
      b.addBoxBottom(0.55, podH - 1.6, 0.85, NYC_PALETTE.steelLight, x + i, y + 0.5, z + 19.2);
      b.addBoxBottom(0.55, podH - 1.6, 0.85, NYC_PALETTE.steelLight, x + i, y + 0.5, z - 19.2);
      b.addBoxBottom(0.85, podH - 1.6, 0.55, NYC_PALETTE.steelLight, x + 19.2, y + 0.5, z + i);
      b.addBoxBottom(0.85, podH - 1.6, 0.55, NYC_PALETTE.steelLight, x - 19.2, y + 0.5, z + i);
    }

    // Authentic chamfered 8-triangular-face antiprism glass shaft
    const verts: number[] = [];
    const rBot = 19.0;
    const rTop = 18.8;
    const y0 = 0;
    const y1 = shaftH;
    const sq: [number, number][] = [
      [-rBot, -rBot],
      [rBot, -rBot],
      [rBot, rBot],
      [-rBot, rBot],
    ];
    const sqTop: [number, number][] = [
      [0, -rTop * 1.05],
      [rTop * 1.05, 0],
      [0, rTop * 1.05],
      [-rTop * 1.05, 0],
    ];
    const pushTri = (a: number[], c: number[], d: number[]) => {
      verts.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    };
    for (let i = 0; i < 4; i++) {
      const ni = (i + 1) % 4;
      const b0 = [sq[i][0], y0, sq[i][1]];
      const b1 = [sq[ni][0], y0, sq[ni][1]];
      const t0 = [sqTop[i][0], y1, sqTop[i][1]];
      const t1 = [sqTop[ni][0], y1, sqTop[ni][1]];
      pushTri(b0, t0, b1);
      pushTri(b1, t0, t1);
    }
    pushTri([sqTop[0][0], y1, sqTop[0][1]], [sqTop[2][0], y1, sqTop[2][1]], [sqTop[1][0], y1, sqTop[1][1]]);
    pushTri([sqTop[0][0], y1, sqTop[0][1]], [sqTop[3][0], y1, sqTop[3][1]], [sqTop[2][0], y1, sqTop[2][1]]);
    const wtcGeo = new THREE.BufferGeometry();
    wtcGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    wtcGeo.computeVertexNormals();
    b.addGeo(wtcGeo, NYC_PALETTE.glassSilver, x, y + podH, z, 0, Math.PI * 0.25, 0, 1, 1, 1, 1.02);
    wtcGeo.dispose();

    // Subtle crisp corner steel edge ribs & horizontal floor bands
    for (let f = 1; f < 16; f++) {
      const t = f / 16;
      const bandY = y + podH + t * shaftH;
      const size = 26.8 - Math.sin(t * Math.PI) * 1.1;
      b.addCylBottom(size * 0.56, size * 0.56, 0.45, 8, NYC_PALETTE.steelLight, x, bandY, z, 0, t * 0.785, 0, 1.05);
    }

    // Circular parapet crown ring + communication rings + tapered 48m spire
    const roofY = y + podH + shaftH;
    b.addCylBottom(13.2, 13.8, 3.8, 28, NYC_PALETTE.steelLight, x, roofY, z);
    b.addCylBottom(11.4, 12.2, 1.6, 24, NYC_PALETTE.darkConcrete, x, roofY + 3.8, z);
    b.addCylBottom(8.8, 10.6, 5.2, 20, NYC_PALETTE.steel, x, roofY + 5.4, z);
    b.addCylBottom(0.32, 1.85, spireH, 12, NYC_PALETTE.steelLight, x, roofY + 10.6, z);
    // Horizontal communication ring discs along spire
    for (const sy of [14, 24, 34]) {
      b.addCylBottom(2.4 - sy * 0.03, 2.4 - sy * 0.03, 0.55, 16, NYC_PALETTE.steelLight, x, roofY + 10.6 + sy, z);
    }

    // 9/11 Memorial Twin Reflecting Pools with stepped inner basins
    for (const [px, pz] of [
      [-105, 608],
      [-56, 616],
    ]) {
      b.addBoxBottom(29, 1.2, 29, NYC_PALETTE.limestone, px, y, pz);
      b.addBoxBottom(24, 0.65, 24, NYC_PALETTE.darkConcrete, px, y + 0.7, pz);
      b.addBoxBottom(18, 0.35, 18, NYC_PALETTE.waterRiver, px, y + 0.9, pz, 0, 0.68);
    }
  }

  // ── 2. EMPIRE STATE BUILDING (443.2m real -> 168m model) at [0, 150] ──
  {
    const x = 0;
    const z = 150;
    const y = getGroundY(x, z);

    // Classic 1916-zoning limestone setbacks
    b.addBoxBottom(42, 14, 28, NYC_PALETTE.limestone, x, y, z);
    b.addBoxBottom(43, 0.9, 29, NYC_PALETTE.steelLight, x, y + 14, z);
    b.addBoxBottom(38, 10, 24, NYC_PALETTE.limestone, x, y + 14.9, z);
    b.addBoxBottom(39, 0.9, 25, NYC_PALETTE.steelLight, x, y + 24.9, z);

    // Main ribbed shaft + flanking shoulders
    b.addBoxBottom(28, 66, 20, NYC_PALETTE.limestone, x, y + 25, z);
    b.addBoxBottom(36, 48, 14, NYC_PALETTE.limestone, x, y + 25, z);
    b.addBoxBottom(29, 1.0, 21, NYC_PALETTE.steelLight, x, y + 91, z);
    // Upper setbacks
    b.addBoxBottom(22, 25, 16, NYC_PALETTE.limestone, x, y + 92, z);
    b.addBoxBottom(17, 13, 13, NYC_PALETTE.limestone, x, y + 117, z);
    // 86th floor observatory deck balcony with parapet railing
    b.addBoxBottom(14.2, 1.2, 11.8, NYC_PALETTE.steelLight, x, y + 130, z);
    b.addBoxBottom(12.2, 4.8, 9.8, NYC_PALETTE.limestone, x, y + 131.2, z);
    // Ribbed cylindrical mooring mast & tapered antenna spire
    b.addCylBottom(3.8, 5.4, 15.5, 20, NYC_PALETTE.steelLight, x, y + 136, z);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.addBoxBottom(0.55, 14.8, 0.55, NYC_PALETTE.glassDark, x + Math.cos(a) * 4.5, y + 136.4, z + Math.sin(a) * 4.5, -a);
    }
    b.addCylBottom(1.6, 3.2, 4.5, 14, NYC_PALETTE.steel, x, y + 151.5, z);
    b.addCylBottom(0.22, 0.85, 14.5, 10, NYC_PALETTE.steelLight, x, y + 156, z);

    // Dense Shreve, Lamb & Harmon vertical dark window strips + bright limestone piers
    for (let i = -12; i <= 12; i += 2.6) {
      b.addBoxBottom(1.1, 63, 0.55, NYC_PALETTE.glassDark, x + i, y + 26.5, z + 10.1);
      b.addBoxBottom(1.1, 63, 0.55, NYC_PALETTE.glassDark, x + i, y + 26.5, z - 10.1);
    }
    for (let j = -8; j <= 8; j += 2.6) {
      b.addBoxBottom(0.55, 63, 1.1, NYC_PALETTE.glassDark, x + 14.1, y + 26.5, z + j);
      b.addBoxBottom(0.55, 63, 1.1, NYC_PALETTE.glassDark, x - 14.1, y + 26.5, z + j);
    }
    for (let i = -8; i <= 8; i += 2.6) {
      b.addBoxBottom(1.0, 23, 0.45, NYC_PALETTE.glassDark, x + i, y + 93, z + 8.1);
      b.addBoxBottom(1.0, 23, 0.45, NYC_PALETTE.glassDark, x + i, y + 93, z - 8.1);
    }
    for (let i = -16; i <= 16; i += 3.2) {
      b.addBoxBottom(1.2, 44, 0.45, NYC_PALETTE.glassDark, x + i, y + 26.5, z + 7.15);
      b.addBoxBottom(1.2, 44, 0.45, NYC_PALETTE.glassDark, x + i, y + 26.5, z - 7.15);
    }
  }

  // ── 3. CHRYSLER BUILDING (319m real -> 121m model) at [155, 70] ──
  {
    const x = 155;
    const z = 70;
    const y = getGroundY(x, z);

    b.addBoxBottom(32, 16, 28, NYC_PALETTE.limestone, x, y, z);
    b.addBoxBottom(24, 22, 22, NYC_PALETTE.limestone, x, y + 16, z);
    b.addBoxBottom(18, 44, 18, NYC_PALETTE.limestone, x, y + 38, z);

    // Dark recessed corner vertical window ribs on shaft
    for (let i = -6.8; i <= 6.8; i += 2.2) {
      b.addBoxBottom(1.0, 41, 0.48, NYC_PALETTE.glassDark, x + i, y + 39.5, z + 9.1);
      b.addBoxBottom(1.0, 41, 0.48, NYC_PALETTE.glassDark, x + i, y + 39.5, z - 9.1);
      b.addBoxBottom(0.48, 41, 1.0, NYC_PALETTE.glassDark, x + 9.1, y + 39.5, z + i);
      b.addBoxBottom(0.48, 41, 1.0, NYC_PALETTE.glassDark, x - 9.1, y + 39.5, z + i);
    }

    // 31st-floor outward optical corner radiator caps & 61st-floor eagle gargoyles
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        b.addBoxBottom(2.6, 1.5, 2.6, NYC_PALETTE.steelLight, x + sx * 12.6, y + 37.5, z + sz * 11.4);
        b.addBoxBottom(2.4, 1.2, 2.4, NYC_PALETTE.steelLight, x + sx * 10.6, y + 72.5, z + sz * 10.6);
      }
    }

    // 7 terraced radiating semicircular sunburst arches + recessed triangular cutouts
    let crownY = y + 82;
    const crownTiers = [
      { r: 9.4, h: 4.0 },
      { r: 8.2, h: 3.8 },
      { r: 7.0, h: 3.5 },
      { r: 5.8, h: 3.2 },
      { r: 4.6, h: 2.9 },
      { r: 3.4, h: 2.6 },
      { r: 2.2, h: 2.3 },
    ];
    for (const tier of crownTiers) {
      b.addCylBottom(tier.r * 0.85, tier.r, tier.h, 16, NYC_PALETTE.steelLight, x, crownY, z, 0, Math.PI / 16, 0);
      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2;
        for (const spread of [-0.28, 0, 0.28]) {
          const sa = ang + spread;
          b.addBoxBottom(
            tier.r * 0.22,
            tier.h * 0.48,
            0.35,
            NYC_PALETTE.glassDark,
            x + Math.sin(sa) * tier.r * 0.92,
            crownY + 0.6,
            z + Math.cos(sa) * tier.r * 0.92,
            sa
          );
        }
      }
      crownY += tier.h;
    }
    b.addCylBottom(0.14, 1.25, 17.0, 10, NYC_PALETTE.steelLight, x, crownY, z);
  }

  // ── 4. 432 PARK AVENUE (425.5m real -> 162m model) at [125, -35] ──
  {
    const x = 125;
    const z = -35;
    const y = getGroundY(x, z);
    const w = 13.5;
    const totalH = 162;

    b.addBoxBottom(w, totalH, w, NYC_PALETTE.limestone, x, y, z, 0, 1.04);
    const floors = 24;
    const floorH = totalH / floors;
    for (let f = 0; f < floors; f++) {
      const fy = y + f * floorH;
      const isMech = f === 4 || f === 9 || f === 14 || f === 19 || f === 23;
      if (isMech) {
        b.addBoxBottom(w + 0.25, floorH * 0.72, w + 0.25, NYC_PALETTE.glassDark, x, fy + 0.4, z);
      } else {
        for (const offset of [-4.2, -1.4, 1.4, 4.2]) {
          b.addBoxBottom(1.95, floorH * 0.56, 0.4, NYC_PALETTE.glassDark, x + offset, fy + 1.15, z + w * 0.5 + 0.05);
          b.addBoxBottom(1.95, floorH * 0.56, 0.4, NYC_PALETTE.glassDark, x + offset, fy + 1.15, z - w * 0.5 - 0.05);
          b.addBoxBottom(0.4, floorH * 0.56, 1.95, NYC_PALETTE.glassDark, x + w * 0.5 + 0.05, fy + 1.15, z + offset);
          b.addBoxBottom(0.4, floorH * 0.56, 1.95, NYC_PALETTE.glassDark, x - w * 0.5 - 0.05, fy + 1.15, z + offset);
        }
      }
    }
  }

  // ── 5. FLATIRON BUILDING (87-93m real -> 46m model) at [-12, 295] ──
  {
    const x = -12;
    const z = 295;
    const y = getGroundY(x, z);
    const shape = new THREE.Shape();
    shape.moveTo(0, -14);
    shape.lineTo(13, 14);
    shape.lineTo(-13, 14);
    shape.closePath();
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 44, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.35, bevelSegments: 2 });
    ext.rotateX(-Math.PI * 0.5);
    ext.computeVertexNormals();
    b.addGeo(ext, NYC_PALETTE.limestone, x, y, z);
    ext.dispose();

    // Horizontal Beaux-Arts masonry belt courses across the triangular wedge
    for (let cy = 6; cy < 42; cy += 4.5) {
      const band = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false });
      band.rotateX(-Math.PI * 0.5);
      band.computeVertexNormals();
      b.addGeo(band, NYC_PALETTE.darkConcrete, x, y + cy, z, 0, 0, 0, 1.015, 1, 1.015);
      band.dispose();
    }
    const cap = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 1.1, bevelSegments: 1 });
    cap.rotateX(-Math.PI * 0.5);
    cap.computeVertexNormals();
    b.addGeo(cap, shadeColor(NYC_PALETTE.limestone, 1.06), x, y + 43.8, z);
    cap.dispose();
    b.addCylBottom(1.85, 1.85, 46.2, 14, NYC_PALETTE.limestone, x, y, z - 14.2);
  }

  // ── 6. WOOLWORTH BUILDING (241m real -> 98m model) at [-45, 520] ──
  {
    const x = -45;
    const z = 520;
    const y = getGroundY(x, z);
    b.addBoxBottom(32, 34, 24, NYC_PALETTE.limestone, x, y, z);
    b.addBoxBottom(18, 42, 18, NYC_PALETTE.limestone, x, y + 34, z);
    for (let i = -6; i <= 6; i += 3) {
      b.addBoxBottom(1.0, 38, 0.45, NYC_PALETTE.glassDark, x + i, y + 36, z + 9.1);
      b.addBoxBottom(1.0, 38, 0.45, NYC_PALETTE.glassDark, x + i, y + 36, z - 9.1);
    }
    b.addCylBottom(1.1, 12.0, 22, 4, NYC_PALETTE.copperPatina, x, y + 76, z, 0, Math.PI * 0.25, 0);
    for (const sx of [-7.5, 7.5]) {
      for (const sz of [-7.5, 7.5]) {
        b.addCylBottom(0.22, 1.6, 10.5, 4, NYC_PALETTE.limestone, x + sx, y + 76, z + sz, 0, Math.PI * 0.25, 0);
      }
    }
  }

  // ── 7. BROOKLYN BRIDGE (True double Gothic pointed-arch towers + vertical suspenders + stiffening trusses!) ──
  {
    const z = 540;
    const deckY = 16;
    const towerXs = [278, 458];

    // Main roadway deck + side stiffening trusses + central elevated pedestrian promenade
    b.addBoxBottom(320, 2.0, 20.5, NYC_PALETTE.asphalt, 368, deckY, z);
    b.addBoxBottom(320, 0.9, 3.8, NYC_PALETTE.sidewalk, 368, deckY + 2.0, z);
    // Longitudinal truss chords + vertical truss posts every 10m
    for (const cz of [-9.8, 9.8]) {
      b.addBoxBottom(320, 0.55, 0.55, NYC_PALETTE.darkConcrete, 368, deckY + 2.9, z + cz);
      for (let rx = 212; rx <= 524; rx += 12) {
        b.addBoxBottom(0.38, 2.9, 0.38, NYC_PALETTE.darkConcrete, rx, deckY, z + cz);
      }
    }

    // Twin iconic ExtrudeGeometry Gothic pointed double-arch stone towers!
    const towerGeo = createGothicBridgeTowerGeo();
    for (const tx of towerXs) {
      b.addGeo(towerGeo, NYC_PALETTE.limestone, tx, 2, z, 0, 0, 0, 1, 1, 1, 0.98);
      // Submerged granite pier caissons
      b.addBoxBottom(11.6, 6.0, 26.8, NYC_PALETTE.darkConcrete, tx, -2.5, z);
      // Heavy overhanging stone cornice & stepped parapet roof
      b.addBoxBottom(11.2, 2.2, 27.2, shadeColor(NYC_PALETTE.limestone, 1.05), tx, 56.0, z);
      b.addBoxBottom(10.0, 1.4, 25.8, NYC_PALETTE.steelLight, tx, 58.2, z);
    }
    towerGeo.dispose();

    // Helper for parabolic main cable Y at any X
    const topY = 56.5;
    const cableYAtX = (px: number): number => {
      if (px < 278) {
        const lt = Math.max(0, (px - 210) / (278 - 210));
        return deckY + 2 + Math.pow(lt, 1.45) * (topY - deckY - 2);
      }
      if (px > 458) {
        const rt = Math.max(0, (526 - px) / (526 - 458));
        return deckY + 2 + Math.pow(rt, 1.45) * (topY - deckY - 2);
      }
      const mt = (px - 278) / (458 - 278);
      const sag = 1 - 4 * (mt - 0.5) * (mt - 0.5);
      return topY - sag * (topY - deckY - 4.4);
    };

    // 4 main parabolic cables + dense vertical steel suspender ropes every 9m!
    for (const cz of [-9.4, -2.6, 2.6, 9.4]) {
      const cablePts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const px = 210 + (i / 18) * 316;
        cablePts.push(new THREE.Vector3(px, cableYAtX(px), z + cz));
      }
      b.addTube(cablePts, 0.36, 26, 6, NYC_PALETTE.steelLight);
      for (let sx = 222; sx <= 514; sx += 9) {
        if (Math.abs(sx - 278) < 6 || Math.abs(sx - 458) < 6) continue;
        const cy = cableYAtX(sx);
        if (cy > deckY + 3.2) {
          b.addSegment(sx, cy, z + cz, sx, deckY + 2.0, z + cz, 0.11, 0.11, NYC_PALETTE.darkConcrete);
        }
      }
    }
    // Signature John Roebling diagonal stay cable fan!
    for (const tx of towerXs) {
      for (const offset of [-64, -48, -32, -18, 18, 32, 48, 64]) {
        for (const cz of [-9.2, 9.2]) {
          b.addSegment(tx, topY - 1.2, z + cz, tx + offset, deckY + 2.2, z + cz, 0.13, 0.13, NYC_PALETTE.steelLight);
        }
      }
    }
  }

  // ── 8. MANHATTAN BRIDGE (Steel portal towers with arched cross-bracing & vertical suspenders at Z = +390) ──
  {
    const z = 390;
    const deckY = 17;
    b.addBoxBottom(310, 2.2, 18, NYC_PALETTE.asphalt, 370, deckY, z);
    for (const tx of [286, 462]) {
      for (const pz of [-8.6, 8.6]) {
        b.addBoxBottom(6.2, deckY + 46, 3.6, NYC_PALETTE.steel, tx, -2, z + pz);
        b.addCylBottom(1.6, 2.4, 3.2, 8, NYC_PALETTE.steelLight, tx, deckY + 44, z + pz);
      }
      b.addBoxBottom(4.8, 4.2, 20.4, NYC_PALETTE.steel, tx, deckY + 38, z);
      b.addBoxBottom(4.4, 3.0, 19.6, NYC_PALETTE.steel, tx, deckY + 22, z);
      // X-bracing portal steel trusses
      b.addSegment(tx, deckY + 24, z - 7.8, tx, deckY + 38, z + 7.8, 0.65, 0.65, NYC_PALETTE.darkConcrete);
      b.addSegment(tx, deckY + 38, z - 7.8, tx, deckY + 24, z + 7.8, 0.65, 0.65, NYC_PALETTE.darkConcrete);
    }
    for (const cz of [-8.5, 8.5]) {
      const mPts = [
        new THREE.Vector3(215, deckY + 3, z + cz),
        new THREE.Vector3(286, deckY + 44, z + cz),
        new THREE.Vector3(374, deckY + 19, z + cz),
        new THREE.Vector3(462, deckY + 44, z + cz),
        new THREE.Vector3(525, deckY + 3, z + cz),
      ];
      b.addTube(mPts, 0.36, 24, 6, NYC_PALETTE.steelLight);
      for (let sx = 298; sx <= 450; sx += 12) {
        const mt = (sx - 286) / (462 - 286);
        const sag = 1 - 4 * (mt - 0.5) * (mt - 0.5);
        const cy = deckY + 44 - sag * 25;
        b.addSegment(sx, cy, z + cz, sx, deckY + 2.2, z + cz, 0.12, 0.12, NYC_PALETTE.darkConcrete);
      }
    }
  }

  // ── 9. STATUE OF LIBERTY (93m real -> 48m model on Liberty Island [-135, 1055]) ──
  {
    const x = -135;
    const z = 1055;
    const y = getGroundY(x, z);

    // 11-point star-shaped Fort Wood granite bastion
    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2;
      b.addCylBottom(3.9, 4.5, 5.2, 4, NYC_PALETTE.warmSandstone, x + Math.cos(ang) * 10.6, y, z + Math.sin(ang) * 10.6, 0, -ang + Math.PI * 0.25, 0);
    }
    b.addCylBottom(11.6, 12.2, 5.5, 11, NYC_PALETTE.warmSandstone, x, y, z);

    // Classical stepped pedestal with recessed colonnade arches
    const pedY = y + 5.5;
    b.addBoxBottom(11.6, 18.2, 11.6, NYC_PALETTE.limestone, x, pedY, z);
    b.addBoxBottom(13.2, 1.4, 13.2, NYC_PALETTE.steelLight, x, pedY + 18.2, z);
    b.addBoxBottom(11.0, 1.2, 11.0, NYC_PALETTE.limestone, x, pedY + 19.6, z);
    for (const side of [-1, 1]) {
      for (const off of [-3.2, -1.6, 0, 1.6, 3.2]) {
        b.addBoxBottom(0.65, 4.6, 0.65, NYC_PALETTE.darkConcrete, x + off, pedY + 11.6, z + side * 5.85);
        b.addBoxBottom(0.65, 4.6, 0.65, NYC_PALETTE.darkConcrete, x + side * 5.85, pedY + 11.6, z + off);
      }
      // Rusticated lower entrance portal
      b.addBoxBottom(3.4, 5.2, 0.7, NYC_PALETTE.darkConcrete, x, pedY, z + side * 5.85);
    }

    // Draped robed monochrome sculpture with contoured waist, shoulders, crown rays, tablet & torch
    const statY = pedY + 20.8;
    b.addCylBottom(3.1, 4.4, 9.2, 14, NYC_PALETTE.copperPatina, x, statY, z);
    b.addCylBottom(2.5, 3.1, 4.4, 14, NYC_PALETTE.copperPatina, x, statY + 9.2, z);
    b.addCylBottom(1.9, 2.9, 4.1, 12, NYC_PALETTE.copperPatina, x, statY + 13.6, z);
    const head = new THREE.SphereGeometry(1.45, 14, 12);
    b.addGeo(head, NYC_PALETTE.copperPatina, x, statY + 18.8, z);
    head.dispose();
    for (let r = -3; r <= 3; r++) {
      const a = r * 0.36;
      b.addSegment(x, statY + 19.3, z, x + Math.sin(a) * 2.6, statY + 21.7, z + Math.cos(a) * 0.4, 0.14, 0.14, NYC_PALETTE.steelLight);
    }
    b.addBox(1.8, 3.4, 0.65, NYC_PALETTE.copperPatina, x - 2.9, statY + 13.0, z + 1.2, 0, 0.3, 0.25);
    b.addSegment(x + 2.0, statY + 15.0, z, x + 3.6, statY + 22.8, z + 0.8, 0.88, 0.88, NYC_PALETTE.copperPatina);
    b.addCylBottom(1.0, 0.48, 2.2, 8, NYC_PALETTE.lanePaint, x + 3.7, statY + 22.8, z + 0.8);
  }

  // ── 10. BOW BRIDGE (Central Park Lake cast-iron arched footbridge at [-8, -148]) ──
  {
    const x = -8;
    const z = -148;
    const waterY = PARK_WATER_LEVEL;
    const archGeo = new THREE.TorusGeometry(13.5, 0.68, 8, 22, Math.PI);
    b.addGeo(archGeo, NYC_PALETTE.steelLight, x, waterY - 6.8, z, 0, 0.25, 0);
    archGeo.dispose();
    b.addBoxBottom(28, 0.75, 4.2, NYC_PALETTE.parkPath, x, waterY + 6.4, z, 0.25);
    // Ornamental railings
    for (const side of [-1.95, 1.95]) {
      b.addBoxBottom(28, 0.85, 0.18, NYC_PALETTE.darkConcrete, x + side * Math.sin(0.25), waterY + 7.15, z + side * Math.cos(0.25), 0.25);
    }
  }

  // ── 11. 30 ROCKEFELLER CENTER (259m real -> 108m model) at [14, 52] ──
  {
    const x = 14;
    const z = 52;
    const y = getGroundY(x, z);
    b.addBoxBottom(22, 42, 34, NYC_PALETTE.limestone, x, y, z);
    b.addBoxBottom(16, 42, 28, NYC_PALETTE.limestone, x, y + 42, z);
    b.addBoxBottom(11.5, 22, 22, shadeColor(NYC_PALETTE.limestone, 1.04), x, y + 84, z);
    for (const oz of [-11, -5.5, 0, 5.5, 11]) {
      b.addBoxBottom(0.5, 76, 1.6, NYC_PALETTE.glassDark, x + 11.1, y + 6, z + oz);
      b.addBoxBottom(0.5, 76, 1.6, NYC_PALETTE.glassDark, x - 11.1, y + 6, z + oz);
    }
    b.addBoxBottom(10, 2.5, 18, NYC_PALETTE.darkConcrete, x, y + 106, z);
  }

  // ── 12. CENTRAL PARK TOWER (472m real -> 178m model) at [-54, -18] ──
  {
    const x = -54;
    const z = -18;
    const y = getGroundY(x, z);
    b.addBoxBottom(17, 132, 16, NYC_PALETTE.glassSilver, x, y, z);
    b.addBoxBottom(21, 46, 16, NYC_PALETTE.limestone, x + 3.2, y + 132, z);
    for (let fy = 10; fy < 176; fy += 8) {
      const cw = fy >= 132 ? 21.4 : 17.4;
      const cx = fy >= 132 ? x + 3.2 : x;
      b.addBoxBottom(cw, 0.5, 16.4, NYC_PALETTE.darkConcrete, cx, y + fy, z);
    }
  }

  void MANHATTAN_GRADE_Y;

  return {
    landmarks: b,
    landmarkCount: 13,
  };
}
