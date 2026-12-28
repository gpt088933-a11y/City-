'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Layers, RotateCcw, SunMedium } from 'lucide-react';
import nycLandmarksJson from '@/config/nyc_landmarks.json';
import { buildNewYorkCityScene, type NycSceneHandles } from '@/lib/nyc/sceneBuilder';
import type { NycGroundMode, NycLandmarkInfo, NycRenderStyle, NycStats } from '@/lib/nyc/types';
import { exportObjectToObj, triggerTextDownload } from '@/lib/world/objExporter';
import NycLandmarkDrawer from './NycLandmarkDrawer';

const landmarks = nycLandmarksJson as unknown as NycLandmarkInfo[];
const overviewPreset = landmarks[0];
const HERO_CAM_POS = new THREE.Vector3(...overviewPreset.cameraPos);
const HERO_CAM_TARGET = new THREE.Vector3(...overviewPreset.cameraTarget);

export default function NycWorldViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<NycSceneHandles | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const updateSunRef = useRef<((azimuthDeg: number) => void) | null>(null);
  const flyToRef = useRef<((pos: THREE.Vector3, target: THREE.Vector3, isOverview?: boolean) => void) | null>(null);

  const [groundMode, setGroundMode] = useState<NycGroundMode>('full_nyc');
  const [renderStyle, setRenderStyle] = useState<NycRenderStyle>('clay');
  const [sunAzimuth, setSunAzimuth] = useState<number>(215);
  const [activeLandmarkId, setActiveLandmarkId] = useState<string>('skyline_overview');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [stats, setStats] = useState<NycStats>({
    triangles: 0,
    vertices: 0,
    buildingsCount: 0,
    treesCount: 0,
    drawCallsApprox: 16,
  });

  const activeLandmark = useMemo(
    () => landmarks.find((l) => l.id === activeLandmarkId) ?? overviewPreset,
    [activeLandmarkId]
  );

  // Sync ground mode and sun azimuth changes
  useEffect(() => {
    handlesRef.current?.applyGroundMode(groundMode);
    updateSunRef.current?.(sunAzimuth);
    requestRenderRef.current?.();
  }, [groundMode, sunAzimuth]);

  // Sync render style changes
  useEffect(() => {
    handlesRef.current?.applyRenderStyle(renderStyle);
    requestRenderRef.current?.();
  }, [renderStyle]);

  // Keyboard shortcuts: H toggles dock, R resets camera to Manhattan skyline overview
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        setActiveLandmarkId('skyline_overview');
        flyToRef.current?.(HERO_CAM_POS, HERO_CAM_TARGET, true);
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

    // Static-baked directional shadow map: crisp shadows on real GPU & SwiftShader with zero per-frame cost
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

    // Scene & realistic horizon atmosphere
    const scene = new THREE.Scene();
    const horizonColor = new THREE.Color(0xd7e3ee);
    scene.background = horizonColor;
    scene.fog = new THREE.Fog(0xd7e3ee, 950, 3100);

    // Realistic daylight sky dome (zenith blue -> mid sky -> misty horizon + solar glow)
    const skyUniforms = {
      uZenithColor: { value: new THREE.Color(0x4b80bf) },
      uMidSkyColor: { value: new THREE.Color(0x8bb6de) },
      uHorizonColor: { value: new THREE.Color(0xdfe8f0) },
      uSunGlowColor: { value: new THREE.Color(0xfdf4e3) },
      uGroundColor: { value: new THREE.Color(0xc2ccd6) },
      uSunDir: { value: new THREE.Vector3(-0.7, 0.42, -0.58).normalize() },
    };
    const skyGeo = new THREE.SphereGeometry(2800, 32, 20);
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
          float wideGlow = pow(sunDot, 6.0) * 0.22;
          float halo = pow(sunDot, 64.0) * 0.32;
          float disc = smoothstep(0.9982, 0.9994, sunDot) * 0.88;
          col = mix(col, uSunGlowColor, clamp(wideGlow + halo + disc, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.name = 'nyc_atmospheric_sky_dome';
    skyDome.frustumCulled = false;
    scene.add(skyDome);

    // Subtle studio reflection environment so glass towers & copper patina read naturally without glare
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.12;
    pmremGenerator.dispose();

    // Camera (far = 5200 so 2800-radius sky dome never clips at wide overview angles)
    const camera = new THREE.PerspectiveCamera(44, width / height, 1.8, 5200);
    camera.position.copy(HERO_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 24;
    controls.maxDistance = 2200;
    controls.maxPolarAngle = Math.PI * 0.492;
    controls.target.copy(HERO_CAM_TARGET);
    controls.update();

    // Crisp daylight sky fill + strong warm key sun + subtle cool rim
    const hemiLight = new THREE.HemisphereLight(0xd4e4f7, 0x3b4238, 0.50);
    scene.add(hemiLight);

    const keySun = new THREE.DirectionalLight(0xfff9ee, 2.95);
    keySun.castShadow = true;
    const shadowSize = isSoftwareGl ? 1024 : 2048;
    keySun.shadow.mapSize.set(shadowSize, shadowSize);
    const setShadowBounds = (halfExtent: number) => {
      keySun.shadow.camera.left = -halfExtent;
      keySun.shadow.camera.right = halfExtent;
      keySun.shadow.camera.top = halfExtent;
      keySun.shadow.camera.bottom = -halfExtent;
      keySun.shadow.camera.near = 80;
      keySun.shadow.camera.far = 2600;
      keySun.shadow.camera.updateProjectionMatrix();
    };
    setShadowBounds(820);
    keySun.shadow.bias = -0.0005;
    keySun.shadow.normalBias = 0.25;
    keySun.target.position.set(0, 0, 140);
    scene.add(keySun);
    scene.add(keySun.target);

    const rimLight = new THREE.DirectionalLight(0xcbe0f5, 0.42);
    rimLight.position.set(-550, 320, -680);
    scene.add(rimLight);

    const updateSunPosition = (azimuthDeg: number) => {
      const rad = THREE.MathUtils.degToRad(azimuthDeg);
      const dist = 920;
      const elevationY = 420;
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
    updateSunPosition(215);
    updateSunRef.current = updateSunPosition;

    // Build New York City scene
    const nycScene = buildNewYorkCityScene();
    scene.add(nycScene.root);
    handlesRef.current = nycScene;
    setStats(nycScene.stats);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand render scheduler + SwiftShader fence pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lastTime = performance.now();

    const desiredPos = new THREE.Vector3().copy(HERO_CAM_POS);
    const desiredTarget = new THREE.Vector3().copy(HERO_CAM_TARGET);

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
              camera.position.distanceTo(desiredPos) < 0.5 &&
              controls.target.distanceTo(desiredTarget) < 0.5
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
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    flyToRef.current = (pos: THREE.Vector3, target: THREE.Vector3, isOverview = false) => {
      desiredPos.copy(pos);
      desiredTarget.copy(target);
      transitionActive = true;
      setShadowBounds(isOverview ? 820 : 380);
      keySun.target.position.set(target.x, 0, target.z);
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

    // Expose tiny test handle for verification without interfering with UI
    (window as unknown as Record<string, unknown>).__nycDebug = {
      setCamera: (px: number, py: number, pz: number, tx: number, ty: number, tz: number) => {
        transitionActive = false;
        camera.position.set(px, py, pz);
        controls.target.set(tx, ty, tz);
        controls.update();
        skyDome.position.copy(camera.position);
        requestRender();
      },
      getStats: () => nycScene.stats,
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      delete (window as unknown as Record<string, unknown>).__nycDebug;
      controls.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      nycScene.dispose();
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

  const handleSelectLandmark = useCallback((lm: NycLandmarkInfo) => {
    setActiveLandmarkId(lm.id);
    const pos = new THREE.Vector3(...lm.cameraPos);
    const target = new THREE.Vector3(...lm.cameraTarget);
    flyToRef.current?.(pos, target, lm.id === 'skyline_overview');
  }, []);

  const handleResetView = useCallback(() => {
    setActiveLandmarkId('skyline_overview');
    flyToRef.current?.(HERO_CAM_POS, HERO_CAM_TARGET, true);
  }, []);

  const handleExportObj = useCallback((filter?: string) => {
    if (!handlesRef.current) return;
    const objText = exportObjectToObj(handlesRef.current.root, filter);
    triggerTextDownload(
      objText,
      filter ? `nyc_${filter}.obj` : 'new_york_city_full.obj',
      'text/plain'
    );
  }, []);

  const handleExportJson = useCallback(() => {
    triggerTextDownload(JSON.stringify(landmarks, null, 2), 'nyc_landmarks.json', 'application/json');
  }, []);

  const groundLabel =
    groundMode === 'full_nyc' ? 'Full NYC Terrain' : groundMode === 'flat' ? 'Flat Shadow Plane' : 'Floating Geometry';

  return (
    <main
      className="relative w-full h-screen overflow-hidden bg-[#d7e3ee] select-none"
      data-active-landmark={activeLandmarkId}
      data-ground-mode={groundMode}
      data-render-style={renderStyle}
      data-triangles={stats.triangles}
      data-buildings={stats.buildingsCount}
      data-trees={stats.treesCount}
    >
      {/* Dedicated WebGL canvas mount */}
      <div
        ref={mountRef}
        data-testid="nyc-canvas-mount"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#e5e7e9] text-[#18191b] p-6">
          <div className="max-w-sm border border-[#c7cad0] bg-[#f5f6f7] p-6 text-center space-y-2">
            <h2 className="text-base font-semibold">WebGL Context Lost</h2>
            <p className="text-xs text-[#55595f]">
              The graphics context was interrupted. Waiting for automatic restoration or reload the page.
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Identity Card (Zero Pills / No Blur over WebGL) */}
      <header className="fixed top-4 left-4 z-20 pointer-events-none">
        <div className="bg-[#f5f6f7] border border-[#cfd2d7] px-3.5 py-2 pointer-events-auto">
          <h1 className="text-sm font-semibold tracking-tight text-[#18191b] leading-tight">
            New York City
          </h1>
          <p className="text-[11px] text-[#55595f] font-mono tabular-nums mt-0.5">
            {activeLandmark.name} · {groundLabel}
          </p>
        </div>
      </header>

      {/* Collapsible NYC Landmarks, Blueprint Map & Export Drawer */}
      <NycLandmarkDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        landmarks={landmarks}
        activeLandmarkId={activeLandmarkId}
        stats={stats}
        onSelectLandmark={handleSelectLandmark}
        onExportObj={handleExportObj}
        onExportJson={handleExportJson}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(980px,calc(100vw-24px))] transition-transform duration-200 ease-out ${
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
          className="bg-[#f5f6f7] border border-[#c7cad0] px-3 py-2.5 shadow-sm flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5"
        >
          {/* Ground Mode Switcher */}
          <div className="flex items-center gap-1 bg-[#e6e8eb] p-0.5 shrink-0" role="group" aria-label="Ground mode">
            {([
              { id: 'full_nyc', label: 'Full NYC' },
              { id: 'flat', label: 'Flat' },
              { id: 'floating', label: 'Floating' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setGroundMode(m.id)}
                className={`px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  groundMode === m.id
                    ? 'bg-[#1c1e21] text-[#f5f6f7]'
                    : 'text-[#4f5359] hover:text-[#18191b]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Render Style Switcher (Pure Monochrome Clay / Edges / Wireframe) */}
          <div className="flex items-center gap-1 bg-[#e6e8eb] p-0.5 shrink-0" role="group" aria-label="Render style">
            <Layers className="w-3.5 h-3.5 text-[#55595f] ml-1.5 mr-0.5 hidden sm:block" />
            {([
              { id: 'clay', label: 'Clay' },
              { id: 'edges', label: 'Edges' },
              { id: 'wireframe', label: 'Wire' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setRenderStyle(m.id)}
                className={`px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  renderStyle === m.id
                    ? 'bg-[#1c1e21] text-[#f5f6f7]'
                    : 'text-[#4f5359] hover:text-[#18191b]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Sun Shadow Azimuth Slider */}
          <label className="flex items-center gap-2 text-[11px] text-[#4f5359] shrink-0">
            <SunMedium className="w-3.5 h-3.5 text-[#1c1e21]" />
            <span className="hidden lg:inline">Shadow</span>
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

          {/* Landmark Jump, Reset & Drawer Toggle */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto md:ml-0">
            <select
              aria-label="Jump to NYC landmark"
              value={activeLandmarkId}
              onChange={(e) => {
                const target = landmarks.find((l) => l.id === e.target.value);
                if (target) handleSelectLandmark(target);
              }}
              className="bg-[#e6e8eb] border border-[#c7cad0] text-[11px] font-medium text-[#18191b] px-2 py-1.5 max-w-[162px] truncate cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#1c1e21]"
            >
              {landmarks.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset camera to Manhattan skyline overview"
              className="h-8 w-8 flex items-center justify-center bg-[#e6e8eb] border border-[#c7cad0] text-[#18191b] hover:bg-[#d7dade] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1c1e21] text-[#f5f6f7] hover:bg-[#31343a] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Landmarks
            </button>
          </div>
        </nav>
      </div>
    </main>
  );
}
