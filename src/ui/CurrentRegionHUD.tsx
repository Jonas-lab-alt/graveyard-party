import React from 'react';
import { WORLD_REGIONS } from '../data/regions';
import { HudSnapshot, RegionAccessState } from '../data/types';

export const REGION_ACCESS_META: Record<
  RegionAccessState,
  { text: string; colorClass: string }
> = {
  safe_hub: { text: 'Safe Zone', colorClass: 'text-amber-300' },
  explorable: { text: 'Explorable', colorClass: 'text-teal-300' },
  locked: { text: 'Locked', colorClass: 'text-purple-300' },
};

interface CurrentRegionHUDProps {
  hud: HudSnapshot;
}

/**
 * Screen-space fixed top-left location & day HUD panel.
 * Displays current region name, access state, discovery progress,
 * and developer region/coordinate details when debug mode is active.
 */
export const CurrentRegionHUD: React.FC<CurrentRegionHUDProps> = ({ hud }) => {
  const accessInfo = REGION_ACCESS_META[hud.regionAccess];

  return (
    <section
      aria-label="Current Region Status"
      className="pointer-events-auto bg-[#0e0b1c]/90 border border-slate-600/70 px-3.5 py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.65)] min-w-[244px] max-w-[340px]"
    >
      <div className="flex items-center justify-between gap-3 text-xs font-mono-hud tracking-wide">
        <div className="flex items-center gap-2 text-amber-300">
          <span>DAY {hud.day}</span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span>{hud.dayPhase.toUpperCase()}</span>
        </div>
        <span className="text-[11px] text-slate-400">
          {hud.discoveredRegionIds.length} / {WORLD_REGIONS.length} Explored
        </span>
      </div>

      <div className="mt-1 flex items-center gap-2">
        <span
          data-testid="hud-region-name"
          className="font-display text-base font-semibold text-slate-100 leading-tight truncate"
        >
          {hud.regionName}
        </span>
        <span className="text-slate-500 text-xs" aria-hidden="true">
          ·
        </span>
        <span
          data-testid="hud-region-access"
          className={`text-xs font-medium whitespace-nowrap shrink-0 ${accessInfo.colorClass}`}
        >
          {accessInfo.text}
        </span>
      </div>

      <div className="mt-0.5 text-[11px] text-slate-400 truncate">
        {hud.regionSubtitle}
      </div>

      {hud.debugMode && (
        <div className="mt-2 pt-1.5 border-t border-slate-700/70 space-y-1 text-[11px] font-mono-hud text-slate-300">
          <div className="flex items-center gap-2.5">
            <span>
              POS {hud.playerX}, {hud.playerZ}
            </span>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span>DIR {hud.facingLabel}</span>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span>{hud.fps} FPS</span>
          </div>
          <div className="text-slate-400 truncate">
            ID {hud.regionId}
            {hud.nearbyLockedEntrance
              ? ` · GATE ${hud.nearbyLockedEntrance.regionName} (${hud.nearbyLockedEntrance.entranceId})`
              : ''}
          </div>
        </div>
      )}
    </section>
  );
};
