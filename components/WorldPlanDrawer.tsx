'use client';

import React, { useMemo, useState } from 'react';
import { X, Download, Map, List, FileCode2, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { PoiEntry, PoiGroupId, RegionPolygon, RoadSegment, ValidationReport, WorldConfig } from '@/lib/world/types';
import { calculatePoiDistanceMeters } from '@/lib/world/validation';

interface WorldPlanDrawerProps {
  open: boolean;
  onClose: () => void;
  config: WorldConfig;
  pois: PoiEntry[];
  regions: RegionPolygon[];
  roads: RoadSegment[];
  validation: ValidationReport;
  activePoiId: string;
  stats: { triangles: number; vertices: number; drawCallsApprox: number };
  onSelectPoi: (poi: PoiEntry) => void;
  onExportObj: (filter?: string) => void;
  onExportJson: (type: 'config' | 'pois' | 'roads') => void;
}

type DrawerTab = 'pois' | 'map' | 'spec';

const GROUP_LABELS: Record<PoiGroupId, string> = {
  A: 'Group A · Coastal / Marine',
  B: 'Group B · Grassrivers / Kalaga / Lummox',
  C: 'Group C · Port Gellhorn / Ambrosia',
};

function toSvgX(x: number, width: number): number {
  const half = width * 0.5;
  return ((x + half) / width) * 320;
}
function toSvgY(z: number, depth: number): number {
  const half = depth * 0.5;
  return ((z + half) / depth) * 320;
}

export default function WorldPlanDrawer({
  open,
  onClose,
  config,
  pois,
  regions,
  roads,
  validation,
  activePoiId,
  stats,
  onSelectPoi,
  onExportObj,
  onExportJson,
}: WorldPlanDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('pois');
  const [groupFilter, setGroupFilter] = useState<'ALL' | PoiGroupId>('ALL');

  const activePoi = useMemo(
    () => pois.find((p) => p.id === activePoiId) ?? pois[0],
    [pois, activePoiId]
  );

  const filteredPois = useMemo(
    () => (groupFilter === 'ALL' ? pois : pois.filter((p) => p.group === groupFilter)),
    [pois, groupFilter]
  );

  if (!open) return null;

  return (
    <aside
      aria-label="World Register and Blueprint Plan"
      className="fixed top-4 right-4 bottom-24 z-30 w-[min(390px,calc(100vw-32px))] bg-[#f5f6f7] border border-[#c7cad0] text-[#18191b] flex flex-col shadow-lg"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#d4d7dc]">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#18191b]">World Register</h2>
          <p className="text-xs text-[#55595f] font-mono tabular-nums">
            {stats.triangles.toLocaleString()} tris · {pois.length} POIs · 1 neutral gray
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close world register"
          className="h-9 w-9 flex items-center justify-center border border-transparent hover:border-[#c7cad0] hover:bg-[#e8eaed] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-[#d4d7dc] bg-[#eceef0]" role="tablist" aria-label="Register sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pois'}
          onClick={() => setTab('pois')}
          className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'pois'
              ? 'bg-[#f5f6f7] text-[#18191b] border-b-2 border-[#1c1e21]'
              : 'text-[#55595f] hover:text-[#18191b]'
          }`}
        >
          <List className="w-3.5 h-3.5" />
          POIs (17)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'map'}
          onClick={() => setTab('map')}
          className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'map'
              ? 'bg-[#f5f6f7] text-[#18191b] border-b-2 border-[#1c1e21]'
              : 'text-[#55595f] hover:text-[#18191b]'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          2D Plan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'spec'}
          onClick={() => setTab('spec')}
          className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'spec'
              ? 'bg-[#f5f6f7] text-[#18191b] border-b-2 border-[#1c1e21]'
              : 'text-[#55595f] hover:text-[#18191b]'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" />
          Brief &amp; Export
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {tab === 'pois' && (
          <>
            {/* Group filters */}
            <div className="flex items-center gap-1 bg-[#e6e8eb] p-1">
              {(['ALL', 'A', 'B', 'C'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroupFilter(g)}
                  className={`flex-1 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    groupFilter === g
                      ? 'bg-[#1c1e21] text-[#f5f6f7]'
                      : 'text-[#4f5359] hover:text-[#18191b]'
                  }`}
                >
                  {g === 'ALL' ? 'All' : `Grp ${g}`}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#e0e2e6]">
              {filteredPois.map((poi) => {
                const isActive = poi.id === activePoiId;
                const distFromKey = activePoi ? calculatePoiDistanceMeters(activePoi, poi) : 0;
                return (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => onSelectPoi(poi)}
                    className={`w-full text-left py-2.5 px-2 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#e3e6ea]' : 'hover:bg-[#eceef0]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[#18191b] truncate">
                        {poi.name}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#55595f] shrink-0">
                        {poi.group} · {distFromKey}m
                      </span>
                    </div>
                    <p className="text-[11px] text-[#55595f] mt-0.5">
                      {poi.category} · {poi.placementProvenance}
                    </p>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {tab === 'map' && (() => {
          const mapW = config.scale.playableWidthMeters;
          const mapD = config.scale.playableDepthMeters;
          const gridStep = 400;
          const gridCount = Math.floor(mapW / gridStep);
          return (
          <div className="space-y-3">
            <p className="text-xs text-[#55595f] leading-relaxed">
              Original {mapW} m × {mapD} m metric grid. Click any marker to fly the 3D camera directly to that landmark.
            </p>
            <div className="border border-[#c7cad0] bg-[#eceef0] p-2">
              <svg
                viewBox="0 0 320 320"
                className="w-full h-auto block"
                role="img"
                aria-label="Top-down metric blueprint of Calusa Coast"
              >
                {/* Metric grid lines every 400m */}
                {Array.from({ length: gridCount + 1 }, (_, i) => i * gridStep).map((m) => {
                  const px = (m / mapW) * 320;
                  const py = (m / mapD) * 320;
                  return (
                    <g key={m}>
                      <line x1={px} y1={0} x2={px} y2={320} stroke="#d2d5da" strokeWidth={0.75} />
                      <line x1={0} y1={py} x2={320} y2={py} stroke="#d2d5da" strokeWidth={0.75} />
                    </g>
                  );
                })}

                {/* Region polygons */}
                {regions.map((region) => {
                  const pts = region.polygon.map(([rx, rz]) => `${toSvgX(rx, mapW)},${toSvgY(rz, mapD)}`).join(' ');
                  return (
                    <polygon
                      key={region.id}
                      points={pts}
                      fill="#dde0e4"
                      fillOpacity={0.65}
                      stroke="#95999f"
                      strokeWidth={0.9}
                    />
                  );
                })}

                {/* Road network centerlines */}
                {roads.map((road) => {
                  const d = road.points
                    .map(([px, pz], idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(px, mapW).toFixed(1)} ${toSvgY(pz, mapD).toFixed(1)}`)
                    .join(' ');
                  const strokeW = road.class === 'arterial' ? 2.4 : road.class === 'secondary' ? 1.5 : 0.9;
                  return (
                    <path
                      key={road.id}
                      d={d}
                      fill="none"
                      stroke={road.class === 'trail' ? '#6c7076' : '#3a3d42'}
                      strokeWidth={strokeW}
                      strokeDasharray={road.class === 'trail' ? '3 2' : undefined}
                    />
                  );
                })}

                {/* POI markers */}
                {pois.map((poi) => {
                  const px = toSvgX(poi.position[0], mapW);
                  const py = toSvgY(poi.position[2], mapD);
                  const isActive = poi.id === activePoiId;
                  return (
                    <g
                      key={poi.id}
                      className="cursor-pointer"
                      onClick={() => onSelectPoi(poi)}
                    >
                      <circle
                        cx={px}
                        cy={py}
                        r={isActive ? 5.5 : 3.6}
                        fill={isActive ? '#18191b' : '#f5f6f7'}
                        stroke="#18191b"
                        strokeWidth={isActive ? 1.8 : 1.2}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="space-y-1 text-[11px] text-[#55595f]">
              {(['A', 'B', 'C'] as PoiGroupId[]).map((g) => (
                <div key={g} className="flex justify-between">
                  <span>{GROUP_LABELS[g]}</span>
                  <span className="font-mono tabular-nums">{validation.groupCounts[g]} POIs</span>
                </div>
              ))}
            </div>
          </div>
          );
        })()}

        {tab === 'spec' && (
          <div className="space-y-4">
            <section className="space-y-1.5 border-b border-[#d4d7dc] pb-3">
              <h3 className="text-xs font-semibold text-[#18191b]">Export for Blender</h3>
              <p className="text-[11px] text-[#55595f] leading-relaxed">
                Download real merged Wavefront .obj geometry (meters, Y-up, untextured single material) or editable JSON register data.
              </p>
              <div className="grid grid-cols-1 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onExportObj('key_lento')}
                  className="flex items-center justify-center gap-2 py-2 px-3 bg-[#1c1e21] text-[#f5f6f7] text-xs font-medium hover:bg-[#31343a] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Key Lento Boulevard (.OBJ)
                </button>
                <button
                  type="button"
                  onClick={() => onExportObj()}
                  className="flex items-center justify-center gap-2 py-2 px-3 bg-[#e4e6e9] text-[#18191b] border border-[#c7cad0] text-xs font-medium hover:bg-[#d8dbe0] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Full World (.OBJ)
                </button>
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onExportJson('config')}
                    className="py-1.5 text-[11px] font-medium bg-[#eceef0] border border-[#c7cad0] hover:bg-[#e1e3e6] cursor-pointer"
                  >
                    Config JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportJson('pois')}
                    className="py-1.5 text-[11px] font-medium bg-[#eceef0] border border-[#c7cad0] hover:bg-[#e1e3e6] cursor-pointer"
                  >
                    POIs JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportJson('roads')}
                    className="py-1.5 text-[11px] font-medium bg-[#eceef0] border border-[#c7cad0] hover:bg-[#e1e3e6] cursor-pointer"
                  >
                    Roads JSON
                  </button>
                </div>
              </div>
            </section>

            <section className="space-y-1.5 border-b border-[#d4d7dc] pb-3 text-[11px]">
              <h3 className="text-xs font-semibold text-[#18191b]">Design Brief Assumptions</h3>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Playable scale</span>
                <span className="font-mono tabular-nums">
                  {config.scale.playableWidthMeters}×{config.scale.playableDepthMeters} m ({config.scale.provenance})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Material policy</span>
                <span className="font-mono">
                  {config.materialPolicy.baseHex} ({config.materialPolicy.provenance})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Draw calls (merged)</span>
                <span className="font-mono tabular-nums">{stats.drawCallsApprox}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Vertex count</span>
                <span className="font-mono tabular-nums">{stats.vertices.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Mount Kalaga summit</span>
                <span className="font-mono tabular-nums">{validation.maxPeakElevation} m (procedural)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#55595f]">Underwater POIs</span>
                <span className="font-mono tabular-nums">{validation.underwaterPoiIds.length}</span>
              </div>
            </section>

            <section className="space-y-1.5 text-[11px]">
              <h3 className="text-xs font-semibold text-[#18191b]">Spatial Validation</h3>
              {validation.issues.map((issue) => (
                <div key={issue.code + issue.message} className="flex items-start gap-2 text-[#3a3d42]">
                  {issue.severity === 'ok' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#1c1e21]" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#55595f]" />
                  )}
                  <span>{issue.message}</span>
                </div>
              ))}
            </section>
          </div>
        )}
      </div>
    </aside>
  );
}
