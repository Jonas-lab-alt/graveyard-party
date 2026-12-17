import React from 'react';
import { WORLD_REGIONS } from '../data/regions';
import { HudSnapshot, RegionAccessState } from '../data/types';
import { Divider, KeyValueDisplay, Panel, StatusIndicator, StatusKind } from './design-system';

export const REGION_ACCESS_META: Record<
  RegionAccessState,
  { text: string; colorClass: string; statusKind: StatusKind }
> = {
  safe_hub: { text: 'Safe Zone', colorClass: 'text-amber-300', statusKind: 'safe' },
  explorable: { text: 'Explorable', colorClass: 'text-teal-300', statusKind: 'explorable' },
  locked: { text: 'Locked', colorClass: 'text-purple-300', statusKind: 'locked' },
};

interface CurrentRegionHUDProps {
  hud: HudSnapshot;
}

/**
 * Screen-space fixed top-left location & atmosphere HUD panel.
 * Built with UI Design System tokens & components while keeping >= 85% viewport unobstructed.
 */
export const CurrentRegionHUD: React.FC<CurrentRegionHUDProps> = ({ hud }) => {
  const accessInfo = REGION_ACCESS_META[hud.regionAccess];

  return (
    <Panel
      as="section"
      variant="default"
      tone="neutral"
      ornateCorners
      aria-label="Current Region Status"
      className="pointer-events-auto px-3 md:px-3.5 py-2 md:py-2.5 min-w-[208px] md:min-w-[236px] max-w-[340px]"
    >
      <div className="flex items-center justify-between gap-3 text-xs font-mono-hud tracking-wide">
        <div className="flex items-center gap-1.5 text-amber-300">
          <span>DAY {hud.day}</span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span data-testid="hud-day-phase">{hud.dayPhase.toUpperCase()}</span>
        </div>
        <span className="text-[11px] text-slate-400">
          {hud.discoveredRegionIds.length}/{WORLD_REGIONS.length} Explored
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span
          data-testid="hud-region-name"
          className="font-display text-base font-semibold text-slate-100 leading-tight truncate"
        >
          {hud.regionName}
        </span>
        <span data-testid="hud-region-access" className="shrink-0">
          <StatusIndicator kind={accessInfo.statusKind} label={accessInfo.text} />
        </span>
      </div>

      <div className="mt-1 text-[11px] text-slate-400 truncate">
        {hud.regionSubtitle}
      </div>

      {hud.debugMode && (
        <div className="mt-2 pt-2 space-y-1">
          <Divider className="mb-1.5" />
          <KeyValueDisplay
            label="POS / DIR"
            value={`${hud.playerX}, ${hud.playerZ} (${hud.facingLabel})`}
            tone="neutral"
          />
          <KeyValueDisplay
            label="PRESET / FPS"
            value={`${hud.visualPresetLabel} · ${hud.fps} FPS`}
            tone="bronze"
          />
          <div className="text-[11px] font-mono-hud text-slate-400 truncate">
            ID {hud.regionId}
            {hud.nearbyLockedEntrance
              ? ` · GATE ${hud.nearbyLockedEntrance.regionName}`
              : ''}
          </div>
        </div>
      )}
    </Panel>
  );
};
