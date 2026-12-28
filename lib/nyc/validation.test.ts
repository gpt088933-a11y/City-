import test from 'node:test';
import assert from 'node:assert/strict';
import nycLandmarksJson from '../../config/nyc_landmarks.json';
import { getNycHeight, isInsideCentralPark, isInsideManhattanLand } from './terrain';
import { createTreeArchetypes } from './trees';
import { buildAllNycLandmarks } from './landmarks';
import { NYC_PALETTE } from './types';

test('NYC landmark register preserves real-world reference heights and required icons', () => {
  const names = new Set(nycLandmarksJson.map((l) => l.name));
  for (const required of [
    'One World Trade Center',
    'Empire State Building',
    'Chrysler Building',
    '432 Park Avenue',
    'Flatiron Building',
    'Central Park',
    'Brooklyn Bridge',
    'Statue of Liberty',
  ]) {
    assert.equal(names.has(required), true, `Missing NYC landmark: ${required}`);
  }
  const wtc = nycLandmarksJson.find((l) => l.id === 'one_wtc')!;
  const esb = nycLandmarksJson.find((l) => l.id === 'empire_state')!;
  assert.ok(wtc.realHeightMeters > esb.realHeightMeters);
  assert.ok(wtc.modelHeightMeters > esb.modelHeightMeters);
});

test('all NYC material palette entries are strictly neutral monochrome grayscale', () => {
  for (const [key, rgb] of Object.entries(NYC_PALETTE)) {
    assert.equal(rgb.r, rgb.g, `Palette entry ${key} is not monochrome (r != g)`);
    assert.equal(rgb.g, rgb.b, `Palette entry ${key} is not monochrome (g != b)`);
  }
});

test('NYC terrain places Manhattan above water, Hudson/East Rivers submerged, and Central Park hills/basin valid', () => {
  assert.equal(isInsideManhattanLand(0, 150), true);
  assert.equal(isInsideCentralPark(0, -280), true);
  assert.ok(getNycHeight(0, 150) > 3.5, 'Midtown must be above sea level');
  assert.ok(getNycHeight(-400, 150) < 0, 'Hudson River must be submerged');
  assert.ok(getNycHeight(360, 480) < 0, 'East River must be submerged');
  assert.ok(getNycHeight(2, -370) < 2.6, 'Central Park Reservoir basin must be below park water level');
  assert.ok(getNycHeight(-135, 1055) > 2.5, 'Liberty Island must be above sea level');
});

test('creates 4 distinct realistic branching leaf-card 3D tree archetypes with UVs', () => {
  const archetypes = createTreeArchetypes();
  const ids = Object.keys(archetypes);
  assert.equal(ids.length, 4);
  for (const id of ids as Array<keyof typeof archetypes>) {
    assert.ok(archetypes[id].partCount >= 10, `${id} tree should have >= 10 distinct parts`);
    assert.ok(archetypes[id].trunkGeo.getAttribute('position').count > 120);
    assert.ok(archetypes[id].foliageGeo.getAttribute('position').count > 240);
    assert.ok(archetypes[id].foliageGeo.getAttribute('uv'), `${id} tree leaf cards must include UVs`);
  }
});

test('builds detailed iconic NYC landmark geometry', () => {
  const { landmarks, landmarkCount } = buildAllNycLandmarks(() => 4.2);
  assert.ok(landmarkCount >= 12);
  assert.ok(landmarks.vertexCount > 15000, `Expected rich landmark geometry, got ${landmarks.vertexCount}`);
});
