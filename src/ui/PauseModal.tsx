import React from 'react';
import {
  Divider,
  KeyValueDisplay,
  Panel,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
} from './design-system';

interface PauseModalProps {
  isMuted: boolean;
  debugMode: boolean;
  integerScale: boolean;
  onResume: () => void;
  onToggleMute: () => void;
  onToggleDebug: () => void;
  onToggleIntegerScale: () => void;
  onReturnToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isMuted,
  debugMode,
  integerScale,
  onResume,
  onToggleMute,
  onToggleDebug,
  onToggleIntegerScale,
  onReturnToTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080d]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <Panel variant="modal" tone="bronze" ornateCorners className="w-full max-w-md p-6">
        <SectionHeader
          title="Paused"
          subtitle="Graveyard Blacksmith: Soul-Forger"
          align="center"
        />

        <div className="mt-5 space-y-2.5">
          <PrimaryButton fullWidth onClick={onResume}>
            Resume Exploration
          </PrimaryButton>

          <SecondaryButton fullWidth onClick={onToggleMute}>
            <span>Audio</span>
            <span className="font-mono-hud text-xs text-amber-300">
              {isMuted ? 'Muted' : 'Enabled'}
            </span>
          </SecondaryButton>

          <SecondaryButton fullWidth onClick={onToggleDebug}>
            <span>Debug & Visual Controls</span>
            <span className="font-mono-hud text-xs text-purple-300">
              {debugMode ? 'On' : 'Off'}
            </span>
          </SecondaryButton>

          <SecondaryButton fullWidth onClick={onToggleIntegerScale}>
            <span>640×360 Pixel Scaling</span>
            <span className="font-mono-hud text-xs text-teal-300">
              {integerScale ? 'Integer Snap' : 'Aspect Fit'}
            </span>
          </SecondaryButton>

          <SecondaryButton fullWidth tone="neutral" onClick={onReturnToTitle}>
            <span>Return to Title</span>
            <span className="font-mono-hud text-xs text-slate-400">Exit</span>
          </SecondaryButton>
        </div>

        <Divider className="my-4" />

        <div className="space-y-1.5">
          <KeyValueDisplay label="Move" value="WASD / Arrow Keys" />
          <KeyValueDisplay label="Inspect Landmark" value="E / Space" />
          <KeyValueDisplay label="Zoom Camera" value="Mouse Wheel" />
          <KeyValueDisplay label="Mute / Debug / Pause" value="M / G / P" />
        </div>
      </Panel>
    </div>
  );
};
