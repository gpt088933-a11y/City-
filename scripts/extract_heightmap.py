#!/usr/bin/env python3
"""
Reference-Guided Terrain Reconstruction Pipeline (Stdlib Python + ImageMagick)
Reads the uploaded elevation/bathymetry relief image (jbzy7ucq6jqh1_458f1483.jpg),
preserves exact island proportions on an ocean-padded square metric canvas,
decodes hypsometric land elevations + shallow/deep ocean bathymetry + carved
river/canal/lake channels, refines slopes smoothly while preserving ridge crests,
and emits:
  1. public/assets/terrain/heightmap_16bit.png   (512x512 TRUE 16-bit grayscale PNG)
  2. public/assets/terrain/heightmap_preview.png (512x512 8-bit preview for QA)
  3. public/assets/terrain/heightmap_stats.json  (metric bounds & sea-level mapping)
  4. lib/world/generated/islandHeightmap.ts      (192x192 Uint16 synchronous sampler)
"""

import base64
import json
import math
import os
import struct
import subprocess
import zlib

RELIEF_SRC = "public/assets/aistudio/jbzy7ucq6jqh1_458f1483.jpg"
OUT_DIR = "public/assets/terrain"
TS_OUT = "lib/world/generated/islandHeightmap.ts"

MIN_ELEV = -26.0
MAX_ELEV = 182.0
FULL_SIZE = 512
RUNTIME_SIZE = 192
WORLD_HALF_SIZE = 1400.0


def decode_rgb_square(src_path: str, size: int, bg_hex: str = "#163d63") -> bytes:
    """Center-fits the reference image onto a square canvas preserving aspect ratio."""
    cmd = [
        "convert",
        src_path,
        "-resize",
        f"{size}x{size}",
        "-background",
        bg_hex,
        "-gravity",
        "center",
        "-extent",
        f"{size}x{size}",
        "-depth",
        "8",
        "rgb:-",
    ]
    return subprocess.check_output(cmd)


def clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else hi if v > hi else v


def rgb_to_elevation(r: int, g: int, b: int) -> float:
    """
    Decodes hypsometric relief colors from jbzy7ucq6jqh1_458f1483.jpg into meters.
    Ocean navy: ~(-26..-14m)
    Turquoise shelf: ~(-14..-0.4m)
    Rivers/channels/lakes: ~(-2.4m)
    Lowland green plains & wetlands: ~(+1.5..+28m)
    Upland yellow/tan hills: ~(+28..+92m)
    Steep rocky brown ridges: ~(+92..+145m)
    White alpine summit peak: ~(+145..+182m)
    """
    rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
    lum = 0.299 * rf + 0.587 * gf + 0.114 * bf

    # Detect alpine snow/white mountain peak (very bright neutral-warm)
    max_c = max(rf, gf, bf)
    min_c = min(rf, gf, bf)
    sat = 0.0 if max_c < 1e-4 else (max_c - min_c) / max_c

    if lum > 0.62 and sat < 0.24:
        t = clamp((lum - 0.62) / 0.34, 0.0, 1.0)
        return 132.0 + t * 50.0

    # Detect water (blue dominates green significantly)
    if bf > gf + 0.032 and bf > rf + 0.085:
        # Deep ocean navy vs bright shallow turquoise shelf vs inland blue channels
        shallow_t = clamp((gf - 0.22) / 0.44, 0.0, 1.0)
        depth = -25.5 + (shallow_t ** 1.06) * 23.8
        return clamp(depth, MIN_ELEV, -1.2)

    # Detect greenish-blue tidal shoal right at beach transition
    if bf >= gf - 0.025 and bf > rf + 0.085:
        return -1.8 + clamp((gf - rf) * 2.8, 0.0, 1.0) * 1.1

    # LAND — distinguish green lowlands vs warm ochre/tan/brown mountains!
    warm = rf - bf
    yellow_tan = clamp((rf - gf + 0.25) / 0.50, 0.0, 1.0)

    if rf > gf + 0.035 and bf < gf:
        # Warm tan / sandy rock / high mountain brown ridges
        ridge_t = clamp((rf - gf) / 0.26, 0.0, 1.0)
        bright_rock = clamp((lum - 0.34) / 0.36, 0.0, 1.0)
        return 64.0 + ridge_t * 38.0 + bright_rock * 46.0

    # Lowland -> upland green ramp using luminance + subtle yellow warmth
    # Keep flat coastal plains around 4..14m and sculpted hills rising cleanly to 35..78m
    green_t = clamp((lum - 0.24) / 0.44, 0.0, 1.0)
    base_land = 2.6 + (green_t ** 1.05) * 38.0 + yellow_tan * 32.0 + clamp(warm * 24.0, 0.0, 28.0)
    return clamp(base_land, 2.2, 132.0)


def smooth_grid(grid: list[float], size: int, passes: int = 2) -> list[float]:
    """Gentle 3x3 weighted Gaussian smoothing removing JPEG banding while preserving ridges."""
    cur = grid[:]
    for _ in range(passes):
        nxt = [0.0] * (size * size)
        for y in range(size):
            y0 = max(0, y - 1)
            y1 = min(size - 1, y + 1)
            for x in range(size):
                x0 = max(0, x - 1)
                x1 = min(size - 1, x + 1)
                c = cur[y * size + x]
                acc = c * 4.0
                acc += (cur[y0 * size + x] + cur[y1 * size + x] + cur[y * size + x0] + cur[y * size + x1]) * 2.0
                acc += cur[y0 * size + x0] + cur[y0 * size + x1] + cur[y1 * size + x0] + cur[y1 * size + x1]
                avg = acc / 16.0
                # Edge-aware blend: preserve dramatic shoreline drops & mountain ridge crests!
                diff = abs(avg - c)
                weight = 0.65 if diff < 12.0 else 0.28
                nxt[y * size + x] = c * (1.0 - weight) + avg * weight
        cur = nxt
    return cur


def resample_bilinear(src: list[float], src_n: int, dst_n: int) -> list[float]:
    out = [0.0] * (dst_n * dst_n)
    scale = (src_n - 1) / (dst_n - 1)
    for dy in range(dst_n):
        sy = dy * scale
        y0 = int(sy)
        y1 = min(src_n - 1, y0 + 1)
        fy = sy - y0
        for dx in range(dst_n):
            sx = dx * scale
            x0 = int(sx)
            x1 = min(src_n - 1, x0 + 1)
            fx = sx - x0
            v00 = src[y0 * src_n + x0]
            v10 = src[y0 * src_n + x1]
            v01 = src[y1 * src_n + x0]
            v11 = src[y1 * src_n + x1]
            top = v00 * (1.0 - fx) + v10 * fx
            bot = v01 * (1.0 - fx) + v11 * fx
            out[dy * dst_n + dx] = top * (1.0 - fy) + bot * fy
    return out


def png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", zlib.crc32(chunk_type + data) & 0xFFFFFFFF)


def write_grayscale_png(path: str, width: int, height: int, bit_depth: int, rows: bytes) -> None:
    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", width, height, bit_depth, 0, 0, 0, 0)
    compressed = zlib.compress(rows, level=6)
    with open(path, "wb") as f:
        f.write(sig)
        f.write(png_chunk(b"IHDR", ihdr))
        f.write(png_chunk(b"IDAT", compressed))
        f.write(png_chunk(b"IEND", b""))


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(TS_OUT), exist_ok=True)

    print(f"Decoding {RELIEF_SRC} -> {FULL_SIZE}x{FULL_SIZE} RGB...")
    rgb = decode_rgb_square(RELIEF_SRC, FULL_SIZE, "#163d63")

    elev = [0.0] * (FULL_SIZE * FULL_SIZE)
    for i in range(FULL_SIZE * FULL_SIZE):
        r, g, b = rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]
        elev[i] = rgb_to_elevation(r, g, b)

    # Apply 2 edge-preserving Gaussian passes to eliminate JPEG compression ripples
    elev = smooth_grid(elev, FULL_SIZE, passes=2)

    # Fade very outer 6% frame seamlessly down to deep ocean floor (-25.5m)
    for y in range(FULL_SIZE):
        for x in range(FULL_SIZE):
            nx = abs((x / (FULL_SIZE - 1)) * 2.0 - 1.0)
            ny = abs((y / (FULL_SIZE - 1)) * 2.0 - 1.0)
            edge = max(nx, ny)
            if edge > 0.90:
                t = clamp((edge - 0.90) / 0.10, 0.0, 1.0)
                t = t * t * (3.0 - 2.0 * t)
                idx = y * FULL_SIZE + x
                elev[idx] = elev[idx] * (1.0 - t) + (-25.5) * t

    e_min = min(elev)
    e_max = max(elev)
    land_px = sum(1 for v in elev if v >= 0.0)
    land_frac = land_px / (FULL_SIZE * FULL_SIZE)

    span = MAX_ELEV - MIN_ELEV
    # 1. Write TRUE 16-bit grayscale PNG (big-endian uint16 scanlines)
    rows16 = bytearray()
    for y in range(FULL_SIZE):
        rows16.append(0)  # PNG filter type None
        base = y * FULL_SIZE
        for x in range(FULL_SIZE):
            norm = clamp((elev[base + x] - MIN_ELEV) / span, 0.0, 1.0)
            q = int(round(norm * 65535.0))
            rows16.append((q >> 8) & 0xFF)
            rows16.append(q & 0xFF)

    png16_path = os.path.join(OUT_DIR, "heightmap_16bit.png")
    write_grayscale_png(png16_path, FULL_SIZE, FULL_SIZE, 16, bytes(rows16))

    # 2. Write 8-bit preview PNG for visual QA inspection
    rows8 = bytearray()
    for y in range(FULL_SIZE):
        rows8.append(0)
        base = y * FULL_SIZE
        for x in range(FULL_SIZE):
            norm = clamp((elev[base + x] - MIN_ELEV) / span, 0.0, 1.0)
            rows8.append(int(round(norm * 255.0)))
    preview_path = os.path.join(OUT_DIR, "heightmap_preview.png")
    write_grayscale_png(preview_path, FULL_SIZE, FULL_SIZE, 8, bytes(rows8))

    # 3. Write runtime 192x192 Uint16 synchronous TypeScript heightmap sampler
    runtime_elev = resample_bilinear(elev, FULL_SIZE, RUNTIME_SIZE)
    packed = bytearray(RUNTIME_SIZE * RUNTIME_SIZE * 2)
    for i, val in enumerate(runtime_elev):
        norm = clamp((val - MIN_ELEV) / span, 0.0, 1.0)
        q = int(round(norm * 65535.0))
        packed[i * 2] = q & 0xFF  # little-endian
        packed[i * 2 + 1] = (q >> 8) & 0xFF
    b64 = base64.b64encode(bytes(packed)).decode("ascii")

    ts_code = f"""// AUTO-GENERATED by scripts/extract_heightmap.py from jbzy7ucq6jqh1_458f1483.jpg
// Reference-guided island elevation & bathymetry heightfield ({RUNTIME_SIZE}x{RUNTIME_SIZE} Uint16).
// Coordinate mapping: world X,Z in [-{WORLD_HALF_SIZE}, +{WORLD_HALF_SIZE}] meters.

export const HEIGHTMAP_SIZE = {RUNTIME_SIZE};
export const HEIGHTMAP_MIN_ELEV = {MIN_ELEV:.1f};
export const HEIGHTMAP_MAX_ELEV = {MAX_ELEV:.1f};
export const HEIGHTMAP_SPAN = HEIGHTMAP_MAX_ELEV - HEIGHTMAP_MIN_ELEV;
export const HEIGHTMAP_HALF_WORLD = {WORLD_HALF_SIZE:.1f};

const HEIGHTMAP_B64 = "{b64}";

let _cachedSamples: Uint16Array | null = null;

function decodeBase64ToUint16(b64: string): Uint16Array {{
  let bytes: Uint8Array;
  if (typeof atob === 'function') {{
    const bin = atob(b64);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  }} else {{
    const buf = Buffer.from(b64, 'base64');
    bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }}
  const count = HEIGHTMAP_SIZE * HEIGHTMAP_SIZE;
  const out = new Uint16Array(count);
  for (let i = 0; i < count; i++) {{
    out[i] = bytes[i * 2] | (bytes[i * 2 + 1] << 8);
  }}
  return out;
}}

function getSamples(): Uint16Array {{
  if (!_cachedSamples) _cachedSamples = decodeBase64ToUint16(HEIGHTMAP_B64);
  return _cachedSamples;
}}

export function sampleReconstructedIslandHeight(x: number, z: number): number {{
  const samples = getSamples();
  const u = (x + HEIGHTMAP_HALF_WORLD) / (HEIGHTMAP_HALF_WORLD * 2);
  const v = (z + HEIGHTMAP_HALF_WORLD) / (HEIGHTMAP_HALF_WORLD * 2);
  if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return -25.5;

  const fx = u * (HEIGHTMAP_SIZE - 1);
  const fz = v * (HEIGHTMAP_SIZE - 1);
  const x0 = Math.floor(fx);
  const z0 = Math.floor(fz);
  const x1 = Math.min(HEIGHTMAP_SIZE - 1, x0 + 1);
  const z1 = Math.min(HEIGHTMAP_SIZE - 1, z0 + 1);
  const tx = fx - x0;
  const tz = fz - z0;

  const h00 = samples[z0 * HEIGHTMAP_SIZE + x0];
  const h10 = samples[z0 * HEIGHTMAP_SIZE + x1];
  const h01 = samples[z1 * HEIGHTMAP_SIZE + x0];
  const h11 = samples[z1 * HEIGHTMAP_SIZE + x1];

  const top = h00 * (1 - tx) + h10 * tx;
  const bot = h01 * (1 - tx) + h11 * tx;
  const q = top * (1 - tz) + bot * tz;
  return HEIGHTMAP_MIN_ELEV + (q / 65535) * HEIGHTMAP_SPAN;
}}
"""
    with open(TS_OUT, "w", encoding="utf-8") as f:
        f.write(ts_code)

    stats = {
        "sourceReliefImage": RELIEF_SRC,
        "sourceCoastlineImage": "public/assets/aistudio/1lyweocq6jqh1_d6c008a6.jpg",
        "heightmap16BitPng": png16_path,
        "resolution": FULL_SIZE,
        "runtimeResolution": RUNTIME_SIZE,
        "worldSizeMeters": WORLD_HALF_SIZE * 2,
        "minElevationMeters": round(e_min, 2),
        "maxElevationMeters": round(e_max, 2),
        "encodedRangeMeters": [MIN_ELEV, MAX_ELEV],
        "seaLevelUint16": int(round((-MIN_ELEV / span) * 65535.0)),
        "landAreaFraction": round(land_frac, 4),
    }
    stats_path = os.path.join(OUT_DIR, "heightmap_stats.json")
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)

    print("Reconstruction complete:")
    print(json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
