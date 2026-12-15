import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bug, Compass, Map as MapIcon, Maximize2, Pause, Volume2, VolumeX } from 'lucide-react';
import { WORLD_REGIONS } from '../data/regions';
import { HudSnapshot, RegionAccessState } from '../data/types';

interface HUDProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onToggleDebug: () => void;
  onToggleFullscreen: () => void;
  onToggleOverviewMap: () => void;
}

const ACCESS_LABEL: Record<RegionAccessState, { text: string; colorClass: string }> = {
  safe_hub: { text: 'Safe Zone', colorClass: 'text-amber-300' },
  explorable: { text: 'Explorable', colorClass: 'text-teal-300' },
  locked: { text: 'Locked', colorClass: 'text-purple-300' },
};

export const HUD: React.FC<HUDProps> = ({
  hud,
  onToggleMute,
  onTogglePause,
  onToggleDebug,
  onToggleFullscreen,
  onToggleOverviewMap,
}) => {
  const [legendOpen, setLegendOpen] = useState(false);
  const [visibleBanner, setVisibleBanner] = useState<{
    id: string;
    name: string;
    accessLabel: string;
    accessColorClass: string;
  } | null>(null);

  useEffect(() => {
    const info = ACCESS_LABEL[hud.regionAccess];
    setVisibleBanner({
      id: hud.regionId,
      name: hud.regionName,
      accessLabel: info.text,
      accessColorClass: info.colorClass,
    });
    const timer = window.setTimeout(() => setVisibleBanner(null), 2600);
    return () => window.clearTimeout(timer);
  }, [hud.regionId, hud.regionName, hud.regionAccess]);

  const accessInfo = ACCESS_LABEL[hud.regionAccess];

  return (
    <div className="fixed inset-0 z-10 pointer-events-none p-4 flex flex-col justify-between">
      {/* Transient Region Transition Banner (Top-Center edge, out of gameplay view) */}
      <div className="pointer-events-none fixed top-20 md:top-4 left-1/2 -translate-x-1/2 z-20 flex justify-center w-max max-w-[calc(100vw-2rem)]">
        <AnimatePresence mode="wait">
          {visibleBanner && (
            <motion.div
              key={visibleBanner.id}
              initial={{ opacity: 0, y: -10, scale: 0.96, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, scale: 0.98, filter: 'blur(3px)' }}
              transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative px-7 py-2 text-center bg-gradient-to-r from-transparent via-[#0e0b1c]/88 to-transparent"
            >
              <motion.div
                initial={{ scaleX: 0.25, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                exit={{ scaleX: 0.4, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-px w-full bg-gradient-to-r from-transparent via-amber-400/65 to-transparent mb-1.5"
              />
              <div className="font-display text-sm sm:text-base tracking-[0.22em] uppercase text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                {visibleBanner.name}
              </div>
              <div className={`mt-0.5 text-[10px] font-mono-hud tracking-[0.18em] uppercase ${visibleBanner.accessColorClass} opacity-90`}>
                {visibleBanner.accessLabel}
              </div>
              <motion.div
                initial={{ scaleX: 0.25, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                exit={{ scaleX: 0.4, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-px w-full bg-gradient-to-r from-transparent via-amber-400/65 to-transparent mt-1.5"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top Row: Left Status & Right Controls */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left Region & Day Telemetry */}
        <div className="pointer-events-auto bg-[#0e0b1c]/90 border border-slate-600/70 px-3.5 py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.65)] min-w-[230px]">
          <div className="flex items-center gap-2 text-xs font-mono-hud text-amber-300 tracking-wide">
            <span>DAY {hud.day}</span>
            <span className="text-slate-500">·</span>
            <span>{hud.dayPhase.toUpperCase()}</span>
          </div>

          <div className="mt-1 flex items-center gap-2">
            <span className="font-display text-base font-semibold text-slate-100 leading-tight">
              {hud.regionName}
            </span>
            <span className="text-slate-500 text-xs">·</span>
            <span className={`text-xs font-medium ${accessInfo.colorClass}`}>
              {accessInfo.text}
            </span>
          </div>

          {hud.debugMode && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-700/70 space-y-1 text-[11px] font-mono-hud text-slate-300">
              <div className="flex items-center gap-3">
                <span>POS {hud.playerX}, {hud.playerZ}</span>
                <span className="text-slate-500">·</span>
                <span>DIR {hud.facingLabel}</span>
                <span className="text-slate-500">·</span>
                <span>{hud.fps} FPS</span>
              </div>
              {hud.cameraDebug && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-cyan-200/90">
                  <span>
                    CAM {hud.cameraDebug.snappedX.toFixed(2)}, {hud.cameraDebug.snappedZ.toFixed(2)}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span>ZOOM {hud.cameraDebug.zoom.toFixed(2)}x</span>
                  <span className="text-slate-500">·</span>
                  <span>
                    OFF {hud.cameraDebug.offsetX.toFixed(2)}, {hud.cameraDebug.offsetZ.toFixed(2)}
                  </span>
                  {(hud.cameraDebug.clampedLeft ||
                    hud.cameraDebug.clampedRight ||
                    hud.cameraDebug.clampedTop ||
                    hud.cameraDebug.clampedBottom) && (
                    <>
                      <span className="text-slate-500">·</span>
                      <span className="text-rose-300 font-semibold">
                        CLAMP{' '}
                        {[
                          hud.cameraDebug.clampedLeft ? 'L' : '',
                          hud.cameraDebug.clampedRight ? 'R' : '',
                          hud.cameraDebug.clampedTop ? 'T' : '',
                          hud.cameraDebug.clampedBottom ? 'B' : '',
                        ]
                          .filter(Boolean)
                          .join('')}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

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
            <div className="mb-2 bg-[#0e0b1c]/95 border border-slate-600/80 p-3 w-64 shadow-[0_8px_24px_rgba(0,0,0,0.8)]">
              <div className="text-xs font-display font-semibold text-amber-300 pb-1.5 mb-2 border-b border-slate-700/70">
                World Regions
              </div>
              <ul className="space-y-1.5 text-xs">
                {WORLD_REGIONS.map((reg) => {
                  const isCurrent = reg.id === hud.regionId;
                  const stateInfo = ACCESS_LABEL[reg.accessState];
                  return (
                    <li
                      key={reg.id}
                      className={`flex items-center justify-between gap-2 ${
                        isCurrent ? 'text-white font-semibold' : 'text-slate-300'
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
