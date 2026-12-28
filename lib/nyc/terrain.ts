// Deterministic New York City terrain & hydrology heightfield.
// Real geography scaled proportionally:
// - Manhattan Island centered around X = 0 (-280..+280), Z = -820 (Harlem/Uptown) .. +760 (Battery Park)
// - Central Park centered X = -105..+105, Z = -560..-40 (real ~5:1 aspect represented cleanly)
// - Hudson River west of X = -280, East River east of X = +280
// - Brooklyn / DUMBO waterfront east of X = +460
// - New Jersey / Hoboken waterfront west of X = -540
// - Liberty Island at (-135, 1055), Governors Island at (+180, 965)

export const NYC_SEA_LEVEL = 0;
export const MANHATTAN_GRADE_Y = 4.2;
export const PARK_WATER_LEVEL = 2.6;

function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  return lerp(
    lerp(hash2D(ix, iz), hash2D(ix + 1, iz), u),
    lerp(hash2D(ix, iz + 1), hash2D(ix + 1, iz + 1), u),
    v
  );
}

export function fbm(x: number, z: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += noise2D(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return val / norm;
}

function radial(x: number, z: number, cx: number, cz: number, inner: number, outer: number): number {
  return 1 - smoothstep(inner, outer, Math.hypot(x - cx, z - cz));
}

function rectMask(
  x: number,
  z: number,
  cx: number,
  cz: number,
  hw: number,
  hd: number,
  blend: number
): number {
  const dx = Math.max(0, Math.abs(x - cx) - hw);
  const dz = Math.max(0, Math.abs(z - cz) - hd);
  return 1 - smoothstep(0, blend, Math.hypot(dx, dz));
}

/**
 * Computes east/west X shoreline boundaries for Manhattan Island at any north-south Z.
 */
export function getManhattanWidthAtZ(z: number): { west: number; east: number } {
  // Subtle authentic tapering at Battery Park tip (south, z -> +760)
  let west = -275;
  let east = 275;

  if (z > 420) {
    const t = smoothstep(420, 790, z);
    west = lerp(-275, -135, t * 0.72);
    east = lerp(275, 115, t * 0.78);
  }
  // Gentle Lower East Side / East River bend
  if (z > 180 && z < 560) {
    const bend = Math.sin(((z - 180) / 380) * Math.PI);
    east += bend * 32;
  }
  // Slight widening around Midtown/Upper Manhattan
  if (z < -120) {
    const widen = smoothstep(-120, -450, z);
    west -= widen * 12;
    east += widen * 18;
  }
  return { west, east };
}

export function isInsideCentralPark(x: number, z: number): boolean {
  return x >= -106 && x <= 106 && z >= -565 && z <= -38;
}

export function isInsideManhattanLand(x: number, z: number): boolean {
  if (z < -850 || z > 785) return false;
  const { west, east } = getManhattanWidthAtZ(z);
  return x >= west && x <= east;
}

export function isInsideBrooklynLand(x: number, z: number): boolean {
  return x >= 455 && x <= 980 && z >= -360 && z <= 840;
}

export function isInsideJerseyLand(x: number, z: number): boolean {
  return x <= -535 && x >= -980 && z >= -760 && z <= 640;
}

/**
 * Computes terrain height in meters at world coordinates (x, z).
 * Negative values are submerged Hudson/East River & Upper Bay seabed.
 */
export function getNycHeight(x: number, z: number): number {
  let h = -11.5; // Harbor & river seabed

  // 1. Manhattan Island engineered seawall edge + flat street grid
  if (z > -890 && z < 815) {
    const { west, east } = getManhattanWidthAtZ(z);
    const halfW = (east - west) * 0.5;
    const centerX = (east + west) * 0.5;
    const mMask = rectMask(x, z, centerX, -35, halfW - 6, 815, 22);
    h = lerp(h, MANHATTAN_GRADE_Y, mMask);
  }

  // 2. Central Park rolling hills, granite outcrops, Reservoir & Lake!
  const parkMask = rectMask(x, z, 0, -301, 102, 260, 12);
  if (parkMask > 0.001) {
    const hills = (fbm(x * 0.014 + 3.2, z * 0.012 + 1.4, 4) - 0.35) * 14.0;
    const outcrop1 = radial(x, z, -52, -165, 10, 48) * 9.5; // Rat Rock / scenic ridge
    const outcrop2 = radial(x, z, 54, -445, 12, 56) * 11.0; // North Woods bluff
    let parkH = MANHATTAN_GRADE_Y + Math.max(-1.0, hills) + outcrop1 + outcrop2;

    // Jacqueline Kennedy Onassis Reservoir (large rectangular-oval basin north)
    const resMask = rectMask(x, z, 2, -370, 56, 68, 16);
    parkH = lerp(parkH, -0.4, resMask * 0.96);

    // The Lake (scenic winding southern pond crossed by Bow Bridge)
    const lakeA = radial(x, z, -26, -155, 18, 38);
    const lakeB = radial(x, z, 18, -140, 14, 34);
    parkH = lerp(parkH, -0.2, Math.max(lakeA, lakeB) * 0.95);

    h = lerp(h, parkH, parkMask);
  }

  // 3. Brooklyn / DUMBO waterfront rising gently to Brooklyn Heights bluff
  const bkMask = rectMask(x, z, 725, 240, 260, 580, 32);
  if (bkMask > 0.001) {
    const bluff = smoothstep(490, 620, x) * 6.5;
    h = lerp(h, MANHATTAN_GRADE_Y + bluff, bkMask);
  }

  // 4. New Jersey / Hoboken western river bank (gentle Palisades slope)
  const njMask = rectMask(x, z, -765, -60, 220, 690, 56);
  if (njMask > 0.001) {
    const palisades = smoothstep(-580, -820, x) * 18.0;
    const ridgeNoise = (fbm(x * 0.008, z * 0.008, 3) - 0.5) * 6.5;
    h = lerp(h, MANHATTAN_GRADE_Y + palisades + ridgeNoise, njMask);
  }

  // 5. Liberty Island (Upper Bay southwest of Battery Park)
  const libMask = radial(x, z, -135, 1055, 28, 50);
  h = lerp(h, 3.6, libMask);

  // 6. Governors Island (south of Lower Manhattan)
  const govMask = radial(x, z, 180, 965, 58, 92);
  h = lerp(h, 3.8 + fbm(x * 0.02, z * 0.02, 2) * 3.5, govMask);

  // Subtle natural seabed undulations
  if (h < 0.2) {
    h += (fbm(x * 0.008, z * 0.008, 2) - 0.5) * 1.8;
  }

  return h;
}

/**
 * Classifies ground surface material color at (x, z) for the realistic NYC terrain mesh.
 */
export function getNycGroundCategory(x: number, z: number): 'park' | 'rock' | 'waterbed' | 'city' | 'seawall' {
  const h = getNycHeight(x, z);
  if (h < 0.5) return 'waterbed';
  if (isInsideCentralPark(x, z)) {
    if (h > 11.5) return 'rock';
    return 'park';
  }
  if (x < -640 && h > 9.0) return 'park';
  if (Math.hypot(x - 180, z - 965) < 76) return 'park';
  if (Math.hypot(x + 135, z - 1055) < 40) return 'park';
  if (h < 3.5) return 'seawall';
  return 'city';
}
