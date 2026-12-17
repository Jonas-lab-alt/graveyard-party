import React, { useState } from 'react';
import { Flame, Hammer, Shield, Sparkles, X } from 'lucide-react';
import {
  Divider,
  IconButton,
  IconContainer,
  KeyValueDisplay,
  Panel,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  SectionHeader,
  StatusIndicator,
  ToastNotice,
  Tooltip,
} from './design-system';

interface DesignSystemPreviewModalProps {
  onClose: () => void;
}

export const DesignSystemPreviewModal: React.FC<DesignSystemPreviewModalProps> = ({
  onClose,
}) => {
  const [sampleProgress, setSampleProgress] = useState(65);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#06080d]/85 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="UI Design System Foundation Showcase"
      data-testid="ui-design-system-modal"
    >
      <Panel
        variant="modal"
        tone="bronze"
        ornateCorners
        className="w-full max-w-2xl p-5 max-h-[90vh] overflow-y-auto"
      >
        <SectionHeader
          kicker="Phase 1.5.5 Foundation"
          title="Dark Fantasy Blacksmith UI Kit"
          subtitle="Design tokens, typography hierarchy, buttons, gauges & semantic states"
          rightSlot={
            <IconButton aria-label="Close UI Showcase" onClick={onClose}>
              <X className="w-4 h-4" />
            </IconButton>
          }
        />

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Buttons & Interactive States */}
          <Panel variant="inset" className="p-3.5 space-y-3">
            <div className="text-xs font-mono-hud uppercase tracking-wider text-amber-300">
              Buttons & States
            </div>
            <div className="flex flex-wrap gap-2">
              <PrimaryButton onClick={() => setSampleProgress((v) => (v >= 100 ? 25 : v + 15))}>
                <Hammer className="w-4 h-4" aria-hidden="true" />
                <span>Forge</span>
              </PrimaryButton>
              <PrimaryButton disabled>Disabled</PrimaryButton>
            </div>
            <div className="flex flex-wrap gap-2">
              <SecondaryButton tone="spectral">Secondary</SecondaryButton>
              <SecondaryButton active tone="bronze">
                Active
              </SecondaryButton>
              <Tooltip content="Forged iron icon frame tooltip">
                <IconButton aria-label="Inspect Icon Button" tone="ember">
                  <Flame className="w-4 h-4" />
                </IconButton>
              </Tooltip>
            </div>
          </Panel>

          {/* Icon Containers & Status Badges */}
          <Panel variant="inset" className="p-3.5 space-y-3">
            <div className="text-xs font-mono-hud uppercase tracking-wider text-amber-300">
              Icon Frames & Statuses
            </div>
            <div className="flex items-center gap-2.5">
              <IconContainer tone="ember">
                <Flame className="w-4 h-4" />
              </IconContainer>
              <IconContainer tone="bronze">
                <Shield className="w-4 h-4" />
              </IconContainer>
              <IconContainer tone="arcane">
                <Sparkles className="w-4 h-4" />
              </IconContainer>
              <IconContainer tone="spectral">
                <Hammer className="w-4 h-4" />
              </IconContainer>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <StatusIndicator kind="safe" label="Safe Hub" />
              <StatusIndicator kind="explorable" label="Explorable" />
              <StatusIndicator kind="locked" label="Locked" />
              <StatusIndicator kind="disabled" label="Sealed" />
            </div>
          </Panel>

          {/* Gauges & Key-Value Stats */}
          <Panel variant="inset" className="p-3.5 space-y-3">
            <div className="text-xs font-mono-hud uppercase tracking-wider text-amber-300">
              Progress & Readouts
            </div>
            <ProgressBar
              label="Furnace Heat"
              value={sampleProgress}
              max={100}
              tone="ember"
            />
            <Divider />
            <div className="space-y-1.5">
              <KeyValueDisplay label="Logical Render" value="640 × 360" tone="spectral" />
              <KeyValueDisplay label="Texel Filter" value="NearestFilter" tone="bronze" />
            </div>
          </Panel>

          {/* Semantic Notifications */}
          <Panel variant="inset" className="p-3.5 space-y-2.5">
            <div className="text-xs font-mono-hud uppercase tracking-wider text-amber-300">
              Notification Foundation
            </div>
            <ToastNotice
              tone="bronze"
              title="Hearth Ignited"
              message="Warm ember glow illuminates the stone courtyard."
            />
            <ToastNotice
              tone="arcane"
              title="Warded Seal"
              message="Ancient iron gates remain barred."
            />
          </Panel>
        </div>
      </Panel>
    </div>
  );
};
