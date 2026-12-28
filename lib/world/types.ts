export type ProvenanceTag = 'user_specified' | 'designed' | 'procedural' | 'unknown';

export type PoiGroupId = 'A' | 'B' | 'C';

export type RoadClass =
  | 'arterial'
  | 'secondary'
  | 'local'
  | 'trail'
  | 'race_circuit'
  | 'offroad_track';

export type ViewMode = 'clay' | 'clay_edges' | 'wireframe' | 'contours';

export interface WorldConfig {
  schemaVersion: string;
  projectName: string;
  subtitle: string;
  engine: {
    targetEngine: string;
    coordinateConvention: string;
    provenance: ProvenanceTag;
  };
  scale: {
    playableWidthMeters: number;
    playableDepthMeters: number;
    outerSkirtMeters: number;
    seaLevelY: number;
    minElevationMeters: number;
    maxElevationMeters: number;
    verticalExaggeration: number;
    provenance: ProvenanceTag;
    alternativesConsidered: string[];
    estimatedTravelTimes: {
      crossWorldVehicleSeconds: number;
      boulevardToPortSeconds: number;
      boulevardToKalagaSummitTrailSeconds: number;
      provenance: ProvenanceTag;
    };
  };
  traversalModes: {
    vehicle: boolean;
    pedestrian: boolean;
    boat: boolean;
    offRoad: boolean;
    underwater: boolean;
    provenance: ProvenanceTag;
  };
  materialPolicy: {
    singleNeutralGray: boolean;
    baseHex: string;
    roughness: number;
    metalness: number;
    texturesAllowed: boolean;
    imageMapsAllowed: boolean;
    decalsAllowed: boolean;
    colorCodingAllowed: boolean;
    provenance: ProvenanceTag;
  };
  settlements: {
    totalRegions: number;
    totalNamedPois: number;
    boulevardBuildingCount: number;
    secondarySettlementCount: number;
    provenance: ProvenanceTag;
  };
  performanceBudget: {
    streamingStrategy: string;
    targetFrameRateGpu: number;
    softwareWebglMode: string;
    maxActiveDrawCallsTarget: number;
    collisionProxiesPlanned: boolean;
    lodTiersPlanned: string[];
    provenance: ProvenanceTag;
  };
  seed: number;
}

export interface RegionPolygon {
  id: string;
  name: string;
  group: PoiGroupId;
  function: string;
  provenance: ProvenanceTag;
  polygon: [number, number][];
}

export interface PoiEntry {
  id: string;
  name: string;
  group: PoiGroupId;
  regionId: string;
  category: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  cameraTarget: [number, number, number];
  elevationProvenance: ProvenanceTag;
  placementProvenance: ProvenanceTag;
  nameProvenance: ProvenanceTag;
  traversal: string[];
  summary: string;
}

export interface RoadSegment {
  id: string;
  name: string;
  class: RoadClass;
  width: number;
  sidewalkWidth: number;
  lanes: number;
  hasDashedCenterline: boolean;
  bridge: boolean;
  provenance: ProvenanceTag;
  points: [number, number][];
}

export interface ValidationIssue {
  severity: 'ok' | 'warning' | 'error';
  code: string;
  message: string;
}

export interface ValidationReport {
  poiCount: number;
  groupCounts: Record<PoiGroupId, number>;
  underwaterPoiIds: string[];
  maxPeakElevation: number;
  maxRoadGradePercent: number;
  issues: ValidationIssue[];
}
