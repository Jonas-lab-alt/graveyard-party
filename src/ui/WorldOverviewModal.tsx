import React from 'react';
import { X } from 'lucide-react';
import { WORLD_REGIONS } from '../data/regions';
import {
  OUTER_WORLD_POLYGON,
  sampleSpline2D,
  WORLD_JUNCTIONS,
  WORLD_ROADS,
} from '../data/worldLayout';
import { RegionAccessState, RegionId } from '../data/types';

interface WorldOverviewModalProps {
  currentRegionId: RegionId;
  discoveredRegionIds?: RegionId[];
  playerX: number;
  playerZ: number;
  debugMode: boolean;
  onInspectRegion?: (x: number, z: number) => void;
  onClose: () => void;
}

const REGION_INSPECT_SPOTS: Record<RegionId, { x: number; z: number }> = {
  soul_forge_hearth: { x: 0, z: 4.6 },
  old_cemetery: { x: -40, z: 0 },
  mourning_grove: { x: 38, z: 3 },
  broken_pilgrim_road: { x: 0, z: 30 },
  forgotten_chapel: { x: 4, z: -34.2 },
  sealed_crypt: { x: -40, z: -34.5 },
  forgotten_mine: { x: -42, z: 34.5 },
};

const REGION_FILL: Record<RegionAccessState, string> = {
  safe_hub: 'rgba(245, 158, 11, 0.22)',
  explorable: 'rgba(45, 212, 191, 0.14)',
  locked: 'rgba(168, 85, 247, 0.16)',
};

const REGION_STROKE: Record<RegionAccessState, string> = {
  safe_hub: '#fbbf24',
  explorable: '#2dd4bf',
  locked: '#c084fc',
};

export const WorldOverviewModal: React.FC<WorldOverviewModalProps> = ({
  currentRegionId,
  discoveredRegionIds = [],
  playerX,
  playerZ,
  debugMode,
  onInspectRegion,
  onClose,
}) => {
  const plateauPoints = OUTER_WORLD_POLYGON.map((p) => `${p.x},${p.z}`).join(' ');

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090714]/88 p-4">
      <div className="w-full max-w-4xl bg-[#110e20] border-2 border-slate-600/80 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/80">
          <div>
            <h2 className="font-display text-xl font-bold text-amber-300">
              World Architecture Overview
            </h2>
            <p className="text-xs font-mono-hud text-slate-400">
              Shared XZ Coordinate System · Player Position ({playerX}, {playerZ}) · Explored {discoveredRegionIds.length}/{WORLD_REGIONS.length} · Tab to Close
              {debugMode ? ' · Debug Mode: Click any region to inspect' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close World Overview"
            className="w-9 h-9 flex items-center justify-center bg-[#1c1733] hover:bg-[#2a234a] border border-slate-600 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Data-Driven SVG Schematic rendered directly from WORLD_REGIONS & WORLD_ROADS */}
        <div className="mt-4 bg-[#090714] border border-slate-700/80 p-3">
          <svg
            viewBox="-74 -60 148 118"
            className="w-full h-[380px] sm:h-[430px]"
            role="img"
            aria-label="Master World Overview Map"
          >
            {/* Coordinate grid */}
            <defs>
              <pattern id="grid20" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect x="-74" y="-60" width="148" height="118" fill="url(#grid20)" />

            {/* Outer plateau boundary */}
            <polygon
              points={plateauPoints}
              fill="rgba(30, 27, 46, 0.75)"
              stroke="#475569"
              strokeWidth="0.6"
              strokeDasharray="2 1.2"
            />

            {/* Region boundary polygons */}
            {WORLD_REGIONS.map((region) => {
              const pts = region.polygon.map((p) => `${p.x},${p.z}`).join(' ');
              const isCurrent = region.id === currentRegionId;
              const spot = REGION_INSPECT_SPOTS[region.id];
              return (
                <g
                  key={region.id}
                  data-region-id={region.id}
                  onClick={() => {
                    if (debugMode && onInspectRegion) {
                      onInspectRegion(spot.x, spot.z);
                      onClose();
                    }
                  }}
                  style={{ cursor: debugMode ? 'pointer' : 'default' }}
                >
                  <polygon
                    points={pts}
                    fill={REGION_FILL[region.accessState]}
                    stroke={REGION_STROKE[region.accessState]}
                    strokeWidth={isCurrent ? '0.95' : '0.45'}
                    strokeDasharray={region.accessState === 'locked' ? '1.8 1' : undefined}
                  />
                </g>
              );
            })}

            {/* Connected curved road network & intersections */}
            {WORLD_ROADS.map((seg) => {
              const pts = sampleSpline2D(seg.points, 6)
                .map((p) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`)
                .join(' ');
              const stroke =
                seg.style === 'cobble'
                  ? '#cbd5e1'
                  : seg.style === 'stone_trail'
                  ? '#94a3b8'
                  : '#a16207';
              const strokeWidth =
                seg.tier === 'main' ? '1.35' : seg.tier === 'secondary' ? '0.95' : '0.72';
              return (
                <polyline
                  key={seg.id}
                  points={pts}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={seg.tier === 'trail' ? '1.6 1.1' : undefined}
                  opacity={0.86}
                  pointerEvents="none"
                />
              );
            })}

            {WORLD_JUNCTIONS.map((j) => (
              <circle
                key={j.id}
                cx={j.position.x}
                cy={j.position.z}
                r={j.radius * 0.48}
                fill={j.style === 'cobble' ? '#cbd5e1' : '#a16207'}
                opacity={0.78}
                pointerEvents="none"
              />
            ))}

            {/* Entrances / Gateways */}
            {WORLD_REGIONS.flatMap((r) =>
              r.entrances.map((ent) => (
                <circle
                  key={ent.id}
                  cx={ent.position.x}
                  cy={ent.position.z}
                  r="0.9"
                  fill="#0f172a"
                  stroke="#f8fafc"
                  strokeWidth="0.35"
                  pointerEvents="none"
                />
              ))
            )}

            {/* Landmarks & Locked Gates */}
            {WORLD_REGIONS.flatMap((r) =>
              r.landmarks.map((lm) => (
                <g key={lm.id} pointerEvents="none">
                  <rect
                    x={lm.position.x - 1.1}
                    y={lm.position.z - 1.1}
                    width="2.2"
                    height="2.2"
                    transform={`rotate(45 ${lm.position.x} ${lm.position.z})`}
                    fill={lm.isLocked ? '#ef4444' : '#f59e0b'}
                    stroke="#090714"
                    strokeWidth="0.3"
                  />
                </g>
              ))
            )}

            {/* Region labels & world center coordinates */}
            {WORLD_REGIONS.map((region) => (
              <g key={`${region.id}_label`} pointerEvents="none">
                <text
                  x={region.worldPosition.x}
                  y={region.worldPosition.z - 1.5}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="3.1"
                  fontWeight="700"
                  fontFamily="Cinzel, serif"
                >
                  {region.name}
                </text>
                <text
                  x={region.worldPosition.x}
                  y={region.worldPosition.z + 2.2}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="2.1"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  ({region.worldPosition.x}, {region.worldPosition.z}) · {region.accessState === 'safe_hub' ? 'SAFE HUB' : region.accessState.toUpperCase()}
                </text>
              </g>
            ))}

            {/* Live Player Marker */}
            <circle cx={playerX} cy={playerZ} r="1.9" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.55" pointerEvents="none" />
          </svg>
        </div>

        {/* Schematic Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-hud text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 bg-amber-400/40 border border-amber-400" />
              Safe Hub
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 bg-teal-400/30 border border-teal-400" />
              Explorable
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 bg-purple-400/30 border border-purple-400 border-dashed" />
              Locked Destination
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-sky-400 border border-white" />
              Player
            </span>
          </div>
          <div className="text-slate-400">
            North ↑ · West ← · East → · South ↓
          </div>
        </div>
      </div>
    </div>
  );
};
