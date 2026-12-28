'use client';

import React, { useState } from 'react';
import { X, Download, Building2, Map as MapIcon, BarChart3, ExternalLink } from 'lucide-react';
import type { NycLandmarkInfo, NycStats } from '@/lib/nyc/types';

interface NycLandmarkDrawerProps {
  open: boolean;
  onClose: () => void;
  landmarks: NycLandmarkInfo[];
  activeLandmarkId: string;
  stats: NycStats;
  onSelectLandmark: (landmark: NycLandmarkInfo) => void;
  onExportObj: (filter?: string) => void;
  onExportJson: () => void;
}

type DrawerTab = 'landmarks' | 'map' | 'export';

// Map world coordinates to top-down SVG viewBox (Manhattan X: -760..820, Z: -860..1140)
const MAP_W = 280;
const MAP_H = 356;
function toMapX(x: number): number {
  return ((x + 760) / 1580) * MAP_W;
}
function toMapY(z: number): number {
  return ((z + 860) / 2000) * MAP_H;
}

const LANDMARK_COORDS: Record<string, [number, number]> = {
  one_wtc: [-105, 560],
  empire_state: [0, 150],
  chrysler_building: [155, 70],
  park_432: [125, -35],
  flatiron: [-12, 295],
  central_park: [0, -300],
  brooklyn_bridge: [368, 540],
  statue_of_liberty: [-135, 1055],
  brownstone_row: [-135, 365],
};

export default function NycLandmarkDrawer({
  open,
  onClose,
  landmarks,
  activeLandmarkId,
  stats,
  onSelectLandmark,
  onExportObj,
  onExportJson,
}: NycLandmarkDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('landmarks');

  if (!open) return null;

  return (
    <aside
      aria-label="New York City landmarks and export"
      className="fixed top-4 right-4 bottom-28 z-30 w-[min(360px,calc(100vw-32px))] bg-[#f5f6f7] border border-[#c7cad0] flex flex-col shadow-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#d7dade]">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#18191b]">
            NYC Atlas &amp; Export
          </h2>
          <p className="text-[11px] text-[#55595f] font-mono tabular-nums mt-0.5">
            {stats.buildingsCount} buildings · {stats.treesCount} trees
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          className="h-7 w-7 flex items-center justify-center text-[#4f5359] hover:text-[#18191b] hover:bg-[#e6e8eb] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#d7dade] bg-[#eceef0]" role="tablist">
        {([
          { id: 'landmarks', label: 'Landmarks', icon: Building2 },
          { id: 'map', label: 'Blueprint', icon: MapIcon },
          { id: 'export', label: 'Stats & OBJ', icon: BarChart3 },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer border-b-2 ${
              tab === id
                ? 'border-[#1c1e21] bg-[#f5f6f7] text-[#18191b]'
                : 'border-transparent text-[#55595f] hover:text-[#18191b]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {tab === 'landmarks' && (
          <>
            {landmarks.map((lm) => {
              const active = lm.id === activeLandmarkId;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => onSelectLandmark(lm)}
                  className={`w-full text-left p-2.5 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1c1e21] border-[#1c1e21] text-[#f5f6f7]'
                      : 'bg-[#ffffff] border-[#d7dade] text-[#18191b] hover:bg-[#eceef0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold leading-snug">{lm.name}</span>
                    {lm.realHeightMeters > 0 && (
                      <span
                        className={`text-[10px] font-mono tabular-nums shrink-0 ${
                          active ? 'text-[#c9cdd2]' : 'text-[#55595f]'
                        }`}
                      >
                        {lm.realHeightMeters.toFixed(1)} m
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[10px] font-mono mt-0.5 ${
                      active ? 'text-[#aeb4bc]' : 'text-[#6a6f76]'
                    }`}
                  >
                    {lm.district} · Model {lm.modelHeightMeters} m
                  </p>
                  <p
                    className={`text-[11px] leading-relaxed mt-1.5 ${
                      active ? 'text-[#e0e3e7]' : 'text-[#4f5359]'
                    }`}
                  >
                    {lm.summary}
                  </p>
                  <p
                    className={`text-[9.5px] mt-1.5 font-mono flex items-center gap-1 ${
                      active ? 'text-[#9aa1aa]' : 'text-[#777c84]'
                    }`}
                  >
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{lm.source}</span>
                  </p>
                </button>
              );
            })}
          </>
        )}

        {tab === 'map' && (
          <div className="space-y-2.5">
            <div className="border border-[#cfd2d7] bg-[#e2e4e6] p-2">
              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Top-down schematic map of Manhattan, Central Park, Hudson River, East River, Brooklyn, New Jersey, and Harbor Islands"
              >
                {/* River / Bay Backdrop */}
                <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="#b8bbbe" />

                {/* New Jersey */}
                <rect
                  x={toMapX(-760)}
                  y={toMapY(-760)}
                  width={toMapX(-535) - toMapX(-760)}
                  height={toMapY(640) - toMapY(-760)}
                  fill="#d8d9db"
                  stroke="#6f7276"
                  strokeWidth={0.8}
                />

                {/* Brooklyn */}
                <rect
                  x={toMapX(455)}
                  y={toMapY(-360)}
                  width={toMapX(820) - toMapX(455)}
                  height={toMapY(840) - toMapY(-360)}
                  fill="#d8d9db"
                  stroke="#6f7276"
                  strokeWidth={0.8}
                />

                {/* Manhattan Island Silhouette */}
                <path
                  d={`M ${toMapX(-287)} ${toMapY(-840)} L ${toMapX(293)} ${toMapY(-840)} L ${toMapX(307)} ${toMapY(370)} L ${toMapX(132)} ${toMapY(775)} L ${toMapX(-142)} ${toMapY(775)} L ${toMapX(-275)} ${toMapY(420)} Z`}
                  fill="#ececed"
                  stroke="#3b3d40"
                  strokeWidth={1}
                />

                {/* Central Park */}
                <rect
                  x={toMapX(-106)}
                  y={toMapY(-565)}
                  width={toMapX(106) - toMapX(-106)}
                  height={toMapY(-38) - toMapY(-565)}
                  fill="#c7c9cc"
                  stroke="#595c60"
                  strokeWidth={0.6}
                />
                {/* Reservoir & Lake */}
                <rect
                  x={toMapX(-54)}
                  y={toMapY(-438)}
                  width={toMapX(58) - toMapX(-54)}
                  height={toMapY(-302) - toMapY(-438)}
                  fill="#9ea1a5"
                />
                <ellipse
                  cx={toMapX(-8)}
                  cy={toMapY(-148)}
                  rx={8}
                  ry={5}
                  fill="#9ea1a5"
                />

                {/* Liberty & Governors Islands */}
                <circle cx={toMapX(-135)} cy={toMapY(1055)} r={6.5} fill="#d2d4d6" stroke="#3b3d40" strokeWidth={0.6} />
                <circle cx={toMapX(180)} cy={toMapY(965)} r={12} fill="#d2d4d6" stroke="#3b3d40" strokeWidth={0.6} />

                {/* Brooklyn & Manhattan Bridges */}
                <line x1={toMapX(230)} y1={toMapY(540)} x2={toMapX(510)} y2={toMapY(540)} stroke="#222427" strokeWidth={2} />
                <line x1={toMapX(230)} y1={toMapY(390)} x2={toMapX(510)} y2={toMapY(390)} stroke="#52555a" strokeWidth={1.6} />

                {/* Geographic labels */}
                <text x={toMapX(-405)} y={toMapY(120)} fontSize="7" fill="#46494e" textAnchor="middle" transform={`rotate(-90 ${toMapX(-405)} ${toMapY(120)})`}>
                  HUDSON RIVER
                </text>
                <text x={toMapX(375)} y={toMapY(80)} fontSize="7" fill="#46494e" textAnchor="middle" transform={`rotate(-90 ${toMapX(375)} ${toMapY(80)})`}>
                  EAST RIVER
                </text>
                <text x={toMapX(640)} y={toMapY(160)} fontSize="7.5" fill="#46494e" textAnchor="middle" fontWeight="600">
                  BROOKLYN
                </text>
                <text x={toMapX(-650)} y={toMapY(100)} fontSize="7.5" fill="#46494e" textAnchor="middle" fontWeight="600">
                  NJ
                </text>

                {/* Clickable Landmark Pins */}
                {Object.entries(LANDMARK_COORDS).map(([id, [lx, lz]]) => {
                  const lm = landmarks.find((item) => item.id === id);
                  if (!lm) return null;
                  const active = id === activeLandmarkId;
                  return (
                    <g
                      key={id}
                      onClick={() => onSelectLandmark(lm)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={toMapX(lx)}
                        cy={toMapY(lz)}
                        r={active ? 5.2 : 3.6}
                        fill={active ? '#111315' : '#ffffff'}
                        stroke="#111315"
                        strokeWidth={1.2}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-[11px] text-[#4f5359] leading-relaxed">
              Click any marker to fly directly to that landmark. North (Uptown / Central Park) is up; Upper New York Bay, Governors Island, and Liberty Island sit south of Battery Park.
            </p>
          </div>
        )}

        {tab === 'export' && (
          <div className="space-y-3">
            <div className="border border-[#d7dade] bg-[#ffffff] p-3 space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#55595f]">
                Scene Metrics
              </h3>
              <dl className="grid grid-cols-2 gap-y-1.5 text-[11px] font-mono tabular-nums">
                <dt className="text-[#6a6f76]">Triangles</dt>
                <dd className="text-right text-[#18191b] font-medium">{stats.triangles.toLocaleString()}</dd>
                <dt className="text-[#6a6f76]">Vertices</dt>
                <dd className="text-right text-[#18191b] font-medium">{stats.vertices.toLocaleString()}</dd>
                <dt className="text-[#6a6f76]">Buildings</dt>
                <dd className="text-right text-[#18191b] font-medium">{stats.buildingsCount.toLocaleString()}</dd>
                <dt className="text-[#6a6f76]">3D Trees (4 spp.)</dt>
                <dd className="text-right text-[#18191b] font-medium">{stats.treesCount.toLocaleString()}</dd>
                <dt className="text-[#6a6f76]">Draw Calls</dt>
                <dd className="text-right text-[#18191b] font-medium">~{stats.drawCallsApprox}</dd>
              </dl>
            </div>

            <div className="border border-[#d7dade] bg-[#ffffff] p-3 space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#55595f]">
                Architectural Typologies
              </h3>
              <ul className="text-[11px] text-[#4f5359] space-y-1 leading-snug">
                <li>• 1916-zoning Art Deco setback towers with wooden water tanks</li>
                <li>• Modern blue/silver glass curtain-wall skyscrapers</li>
                <li>• Traditional 18–20 ft brownstone rowhouses with front stoops</li>
                <li>• SoHo cast-iron lofts with dentil cornices &amp; fire escapes</li>
                <li>• Pre-war brick mid-rises &amp; DUMBO waterfront warehouses</li>
                <li>• 4 distinct 3D tree species: American Elm, Sugar Maple, London Plane, Conifer</li>
              </ul>
            </div>

            <div className="border border-[#d7dade] bg-[#ffffff] p-3 space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#55595f]">
                Blender / CAD Export
              </h3>
              <button
                type="button"
                onClick={() => onExportObj()}
                className="w-full flex items-center justify-center gap-2 bg-[#1c1e21] text-[#f5f6f7] py-2 text-[11px] font-medium hover:bg-[#31343a] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Full NYC Scene (.OBJ)
              </button>
              <button
                type="button"
                onClick={() => onExportObj('landmarks')}
                className="w-full flex items-center justify-center gap-2 bg-[#e6e8eb] border border-[#c7cad0] text-[#18191b] py-2 text-[11px] font-medium hover:bg-[#d7dade] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Landmarks Only (.OBJ)
              </button>
              <button
                type="button"
                onClick={onExportJson}
                className="w-full flex items-center justify-center gap-2 bg-[#e6e8eb] border border-[#c7cad0] text-[#18191b] py-2 text-[11px] font-medium hover:bg-[#d7dade] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Landmark Sources (.JSON)
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
