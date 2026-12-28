// Reference-guided reconstructed island terrain heightfield.
// Decoded directly from jbzy7ucq6jqh1_458f1483.jpg (relief/bathymetry) and aligned
// with 1lyweocq6jqh1_d6c008a6.jpg (coastline, bays, inlets, barrier islands, rivers).
// Coordinate system: right-handed Y-up, 1 unit = 1 meter, sea level Y = 0.

import { sampleReconstructedIslandHeight } from './generated/islandHeightmap';

export const WORLD_HALF_SIZE = 1400;
export const SEA_LEVEL = 0;
export const COTTONMOUTH_LAKE_LEVEL = 11.0;

// Key geographic anchor coordinates measured directly from the reconstructed heightmap
export const RECONSTRUCTED_PEAK_XZ: readonly [number, number] = [80.6, -755.0];
export const GOOSE_KEY_XZ: readonly [number, number] = [-380.0, 1040.0];
export const KEY_LENTO_SOUTH_XZ: readonly [number, number] = [170.0, 1030.0];

function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += valueNoise2D(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return value / norm;
}

/**
 * Returns reference-guided island elevation in meters at world coordinates (x, z).
 * Fully deterministic and continuous so landmarks, trees, bridges, and coastlines align cleanly.
 */
export function getTerrainHeight(x: number, z: number): number {
  const baseH = sampleReconstructedIslandHeight(x, z);

  // Subtle rock-facet micro-relief ONLY on higher steep slopes (> 24m) so shorelines,
  // canals, barrier islands, and flat urban pads stay razor-faithful to the reference map.
  if (baseH > 24.0) {
    const mountainBlend = smoothstep(24.0, 92.0, baseH);
    const fineDetail = (fbm2D(x * 0.022 + 3.7, z * 0.022 + 8.9, 3) - 0.5) * 4.2;
    return baseH + fineDetail * mountainBlend;
  }

  // Gentle outer fade beyond the 2800m heightmap bounds down to deep ocean floor (-25.5m)
  const edgeFade = smoothstep(WORLD_HALF_SIZE - 80, WORLD_HALF_SIZE + 520, Math.max(Math.abs(x), Math.abs(z)));
  return lerp(baseH, -25.5, edgeFade);
}

export function getTerrainSlope(x: number, z: number, step = 4): number {
  const hx1 = getTerrainHeight(x + step, z);
  const hx0 = getTerrainHeight(x - step, z);
  const hz1 = getTerrainHeight(x, z + step);
  const hz0 = getTerrainHeight(x, z - step);
  const dx = (hx1 - hx0) / (step * 2);
  const dz = (hz1 - hz0) / (step * 2);
  return Math.hypot(dx, dz);
}

export function sampleElevationCrossSection(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  samples = 64
): { dist: number; elevation: number }[] {
  const totalLen = Math.hypot(bx - ax, bz - az);
  const out: { dist: number; elevation: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = lerp(ax, bx, t);
    const z = lerp(az, bz, t);
    out.push({
      dist: t * totalLen,
      elevation: getTerrainHeight(x, z),
    });
  }
  return out;
}

export function isUnderwater(y: number): boolean {
  return y < SEA_LEVEL;
}
