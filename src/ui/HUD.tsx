import React, { useState } from 'react';
import { Bug, Compass, Map as MapIcon, Maximize2, Pause, Volume2, VolumeX } from 'lucide-react';
import { EventBus } from '../core/EventBus';
import { TimeOfDayPresetId } from '../data/lightingPresets';
import { WORLD_REGIONS } from '../data/regions';
import { HudSnapshot } from '../data/types';
import { CurrentRegionHUD } from './CurrentRegionHUD';
import { DebugVisualsPanel } from './DebugVisualsPanel';
import { LocationNotificationUI } from './LocationNotificationUI';
import {
  Divider,
  IconButton,
  Panel,
  ProgressBar,
  SecondaryButton,
  StatusIndicator,
  ToastNotice,
  Tooltip,
} from './design-system';

interface HUDProps {
  hud: HudSnapshot;
  bus: EventBus | null;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onToggleDebug: () => void;
  onToggleFullscreen: () => void;
  onToggleOverviewMap: () => void;
  onSelectVisualPreset: (presetId: TimeOfDayPresetId) => void;
  onToggleAtmosphere: () => void;
  onOpenUiKit: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  hud,
  bus,
  onToggleMute,
  onTogglePause,
  onToggleDebug,
  onToggleFullscreen,
  onToggleOverviewMap,
  onSelectVisualPreset,
  onToggleAtmosphere,
  onOpenUiKit,
}) => {
  const [legendOpen, setLegendOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none p-2.5 sm:p-4 flex flex-col justify-between">
      {/* Screen-space Location Discovery, Revisit & Locked Entrance Notifications */}
      <LocationNotificationUI bus={bus} />

      {/* Top Row: Left Region HUD (+ optional Debug Panel) & Right Utility Controls */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <div className="flex flex-col items-start gap-2">
          <CurrentRegionHUD hud={hud} />
          {hud.debugMode && (
            <DebugVisualsPanel
              activePreset={hud.visualPreset}
              atmosphereEnabled={hud.atmosphereEnabled}
              onSelectPreset={onSelectVisualPreset}
              onToggleAtmosphere={onToggleAtmosphere}
              onOpenUiKit={onOpenUiKit}
            />
          )}
        </div>

        {/* Top-Right Controls & Compass */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <Panel
            variant="default"
            className="hidden md:flex items-center gap-1.5 px-2.5 h-10 text-xs font-mono-hud text-slate-300"
          >
            <Compass className="w-4 h-4 text-purple-300" aria-hidden="true" />
            <span>N ↑</span>
          </Panel>

          <SecondaryButton
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleOverviewMap();
            }}
            title="World Overview Map (Tab)"
            aria-label="Open World Overview Map"
            className="!px-2.5 text-xs font-mono-hud"
          >
            <MapIcon className="w-4 h-4 text-teal-300" aria-hidden="true" />
            <span className="hidden md:inline">Map</span>
          </SecondaryButton>

          <Tooltip content="Toggle Debug & Visual Presets (G)">
            <IconButton
              active={hud.debugMode}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleDebug();
              }}
              aria-label="Toggle Debug Coordinates"
              aria-pressed={hud.debugMode}
            >
              <Bug className="w-4 h-4" />
            </IconButton>
          </Tooltip>

          <Tooltip content="Fullscreen (F)">
            <IconButton
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleFullscreen();
              }}
              aria-label="Toggle Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </IconButton>
          </Tooltip>

          <Tooltip content={hud.isMuted ? 'Unmute Audio (M)' : 'Mute Audio (M)'}>
            <IconButton
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {hud.isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip content="Pause (P / Esc)">
            <IconButton
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePause();
              }}
              aria-label="Pause Game"
            >
              <Pause className="w-4 h-4" />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      {/* Bottom Row: Controls Hint, Interaction Prompt/Toast & Collapsible Region Atlas */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        <Panel
          variant="inset"
          className="hidden md:block text-[11px] font-mono-hud text-slate-300 px-2.5 py-1.5"
        >
          WASD Move · E Inspect · Scroll Zoom
        </Panel>

        {/* Bottom-Center Interaction Prompt & Toast */}
        <div className="flex flex-col items-center gap-2 mx-auto">
          {hud.toastMessage && (
            <ToastNotice tone="arcane" message={hud.toastMessage} />
          )}

          {hud.nearbyInteractable && (
            <Panel
              variant="elevated"
              tone="bronze"
              className="px-3.5 py-2 flex items-center gap-2.5"
            >
              <span className="font-mono-hud text-xs font-semibold px-1.5 py-0.5 rounded-[2px] bg-amber-400 text-slate-950">
                E
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-100 whitespace-nowrap">
                {hud.nearbyInteractable.actionText}
              </span>
            </Panel>
          )}
        </div>

        {/* Bottom-Right Collapsible World Atlas */}
        <div className="pointer-events-auto flex flex-col items-end">
          {legendOpen && (
            <Panel
              variant="elevated"
              tone="bronze"
              ornateCorners
              className="mb-2 p-3 w-72 sm:w-80"
            >
              <div className="flex items-center justify-between text-xs font-display font-semibold text-amber-300">
                <span>World Regions</span>
                <span className="font-mono-hud text-[11px] font-normal text-slate-400">
                  {hud.discoveredRegionIds.length}/{WORLD_REGIONS.length}
                </span>
              </div>
              <ProgressBar
                label="Frontier Explored"
                value={hud.discoveredRegionIds.length}
                max={WORLD_REGIONS.length}
                tone="spectral"
                showRatio={false}
                className="mt-2"
              />
              <Divider className="my-2.5" />
              <ul className="space-y-1.5 text-xs">
                {WORLD_REGIONS.map((reg) => {
                  const isCurrent = reg.id === hud.regionId;
                  const isDiscovered = hud.discoveredRegionIds.includes(reg.id);
                  const stateKind =
                    reg.accessState === 'safe_hub'
                      ? 'safe'
                      : reg.accessState === 'explorable'
                      ? 'explorable'
                      : 'locked';
                  const stateText =
                    reg.accessState === 'safe_hub'
                      ? 'Safe'
                      : reg.accessState === 'explorable'
                      ? 'Open'
                      : 'Sealed';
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
                      <StatusIndicator kind={stateKind} label={stateText} />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}

          <SecondaryButton
            tone="bronze"
            onClick={(e) => {
              e.currentTarget.blur();
              setLegendOpen((v) => !v);
            }}
            className="text-xs font-mono-hud whitespace-nowrap"
          >
            <MapIcon className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>{legendOpen ? 'Hide Atlas' : 'Regions'}</span>
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
};
