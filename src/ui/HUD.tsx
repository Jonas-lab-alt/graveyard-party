import React, { useState } from 'react';
import { Bug, Compass, Map as MapIcon, Maximize2, Pause, Volume2, VolumeX } from 'lucide-react';
import { EventBus } from '../core/EventBus';
import { WORLD_REGIONS } from '../data/regions';
import { HudSnapshot } from '../data/types';
import { CurrentRegionHUD, REGION_ACCESS_META } from './CurrentRegionHUD';
import { LocationNotificationUI } from './LocationNotificationUI';

interface HUDProps {
  hud: HudSnapshot;
  bus: EventBus | null;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onToggleDebug: () => void;
  onToggleFullscreen: () => void;
  onToggleOverviewMap: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  hud,
  bus,
  onToggleMute,
  onTogglePause,
  onToggleDebug,
  onToggleFullscreen,
  onToggleOverviewMap,
}) => {
  const [legendOpen, setLegendOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none p-4 flex flex-col justify-between">
      {/* Screen-space Location Discovery, Revisit & Locked Entrance Notifications */}
      <LocationNotificationUI bus={bus} />

      {/* Top Row: Left Region HUD & Right Controls */}
      <div className="flex items-start justify-between gap-4">
        <CurrentRegionHUD hud={hud} />

        {/* Top-Right Controls & Compass */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 bg-[#0e0b1c]/90 border border-slate-600/70 px-2.5 py-2 text-xs font-mono-hud text-slate-300">
            <Compass className="w-4 h-4 text-purple-300" aria-hidden="true" />
            <span>N ↑</span>
          </div>

          <button
            type="button"
            onClick={onToggleOverviewMap}
            title="World Overview Map (Tab)"
            aria-label="Open World Overview Map"
            className="h-10 px-2.5 flex items-center gap-1.5 bg-[#0e0b1c]/90 border border-slate-600/70 text-xs font-mono-hud text-slate-200 hover:text-white hover:border-slate-400 transition-colors cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-teal-300" />
            <span className="hidden sm:inline">Map</span>
          </button>

          <button
            type="button"
            onClick={onToggleDebug}
            title="Toggle Debug Coordinates (G)"
            aria-label="Toggle Debug Coordinates"
            className={`w-10 h-10 flex items-center justify-center border transition-colors cursor-pointer ${
              hud.debugMode
                ? 'bg-purple-900/80 border-purple-400 text-purple-100'
                : 'bg-[#0e0b1c]/90 border-slate-600/70 text-slate-300 hover:text-white hover:border-slate-400'
            }`}
          >
            <Bug className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title="Fullscreen (F)"
            aria-label="Toggle Fullscreen"
            className="w-10 h-10 flex items-center justify-center bg-[#0e0b1c]/90 border border-slate-600/70 text-slate-300 hover:text-white hover:border-slate-400 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title="Mute / Unmute Audio (M)"
            aria-label={hud.isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="w-10 h-10 flex items-center justify-center bg-[#0e0b1c]/90 border border-slate-600/70 text-slate-300 hover:text-white hover:border-slate-400 transition-colors cursor-pointer"
          >
            {hud.isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            title="Pause (P / Esc)"
            aria-label="Pause Game"
            className="w-10 h-10 flex items-center justify-center bg-[#0e0b1c]/90 border border-slate-600/70 text-slate-300 hover:text-white hover:border-slate-400 transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Row: Center Interaction Prompt/Toast & Right Collapsible Region Directory */}
      <div className="flex items-end justify-between gap-4">
        <div className="hidden md:block text-[11px] font-mono-hud text-slate-400/90 bg-[#0e0b1c]/80 border border-slate-700/60 px-2.5 py-1.5">
          WASD Move · E Inspect · Scroll Zoom
        </div>

        {/* Bottom-Center Interaction Prompt & Toast */}
        <div className="flex flex-col items-center gap-2 mx-auto">
          {hud.toastMessage && (
            <div className="bg-[#120e24]/95 border border-purple-400/70 px-4 py-2 text-xs sm:text-sm text-slate-100 max-w-md text-center shadow-[0_6px_20px_rgba(0,0,0,0.75)]">
              {hud.toastMessage}
            </div>
          )}

          {hud.nearbyInteractable && (
            <div className="bg-[#0e0b1c]/95 border border-amber-400/80 px-4 py-2 flex items-center gap-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.7)]">
              <span className="font-mono-hud text-xs font-semibold px-1.5 py-0.5 bg-amber-400 text-slate-950">
                E
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-100 whitespace-nowrap">
                {hud.nearbyInteractable.actionText}
              </span>
            </div>
          )}
        </div>

        {/* Bottom-Right Collapsible World Atlas */}
        <div className="pointer-events-auto flex flex-col items-end">
          {legendOpen && (
            <div className="mb-2 bg-[#0e0b1c]/95 border border-slate-600/80 p-3 w-72 shadow-[0_8px_24px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between text-xs font-display font-semibold text-amber-300 pb-1.5 mb-2 border-b border-slate-700/70">
                <span>World Regions</span>
                <span className="font-mono-hud text-[11px] font-normal text-slate-400">
                  {hud.discoveredRegionIds.length}/{WORLD_REGIONS.length}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs">
                {WORLD_REGIONS.map((reg) => {
                  const isCurrent = reg.id === hud.regionId;
                  const isDiscovered = hud.discoveredRegionIds.includes(reg.id);
                  const stateInfo = REGION_ACCESS_META[reg.accessState];
                  return (
                    <li
                      key={reg.id}
                      className={`flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'text-white font-semibold'
                          : isDiscovered
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      <span className="truncate">
                        {isCurrent ? '▸ ' : ''}
                        {reg.name}
                      </span>
                      <span className={`font-mono-hud text-[11px] shrink-0 ${stateInfo.colorClass}`}>
                        {stateInfo.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => setLegendOpen((v) => !v)}
            className="h-10 px-3 bg-[#0e0b1c]/90 border border-slate-600/70 hover:border-slate-400 text-xs font-mono-hud text-slate-200 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-3.5 h-3.5 text-amber-300" />
            <span>{legendOpen ? 'Hide Atlas' : 'Regions'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
