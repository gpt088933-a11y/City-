import test from 'node:test';
import assert from 'node:assert/strict';
import poisData from '../../config/poi_register.json';
import regionsData from '../../config/regions.json';
import roadsData from '../../config/road_network.json';
import worldConfigData from '../../config/world_config.json';
import { getTerrainHeight, getTerrainSlope, sampleElevationCrossSection } from './terrain';
import { REQUIRED_POI_NAMES, validateWorldData, calculatePoiDistanceMeters } from './validation';
import {
  buildKeyLentoBoulevardDistrict,
  PLACED_UNIQUE_BUILDING_IDS,
  addOpenDoorwayPortal,
  addFramedLoggiaMidrise,
  addCantileverModernBlock,
  addRibbonHighriseTower,
  addCornerShophouse,
  addCylindricalDrumTower,
  addTwinSpireSkyscraper,
} from './architecture';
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
  buildBranchingBroadleafOakGeo,
  buildDetailedConiferSpruceGeo,
  buildUrbanGrateTreeGeo,
  buildWeepingWillowGeo,
  buildBareSculpturalTreeGeo,
  buildSlattedParkBenchGeo,
} from './trees';
import { PartCollector } from './geometryUtils';
import type { PoiEntry, RegionPolygon, RoadSegment } from './types';

const pois = poisData as unknown as PoiEntry[];
const regions = regionsData as unknown as RegionPolygon[];
const roads = roadsData as unknown as RoadSegment[];

test('preserves all 17 user-provided POI names across groups A, B, and C', () => {
  assert.equal(pois.length, 17);
  const names = new Set(pois.map((p) => p.name));
  for (const required of REQUIRED_POI_NAMES) {
    assert.equal(names.has(required), true, `Missing POI: ${required}`);
  }
});

test('world config enforces single neutral gray untextured material policy', () => {
  assert.equal(worldConfigData.materialPolicy.singleNeutralGray, true);
  assert.equal(worldConfigData.materialPolicy.texturesAllowed, false);
  assert.equal(worldConfigData.materialPolicy.imageMapsAllowed, false);
  assert.equal(worldConfigData.materialPolicy.decalsAllowed, false);
});

test('terrain heightfield is deterministic and places underwater reefs below sea level', () => {
  const h1 = getTerrainHeight(-680, 660);
  const h2 = getTerrainHeight(-680, 660);
  assert.equal(h1, h2);
  assert.ok(h1 < 0, `Expected reef floor < 0m, got ${h1}`);
});

test('reconstructed Mount Kalaga massif rises cleanly above 140m and slope is finite', () => {
  const peak = getTerrainHeight(80.6, -755.0);
  const slope = getTerrainSlope(80.6, -755.0);
  assert.ok(peak > 140, `Expected reconstructed mountain peak > 140m, got ${peak}`);
  assert.ok(Number.isFinite(slope));
});

test('cross-section sampler returns ordered monotonically increasing distances', () => {
  const profile = sampleElevationCrossSection(-520, -680, 560, 360, 20);
  assert.equal(profile.length, 21);
  assert.equal(profile[0].dist, 0);
  assert.ok(profile[20].dist > 1000);
});

test('world validator reports zero errors and computes POI distances', () => {
  const report = validateWorldData(pois, regions, roads);
  const errors = report.issues.filter((i) => i.severity === 'error');
  assert.equal(errors.length, 0, JSON.stringify(errors));
  assert.equal(report.groupCounts.A, 3);
  assert.equal(report.groupCounts.B, 6);
  assert.equal(report.groupCounts.C, 8);

  const keyLento = pois.find((p) => p.id === 'key_lento')!;
  const mileZero = pois.find((p) => p.id === 'mile_zero')!;
  const dist = calculatePoiDistanceMeters(keyLento, mileZero);
  assert.ok(dist > 300 && dist < 500, `Unexpected Key Lento to Mile Zero distance: ${dist}`);
});

test('hero Key Lento boulevard generates high-detail merged architectural geometry', () => {
  const hero = buildKeyLentoBoulevardDistrict(0);
  assert.ok(hero.buildings.vertexCount > 40000, `Expected high architectural vertex count, got ${hero.buildings.vertexCount}`);
  assert.ok(hero.roads.vertexCount > 500, 'Expected detailed sidewalks/roads geometry');
  assert.ok(hero.details.vertexCount > 2000, 'Expected streetlights, crosswalks, and dashed 3D lane lines');
});

test('reconstructed southern barrier key Goose Key stands above sea level and ocean edges sit below zero', () => {
  assert.ok(getTerrainHeight(-380, 1040) > 2.0, 'Goose Key should rise above sea level');
  assert.ok(getTerrainHeight(-1100, 1100) < -10.0, 'SW ocean floor should sit well below sea level');
  assert.ok(getTerrainHeight(1100, -1100) < -10.0, 'NE ocean floor should sit well below sea level');
  const bridges = roads.filter((r) => r.bridge);
  assert.ok(bridges.length >= 3, `Expected >= 3 bridge routes, got ${bridges.length}`);
});

test('new modern architectural archetypes generate high-detail monochrome geometry', () => {
  const collector = new PartCollector();
  addFramedLoggiaMidrise(collector, 0, 0, 0, 0, 8, 1);
  addCantileverModernBlock(collector, 40, 0, 0, 0, 5, 2);
  addRibbonHighriseTower(collector, 80, 0, 0, 0, 17, 3);
  addCornerShophouse(collector, 120, 0, 0, 0, 3, 4);
  addCylindricalDrumTower(collector, 160, 0, 0, 0, 14, 5);
  addTwinSpireSkyscraper(collector, 220, 0, 0, 0, 20, 6);
  assert.ok(collector.vertexCount > 150000, `Expected rich combined vertex count, got ${collector.vertexCount}`);
});

test('all 11 futuristic and tenement reference archetypes generate finite high-detail geometry', () => {
  const collector = new PartCollector();
  addStaggeredPlanterBoxTower(collector, 0, 0, 0, 0, 20, 101);
  addFuturisticExoskeletonMonolith(collector, 50, 0, 0, 0, 82, 102);
  addBrutalistFortressTower(collector, 100, 0, 0, 0, 84, 103);
  addSpiralHelixAtriumTower(collector, 150, 0, 0, 0, 54, 104);
  addParametricCurvedSkyscraper(collector, 200, 0, 0, 0, 26, 105);
  addTorusRingOculusComplex(collector, 280, 0, 0, 0, 1.0);
  addLouverWedgePavilion(collector, 360, 0, 0, 0, 107);
  addBrickTenementFireEscape(collector, 410, 0, 0, 0, 5, 108);
  addWaffleGridOfficeCampus(collector, 460, 0, 0, 0, 109);
  addDiagridOvoidTower(collector, 520, 0, 0, 0, 28, 110);
  addSlopedCrownOfficeTower(collector, 580, 0, 0, 0, 16, 111);

  assert.ok(collector.vertexCount > 100000, `Expected very rich futuristic geometry, got ${collector.vertexCount}`);
  const geo = collector.toBufferGeometry();
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
  }
  geo.dispose();
});

test('all 9 new reference building archetypes and branching vegetation/benches generate finite geometry', () => {
  const collector = new PartCollector();
  addSleekArmoredVisorSkyscraper(collector, 0, 0, 0, 0, 20, 201);
  addModernistGridPierTower(collector, 40, 0, 0, 0, 12, 202);
  addCantileverTownhouse(collector, 80, 0, 0, 0, 203);
  addSciFiCoilMegaTower(collector, 120, 0, 0, 0, 22, 204);
  addBioFuturisticSculptedTower(collector, 170, 0, 0, 0, 24, 205);
  addMeshScreenCubeBuilding(collector, 220, 0, 0, 0, 5, 206);
  addSawtoothLoggiaHighrise(collector, 260, 0, 0, 0, 16, 207);
  addFlatRoofModernVilla(collector, 300, 0, 0, 0, 208);
  addRenaissanceCornerPalazzo(collector, 340, 0, 0, 0, 4, 209);
  assert.ok(collector.vertexCount > 45000, `Expected rich extended buildings geometry, got ${collector.vertexCount}`);

  const treeGeos = [
    buildBranchingBroadleafOakGeo(1),
    buildDetailedConiferSpruceGeo(2),
    buildUrbanGrateTreeGeo(3),
    buildWeepingWillowGeo(4),
    buildBareSculpturalTreeGeo(5),
    buildSlattedParkBenchGeo(),
  ];
  for (const g of treeGeos) {
    const pos = g.getAttribute('position');
    assert.ok(pos.count > 200, `Expected rich branching geometry, got ${pos.count}`);
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
    }
    g.dispose();
  }
});

test('city layout places exactly 60 strictly unique 1-of-1 buildings with ZERO duplicates', () => {
  assert.equal(PLACED_UNIQUE_BUILDING_IDS.length, 60, `Expected 60 placed buildings, got ${PLACED_UNIQUE_BUILDING_IDS.length}`);
  const uniqueSet = new Set(PLACED_UNIQUE_BUILDING_IDS);
  assert.equal(
    uniqueSet.size,
    PLACED_UNIQUE_BUILDING_IDS.length,
    `Duplicate building IDs detected! Unique=${uniqueSet.size} Total=${PLACED_UNIQUE_BUILDING_IDS.length}`
  );
});

test('all 10 ultra-tall futuristic supertalls exceed 130m height with finite geometry and open doorway portal builds cleanly', () => {
  const supertalls = [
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
  ];
  supertalls.forEach((fn, idx) => {
    const col = new PartCollector();
    fn(col, 0, 0, 0, 0);
    assert.ok(col.vertexCount > 1000, `Supertall S${idx + 1} generated too few vertices: ${col.vertexCount}`);
    const geo = col.toBufferGeometry();
    const pos = geo.getAttribute('position');
    let maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(y) && Number.isFinite(pos.getZ(i)));
      if (y > maxY) maxY = y;
    }
    assert.ok(maxY > 130, `Supertall S${idx + 1} should tower above 130m, got ${maxY.toFixed(1)}m`);
    geo.dispose();
  });

  const doorCol = new PartCollector();
  addOpenDoorwayPortal(doorCol, 0, 0, 0, Math.PI * 0.5, 10, 1.2);
  assert.ok(doorCol.vertexCount > 400, `Expected rich open doorway portal geometry, got ${doorCol.vertexCount}`);
});

test('all 20 brand-new uniqueCityBuildings models generate rich finite geometry with zero NaNs', () => {
  const builders = [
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
  ];
  const collector = new PartCollector();
  builders.forEach((fn, idx) => {
    const before = collector.vertexCount;
    fn(collector, idx * 80, 0, 0, 0);
    assert.ok(collector.vertexCount - before > 200, `Unique building #${idx + 1} generated too few vertices`);
  });
  const geo = collector.toBufferGeometry();
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)));
  }
  geo.dispose();
});

