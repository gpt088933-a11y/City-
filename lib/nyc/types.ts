export type NycRenderStyle = 'clay' | 'edges' | 'wireframe';

export type NycGroundMode = 'full_nyc' | 'flat' | 'floating';

export interface NycLandmarkInfo {
  id: string;
  name: string;
  district: string;
  realHeightMeters: number;
  modelHeightMeters: number;
  source: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  summary: string;
}

export interface NycStats {
  triangles: number;
  vertices: number;
  buildingsCount: number;
  treesCount: number;
  drawCallsApprox: number;
}

export interface ColorRGB {
  r: number;
  g: number;
  b: number;
}

/**
 * STRICTLY MONOCHROME NEUTRAL GRAYSCALE ARCHITECTURAL PALETTE.
 * All variation comes purely from light/dark tonal value & ambient occlusion
 * — zero hue saturation across buildings, bridges, streets, terrain, or trees.
 * (Only the daylight sky dome & horizon carry realistic atmospheric color.)
 */
export const NYC_PALETTE = {
  limestone: { r: 0.78, g: 0.78, b: 0.78 },
  warmSandstone: { r: 0.71, g: 0.71, b: 0.71 },
  terracotta: { r: 0.64, g: 0.64, b: 0.64 },
  brownstone: { r: 0.54, g: 0.54, b: 0.54 },
  brownstoneDark: { r: 0.45, g: 0.45, b: 0.45 },
  redBrick: { r: 0.58, g: 0.58, b: 0.58 },
  ochreBrick: { r: 0.66, g: 0.66, b: 0.66 },
  slateStone: { r: 0.50, g: 0.50, b: 0.50 },
  concrete: { r: 0.69, g: 0.69, b: 0.69 },
  darkConcrete: { r: 0.34, g: 0.34, b: 0.34 },
  glassBlue: { r: 0.48, g: 0.48, b: 0.48 },
  glassTeal: { r: 0.43, g: 0.43, b: 0.43 },
  glassBronze: { r: 0.40, g: 0.40, b: 0.40 },
  glassDark: { r: 0.16, g: 0.16, b: 0.16 },
  glassSilver: { r: 0.62, g: 0.62, b: 0.62 },
  steel: { r: 0.48, g: 0.48, b: 0.48 },
  steelLight: { r: 0.76, g: 0.76, b: 0.76 },
  copperPatina: { r: 0.68, g: 0.68, b: 0.68 },
  asphalt: { r: 0.25, g: 0.25, b: 0.25 },
  sidewalk: { r: 0.74, g: 0.74, b: 0.74 },
  lanePaint: { r: 0.90, g: 0.90, b: 0.90 },
  parkGrass: { r: 0.62, g: 0.62, b: 0.62 },
  parkPath: { r: 0.77, g: 0.77, b: 0.77 },
  parkRock: { r: 0.48, g: 0.48, b: 0.48 },
  waterRiver: { r: 0.36, g: 0.36, b: 0.36 },
  woodTank: { r: 0.56, g: 0.56, b: 0.56 },
  bark: { r: 0.34, g: 0.34, b: 0.34 },
  birchBark: { r: 0.52, g: 0.52, b: 0.52 },
  leafElm: { r: 0.68, g: 0.68, b: 0.68 },
  leafMaple: { r: 0.74, g: 0.74, b: 0.74 },
  leafAutumn: { r: 0.60, g: 0.60, b: 0.60 },
  leafPine: { r: 0.56, g: 0.56, b: 0.56 },
  clayGray: { r: 0.70, g: 0.70, b: 0.70 },
} as const;
