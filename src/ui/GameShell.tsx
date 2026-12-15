import React, { useEffect, useRef, useState } from 'react';
import { Engine } from '../core/Engine';
import { EventBus } from '../core/EventBus';
import { HudSnapshot } from '../data/types';
import { HUD } from './HUD';
import { PauseModal } from './PauseModal';
import { TitleScreen } from './TitleScreen';
import { WorldOverviewModal } from './WorldOverviewModal';

const INITIAL_HUD: HudSnapshot = {
  day: 1,
  dayPhase: 'Twilight',
  gameState: 'title',
  regionId: 'soul_forge_hearth',
  regionName: 'Soul Forge Hearth',
  regionSubtitle: 'Safe Hub · Central Workshop',
  regionAccess: 'safe_hub',
  previousRegionId: null,
  isCurrentRegionDiscovered: true,
  discoveredRegionIds: ['soul_forge_hearth'],
  nearbyLockedEntrance: null,
  playerX: 0,
  playerZ: 4.6,
  facingLabel: 'S',
  fps: 60,
  isMuted: false,
  debugMode: false,
  nearbyInteractable: null,
  toastMessage: null,
};

export const GameShell: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const [bus, setBus] = useState<EventBus | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [integerScale, setIntegerScale] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new Engine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setBus(engine.bus);

    const onKeyDown = (e: KeyboardEvent) => {
      const state = engineRef.current?.gameState.getState();
      if (e.code === 'Tab') {
        e.preventDefault();
        if (state === 'playing') {
          setOverviewOpen((v) => !v);
        }
      } else if (e.code === 'Escape') {
        setOverviewOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
      setBus(null);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setUiModalOpen(overviewOpen);
  }, [overviewOpen]);

  useEffect(() => {
    if (hud.gameState === 'title' && overviewOpen) {
      setOverviewOpen(false);
    }
  }, [hud.gameState, overviewOpen]);

  return (
    <div className="relative w-screen h-screen bg-[#090714] overflow-hidden flex items-center justify-center">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="w-full h-full flex items-center justify-center"
      />

      {hud.gameState === 'title' && (
        <TitleScreen onStart={() => engineRef.current?.startGame()} />
      )}

      {hud.gameState !== 'title' && (
        <HUD
          hud={hud}
          bus={bus}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onTogglePause={() => engineRef.current?.togglePause()}
          onToggleDebug={() => engineRef.current?.toggleDebugMode()}
          onToggleFullscreen={() => engineRef.current?.toggleFullscreen()}
          onToggleOverviewMap={() => setOverviewOpen((v) => !v)}
        />
      )}

      {overviewOpen && hud.gameState !== 'title' && (
        <WorldOverviewModal
          currentRegionId={hud.regionId}
          discoveredRegionIds={hud.discoveredRegionIds}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          debugMode={hud.debugMode}
          onInspectRegion={(x, z) => engineRef.current?.debugTeleport(x, z)}
          onClose={() => setOverviewOpen(false)}
        />
      )}

      {hud.gameState === 'paused' && !overviewOpen && (
        <PauseModal
          isMuted={hud.isMuted}
          debugMode={hud.debugMode}
          integerScale={integerScale}
          onResume={() => engineRef.current?.togglePause()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleDebug={() => engineRef.current?.toggleDebugMode()}
          onToggleIntegerScale={() => {
            if (engineRef.current) {
              setIntegerScale(engineRef.current.toggleIntegerScale());
            }
          }}
          onReturnToTitle={() => engineRef.current?.returnToTitle()}
        />
      )}
    </div>
  );
};
