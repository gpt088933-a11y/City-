'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Layers, SunMedium, RotateCcw } from 'lucide-react';
import worldConfigJson from '@/config/world_config.json';
import poiRegisterJson from '@/config/poi_register.json';
import regionsJson from '@/config/regions.json';
import roadNetworkJson from '@/config/road_network.json';
import { buildMonochromeWorldScene, type WorldSceneHandles } from '@/lib/world/sceneBuilder';
import { exportObjectToObj, triggerTextDownload } from '@/lib/world/objExporter';
import { validateWorldData } from '@/lib/world/validation';
import type { PoiEntry, RegionPolygon, RoadSegment, ViewMode, WorldConfig } from '@/lib/world/types';
import WorldPlanDrawer from './WorldPlanDrawer';

const worldConfig = worldConfigJson as unknown as WorldConfig;
const pois = poiRegisterJson as unknown as PoiEntry[];
const regions = regionsJson as unknown as RegionPolygon[];
const roads = roadNetworkJson as unknown as RoadSegment[];

// Hero Landing View: elevated skyway viaduct overpass + Grand Blvd canyon + 212m futuristic supertall crown
const BLVD_CAM_POS = new THREE.Vector3(0, 48, 548);
const BLVD_CAM_TARGET = new THREE.Vector3(0, 56, -180);

// Wide 3/4 panoramic aerial proving ALL 60 unique buildings + 9-avenue grid + viaduct + supertalls
const SKYLINE_CAM_POS = new THREE.Vector3(-640, 320, 720);
const SKYLINE_CAM_TARGET = new THREE.Vector3(0, 52, -110);

// Ultra-Tall Futuristic Supertalls Crown (Hyperion Needle 212m, Helix Colossus 182m, Diagrid Cathedral 194m, Ziggurat, Orbital Citadel)
const SUPERTALLS_CAM_POS = new THREE.Vector3(-24, 78, -165);
const SUPERTALLS_CAM_TARGET = new THREE.Vector3(0, 92, -520);

// Street-level close-up showing realistic exterior recessed OPEN double-door portal, swung doors, canopy & steps!
const OPEN_DOOR_CAM_POS = new THREE.Vector3(-22, 9.2, 224);
const OPEN_DOOR_CAM_TARGET = new THREE.Vector3(-48, 4.2, 198);

// Close-up: Barrel-Vault Carpark w/ helical ramp, Construction Skeleton, Glass Pergola Showroom & Palazzo
const CARPARK_CAM_POS = new THREE.Vector3(-8, 36, 378);
const CARPARK_CAM_TARGET = new THREE.Vector3(0, 14, 232);

// Futuristic Icons row: Sci-Fi Coil, Spiral Helix, Sleek Visor, Diagrid Ovoid, Planter Tower, Parametric
const FUTURISTIC_POS = new THREE.Vector3(-8, 42, 65);
const FUTURISTIC_TARGET = new THREE.Vector3(0, 36, -180);

// North Skyline Plaza: Torus Oculus, Stepped Apex Bank, Coastal Grid Sky-Hole, Twin Slab, Slanted Sail
const NORTH_PLAZA_POS = new THREE.Vector3(0, 68, -190);
const NORTH_PLAZA_TARGET = new THREE.Vector3(0, 52, -412);

// Outer West & Mid West Districts: Cantilever Blade Arc, Cascade Fin Megablock, Stilt House, Recessed Apt
const OUTER_DISTRICTS_POS = new THREE.Vector3(-485, 130, 220);
const OUTER_DISTRICTS_TARGET = new THREE.Vector3(-210, 44, -90);

const BLVD_ID = 'skyway_grand_blvd';
const SUPERTALLS_ID = 'futuristic_supertalls';
const OPEN_DOOR_ID = 'open_entrance_detail';
const SKYLINE_ID = 'city_skyline_aerial';
const CARPARK_ID = 'carpark_construction';
const FUTURISTIC_ID = 'futuristic_icons';
const NORTH_PLAZA_ID = 'north_skyline_plaza';
const OUTER_ID = 'outer_districts';

export default function MonochromeWorldViewer() {
  const mainRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<WorldSceneHandles | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const updateSunRef = useRef<((azimuthDeg: number) => void) | null>(null);
  const flyToRef = useRef<((pos: THREE.Vector3, target: THREE.Vector3, shadowExtent?: number) => void) | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('clay');
  const [sunAzimuth, setSunAzimuth] = useState<number>(212);
  const [activePoiId, setActivePoiId] = useState<string>(BLVD_ID);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [stats, setStats] = useState({ triangles: 0, vertices: 0, drawCallsApprox: 5 });

  const validation = useMemo(() => validateWorldData(pois, regions, roads), []);

  const activeLabel = useMemo(() => {
    if (activePoiId === BLVD_ID) return 'Skyway & Grand Blvd';
    if (activePoiId === SUPERTALLS_ID) return 'Futuristic Supertalls';
    if (activePoiId === OPEN_DOOR_ID) return 'Open Entrance Detail';
    if (activePoiId === SKYLINE_ID) return 'City Skyline Aerial';
    if (activePoiId === CARPARK_ID) return 'Carpark & Construction';
    if (activePoiId === FUTURISTIC_ID) return 'Futuristic Icons';
    if (activePoiId === NORTH_PLAZA_ID) return 'North Skyline Plaza';
    if (activePoiId === OUTER_ID) return 'Outer Districts';
    return pois.find((p) => p.id === activePoiId)?.name ?? 'Skyway & Grand Blvd';
  }, [activePoiId]);

  useEffect(() => {
    updateSunRef.current?.(sunAzimuth);
    requestRenderRef.current?.();
  }, [sunAzimuth]);

  useEffect(() => {
    handlesRef.current?.applyViewMode(viewMode);
    requestRenderRef.current?.();
  }, [viewMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        setActivePoiId(BLVD_ID);
        flyToRef.current?.(BLVD_CAM_POS, BLVD_CAM_TARGET, 620);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Main WebGL lifecycle (mounted ONCE)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(probe.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);

    // Static-baked directional shadow map (zero per-frame shadow overhead!)
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isSoftwareGl ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      renderer.shadowMap.needsUpdate = true;
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Scene & sky-matched atmospheric horizon haze
    const scene = new THREE.Scene();
    const horizonColor = new THREE.Color(0xdce6f0);
    scene.background = horizonColor;
    const sceneFog = new THREE.Fog(0xdce6f0, 1850, 4800);
    scene.fog = sceneFog;

    // Realistic atmospheric daylight sky dome (zenith blue -> horizon mist -> subtle solar halo)
    const skyUniforms = {
      uZenithColor: { value: new THREE.Color(0x477dbc) },
      uMidSkyColor: { value: new THREE.Color(0x88b4dd) },
      uHorizonColor: { value: new THREE.Color(0xdce6f0) },
      uSunGlowColor: { value: new THREE.Color(0xfdf4e3) },
      uGroundColor: { value: new THREE.Color(0xc4cbd2) },
      uSunDir: { value: new THREE.Vector3(-0.82, 0.42, -0.35).normalize() },
    };
    const skyGeo = new THREE.SphereGeometry(4200, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenithColor;
        uniform vec3 uMidSkyColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunGlowColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = dir.y;
          vec3 col;
          if (h >= 0.0) {
            float tMid = smoothstep(0.0, 0.24, h);
            float tZen = smoothstep(0.16, 0.85, h);
            col = mix(uHorizonColor, uMidSkyColor, tMid);
            col = mix(col, uZenithColor, tZen);
          } else {
            float tDown = smoothstep(0.0, -0.25, h);
            col = mix(uHorizonColor, uGroundColor, tDown);
          }
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float wideGlow = pow(sunDot, 6.0) * 0.24;
          float halo = pow(sunDot, 64.0) * 0.35;
          float disc = smoothstep(0.9982, 0.9994, sunDot) * 0.9;
          col = mix(col, uSunGlowColor, clamp(wideGlow + halo + disc, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.name = 'atmospheric_sky_dome';
    skyDome.frustumCulled = false;
    scene.add(skyDome);

    // Subtle studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.08;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 2.0, 8200);
    camera.position.copy(BLVD_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 24;
    controls.maxDistance = 4200;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.copy(BLVD_CAM_TARGET);
    controls.update();

    // Crisp Cycles-like daylight rig maximizing depth on neutral gray monochrome architecture
    const hemiLight = new THREE.HemisphereLight(0xd8e8fa, 0x3b3e44, 0.46);
    scene.add(hemiLight);

    const keySun = new THREE.DirectionalLight(0xfffaf0, 3.1);
    keySun.castShadow = true;
    const shadowSize = isSoftwareGl ? 1024 : 2048;
    keySun.shadow.mapSize.set(shadowSize, shadowSize);
    let currentShadowExtent = 620;
    const applyShadowFrustum = (extent: number) => {
      currentShadowExtent = extent;
      keySun.shadow.camera.left = -extent;
      keySun.shadow.camera.right = extent;
      keySun.shadow.camera.top = extent;
      keySun.shadow.camera.bottom = -extent;
      keySun.shadow.camera.near = 100;
      keySun.shadow.camera.far = 3600;
      keySun.shadow.camera.updateProjectionMatrix();
    };
    applyShadowFrustum(currentShadowExtent);
    keySun.shadow.bias = -0.00038;
    keySun.shadow.normalBias = 0.26;
    keySun.target.position.copy(BLVD_CAM_TARGET);
    scene.add(keySun);
    scene.add(keySun.target);

    const rimLight = new THREE.DirectionalLight(0xcfe0f2, 0.46);
    rimLight.position.set(680, 380, -720);
    scene.add(rimLight);

    const updateSunPosition = (azimuthDeg: number) => {
      const rad = THREE.MathUtils.degToRad(azimuthDeg);
      const dist = 1200;
      const elevationY = 560;
      const offsetX = Math.cos(rad) * dist;
      const offsetZ = Math.sin(rad) * dist;
      keySun.position.set(
        keySun.target.position.x + offsetX,
        elevationY,
        keySun.target.position.z + offsetZ
      );
      skyUniforms.uSunDir.value.set(offsetX, elevationY, offsetZ).normalize();
      keySun.target.updateMatrixWorld();
      renderer.shadowMap.needsUpdate = true;
    };
    updateSunPosition(212);
    updateSunRef.current = updateSunPosition;

    const world = buildMonochromeWorldScene();
    scene.add(world.root);
    handlesRef.current = world;
    setStats(world.stats);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lastTime = performance.now();

    const desiredPos = new THREE.Vector3().copy(BLVD_CAM_POS);
    const desiredTarget = new THREE.Vector3().copy(BLVD_CAM_TARGET);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 65);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 65);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (transitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(desiredPos);
            controls.target.copy(desiredTarget);
            transitionActive = false;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 6.2, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 6.2, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 6.2, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 6.2, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 6.2, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 6.2, dt);

            if (
              camera.position.distanceTo(desiredPos) < 0.6 &&
              controls.target.distanceTo(desiredTarget) < 0.6
            ) {
              camera.position.copy(desiredPos);
              controls.target.copy(desiredTarget);
              transitionActive = false;
            } else {
              renderDirty = true;
            }
          }
        }

        controls.update();
        skyDome.position.copy(camera.position);
        renderer.render(scene, camera);

        const done = () => {
          if (mainRef.current) {
            const nextSeq = Number(mainRef.current.dataset.renderSeq || '0') + 1;
            mainRef.current.dataset.renderSeq = String(nextSeq);
          }
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    flyToRef.current = (pos: THREE.Vector3, target: THREE.Vector3, shadowExtent = 480) => {
      desiredPos.copy(pos);
      desiredTarget.copy(target);
      transitionActive = true;
      keySun.target.position.copy(target);
      applyShadowFrustum(shadowExtent);
      keySun.target.updateMatrixWorld();
      renderer.shadowMap.needsUpdate = true;
      lastTime = performance.now();
      requestRender();
    };

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      world.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      handlesRef.current = null;
      requestRenderRef.current = null;
      updateSunRef.current = null;
      flyToRef.current = null;
    };
  }, []);

  const handleSelectPoi = useCallback((poi: PoiEntry) => {
    setActivePoiId(poi.id);
    if (poi.id === 'key_lento') {
      flyToRef.current?.(BLVD_CAM_POS, BLVD_CAM_TARGET, 620);
      return;
    }
    const target = new THREE.Vector3(0, 24, -40);
    const pos = new THREE.Vector3(-420, 210, 520);
    flyToRef.current?.(pos, target, 720);
  }, []);

  const handleSelectPreset = useCallback(
    (value: string) => {
      if (value === BLVD_ID) {
        setActivePoiId(BLVD_ID);
        flyToRef.current?.(BLVD_CAM_POS, BLVD_CAM_TARGET, 740);
        return;
      }
      if (value === SUPERTALLS_ID) {
        setActivePoiId(SUPERTALLS_ID);
        flyToRef.current?.(SUPERTALLS_CAM_POS, SUPERTALLS_CAM_TARGET, 640);
        return;
      }
      if (value === OPEN_DOOR_ID) {
        setActivePoiId(OPEN_DOOR_ID);
        flyToRef.current?.(OPEN_DOOR_CAM_POS, OPEN_DOOR_CAM_TARGET, 260);
        return;
      }
      if (value === SKYLINE_ID) {
        setActivePoiId(SKYLINE_ID);
        flyToRef.current?.(SKYLINE_CAM_POS, SKYLINE_CAM_TARGET, 980);
        return;
      }
      if (value === CARPARK_ID) {
        setActivePoiId(CARPARK_ID);
        flyToRef.current?.(CARPARK_CAM_POS, CARPARK_CAM_TARGET, 460);
        return;
      }
      if (value === FUTURISTIC_ID) {
        setActivePoiId(FUTURISTIC_ID);
        flyToRef.current?.(FUTURISTIC_POS, FUTURISTIC_TARGET, 520);
        return;
      }
      if (value === NORTH_PLAZA_ID) {
        setActivePoiId(NORTH_PLAZA_ID);
        flyToRef.current?.(NORTH_PLAZA_POS, NORTH_PLAZA_TARGET, 560);
        return;
      }
      if (value === OUTER_ID) {
        setActivePoiId(OUTER_ID);
        flyToRef.current?.(OUTER_DISTRICTS_POS, OUTER_DISTRICTS_TARGET, 680);
        return;
      }
      const poi = pois.find((p) => p.id === value);
      if (poi) handleSelectPoi(poi);
    },
    [handleSelectPoi]
  );

  const handleResetView = useCallback(() => {
    setActivePoiId(BLVD_ID);
    flyToRef.current?.(BLVD_CAM_POS, BLVD_CAM_TARGET, 620);
  }, []);

  const handleExportObj = useCallback((filter?: string) => {
    if (!handlesRef.current) return;
    const objText = exportObjectToObj(handlesRef.current.root, filter);
    triggerTextDownload(
      objText,
      filter ? `calusa_coast_${filter}.obj` : 'calusa_coast_full_world.obj',
      'text/plain'
    );
  }, []);

  const handleExportJson = useCallback((type: 'config' | 'pois' | 'roads') => {
    if (type === 'config') {
      triggerTextDownload(JSON.stringify(worldConfig, null, 2), 'world_config.json', 'application/json');
    } else if (type === 'pois') {
      triggerTextDownload(JSON.stringify(pois, null, 2), 'poi_register.json', 'application/json');
    } else {
      triggerTextDownload(JSON.stringify(roads, null, 2), 'road_network.json', 'application/json');
    }
  }, []);

  return (
    <main
      ref={mainRef}
      className="relative w-full h-screen overflow-hidden bg-[#dce6f0] select-none"
      data-active-poi={activePoiId}
      data-ground-mode="flat"
      data-view-mode={viewMode}
      data-triangles={stats.triangles}
      data-render-seq="0"
    >
      <div
        ref={mountRef}
        data-testid="world-canvas-mount"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7e3ee]/95 text-[#18191b] p-6">
          <div className="max-w-sm border border-[#c7cad0] bg-[#f5f6f7] p-6 text-center space-y-2">
            <h2 className="text-base font-semibold">WebGL Context Lost</h2>
            <p className="text-xs text-[#55595f]">
              The graphics context was interrupted. Waiting for restoration or reload the page.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Identity */}
      <header className="fixed top-4 left-4 z-20 pointer-events-none">
        <div className="bg-[#f5f6f7]/92 border border-[#cfd2d7] px-3.5 py-2 pointer-events-auto">
          <h1 className="text-sm font-semibold tracking-tight text-[#18191b] leading-tight">
            Calusa Coast
          </h1>
          <p className="text-[11px] text-[#55595f] font-mono tabular-nums mt-0.5">
            {activeLabel} · 60 Unique Buildings
          </p>
        </div>
      </header>

      <WorldPlanDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        config={worldConfig}
        pois={pois}
        regions={regions}
        roads={roads}
        validation={validation}
        activePoiId={activePoiId}
        stats={stats}
        onSelectPoi={handleSelectPoi}
        onExportObj={handleExportObj}
        onExportJson={handleExportJson}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(860px,calc(100vw-24px))] transition-transform duration-200 ease-out ${
          dockOpen ? 'translate-y-0' : 'translate-y-[calc(100%-30px)]'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            aria-expanded={dockOpen}
            aria-label={dockOpen ? 'Collapse controls' : 'Expand controls'}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#f5f6f7] border border-b-0 border-[#c7cad0] text-[11px] font-medium text-[#3a3d42] hover:text-[#18191b] cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            {dockOpen ? 'Hide Controls' : 'Show Controls'}
          </button>
        </div>

        <nav
          aria-label="Viewport controls"
          className="bg-[#f5f6f7] border border-[#c7cad0] px-3 py-2.5 shadow-sm flex flex-wrap lg:flex-nowrap items-center justify-between gap-2"
        >
          {/* Display Mode */}
          <div className="flex items-center gap-0.5 bg-[#e6e8eb] p-0.5 shrink-0" role="group" aria-label="Display mode">
            <Layers className="w-3.5 h-3.5 text-[#55595f] ml-1.5 mr-0.5 hidden sm:block" />
            {([
              { id: 'clay', label: 'Clay' },
              { id: 'clay_edges', label: 'Edges' },
              { id: 'wireframe', label: 'Wire' },
              { id: 'contours', label: 'Grid' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === m.id
                    ? 'bg-[#1c1e21] text-[#f5f6f7]'
                    : 'text-[#4f5359] hover:text-[#18191b]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Sun Shadow Angle */}
          <label className="flex items-center gap-1.5 text-[11px] text-[#4f5359] shrink-0">
            <SunMedium className="w-3.5 h-3.5 text-[#1c1e21]" />
            <input
              type="range"
              min={15}
              max={345}
              step={1}
              value={sunAzimuth}
              onChange={(e) => setSunAzimuth(Number(e.target.value))}
              aria-label="Sun shadow angle"
              className="clay-slider w-20 sm:w-24"
            />
          </label>

          {/* Architectural Camera Presets */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto lg:ml-0">
            <select
              aria-label="Jump to camera view"
              value={activePoiId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="bg-[#e6e8eb] border border-[#c7cad0] text-[11px] font-medium text-[#18191b] px-2.5 py-1.5 max-w-[186px] truncate cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#1c1e21]"
            >
              <option value={BLVD_ID}>Skyway &amp; Grand Blvd</option>
              <option value={SUPERTALLS_ID}>Futuristic Supertalls</option>
              <option value={OPEN_DOOR_ID}>Open Entrance Detail</option>
              <option value={CARPARK_ID}>Carpark &amp; Construction</option>
              <option value={FUTURISTIC_ID}>Futuristic Icons</option>
              <option value={NORTH_PLAZA_ID}>North Skyline Plaza</option>
              <option value={OUTER_ID}>Outer Districts</option>
              <option value={SKYLINE_ID}>City Skyline Aerial</option>
            </select>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset camera to Skyway & Grand Blvd view"
              className="h-8 w-8 flex items-center justify-center bg-[#e6e8eb] border border-[#c7cad0] text-[#18191b] hover:bg-[#d7dade] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium whitespace-nowrap bg-[#1c1e21] text-[#f5f6f7] hover:bg-[#31343a] transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Map &amp; POIs
            </button>
          </div>
        </nav>
      </div>
    </main>
  );
}
