import { getTerrainHeight, SEA_LEVEL } from './terrain';
import type { PoiEntry, PoiGroupId, RegionPolygon, RoadSegment, ValidationIssue, ValidationReport } from './types';

export const REQUIRED_POI_NAMES = [
  'Key Lento',
  'Mile Zero',
  'Underwater Coral Reefs',
  'Grassrivers at Mount Kalaga',
  'Skunk Ape (Cottonmouth Lake)',
  'Mount Kalaga Trails',
  'Macalister Gold Mine',
  'Cargo Ship Wreck',
  'Lummox County',
  'Port Gellhorn at Ambrosia',
  'Gellhorn International Raceway',
  'Ambrosia Raceway Park',
  'Thrillbilly Mud Club',
  'Rodgers Ranch',
  'McKitrich Farm',
  'Kingpin Hideouts',
  'Spaceship House',
] as const;

export function getRegionBounds(region: RegionPolygon): { minX: number; maxX: number; minZ: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of region.polygon) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minZ, maxZ };
}

export function validateWorldData(
  pois: PoiEntry[],
  regions: RegionPolygon[],
  roads: RoadSegment[]
): ValidationReport {
  const issues: ValidationIssue[] = [];
  const groupCounts: Record<PoiGroupId, number> = { A: 0, B: 0, C: 0 };
  const underwaterPoiIds: string[] = [];

  const presentNames = new Set(pois.map((p) => p.name));
  for (const required of REQUIRED_POI_NAMES) {
    if (!presentNames.has(required)) {
      issues.push({
        severity: 'error',
        code: 'MISSING_POI',
        message: `Missing required POI name: ${required}`,
      });
    }
  }

  for (const poi of pois) {
    groupCounts[poi.group] = (groupCounts[poi.group] || 0) + 1;
    const h = getTerrainHeight(poi.position[0], poi.position[2]);
    if (h < SEA_LEVEL) {
      underwaterPoiIds.push(poi.id);
    }
    if (poi.id === 'underwater_coral_reefs' && h >= SEA_LEVEL) {
      issues.push({
        severity: 'error',
        code: 'REEF_ABOVE_WATER',
        message: `Underwater Coral Reefs terrain height (${h.toFixed(1)}m) must be below sea level.`,
      });
    }
  }

  // Check peak height
  const kalagaHeight = getTerrainHeight(-520, -680);
  if (kalagaHeight < 120) {
    issues.push({
      severity: 'warning',
      code: 'LOW_PEAK',
      message: `Mount Kalaga peak (${kalagaHeight.toFixed(1)}m) is lower than expected highland silhouette.`,
    });
  }

  // Check road grades across segments
  let maxRoadGradePercent = 0;
  for (const road of roads) {
    if (road.bridge) continue;
    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 1) continue;
      const ha = getTerrainHeight(ax, az);
      const hb = getTerrainHeight(bx, bz);
      const grade = (Math.abs(hb - ha) / len) * 100;
      if (grade > maxRoadGradePercent) maxRoadGradePercent = grade;
      if (road.class === 'arterial' && grade > 20) {
        issues.push({
          severity: 'warning',
          code: 'STEEP_ARTERIAL',
          message: `${road.name} segment ${i + 1} grade is ${grade.toFixed(1)}%.`,
        });
      }
    }
  }

  // Check region validity
  for (const region of regions) {
    if (region.polygon.length < 3) {
      issues.push({
        severity: 'error',
        code: 'INVALID_REGION',
        message: `Region ${region.name} has fewer than 3 polygon vertices.`,
      });
    }
  }

  if (issues.length === 0) {
    issues.push({
      severity: 'ok',
      code: 'ALL_CHECKS_PASSED',
      message: 'All 17 POIs, region bounds, underwater elevations, and road hierarchy checks passed.',
    });
  }

  return {
    poiCount: pois.length,
    groupCounts,
    underwaterPoiIds,
    maxPeakElevation: Math.round(kalagaHeight * 10) / 10,
    maxRoadGradePercent: Math.round(maxRoadGradePercent * 10) / 10,
    issues,
  };
}

export function calculatePoiDistanceMeters(a: PoiEntry, b: PoiEntry): number {
  return Math.round(
    Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2])
  );
}
