import React, { useEffect, useRef, useState } from 'react';
import { Engine } from '../core/Engine';
import { HudSnapshot } from '../data/types';
import { CameraDebugOverlay } from './CameraDebugOverlay';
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
  regionAccess: 'safe_hub',
  playerX: 0,
  playerZ: 4.6,
  facingLabel: 'S',
  fps: 60,
  isMuted: false,
  debugMode: false,
  nearbyInteractable: null,
  toastMessage: null,
  cameraDebug: null,
};

export const GameShell: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [integerScale, setIntegerScale] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 360,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new Engine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setCanvasSize(engine.getCanvasDisplaySize());

    const syncCanvasSize = () => {
      setCanvasSize(engine.getCanvasDisplaySize());
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        setOverviewOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', syncCanvasSize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncCanvasSize);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#090714] overflow-hidden flex items-center justify-center">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="w-full h-full flex items-center justify-center"
      />

      {hud.debugMode && hud.cameraDebug && hud.gameState !== 'title' && (
        <CameraDebugOverlay
          debug={hud.cameraDebug}
          canvasWidth={canvasSize.width}
          canvasHeight={canvasSize.height}
        />
      )}

      {hud.gameState === 'title' && (
        <TitleScreen onStart={() => engineRef.current?.startGame()} />
      )}

      {hud.gameState !== 'title' && (
        <HUD
          hud={hud}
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
              setCanvasSize(engineRef.current.getCanvasDisplaySize());
            }
          }}
          onReturnToTitle={() => engineRef.current?.returnToTitle()}
        />
      )}
    </div>
  );
};
