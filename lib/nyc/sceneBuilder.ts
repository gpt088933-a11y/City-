import * as THREE from 'three';
import {
  getNycGroundCategory,
  getNycHeight,
  getManhattanWidthAtZ,
  isInsideBrooklynLand,
  isInsideCentralPark,
  isInsideJerseyLand,
  isInsideManhattanLand,
  MANHATTAN_GRADE_Y,
  PARK_WATER_LEVEL,
} from './terrain';
import { NycGeoBuilder } from './geometry';
import { buildAllNycLandmarks } from './landmarks';
import {
  addArtDecoSkyscraper,
  addBrooklynWarehouse,
  addBrownstoneRowhouse,
  addGlassCurtainTower,
  addPreWarMidrise,
  addSohoCastIronLoft,
} from './buildings';
import { createLeafSprigTexture, createTreeArchetypes, type TreeSpeciesId } from './trees';
import { NYC_PALETTE, type ColorRGB, type NycGroundMode, type NycRenderStyle, type NycStats } from './types';

function rand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const RESERVED_ZONES: Array<{ x: number; z: number; r: number }> = [
  { x: -105, z: 560, r: 42 }, // One WTC
  { x: -105, z: 608, r: 28 }, // Memorial Pool West
  { x: -56, z: 616, r: 28 }, // Memorial Pool East
  { x: 0, z: 150, r: 38 }, // Empire State Building
  { x: 155, z: 70, r: 32 }, // Chrysler Building
  { x: 125, z: -35, r: 24 }, // 432 Park Avenue
  { x: 14, z: 52, r: 26 }, // 30 Rockefeller Center
  { x: -54, z: -18, r: 22 }, // Central Park Tower
  { x: -12, z: 295, r: 28 }, // Flatiron Building
  { x: -45, z: 520, r: 30 }, // Woolworth Building
  { x: 0, z: 278, r: 24 }, // Madison Square Park
  { x: -120, z: 392, r: 22 }, // Washington Square Park
  { x: 278, z: 540, r: 28 }, // Brooklyn Bridge Manhattan tower
  { x: 286, z: 390, r: 26 }, // Manhattan Bridge Manhattan tower
];

function isReserved(x: number, z: number): boolean {
  for (const rz of RESERVED_ZONES) {
    if (Math.hypot(x - rz.x, z - rz.z) < rz.r) return true;
  }
  return false;
}

function createWaterBumpTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const wave =
        Math.sin(u * 5 + v * 2) * 0.35 +
        Math.cos(u * 3 - v * 7) * 0.25 +
        Math.sin(u * 11 + v * 9) * 0.15 +
        Math.cos(u * 17 - v * 13) * 0.1;
      const c = Math.max(0, Math.min(255, Math.round(128 + wave * 68)));
      const idx = (y * size + x) * 4;
      data[idx] = c;
      data[idx + 1] = c;
      data[idx + 2] = c;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(40, 40);
  tex.needsUpdate = true;
  return tex;
}

export interface NycSceneHandles {
  root: THREE.Group;
  stats: NycStats;
  applyRenderStyle: (style: NycRenderStyle) => void;
  applyGroundMode: (mode: NycGroundMode) => void;
  dispose: () => void;
}

export function buildNewYorkCityScene(): NycSceneHandles {
  const root = new THREE.Group();
  root.name = 'new_york_city_monochrome';
  const rng = rand(16241931);

  // ── Strictly Neutral Monochrome Gray Clay Materials ───────────────────────
  // Architectural detail reads purely through crisp lighting, shadows, and baked grayscale AO!
  const archClayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.04,
    vertexColors: true,
  });

  const treeBarkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.0,
    vertexColors: true,
  });

  const broadleafTex = createLeafSprigTexture('broadleaf');
  const pineTex = createLeafSprigTexture('pine');

  const broadleafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: broadleafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
    vertexColors: true,
  });

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pineTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.90,
    metalness: 0.0,
    vertexColors: true,
  });

  const terrainClayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
    vertexColors: true,
  });

  const waterBumpTex = createWaterBumpTexture();
  const waterClayMat = new THREE.MeshStandardMaterial({
    color: 0x6f7276,
    roughness: 0.65,
    metalness: 0.05,
    envMapIntensity: 0.14,
    bumpMap: waterBumpTex,
    bumpScale: 0.42,
    transparent: true,
    opacity: 0.92,
  });

  const flatGroundMat = new THREE.MeshStandardMaterial({
    color: 0xc5c5c5,
    roughness: 0.96,
    metalness: 0.0,
  });

  const floatingShadowMat = new THREE.ShadowMaterial({
    color: 0x181818,
    opacity: 0.4,
  });

  // ── 1. Monochrome NYC Terrain Heightfield ─────────────────────────────────
  const terrainSize = 2600;
  const terrainSegs = 148;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const tPos = terrainGeo.getAttribute('position');
  const tColors = new Float32Array(tPos.count * 3);
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const h = getNycHeight(x, z);
    tPos.setY(i, h);

    const cat = getNycGroundCategory(x, z);
    let col: ColorRGB = NYC_PALETTE.sidewalk;
    if (cat === 'park') col = NYC_PALETTE.parkGrass;
    else if (cat === 'rock') col = NYC_PALETTE.parkRock;
    else if (cat === 'waterbed') col = { r: 0.28, g: 0.28, b: 0.28 };
    else if (cat === 'seawall') col = NYC_PALETTE.darkConcrete;
    else col = { r: 0.72, g: 0.72, b: 0.72 };

    tColors[i * 3] = col.r;
    tColors[i * 3 + 1] = col.g;
    tColors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainClayMat);
  terrainMesh.name = 'nyc_terrain';
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  root.add(terrainMesh);

  // ── 2. Separate Rippled River/Harbor & Central Park Water Planes ──────────
  const waterGeo = new THREE.PlaneGeometry(5200, 5200, 1, 1);
  waterGeo.rotateX(-Math.PI * 0.5);
  const riverWaterMesh = new THREE.Mesh(waterGeo, waterClayMat);
  riverWaterMesh.name = 'hudson_east_river_water';
  riverWaterMesh.position.y = 0;
  riverWaterMesh.receiveShadow = true;
  root.add(riverWaterMesh);

  const parkWaterGeo = new THREE.PlaneGeometry(185, 360, 1, 1);
  parkWaterGeo.rotateX(-Math.PI * 0.5);
  const parkWaterMesh = new THREE.Mesh(parkWaterGeo, waterClayMat);
  parkWaterMesh.name = 'central_park_reservoir_lake';
  parkWaterMesh.position.set(-2, PARK_WATER_LEVEL, -265);
  parkWaterMesh.receiveShadow = true;
  root.add(parkWaterMesh);

  // Flat & floating alternatives
  const flatGroundMesh = new THREE.Mesh(waterGeo, flatGroundMat);
  flatGroundMesh.name = 'flat_shadow_plane';
  flatGroundMesh.position.y = MANHATTAN_GRADE_Y - 0.1;
  flatGroundMesh.receiveShadow = true;
  flatGroundMesh.visible = false;
  root.add(flatGroundMesh);

  const floatingShadowPlane = new THREE.Mesh(waterGeo, floatingShadowMat);
  floatingShadowPlane.name = 'floating_shadow_catcher';
  floatingShadowPlane.position.y = MANHATTAN_GRADE_Y - 0.12;
  floatingShadowPlane.receiveShadow = true;
  floatingShadowPlane.visible = false;
  root.add(floatingShadowPlane);

  const floatingGrid = new THREE.GridHelper(2400, 48, 0x686868, 0xbebebe);
  floatingGrid.name = 'metric_grid_50m';
  floatingGrid.position.y = MANHATTAN_GRADE_Y - 0.15;
  floatingGrid.visible = false;
  root.add(floatingGrid);

  // ── 3. Manhattan Street Grid, Sidewalk Curbs, Crosswalks & Piers ──────────
  const streetsBuilder = new NycGeoBuilder();
  const streetY = MANHATTAN_GRADE_Y;

  const avenueXs = [-215, -155, -108, 108, 165, 220];
  for (const ax of avenueXs) {
    streetsBuilder.addBoxBottom(18, 0.24, 1480, NYC_PALETTE.asphalt, ax, streetY, -55);
    // Crisp curb shoulders flanking avenues
    streetsBuilder.addBoxBottom(1.2, 0.34, 1480, NYC_PALETTE.sidewalk, ax - 9.6, streetY, -55);
    streetsBuilder.addBoxBottom(1.2, 0.34, 1480, NYC_PALETTE.sidewalk, ax + 9.6, streetY, -55);
    for (let z = -770; z <= 660; z += 22) {
      streetsBuilder.addBoxBottom(0.32, 0.29, 8.2, NYC_PALETTE.lanePaint, ax, streetY, z);
    }
  }
  for (const ax of [-52, 0, 52]) {
    streetsBuilder.addBoxBottom(17, 0.24, 760, NYC_PALETTE.asphalt, ax, streetY, 345);
    streetsBuilder.addBoxBottom(1.2, 0.34, 760, NYC_PALETTE.sidewalk, ax - 9.1, streetY, 345);
    streetsBuilder.addBoxBottom(1.2, 0.34, 760, NYC_PALETTE.sidewalk, ax + 9.1, streetY, 345);
    for (let z = -20; z <= 700; z += 22) {
      streetsBuilder.addBoxBottom(0.32, 0.29, 8.2, NYC_PALETTE.lanePaint, ax, streetY, z);
    }
  }
  // Cross streets neatly clipped inside Manhattan shoreline + crosswalk zebra stripes!
  for (let z = -760; z <= 680; z += 56) {
    const { west, east } = getManhattanWidthAtZ(z);
    const wIn = west + 14;
    const eIn = east - 14;
    if (eIn - wIn < 30) continue;
    if (z > -560 && z < -38) {
      const leftW = -108 - wIn;
      const rightW = eIn - 108;
      if (leftW > 8) streetsBuilder.addBoxBottom(leftW, 0.22, 12, NYC_PALETTE.asphalt, (wIn - 108) * 0.5, streetY, z);
      if (rightW > 8) streetsBuilder.addBoxBottom(rightW, 0.22, 12, NYC_PALETTE.asphalt, (eIn + 108) * 0.5, streetY, z);
    } else {
      streetsBuilder.addBoxBottom(eIn - wIn, 0.22, 12, NYC_PALETTE.asphalt, (eIn + wIn) * 0.5, streetY, z);
    }
    // Crosswalk zebra bars across central avenues
    for (const ax of avenueXs) {
      if (ax > wIn + 8 && ax < eIn - 8) {
        for (let sx = -6; sx <= 6; sx += 2.4) {
          streetsBuilder.addBoxBottom(0.95, 0.30, 2.2, NYC_PALETTE.lanePaint, ax + sx, streetY, z + 6.8);
          streetsBuilder.addBoxBottom(0.95, 0.30, 2.2, NYC_PALETTE.lanePaint, ax + sx, streetY, z - 6.8);
        }
      }
    }
  }

  // Central Park stone perimeter wall & main loop paths
  streetsBuilder.addBoxBottom(182, 0.16, 6.5, NYC_PALETTE.parkPath, 0, streetY + 0.35, -52);
  streetsBuilder.addBoxBottom(182, 0.16, 6.5, NYC_PALETTE.parkPath, 0, streetY + 0.35, -548);
  streetsBuilder.addBoxBottom(6.5, 0.16, 496, NYC_PALETTE.parkPath, -88, streetY + 0.35, -300);
  streetsBuilder.addBoxBottom(6.5, 0.16, 496, NYC_PALETTE.parkPath, 88, streetY + 0.35, -300);
  // Crisp low stone wall framing Central Park border
  streetsBuilder.addBoxBottom(204, 1.3, 1.2, NYC_PALETTE.limestone, 0, streetY, -39);
  streetsBuilder.addBoxBottom(204, 1.3, 1.2, NYC_PALETTE.limestone, 0, streetY, -562);
  streetsBuilder.addBoxBottom(1.2, 1.3, 523, NYC_PALETTE.limestone, -101, streetY, -300.5);
  streetsBuilder.addBoxBottom(1.2, 1.3, 523, NYC_PALETTE.limestone, 101, streetY, -300.5);

  // Waterfront piers with warehouse sheds & pilings
  for (const pz of [580, 460, 320, 180, 20, -140, -320, -480]) {
    const { west, east } = getManhattanWidthAtZ(pz);
    streetsBuilder.addBoxBottom(72, 1.4, 18, NYC_PALETTE.concrete, west - 32, 1.4, pz);
    streetsBuilder.addBoxBottom(50, 4.0, 11, NYC_PALETTE.darkConcrete, west - 32, 2.8, pz);
    if (Math.abs(pz - 540) > 55 && Math.abs(pz - 390) > 55) {
      streetsBuilder.addBoxBottom(56, 1.4, 15, NYC_PALETTE.concrete, east + 24, 1.4, pz);
    }
  }

  // Brooklyn waterfront esplanade & streets
  streetsBuilder.addBoxBottom(16, 0.25, 920, NYC_PALETTE.asphalt, 520, streetY, 220);
  streetsBuilder.addBoxBottom(16, 0.25, 920, NYC_PALETTE.asphalt, 620, streetY, 220);

  const streetsGeo = streetsBuilder.toBufferGeometry();
  const streetsMesh = new THREE.Mesh(streetsGeo, archClayMat);
  streetsMesh.name = 'nyc_streets_piers';
  streetsMesh.receiveShadow = true;
  streetsMesh.castShadow = true;
  root.add(streetsMesh);

  // ── 4. Iconic NYC Landmarks ───────────────────────────────────────────────
  const { landmarks } = buildAllNycLandmarks(() => MANHATTAN_GRADE_Y);
  const landmarksGeo = landmarks.toBufferGeometry();
  const landmarksMesh = new THREE.Mesh(landmarksGeo, archClayMat);
  landmarksMesh.name = 'nyc_landmarks';
  landmarksMesh.castShadow = true;
  landmarksMesh.receiveShadow = true;
  root.add(landmarksMesh);

  // ── 5. Dense Zoned NYC City Blocks ────────────────────────────────────────
  const cityBuilder = new NycGeoBuilder();
  let buildingsCount = 13;
  let seed = 100;

  for (let z = -720; z <= 690; z += 31) {
    for (let x = -252; x <= 252; x += 31) {
      if (!isInsideManhattanLand(x, z)) continue;
      if (isInsideCentralPark(x, z)) continue;
      if (isReserved(x, z)) continue;
      if (avenueXs.some((ax) => Math.abs(x - ax) < 13.5)) continue;
      if (z > -40 && [-52, 0, 52].some((ax) => Math.abs(x - ax) < 12.5)) continue;

      const jx = x + (rng() - 0.5) * 4.2;
      const jz = z + (rng() - 0.5) * 4.2;
      const rotY = rng() > 0.5 ? 0 : Math.PI * 0.5;
      seed += 17;

      const isFiDi = jz > 475;
      const isMidtown = jz > -35 && jz <= 275;
      const isVillageOrSoho = jz > 275 && jz <= 475;
      const isUptown = jz <= -35;

      if (isFiDi) {
        if (rng() > 0.42) {
          addGlassCurtainTower(cityBuilder, jx, streetY, jz, 18 + rng() * 7, 17 + rng() * 7, 46 + rng() * 72, rotY, seed);
        } else {
          addArtDecoSkyscraper(cityBuilder, jx, streetY, jz, 19 + rng() * 6, 18 + rng() * 6, 42 + rng() * 64, rotY, seed);
        }
        buildingsCount++;
      } else if (isMidtown) {
        const distCenter = Math.hypot(jx - 35, jz - 75);
        const hBoost = Math.max(0, 1 - distCenter / 290) * 58;
        if (rng() > 0.44) {
          addGlassCurtainTower(cityBuilder, jx, streetY, jz, 19 + rng() * 8, 17 + rng() * 7, 40 + hBoost + rng() * 48, rotY, seed);
        } else {
          addArtDecoSkyscraper(cityBuilder, jx, streetY, jz, 19 + rng() * 7, 18 + rng() * 6, 36 + hBoost + rng() * 42, rotY, seed);
        }
        buildingsCount++;
      } else if (isVillageOrSoho) {
        if (rng() > 0.42) {
          addSohoCastIronLoft(cityBuilder, jx, streetY, jz, 18 + rng() * 5, 16 + rng() * 4, rotY, seed);
          buildingsCount++;
        } else {
          addBrownstoneRowhouse(cityBuilder, jx - 7.8, streetY, jz, 0, seed);
          addBrownstoneRowhouse(cityBuilder, jx, streetY, jz, 0, seed + 1);
          addBrownstoneRowhouse(cityBuilder, jx + 7.8, streetY, jz, 0, seed + 2);
          buildingsCount += 3;
        }
      } else if (isUptown) {
        const nearPark = Math.abs(Math.abs(jx) - 135) < 42;
        if (nearPark && rng() > 0.35) {
          addArtDecoSkyscraper(cityBuilder, jx, streetY, jz, 19 + rng() * 6, 18 + rng() * 5, 36 + rng() * 34, rotY, seed);
          buildingsCount++;
        } else if (rng() > 0.32) {
          addPreWarMidrise(cityBuilder, jx, streetY, jz, 19 + rng() * 5, 17 + rng() * 4, rotY, seed);
          buildingsCount++;
        } else {
          addBrownstoneRowhouse(cityBuilder, jx - 7.8, streetY, jz, Math.PI, seed);
          addBrownstoneRowhouse(cityBuilder, jx, streetY, jz, Math.PI, seed + 1);
          addBrownstoneRowhouse(cityBuilder, jx + 7.8, streetY, jz, Math.PI, seed + 2);
          buildingsCount += 3;
        }
      }
    }
  }

  // Brooklyn / DUMBO
  for (let z = -260; z <= 740; z += 46) {
    for (let x = 495; x <= 760; x += 46) {
      if (!isInsideBrooklynLand(x, z)) continue;
      if (Math.abs(z - 540) < 28 || Math.abs(z - 390) < 26) continue;
      const by = getNycHeight(x, z);
      seed += 29;
      if (x < 570) {
        addBrooklynWarehouse(cityBuilder, x + (rng() - 0.5) * 6, by, z + (rng() - 0.5) * 6, 26 + rng() * 8, 22 + rng() * 6, 0, seed);
        buildingsCount++;
      } else if (rng() > 0.45) {
        addPreWarMidrise(cityBuilder, x, by, z, 22, 18, Math.PI * 0.5, seed);
        buildingsCount++;
      } else {
        addBrownstoneRowhouse(cityBuilder, x - 7.8, by, z, -Math.PI * 0.5, seed);
        addBrownstoneRowhouse(cityBuilder, x, by, z, -Math.PI * 0.5, seed + 1);
        buildingsCount += 2;
      }
    }
  }

  // New Jersey waterfront skyline
  for (let z = -540; z <= 480; z += 64) {
    for (let x = -710; x <= -560; x += 58) {
      if (!isInsideJerseyLand(x, z)) continue;
      const ny = getNycHeight(x, z);
      seed += 31;
      if (rng() > 0.4) {
        addGlassCurtainTower(cityBuilder, x, ny, z, 24, 22, 24 + rng() * 38, 0, seed);
      } else {
        addPreWarMidrise(cityBuilder, x, ny, z, 22, 20, 0, seed);
      }
      buildingsCount++;
    }
  }

  const cityGeo = cityBuilder.toBufferGeometry();
  const cityMesh = new THREE.Mesh(cityGeo, archClayMat);
  cityMesh.name = 'nyc_city_buildings';
  cityMesh.castShadow = true;
  cityMesh.receiveShadow = true;
  root.add(cityMesh);

  // ── 6. Realistic Instanced 4-Species Branching Leaf-Card 3D Trees ─────────
  const treeArchetypes = createTreeArchetypes();
  const treeLists: Record<TreeSpeciesId, Array<{ x: number; y: number; z: number; s: number; rot: number; tint: THREE.Color }>> = {
    elm: [],
    maple: [],
    plane: [],
    conifer: [],
  };

  const pushTree = (species: TreeSpeciesId, x: number, z: number, minScale = 0.85, maxScale = 1.42) => {
    const y = getNycHeight(x, z);
    if (y < 2.0) return;
    const s = minScale + rng() * (maxScale - minScale);
    const rot = rng() * Math.PI * 2;
    // STRICTLY neutral monochrome grayscale variation per tree!
    const k = 0.72 + rng() * 0.42;
    const tint = new THREE.Color(k, k, k);
    treeLists[species].push({ x, y: y - 0.15, z, s, rot, tint });
  };

  // Dense lush Central Park forest
  for (let i = 0; i < 1180; i++) {
    const tx = -99 + rng() * 198;
    const tz = -558 + rng() * 510;
    if (getNycHeight(tx, tz) < 3.0) continue;
    if (Math.hypot(tx + 12, tz + 260) < 25) continue;
    if (Math.hypot(tx + 28, tz + 92) < 19) continue;
    const roll = rng();
    if (roll < 0.40) pushTree('elm', tx, tz, 0.9, 1.55);
    else if (roll < 0.72) pushTree('maple', tx, tz, 0.88, 1.42);
    else pushTree('conifer', tx, tz, 0.95, 1.48);
  }

  // Sidewalk London Plane trees along Manhattan avenues
  for (const ax of [-108, 108, -52, 52, 165, -155]) {
    for (let z = -660; z <= 620; z += 44) {
      if (z > -565 && z < -38 && Math.abs(ax) < 100) continue;
      if (isInsideManhattanLand(ax - 11.2, z) && !isReserved(ax - 11.2, z)) {
        pushTree('plane', ax - 11.2, z, 0.65, 0.86);
      }
      if (isInsideManhattanLand(ax + 11.2, z) && !isReserved(ax + 11.2, z)) {
        pushTree('plane', ax + 11.2, z, 0.65, 0.86);
      }
    }
  }

  // Pocket parks & islands
  for (let i = 0; i < 52; i++) {
    pushTree(i % 2 === 0 ? 'elm' : 'maple', -80 + rng() * 160, 680 + rng() * 75, 0.8, 1.2);
  }
  for (let i = 0; i < 26; i++) {
    pushTree(i % 3 === 0 ? 'maple' : 'elm', -16 + rng() * 32, 260 + rng() * 28, 0.72, 1.08);
    pushTree(i % 2 === 0 ? 'elm' : 'plane', -138 + rng() * 36, 375 + rng() * 32, 0.72, 1.08);
  }
  for (let i = 0; i < 28; i++) {
    const a = rng() * Math.PI * 2;
    const rad = 20 + rng() * 16;
    pushTree(i % 2 === 0 ? 'elm' : 'maple', -135 + Math.cos(a) * rad, 1055 + Math.sin(a) * rad, 0.7, 1.02);
  }
  for (let i = 0; i < 58; i++) {
    const a = rng() * Math.PI * 2;
    const rad = rng() * 62;
    pushTree(i % 3 === 0 ? 'conifer' : 'elm', 180 + Math.cos(a) * rad, 965 + Math.sin(a) * rad, 0.8, 1.28);
  }
  for (let i = 0; i < 54; i++) {
    pushTree(i % 2 === 0 ? 'plane' : 'maple', 475 + rng() * 34, 180 + rng() * 480, 0.74, 1.08);
  }

  const treesGroup = new THREE.Group();
  treesGroup.name = 'nyc_trees_realistic_monochrome';
  const dummy = new THREE.Object3D();
  let totalTrees = 0;

  for (const species of ['elm', 'maple', 'plane', 'conifer'] as TreeSpeciesId[]) {
    const list = treeLists[species];
    if (list.length === 0) continue;
    totalTrees += list.length;
    const arch = treeArchetypes[species];
    const leafMat = species === 'conifer' ? pineMat : broadleafMat;
    const trunkInst = new THREE.InstancedMesh(arch.trunkGeo, treeBarkMat, list.length);
    const leafInst = new THREE.InstancedMesh(arch.foliageGeo, leafMat, list.length);
    trunkInst.name = `trees_${species}_trunks`;
    leafInst.name = `trees_${species}_foliage`;
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;

    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.setScalar(t.s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      leafInst.setMatrixAt(i, dummy.matrix);
      leafInst.setColorAt(i, t.tint);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    leafInst.instanceMatrix.needsUpdate = true;
    if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    leafInst.computeBoundingSphere();
    treesGroup.add(trunkInst);
    treesGroup.add(leafInst);
  }
  root.add(treesGroup);

  // ── 7. Architectural Edge Lines Overlay ───────────────────────────────────
  const edgeOverlayGroup = new THREE.Group();
  edgeOverlayGroup.name = 'nyc_architectural_edges';
  edgeOverlayGroup.visible = false;
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x242629, transparent: true, opacity: 0.44 });
  const lmEdges = new THREE.EdgesGeometry(landmarksGeo, 22);
  edgeOverlayGroup.add(new THREE.LineSegments(lmEdges, edgeMat));
  root.add(edgeOverlayGroup);

  const totalVerts =
    streetsBuilder.vertexCount +
    landmarks.vertexCount +
    cityBuilder.vertexCount +
    terrainGeo.getAttribute('position').count;
  const stats: NycStats = {
    triangles: Math.round(totalVerts / 3),
    vertices: totalVerts,
    buildingsCount,
    treesCount: totalTrees,
    drawCallsApprox: 16,
  };

  const applyGroundMode = (mode: NycGroundMode) => {
    terrainMesh.visible = mode === 'full_nyc';
    riverWaterMesh.visible = mode === 'full_nyc';
    parkWaterMesh.visible = mode === 'full_nyc';
    flatGroundMesh.visible = mode === 'flat';
    floatingShadowPlane.visible = mode === 'floating';
    floatingGrid.visible = mode === 'floating';
  };

  const applyRenderStyle = (style: NycRenderStyle) => {
    const isWire = style === 'wireframe';
    archClayMat.wireframe = isWire;
    terrainClayMat.wireframe = isWire;
    treeBarkMat.wireframe = isWire;
    broadleafMat.wireframe = isWire;
    pineMat.wireframe = isWire;
    waterClayMat.wireframe = isWire;
    edgeOverlayGroup.visible = style === 'edges';
  };

  const dispose = () => {
    terrainGeo.dispose();
    waterGeo.dispose();
    parkWaterGeo.dispose();
    streetsGeo.dispose();
    landmarksGeo.dispose();
    cityGeo.dispose();
    lmEdges.dispose();
    for (const k of Object.keys(treeArchetypes) as TreeSpeciesId[]) {
      treeArchetypes[k].trunkGeo.dispose();
      treeArchetypes[k].foliageGeo.dispose();
    }
    archClayMat.dispose();
    treeBarkMat.dispose();
    broadleafMat.dispose();
    pineMat.dispose();
    if (broadleafTex) broadleafTex.dispose();
    if (pineTex) pineTex.dispose();
    terrainClayMat.dispose();
    waterClayMat.dispose();
    if (waterBumpTex) waterBumpTex.dispose();
    flatGroundMat.dispose();
    floatingShadowMat.dispose();
    edgeMat.dispose();
  };

  return {
    root,
    stats,
    applyRenderStyle,
    applyGroundMode,
    dispose,
  };
}
