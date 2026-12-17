import React from 'react';
import { CloudFog, Layers, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import {
  TIME_OF_DAY_PRESETS,
  TIME_OF_DAY_PRESET_ORDER,
  TimeOfDayPresetId,
} from '../data/lightingPresets';
import { Panel, SecondaryButton, StatusIndicator } from './design-system';

interface DebugVisualsPanelProps {
  activePreset: TimeOfDayPresetId;
  atmosphereEnabled: boolean;
  onSelectPreset: (presetId: TimeOfDayPresetId) => void;
  onToggleAtmosphere: () => void;
  onOpenUiKit: () => void;
}

const PRESET_ICONS: Record<TimeOfDayPresetId, React.ReactNode> = {
  dawn: <Sunrise className="w-3.5 h-3.5" aria-hidden="true" />,
  day: <Sun className="w-3.5 h-3.5" aria-hidden="true" />,
  dusk: <Sunset className="w-3.5 h-3.5" aria-hidden="true" />,
  night: <Moon className="w-3.5 h-3.5" aria-hidden="true" />,
};

/**
 * Development-only lighting, atmosphere & UI foundation controls.
 * Rendered exclusively when Debug Mode is active (`G` / Bug button).
 */
export const DebugVisualsPanel: React.FC<DebugVisualsPanelProps> = ({
  activePreset,
  atmosphereEnabled,
  onSelectPreset,
  onToggleAtmosphere,
  onOpenUiKit,
}) => {
  return (
    <Panel
      as="aside"
      variant="default"
      tone="arcane"
      aria-label="Developer Visual Preset Controls"
      className="pointer-events-auto px-3 py-2.5 w-[264px]"
      data-testid="debug-visuals-panel"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-mono-hud uppercase tracking-wider text-purple-300">
          Dev Lighting (T / Y)
        </span>
        <StatusIndicator
          kind={atmosphereEnabled ? 'active' : 'disabled'}
          label={atmosphereEnabled ? 'FX On' : 'FX Off'}
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Time of Day Presets">
        {TIME_OF_DAY_PRESET_ORDER.map((presetId) => {
          const preset = TIME_OF_DAY_PRESETS[presetId];
          const isActive = presetId === activePreset;
          return (
            <SecondaryButton
              key={presetId}
              active={isActive}
              tone={isActive ? 'bronze' : 'neutral'}
              data-testid={`preset-btn-${presetId}`}
              aria-pressed={isActive}
              onClick={(e) => {
                e.currentTarget.blur();
                onSelectPreset(presetId);
              }}
              className="!px-2.5 !py-1.5 text-xs font-mono-hud"
            >
              {PRESET_ICONS[presetId]}
              <span>{preset.label}</span>
            </SecondaryButton>
          );
        })}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <SecondaryButton
          tone={atmosphereEnabled ? 'spectral' : 'neutral'}
          data-testid="toggle-atmosphere-btn"
          aria-pressed={atmosphereEnabled}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleAtmosphere();
          }}
          className="!px-2.5 !py-1.5 text-xs font-mono-hud"
        >
          <CloudFog className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{atmosphereEnabled ? 'Atmo On' : 'Atmo Off'}</span>
        </SecondaryButton>

        <SecondaryButton
          tone="bronze"
          data-testid="open-ui-kit-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenUiKit();
          }}
          className="!px-2.5 !py-1.5 text-xs font-mono-hud"
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>UI Kit</span>
        </SecondaryButton>
      </div>
    </Panel>
  );
};
