import * as THREE from 'three';
import { PartCollector } from './geometryUtils';
import { addMidriseApartment, addCourtyardVilla, addNeoclassicalVilla } from './architecture';

/**
 * Detailed multi-part monochrome architectural geometry for all remaining 16 POIs,
 * grounded cleanly at flat Y = 0 (or terrain elevation when full terrain mode is toggled).
 * Every part uses the single neutral gray clay material with zero textures or colors.
 */

export interface LandmarkBuildResult {
  structures: PartCollector;
  roads: PartCollector;
}

/**
 * Builds a multi-span concrete architectural bridge with raised guard parapets,
 * cap beams, and twin cylindrical pier columns reaching smoothly below water level.
 */
export function buildElevatedBridge(
  s: PartCollector,
  r: PartCollector,
  points: [number, number][],
  width: number,
  deckY: number,
  getGroundY: (x: number, z: number) => number,
  isFlatMode = false
): void {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([px, pz]) => {
      const gy = getGroundY(px, pz);
      const y = isFlatMode ? 0.2 : Math.max(deckY, gy + 0.35);
      return new THREE.Vector3(px, y, pz);
    })
  );
  const segs = Math.max(24, points.length * 14);
  const pts = curve.getPoints(segs);

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    // Bridge roadway deck
    r.addSegmentBox(a.x, a.y, a.z, b.x, b.y, b.z, width, 0.9, 1.0);

    // Side concrete parapet guard walls
    const dirX = b.x - a.x;
    const dirZ = b.z - a.z;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = (-dirZ / len) * (width * 0.5 - 0.35);
    const nz = (dirX / len) * (width * 0.5 - 0.35);
    s.addSegmentBox(a.x + nx, a.y + 0.85, a.z + nz, b.x + nx, b.y + 0.85, b.z + nz, 0.65, 0.95, 1.08);
    s.addSegmentBox(a.x - nx, a.y + 0.85, a.z - nz, b.x - nx, b.y + 0.85, b.z - nz, 0.65, 0.95, 1.08);

    // Pier columns spaced every ~4 segments where deck stands over water or valley
    if (i > 0 && i % 4 === 0 && !isFlatMode) {
      const gy = getGroundY(a.x, a.z);
      if (a.y - gy > 1.4) {
        const pierH = a.y - Math.min(gy, -10) + 1.5;
        const pierBottom = Math.min(gy, -10) - 1.5;
        // Crosshead cap beam
        s.addBox(width * 0.95, 1.25, 2.2, a.x, a.y - 0.95, a.z, 0, Math.atan2(dirX, dirZ), 0, 0.92);
        // Twin support columns
        const pnx = (-dirZ / len) * (width * 0.28);
        const pnz = (dirX / len) * (width * 0.28);
        s.addCylBottom(1.05, 1.25, pierH, 8, a.x + pnx, pierBottom, a.z + pnz, 0, 0, 0, 0.85);
        s.addCylBottom(1.05, 1.25, pierH, 8, a.x - pnx, pierBottom, a.z - pnz, 0, 0, 0, 0.85);
      }
    }
  }
}

export function buildAllLandmarks(getGroundY: (x: number, z: number) => number, isFlatMode = false): LandmarkBuildResult {
  const s = new PartCollector();
  const r = new PartCollector();

  // ── 0. KEY LENTO MARINA, SEAWALL & DOCKED YACHTS + OUTER KEY LIGHTHOUSE ──
  {
    // Seawall promenade edge along east shoreline of Key Lento peninsula
    s.addBoxBottom(4.5, isFlatMode ? 1.0 : 5.2, 680, -104, isFlatMode ? 0 : -1.2, 490, 0, 1.05);
    // 3 marina finger piers extending east into Calusa Bay
    for (const pz of [340, 480, 620]) {
      const py = isFlatMode ? 0.8 : 1.4;
      s.addBoxBottom(46, 0.55, 6.2, -78, py, pz, 0, 1.04);
      for (const ox of [-18, -2, 14]) {
        s.addCylBottom(0.35, 0.42, 4.2, 6, -78 + ox, py - 3.6, pz - 2.6);
        s.addCylBottom(0.35, 0.42, 4.2, 6, -78 + ox, py - 3.6, pz + 2.6);
      }
      // Docked monochrome yacht silhouette moored along each pier
      const boatY = isFlatMode ? 0.1 : 0.15;
      s.addBoxBottom(18, 2.2, 5.2, -72, boatY, pz + 6.8, 0, 1.12);
      s.addBoxBottom(9.5, 2.0, 3.8, -74, boatY + 2.2, pz + 6.8, 0, 1.18);
      s.addCylBottom(0.4, 2.4, 2.6, 4, -61.5, boatY, pz + 6.8, 0, Math.PI * 0.25, 0, 1.12);
    }

    // Outer Barrier Key Lighthouse Monument ([-835, 845])
    const lx = -835;
    const lz = 845;
    const ly = getGroundY(lx, lz);
    s.addCylBottom(7.2, 8.8, 2.2, 16, lx, ly, lz);
    s.addCylBottom(2.6, 4.4, 28, 16, lx, ly + 2.2, lz);
    s.addCylBottom(4.1, 3.4, 1.4, 16, lx, ly + 30.2, lz);
    s.addCylBottom(2.2, 2.2, 3.4, 12, lx, ly + 31.6, lz, 0, 0, 0, 0.42);
    s.addCylBottom(0.25, 2.8, 2.8, 12, lx, ly + 35.0, lz);
    // Keeper cottage beside lighthouse
    s.addBoxBottom(13, 4.8, 9, lx + 16, ly, lz - 6, -0.3);
    s.addGabledRoof(14, 10, 2.8, lx + 16, ly + 4.8, lz - 6, -0.3);
  }

  // ── 1. MILE ZERO (Terminal Plaza at south end of Key Lento Boulevard: [-220, 860]) ──
  {
    const cx = -220;
    const cz = 860;
    const y = getGroundY(cx, cz);

    // Circular stepped roundabout apron & road ring
    r.addCylBottom(38, 38, 0.24, 36, cx, y, cz);
    s.addCylBottom(20, 21.5, 0.6, 32, cx, y + 0.24, cz);
    s.addCylBottom(13.5, 14.5, 0.5, 24, cx, y + 0.84, cz);

    // Monumental twin-pier triumphal arch spanning north-south axis
    for (const sx of [-5.8, 5.8]) {
      s.addBoxBottom(3.6, 11.5, 4.2, cx + sx, y + 1.34, cz);
      s.addBoxBottom(4.4, 1.1, 4.9, cx + sx, y + 1.34, cz);
      s.addBoxBottom(4.3, 0.8, 4.8, cx + sx, y + 12.0, cz);
    }
    s.addBoxBottom(16.6, 3.2, 4.8, cx, y + 12.8, cz);
    s.addBoxBottom(17.6, 0.7, 5.6, cx, y + 16.0, cz);
    // Central obelisk marker rising through monument plaza
    s.addCylBottom(0.25, 1.45, 11.5, 4, cx, y + 16.7, cz, 0, Math.PI * 0.25, 0);

    // Coastal promenade seawall & southern timber pier
    s.addBoxBottom(78, 1.3, 4.5, cx, y, cz + 42);
    for (let i = -36; i <= 36; i += 6) {
      s.addBoxBottom(0.65, 1.85, 0.65, cx + i, y + 1.3, cz + 43.8);
    }
    // Pier extending south
    s.addBoxBottom(12, 0.6, 42, cx, y + 1.1, cz + 65);
    for (let pz = 48; pz <= 84; pz += 12) {
      s.addCylBottom(0.45, 0.5, 2.2, 8, cx - 5, y - 0.8, cz + pz);
      s.addCylBottom(0.45, 0.5, 2.2, 8, cx + 5, y - 0.8, cz + pz);
    }
  }

  // ── 2. UNDERWATER CORAL REEFS ([-680, 660]) ──
  {
    const cx = -680;
    const cz = 660;
    const y = getGroundY(cx, cz);

    // Broad terraced limestone reef shelf rings anchored cleanly into the seafloor
    const shelfSpecs: Array<[number, number, number, number, number]> = [
      [0, 0, 34, 2.0, 0.92],
      [18, -16, 22, 2.6, 0.96],
      [-24, 14, 25, 2.2, 0.94],
      [-10, -24, 16, 1.8, 0.9],
      [26, 18, 18, 1.9, 0.92],
    ];
    for (const [ox, oz, rad, h, sh] of shelfSpecs) {
      const sy = getGroundY(cx + ox, cz + oz);
      s.addCylBottom(rad * 0.82, rad, h + 1.5, 14, cx + ox, sy - 1.5, cz + oz, 0, ox * 0.1, 0, sh);
      s.addCylBottom(rad * 0.56, rad * 0.72, h * 0.75, 12, cx + ox + 2, sy + h, cz + oz - 2, 0, oz * 0.1, 0, sh * 1.04);
    }

    // Layered hemispherical coral head domes (replaces sharp toy cones)
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const dist = 11 + (i % 4) * 9.5;
      const rx = cx + Math.cos(ang) * dist;
      const rz = cz + Math.sin(ang) * dist;
      const ry = getGroundY(rx, rz);
      const rDome = 2.6 + (i % 3) * 1.4;
      const domeGeo = new THREE.SphereGeometry(rDome, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58);
      s.addGeometry(domeGeo, rx, ry + 0.6, rz, 0, ang, 0, 1.0 + (i % 2) * 0.25, 0.65 + (i % 3) * 0.15, 1.0, 1.02);
      domeGeo.dispose();
    }

    // Grounded natural limestone reef archways
    for (const [ox, oz, rot, radius] of [
      [-2, 2, 0.35, 12.5],
      [18, -14, -0.75, 9.5],
    ] as const) {
      const ay = getGroundY(cx + ox, cz + oz);
      const archGeo = new THREE.TorusGeometry(radius, 2.5, 8, 22, Math.PI);
      s.addGeometry(archGeo, cx + ox, ay - 0.8, cz + oz, 0, rot, 0, 1, 0.85, 1, 0.96);
      archGeo.dispose();
    }
    void y;
  }

  // ── 3. GRASSRIVERS AT MOUNT KALAGA ([-460, -210]) ──
  {
    const cx = -460;
    const cz = -210;
    const y = getGroundY(cx, cz);

    // Elevated boardwalk network on stilt piers
    r.addBoxBottom(6, 0.35, 86, cx, y + 2.4, cz, 0.3);
    r.addBoxBottom(62, 0.35, 5, cx + 18, y + 2.4, cz - 14, -0.2);
    for (let i = -36; i <= 36; i += 9) {
      s.addCylBottom(0.28, 0.32, 3.0, 6, cx + i * 0.28 - 2.3, y, cz + i * 0.94);
      s.addCylBottom(0.28, 0.32, 3.0, 6, cx + i * 0.28 + 2.3, y, cz + i * 0.94);
    }
    // Two stilt research cabins with gabled roofs & deck porches
    for (const [ox, oz, rot] of [
      [-14, -18, 0.25],
      [26, -8, -0.35],
    ]) {
      const cy = y + 2.6;
      s.addBoxBottom(11, 0.4, 9, cx + ox, cy, cz + oz, rot);
      for (const sx of [-4.5, 4.5]) {
        for (const sz of [-3.5, 3.5]) {
          s.addCylBottom(0.26, 0.3, 3.2, 6, cx + ox + sx, y - 0.2, cz + oz + sz);
        }
      }
      s.addBoxBottom(8.5, 4.0, 7.2, cx + ox, cy + 0.4, cz + oz, rot);
      s.addGabledRoof(9.2, 7.8, 2.5, cx + ox, cy + 4.4, cz + oz, rot);
    }
  }

  // ── 4. SKUNK APE (COTTONMOUTH LAKE) ([-240, -400]) ──
  {
    const cx = -240;
    const cz = -400;
    const y = getGroundY(cx, cz);

    // Shoreline observation pier extending over lakefront
    const dockX = cx + 48;
    const dockZ = cz + 38;
    s.addBoxBottom(28, 0.45, 5.5, dockX, y + 1.6, dockZ, -0.6);
    for (const o of [-10, -3, 4, 11]) {
      s.addCylBottom(0.28, 0.3, 2.8, 6, dockX + o * 0.8, y - 0.5, dockZ - o * 0.5);
    }
    // Tall timber lakeside watchtower on four braced legs
    const tx = cx + 62;
    const tz = cz + 46;
    const ty = getGroundY(tx, tz);
    for (const sx of [-2.4, 2.4]) {
      for (const sz of [-2.4, 2.4]) {
        s.addCylBottom(0.24, 0.32, 13.5, 6, tx + sx, ty, tz + sz);
      }
    }
    s.addBoxBottom(7.2, 0.45, 7.2, tx, ty + 13.5, tz);
    s.addBoxBottom(5.0, 3.2, 5.0, tx, ty + 13.95, tz);
    s.addHippedRoof(7.4, 7.4, 2.2, tx, ty + 17.15, tz, 0, true);
    // Boathouse cabin beside dock
    s.addBoxBottom(11, 4.4, 8, tx + 13, ty, tz - 8, 0.4);
    s.addGabledRoof(12, 8.8, 2.8, tx + 13, ty + 4.4, tz - 8, 0.4);
  }

  // ── 5. MOUNT KALAGA TRAILS ([-520, -680]) ──
  {
    const cx = -520;
    const cz = -680;
    const y = getGroundY(cx, cz);

    // Stepped stone summit observation deck
    s.addCylBottom(16, 19, 2.2, 12, cx, y, cz);
    s.addCylBottom(11, 12.5, 1.4, 12, cx, y + 2.2, cz);

    // Iconic tall braced fire-lookout tower
    const baseY = y + 3.6;
    const legH = 22;
    for (const sx of [-3.4, 3.4]) {
      for (const sz of [-3.4, 3.4]) {
        s.addSegmentBox(cx + sx, baseY, cz + sz, cx + sx * 0.68, baseY + legH, cz + sz * 0.68, 0.48, 0.48);
      }
    }
    // Cross-bracing tiers
    for (let tier = 0; tier < 3; tier++) {
      const y0 = baseY + tier * (legH / 3);
      const y1 = baseY + (tier + 1) * (legH / 3);
      s.addBoxBottom(6.4 - tier * 0.6, 0.25, 0.28, cx, y1, cz + 2.9 - tier * 0.25);
      s.addBoxBottom(6.4 - tier * 0.6, 0.25, 0.28, cx, y1, cz - 2.9 + tier * 0.25);
      s.addSegmentBox(cx - 2.9, y0, cz + 2.9, cx + 2.9, y1, cz + 2.9, 0.22, 0.22);
      s.addSegmentBox(cx + 2.9, y0, cz + 2.9, cx - 2.9, y1, cz + 2.9, 0.22, 0.22);
    }
    // Lookout catwalk & cab + hipped roof + antenna mast
    s.addBoxBottom(9.4, 0.45, 9.4, cx, baseY + legH, cz);
    s.addBoxBottom(6.0, 3.8, 6.0, cx, baseY + legH + 0.45, cz);
    s.addHippedRoof(8.8, 8.8, 2.5, cx, baseY + legH + 4.25, cz, 0, true);
    s.addCylBottom(0.14, 0.25, 6.5, 6, cx, baseY + legH + 6.75, cz);

    // Trailhead A-frame shelter
    s.addBoxBottom(10, 3.8, 7, cx + 24, y, cz + 18, -0.5);
    s.addGabledRoof(10.8, 7.6, 3.6, cx + 24, y + 3.8, cz + 18, -0.5);
  }

  // ── 6. MACALISTER GOLD MINE ([-170, -700]) ──
  {
    const cx = -170;
    const cz = -700;
    const y = getGroundY(cx, cz);

    // Stepped open-pit quarry benches
    for (let i = 0; i < 4; i++) {
      const rOuter = 44 - i * 8;
      s.addCylBottom(rOuter, rOuter + 2, 1.4, 16, cx, y + i * 1.4, cz);
    }

    // Timber headframe derrick tower with sheave wheel
    const ty = y + 5.6;
    for (const sx of [-4, 4]) {
      for (const sz of [-4, 4]) {
        s.addSegmentBox(cx + sx, ty, cz + sz, cx + sx * 0.42, ty + 20, cz + sz * 0.42, 0.6, 0.6);
      }
    }
    const wheel = new THREE.TorusGeometry(3.1, 0.35, 8, 18);
    s.addGeometry(wheel, cx, ty + 20.5, cz, 0, Math.PI * 0.5, 0);
    wheel.dispose();

    // Inclined ore conveyor truss bridge leading to crusher mill shed
    s.addSegmentBox(cx + 2, ty + 4, cz, cx + 32, y + 12.5, cz + 14, 3.2, 2.2);
    // Crusher warehouse shed
    s.addBoxBottom(22, 11.5, 16, cx + 38, y, cz + 16, -0.3);
    s.addGabledRoof(23, 17, 4.2, cx + 38, y + 11.5, cz + 16, -0.3);
    // Twin ore hoppers
    s.addCylBottom(4.0, 1.4, 7.5, 10, cx + 22, y + 4.5, cz + 16);
    s.addCylBottom(4.0, 1.4, 7.5, 10, cx + 22, y + 4.5, cz + 26);
  }

  // ── 7. CARGO SHIP WRECK ([-890, -340]) ──
  {
    const cx = -890;
    const cz = -340;
    const y = getGroundY(cx, cz);

    // Split steel freighter bow & stern sections tilted dramatically on shoal
    s.addBoxBottom(64, 11.5, 19, cx - 14, y, cz, 0.25);
    // Pointed bow wedge
    s.addCylBottom(0.8, 11, 12.5, 4, cx - 50, y, cz + 9, 0, 0.25, 0);
    // Split stern listing slightly
    s.addBoxBottom(42, 12.5, 19, cx + 44, y + 0.5, cz - 8, 0.42);
    // Bridge superstructure deck tiers
    s.addBoxBottom(18, 10.5, 16, cx + 48, y + 13, cz - 9, 0.42);
    s.addBoxBottom(13, 6.2, 14, cx + 50, y + 23.5, cz - 10, 0.42);
    // Bridge wings
    s.addBoxBottom(4.5, 2.6, 22, cx + 46, y + 26, cz - 9, 0.42);
    // Smokestack funnel & radar mast
    s.addCylBottom(2.2, 2.8, 9.5, 10, cx + 52, y + 29.7, cz - 11, 0, 0, -0.15);
    s.addCylBottom(0.28, 0.5, 12, 8, cx + 46, y + 29.7, cz - 8);
    // Ribbed cargo hold hatches & tilted containers
    for (let i = -24; i <= 6; i += 14) {
      s.addBoxBottom(10, 3.2, 13, cx + i, y + 11.5, cz - i * 0.22, 0.25);
    }
    s.addBoxBottom(6.5, 2.8, 2.6, cx + 14, y, cz + 18, -0.5);
    s.addBoxBottom(6.5, 2.8, 2.6, cx + 18, y + 2.8, cz + 21, 0.35);
    s.addBoxBottom(6.5, 2.8, 2.6, cx - 22, y, cz - 16, 0.8);
  }

  // ── 8. LUMMOX COUNTY ([160, -450]) ──
  {
    const cx = 160;
    const cz = -450;
    const y = getGroundY(cx, cz);

    // Local gridded town streets
    r.addBoxBottom(145, 0.22, 14, cx, y, cz);
    r.addBoxBottom(14, 0.22, 105, cx, y, cz);
    r.addBoxBottom(145, 0.2, 11, cx, y, cz - 42);

    // Colonnaded County Courthouse hall
    s.addBoxBottom(32, 12.5, 22, cx, y, cz - 24);
    s.addBoxBottom(34, 0.9, 24, cx, y + 12.5, cz - 24);
    s.addHippedRoof(33, 23, 5.2, cx, y + 13.4, cz - 24, 0, true);
    // Clock cupola tower
    s.addBoxBottom(7.5, 8.5, 7.5, cx, y + 16.2, cz - 24);
    s.addCylBottom(0.3, 4.4, 5.5, 4, cx, y + 24.7, cz - 24, 0, Math.PI * 0.25, 0);
    // Entry columns
    for (let i = -3; i <= 3; i++) {
      s.addCylBottom(0.42, 0.48, 10.5, 8, cx + i * 3.6, y, cz - 11.2);
    }

    // Elevated lattice water tower
    const wx = cx + 48;
    const wz = cz - 24;
    for (const sx of [-3.5, 3.5]) {
      for (const sz of [-3.5, 3.5]) {
        s.addSegmentBox(wx + sx, y, wz + sz, wx + sx * 0.65, y + 18, wz + sz * 0.65, 0.45, 0.45);
      }
    }
    s.addCylBottom(6.5, 6.5, 7.2, 16, wx, y + 18, wz);
    s.addCylBottom(0.3, 7.0, 3.8, 16, wx, y + 25.2, wz);

    // Flanking rural town houses & mid-rise depot
    addNeoclassicalVilla(s, cx - 44, y, cz + 22, Math.PI, 401);
    addCourtyardVilla(s, cx + 44, y, cz + 22, Math.PI, 402);
    addMidriseApartment(s, cx - 42, y, cz - 24, 0, 3, 403);
    s.addBoxBottom(28, 8.5, 14, cx - 32, y, cz - 62);
    s.addGabledRoof(29, 15, 3.4, cx - 32, y + 8.5, cz - 62);
  }

  // ── 9. PORT GELLHORN AT AMBROSIA ([560, 360]) ──
  {
    const cx = 560;
    const cz = 360;
    const y = getGroundY(cx, cz);

    // Stepped concrete quay apron & deep breakwater wall
    r.addBoxBottom(260, 0.35, 130, cx, y, cz - 10);
    s.addBoxBottom(260, 2.2, 6, cx, y - 0.5, cz + 56);
    // Breakwater jetty arm
    s.addBoxBottom(18, 3.2, 92, cx + 135, y - 0.5, cz + 92);

    // THREE Articulated Ship-to-Shore Gantry Cranes
    for (let i = 0; i < 3; i++) {
      const gx = cx - 80 + i * 74;
      const gz = cz + 46;
      // 4 tall portal legs
      for (const lx of [-6, 6]) {
        for (const lz of [-8, 8]) {
          s.addBoxBottom(1.6, 36, 1.6, gx + lx, y, gz + lz);
        }
      }
      // Horizontal girder portal & machinery house
      s.addBoxBottom(14.5, 3.6, 20, gx, y + 28, gz);
      s.addBoxBottom(11, 5.2, 11, gx, y + 31.6, gz - 2);
      // Long projecting seaward boom reaching over quay edge
      s.addBoxBottom(3.8, 2.4, 56, gx, y + 30.2, gz + 18);
      // Diagonal suspension stays from A-frame apex
      s.addSegmentBox(gx, y + 48, gz, gx, y + 32, gz + 44, 0.45, 0.45);
      s.addSegmentBox(gx, y + 48, gz, gx, y + 32, gz - 18, 0.45, 0.45);
      s.addBoxBottom(13.5, 1.8, 2.2, gx, y + 47, gz);
    }

    // Stacked Intermodal Container Yard
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const stacks = 1 + ((row + col * 2) % 3);
        const bx = cx - 95 + col * 18;
        const bz = cz + 14 - row * 12;
        for (let k = 0; k < stacks; k++) {
          s.addBoxBottom(13.5, 2.9, 3.2, bx, y + 0.35 + k * 2.95, bz);
        }
      }
    }

    // Multi-bay sawtooth shipping warehouses
    for (const wz of [cz - 52, cz - 86]) {
      s.addBoxBottom(96, 11.5, 26, cx + 10, y + 0.35, wz);
      for (let bay = -36; bay <= 36; bay += 24) {
        s.addGabledRoof(24, 27, 4.6, cx + 10 + bay, y + 11.85, wz, 0);
      }
    }

    // Cylindrical fuel tank farm
    for (let i = 0; i < 4; i++) {
      const tx = cx + 88 + (i % 2) * 26;
      const tz = cz - 14 - Math.floor(i / 2) * 26;
      s.addCylBottom(9.5, 9.5, 14, 20, tx, y + 0.35, tz);
      s.addCylBottom(8.2, 9.5, 1.6, 20, tx, y + 14.35, tz);
    }

    // Harbor Traffic Control Tower
    s.addCylBottom(3.8, 5.2, 28, 12, cx - 115, y + 0.35, cz - 46);
    s.addCylBottom(7.2, 5.2, 5.4, 12, cx - 115, y + 28.35, cz - 46);
    s.addCylBottom(7.8, 7.8, 1.1, 12, cx - 115, y + 33.75, cz - 46);
    s.addCylBottom(0.18, 0.3, 8.5, 6, cx - 115, y + 34.85, cz - 46);

    // Docked Intermodal Container Freighter moored beside the 3 gantry cranes
    const shipY = isFlatMode ? 0 : -1.2;
    const shipZ = cz + 88;
    s.addBoxBottom(148, 11.5, 22, cx - 18, shipY, shipZ, 0, 0.94);
    s.addCylBottom(0.8, 12.5, 13.0, 4, cx + 62, shipY, shipZ, 0, Math.PI * 0.25, 0, 0.94);
    // Multi-deck aft bridge house
    s.addBoxBottom(20, 14, 19, cx - 72, shipY + 11.5, shipZ, 0, 1.05);
    s.addBoxBottom(14, 7, 17, cx - 72, shipY + 25.5, shipZ, 0, 1.08);
    s.addBoxBottom(4.5, 2.8, 25, cx - 68, shipY + 29, shipZ, 0, 1.08);
    s.addCylBottom(2.2, 2.8, 8.5, 10, cx - 78, shipY + 32.5, shipZ);
    // Stacked container rows along ship deck
    for (let cxOff = -46; cxOff <= 38; cxOff += 16) {
      for (const czOff of [-6, 0, 6]) {
        const layers = 2 + ((cxOff + czOff) & 1);
        for (let k = 0; k < layers; k++) {
          s.addBoxBottom(13.5, 2.8, 3.0, cx + cxOff, shipY + 11.5 + k * 2.9, shipZ + czOff, 0, 1.02);
        }
      }
    }
  }

  // ── 10. GELLHORN INTERNATIONAL RACEWAY ([360, 70]) ──
  {
    const cx = 360;
    const cz = 70;
    const y = getGroundY(cx, cz);

    // Sweeping closed road-course circuit loop
    const trackPts = [
      new THREE.Vector3(cx - 108, y + 0.25, cz - 28),
      new THREE.Vector3(cx + 95, y + 0.25, cz - 36),
      new THREE.Vector3(cx + 122, y + 0.25, cz + 20),
      new THREE.Vector3(cx + 68, y + 0.25, cz + 72),
      new THREE.Vector3(cx + 12, y + 0.25, cz + 34),
      new THREE.Vector3(cx - 48, y + 0.25, cz + 76),
      new THREE.Vector3(cx - 118, y + 0.25, cz + 42),
    ];
    const curve = new THREE.CatmullRomCurve3(trackPts, true);
    const pts = curve.getPoints(96);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      r.addSegmentBox(a.x, a.y, a.z, b.x, b.y, b.z, 15, 0.45);
    }

    // Covered multi-tier Grandstand along main straight
    s.addBoxBottom(88, 11.5, 22, cx - 10, y, cz - 64);
    for (let tier = 0; tier < 5; tier++) {
      s.addBoxBottom(86, 1.4, 3.6, cx - 10, y + tier * 2.1, cz - 54 - tier * 3.4);
    }
    // Cantilevered canopy roof supported by structural columns
    s.addBoxBottom(92, 0.85, 26, cx - 10, y + 18.5, cz - 63);
    for (let col = -38; col <= 38; col += 19) {
      s.addBoxBottom(1.2, 18.5, 1.4, cx - 10 + col, y, cz - 72);
    }

    // Pit lane garage building with recessed bays
    s.addBoxBottom(72, 6.2, 13, cx - 10, y, cz - 14);
    s.addBoxBottom(74, 0.7, 15, cx - 10, y + 6.2, cz - 14);
    // Race control tower
    s.addBoxBottom(12, 19.5, 12, cx + 38, y, cz - 14);
    s.addBoxBottom(15, 4.2, 15, cx + 38, y + 19.5, cz - 14);

    // Overhead Start/Finish Gantry Bridge
    s.addBoxBottom(2.8, 11.5, 2.8, cx - 22, y, cz - 46);
    s.addBoxBottom(2.8, 11.5, 2.8, cx - 22, y, cz - 24);
    s.addBoxBottom(4.5, 3.2, 26, cx - 22, y + 9.2, cz - 35);
  }

  // ── 11. AMBROSIA RACEWAY PARK ([680, -180]) ──
  {
    const cx = 680;
    const cz = -180;
    const y = getGroundY(cx, cz);

    // Banked oval track built as radial ring segments
    const segs = 40;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const ax = cx + Math.cos(a0) * 76;
      const az = cz + Math.sin(a0) * 48;
      const bx = cx + Math.cos(a1) * 76;
      const bz = cz + Math.sin(a1) * 48;
      r.addSegmentBox(ax, y + 0.35, az, bx, y + 0.35, bz, 16, 0.7);
      // Outer barrier wall
      const ox0 = cx + Math.cos(a0) * 85;
      const oz0 = cz + Math.sin(a0) * 57;
      const ox1 = cx + Math.cos(a1) * 85;
      const oz1 = cz + Math.sin(a1) * 57;
      s.addSegmentBox(ox0, y + 1.5, oz0, ox1, y + 1.5, oz1, 1.2, 3.0);
    }

    // Stepped bleachers & press box along frontstretch
    for (let t = 0; t < 4; t++) {
      s.addBoxBottom(78, 2.2, 4.2, cx, y + t * 2.2, cz + 66 + t * 4.4);
    }
    s.addBoxBottom(24, 5.2, 8.5, cx, y + 11.5, cz + 82);
    // Infield garage bay buildings
    s.addBoxBottom(32, 6.2, 12, cx - 18, y, cz);
    s.addBoxBottom(24, 6.2, 12, cx + 22, y, cz);
  }

  // ── 12. THRILLBILLY MUD CLUB ([290, -170]) ──
  {
    const cx = 290;
    const cz = -170;
    const y = getGroundY(cx, cz);

    // Sculpted off-road berm loop & jump mounds
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const mx = cx + Math.cos(ang) * 34;
      const mz = cz + Math.sin(ang) * 28;
      const h = 1.8 + (i % 3) * 1.4;
      s.addCylBottom(3.5, 8.2, h, 10, mx, y, mz);
    }
    // Timber entrance arch gate
    s.addBoxBottom(1.6, 9.5, 1.6, cx - 9, y, cz + 44);
    s.addBoxBottom(1.6, 9.5, 1.6, cx + 9, y, cz + 44);
    s.addBoxBottom(21, 2.2, 2.4, cx, y + 8.6, cz + 44);
    // Covered spectator pavilion
    s.addBoxBottom(30, 0.9, 14, cx - 48, y, cz - 8);
    s.addGabledRoof(32, 15.5, 4.4, cx - 48, y + 7.5, cz - 8);
    for (const px of [-13, 0, 13]) {
      s.addBoxBottom(0.9, 7.5, 0.9, cx - 48 + px, y, cz - 14);
      s.addBoxBottom(0.9, 7.5, 0.9, cx - 48 + px, y, cz - 2);
    }
    // Service barn
    s.addBoxBottom(18, 7.2, 12, cx + 48, y, cz + 12);
    s.addGabledRoof(19, 13, 3.6, cx + 48, y + 7.2, cz + 12);
  }

  // ── 13. RODGERS RANCH ([620, -680]) ──
  {
    const cx = 620;
    const cz = -680;
    const y = getGroundY(cx, cz);

    // Main hipped-roof ranch house with wrap veranda
    addNeoclassicalVilla(s, cx - 22, y, cz + 16, 0, 701);
    // Gambrel barn with hayloft cupola
    s.addBoxBottom(26, 8.8, 17, cx + 26, y, cz - 8);
    s.addGabledRoof(27, 18, 6.2, cx + 26, y + 8.8, cz - 8);
    s.addBoxBottom(4.8, 3.6, 4.8, cx + 26, y + 14.5, cz - 8);
    s.addHippedRoof(5.6, 5.6, 2.2, cx + 26, y + 18.1, cz - 8, 0, true);
    // Twin cylindrical silos
    s.addCylBottom(4.2, 4.2, 17.5, 16, cx + 46, y, cz - 8);
    s.addCylBottom(0.3, 4.4, 3.2, 16, cx + 46, y + 17.5, cz - 8);
    s.addCylBottom(4.2, 4.2, 15.5, 16, cx + 46, y, cz - 20);
    s.addCylBottom(0.3, 4.4, 3.2, 16, cx + 46, y + 15.5, cz - 20);
    // Windmill lattice tower
    const wx = cx + 8;
    const wz = cz + 36;
    for (const sx of [-1.8, 1.8]) {
      for (const sz of [-1.8, 1.8]) {
        s.addSegmentBox(wx + sx, y, wz + sz, wx + sx * 0.28, y + 17, wz + sz * 0.28, 0.28, 0.28);
      }
    }
    s.addCyl(3.4, 3.4, 0.4, 12, wx, y + 17.5, wz + 0.8, Math.PI * 0.5, 0, 0);
    // Fenced paddock corral rails
    for (let i = -24; i <= 24; i += 8) {
      s.addBoxBottom(0.45, 2.1, 0.45, cx + i, y, cz - 36);
      s.addBoxBottom(0.45, 2.1, 0.45, cx + i, y, cz - 58);
    }
    s.addBoxBottom(48, 0.28, 0.28, cx, y + 1.5, cz - 36);
    s.addBoxBottom(48, 0.28, 0.28, cx, y + 1.5, cz - 58);
  }

  // ── 14. McKITRICH FARM ([250, -760]) ──
  {
    const cx = 250;
    const cz = -760;
    const y = getGroundY(cx, cz);

    // Contoured crop rows
    for (let row = 0; row < 6; row++) {
      s.addBoxBottom(62, 0.75, 2.2, cx - 22, y, cz + 18 + row * 6.5);
    }
    // Gabled farmhouse
    addCourtyardVilla(s, cx + 32, y, cz + 18, Math.PI, 801);
    // Equipment sheds
    s.addBoxBottom(28, 6.8, 14, cx - 32, y, cz - 26);
    s.addGabledRoof(29, 15, 3.2, cx - 32, y + 6.8, cz - 26);
    // Dual grain silos linked by overhead auger catwalk bridge
    s.addCylBottom(5.0, 5.0, 21, 18, cx + 18, y, cz - 26);
    s.addCylBottom(0.3, 5.2, 3.8, 18, cx + 18, y + 21, cz - 26);
    s.addCylBottom(5.0, 5.0, 21, 18, cx + 36, y, cz - 26);
    s.addCylBottom(0.3, 5.2, 3.8, 18, cx + 36, y + 21, cz - 26);
    s.addBoxBottom(18, 2.2, 2.8, cx + 27, y + 19.5, cz - 26);
  }

  // ── 15. KINGPIN HIDEOUTS ([760, 680]) ──
  {
    const cx = 760;
    const cz = 680;
    const y = getGroundY(cx, cz);

    // High perimeter masonry bastion walls & 4 corner guard turrets
    const hw = 48;
    const hd = 42;
    s.addBoxBottom(hw * 2, 7.2, 2.8, cx, y, cz - hd);
    s.addBoxBottom(hw * 2, 7.2, 2.8, cx, y, cz + hd);
    s.addBoxBottom(2.8, 7.2, hd * 2, cx - hw, y, cz);
    s.addBoxBottom(2.8, 7.2, hd * 2, cx + hw, y, cz);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        s.addCylBottom(5.2, 5.8, 12.5, 10, cx + sx * hw, y, cz + sz * hd);
        s.addCylBottom(6.0, 5.6, 1.4, 10, cx + sx * hw, y + 12.5, cz + sz * hd);
      }
    }

    // Main fortified brutalist-classical mansion
    s.addBoxBottom(42, 13.5, 28, cx, y, cz - 6);
    s.addBoxBottom(44, 1.1, 30, cx, y + 13.5, cz - 6);
    s.addHippedRoof(38, 24, 5.5, cx, y + 14.6, cz - 6, 0, true);
    for (let i = -3; i <= 3; i++) {
      s.addCylBottom(0.55, 0.62, 13.5, 10, cx + i * 5.2, y, cz + 9.2);
    }

    // Courtyard pool basin edge
    s.addBoxBottom(22, 0.7, 1.2, cx, y, cz + 20);
    s.addBoxBottom(22, 0.7, 1.2, cx, y, cz + 32);
    s.addBoxBottom(1.2, 0.7, 12, cx - 10.4, y, cz + 26);
    s.addBoxBottom(1.2, 0.7, 12, cx + 10.4, y, cz + 26);

    // Cantilevered circular helipad deck jutting east over cliff edge
    s.addCylBottom(13.5, 12.5, 1.4, 24, cx + 56, y + 1.2, cz + 14);
    s.addSegmentBox(cx + 42, y + 0.5, cz + 14, cx + 54, y + 1.2, cz + 14, 10, 1.4);
  }

  // ── 16. SPACESHIP HOUSE ([-720, 120]) ──
  {
    const cx = -720;
    const cz = 120;
    const y = getGroundY(cx, cz);

    // Circular stepped retaining plaza
    s.addCylBottom(32, 34, 1.1, 32, cx, y, cz);
    s.addCylBottom(24, 25, 0.9, 32, cx, y + 1.1, cz);

    // Flared retro-modern concrete support pylons
    const coreY = y + 2.0;
    s.addCylBottom(3.8, 5.2, 11.5, 16, cx, coreY, cz);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      s.addSegmentBox(
        cx + Math.cos(ang) * 14,
        coreY,
        cz + Math.sin(ang) * 14,
        cx + Math.cos(ang) * 9.5,
        coreY + 11.2,
        cz + Math.sin(ang) * 9.5,
        1.4,
        1.8
      );
    }

    // Iconic ribbed saucer residence volume using LatheGeometry!
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 10.2),
      new THREE.Vector2(14.0, 10.4),
      new THREE.Vector2(21.5, 13.0),
      new THREE.Vector2(22.2, 14.0),
      new THREE.Vector2(19.0, 15.2),
      new THREE.Vector2(18.0, 17.5),
      new THREE.Vector2(12.5, 19.6),
      new THREE.Vector2(5.5, 20.6),
      new THREE.Vector2(0.0, 21.0),
    ];
    const saucerGeo = new THREE.LatheGeometry(profile, 32);
    s.addGeometry(saucerGeo, cx, coreY, cz);
    saucerGeo.dispose();

    // Radial mullion fins around curved clerestory window band
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const fx = cx + Math.cos(ang) * 18.6;
      const fz = cz + Math.sin(ang) * 18.6;
      s.addBoxBottom(0.36, 2.8, 0.9, fx, coreY + 14.8, fz, -ang + Math.PI * 0.5);
    }

    // Domed skylight cupola on top
    const domeGeo = new THREE.SphereGeometry(5.6, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    s.addGeometry(domeGeo, cx, coreY + 20.5, cz);
    domeGeo.dispose();

    // Cantilevered sweeping entry stair ramp
    s.addSegmentBox(cx, coreY + 0.5, cz + 28, cx, coreY + 10.6, cz + 12, 4.2, 0.9);
  }

  return { structures: s, roads: r };
}
