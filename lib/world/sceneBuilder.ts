import * as THREE from 'three';
import { buildKeyLentoBoulevardDistrict } from './architecture';
import type { ViewMode } from './types';

export interface WorldSceneHandles {
  root: THREE.Group;
  clayMaterial: THREE.MeshStandardMaterial;
  roadMaterial: THREE.MeshStandardMaterial;
  stats: {
    triangles: number;
    vertices: number;
    drawCallsApprox: number;
  };
  applyViewMode: (mode: ViewMode) => void;
  dispose: () => void;
}

/**
 * Pure Flat Monochrome Architecture & Roadways Scene:
 * - Strictly flat neutral gray ground plane reaching smoothly into horizon mist
 * - 7 parallel N–S avenues, 5 cross streets, elevated skyway viaduct overpass, curbs,
 *   sidewalks, crosswalks, dashed 3D lane markers & streetlamps
 * - 50 strictly unique 1-of-1 architecturally detailed monochrome buildings (ZERO duplicates)
 * - ZERO trees, ZERO benches, ZERO terrain hills, ZERO water, ZERO non-building clutter!
 * - Single neutral gray clay aesthetic across every visible mesh (zero textures/decals/colors).
 */
export function buildMonochromeWorldScene(): WorldSceneHandles {
  const root = new THREE.Group();
  root.name = 'calusa_coast_flat_city';

  // SINGLE neutral gray clay material with pure achromatic vertex-baked AO
  const clayMaterial = new THREE.MeshStandardMaterial({
    color: 0xbabcc0,
    roughness: 0.85,
    metalness: 0.03,
    vertexColors: true,
    side: THREE.FrontSide,
  });

  // Slightly deeper neutral gray strictly on road asphalt for crisp figure-ground legibility
  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x52565c,
    roughness: 0.90,
    metalness: 0.01,
    vertexColors: true,
    side: THREE.FrontSide,
  });

  // Flat neutral ground plane blending seamlessly into horizon fog
  const flatMaterial = new THREE.MeshStandardMaterial({
    color: 0xaeb2b8,
    roughness: 0.96,
    metalness: 0.0,
    side: THREE.FrontSide,
  });

  const flatGroundGeo = new THREE.CircleGeometry(5400, 72);
  flatGroundGeo.rotateX(-Math.PI * 0.5);
  const flatGroundMesh = new THREE.Mesh(flatGroundGeo, flatMaterial);
  flatGroundMesh.name = 'flat_ground_plane';
  flatGroundMesh.position.y = -0.02;
  flatGroundMesh.receiveShadow = true;
  root.add(flatGroundMesh);

  // Subtle metric grid (visible strictly when user switches to Grid view mode)
  const metricGrid = new THREE.GridHelper(1800, 36, 0x73777c, 0xc3c6ca);
  metricGrid.name = 'metric_grid_50m';
  metricGrid.position.y = 0.01;
  metricGrid.visible = false;
  root.add(metricGrid);

  // Pure 50-unique-building city + 7-avenue roadway network + elevated skyway viaduct
  const cityGroup = new THREE.Group();
  cityGroup.name = 'unique_city_metropolis';
  const hero = buildKeyLentoBoulevardDistrict(0);

  const heroBuildingsGeo = hero.buildings.toBufferGeometry();
  const heroBuildingsMesh = new THREE.Mesh(heroBuildingsGeo, clayMaterial);
  heroBuildingsMesh.name = 'unique_buildings_60';
  heroBuildingsMesh.castShadow = true;
  heroBuildingsMesh.receiveShadow = true;
  cityGroup.add(heroBuildingsMesh);

  const heroRoadsGeo = hero.roads.toBufferGeometry();
  const heroRoadsMesh = new THREE.Mesh(heroRoadsGeo, roadMaterial);
  heroRoadsMesh.name = 'city_roads_sidewalks_viaduct';
  heroRoadsMesh.castShadow = false;
  heroRoadsMesh.receiveShadow = true;
  cityGroup.add(heroRoadsMesh);

  const heroDetailsGeo = hero.details.toBufferGeometry();
  const heroDetailsMesh = new THREE.Mesh(heroDetailsGeo, clayMaterial);
  heroDetailsMesh.name = 'city_street_details_viaduct_piers';
  heroDetailsMesh.castShadow = true;
  heroDetailsMesh.receiveShadow = true;
  cityGroup.add(heroDetailsMesh);
  root.add(cityGroup);

  // Architectural edge overlay (visible strictly in Edges display mode)
  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x303338,
    transparent: true,
    opacity: 0.42,
  });
  const heroEdges = new THREE.EdgesGeometry(heroBuildingsGeo, 24);
  const heroEdgeLines = new THREE.LineSegments(heroEdges, edgeLineMat);
  heroEdgeLines.name = 'architectural_edges';
  heroEdgeLines.visible = false;
  root.add(heroEdgeLines);

  const totalVertices =
    hero.buildings.vertexCount +
    hero.roads.vertexCount +
    hero.details.vertexCount;

  const stats = {
    triangles: Math.round(totalVertices / 3),
    vertices: totalVertices,
    drawCallsApprox: 5,
  };

  const applyViewMode = (mode: ViewMode) => {
    const isWire = mode === 'wireframe';
    clayMaterial.wireframe = isWire;
    roadMaterial.wireframe = isWire;
    flatMaterial.wireframe = isWire;
    heroEdgeLines.visible = mode === 'clay_edges';
    metricGrid.visible = mode === 'contours';
  };

  const dispose = () => {
    flatGroundGeo.dispose();
    heroBuildingsGeo.dispose();
    heroRoadsGeo.dispose();
    heroDetailsGeo.dispose();
    heroEdges.dispose();
    clayMaterial.dispose();
    roadMaterial.dispose();
    flatMaterial.dispose();
    edgeLineMat.dispose();
  };

  return {
    root,
    clayMaterial,
    roadMaterial,
    stats,
    applyViewMode,
    dispose,
  };
}
