import * as THREE from 'three';
import { HudSnapshot } from '../data/types';
import { RendererSetup } from '../rendering/RendererSetup';
import { WorldScene } from '../scenes/WorldScene';
import { AssetManager } from './AssetManager';
import { AudioManager } from './AudioManager';
import { EventBus } from './EventBus';
import { GameStateManager } from './GameStateManager';
import { InputManager } from './InputManager';
import { LoadingManager } from './LoadingManager';

export class Engine {
  readonly bus = new EventBus();
  readonly assets = new AssetManager();
  readonly loading = new LoadingManager();
  readonly input = new InputManager();
  readonly audio = new AudioManager(this.bus);
  readonly gameState = new GameStateManager(this.bus);

  private readonly rendererSetup: RendererSetup;
  private readonly worldScene: WorldScene;
  private readonly clock = new THREE.Clock();

  private frameId = 0;
  private disposed = false;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private hudTimer = 0;
  private onHudUpdate: ((snapshot: HudSnapshot) => void) | null = null;

  private readonly onResizeBound = (): void => {
    this.rendererSetup.handleResize();
  };

  private readonly onWheelBound = (e: WheelEvent): void => {
    if (this.gameState.getState() !== 'playing') return;
    const current = this.worldScene.cameraController.getZoom();
    const next = current - Math.sign(e.deltaY) * 0.08;
    this.worldScene.cameraController.setZoom(next);
  };

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.onHudUpdate = onHudUpdate;

    // Create WorldScene first, then RendererSetup attaches to scene.environment
    const tempScene = new THREE.Scene();
    this.rendererSetup = new RendererSetup(container, tempScene);
    this.worldScene = new WorldScene(
      this.rendererSetup.isSoftwareGl,
      this.assets,
      this.loading,
      this.bus,
      this.audio
    );
    this.worldScene.scene.environment = tempScene.environment;

    if (!this.rendererSetup.isSoftwareGl) {
      this.rendererSetup.renderer.compile(
        this.worldScene.scene,
        this.worldScene.cameraController.camera
      );
    }

    this.bus.on('toast:show', ({ message }) => {
      this.toastMessage = message;
      this.toastTimer = 4.2;
      this.pushHudSnapshot();
    });

    window.addEventListener('resize', this.onResizeBound);
    container.addEventListener('wheel', this.onWheelBound, { passive: true });

    this.pushHudSnapshot();
    this.startLoop();
  }

  startGame(): void {
    this.audio.unlock();
    this.audio.playUiClick();
    this.gameState.setState('playing');
    this.worldScene.onEnterPlaying();
    this.pushHudSnapshot();
  }

  togglePause(): void {
    this.audio.playUiClick();
    this.gameState.togglePause();
    this.pushHudSnapshot();
  }

  returnToTitle(): void {
    this.audio.playUiClick();
    this.gameState.setState('title');
    this.pushHudSnapshot();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    this.pushHudSnapshot();
    return muted;
  }

  toggleDebugMode(): boolean {
    const enabled = this.gameState.toggleDebugMode();
    this.pushHudSnapshot();
    return enabled;
  }

  toggleIntegerScale(): boolean {
    const next = !this.rendererSetup.getIntegerScaleMode();
    this.rendererSetup.setIntegerScaleMode(next);
    return next;
  }

  debugTeleport(x: number, z: number): void {
    if (!this.gameState.isDebugMode()) return;
    this.audio.playUiClick();
    this.worldScene.teleportForDebug(x, z);
    this.pushHudSnapshot();
  }

  private startLoop(): void {
    const tick = (): void => {
      if (this.disposed) return;

      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = this.clock.elapsedTime;

      // Global keyboard shortcuts
      if (this.gameState.getState() === 'title') {
        if (this.input.wasAnyJustPressed(['Enter', 'Space'])) {
          this.startGame();
        }
      } else {
        if (this.input.wasAnyJustPressed(['Escape', 'KeyP'])) {
          this.togglePause();
        }
        if (this.input.wasJustPressed('KeyM')) {
          this.toggleMute();
        }
        if (this.input.wasAnyJustPressed(['KeyG', 'F3'])) {
          this.toggleDebugMode();
        }
        if (this.input.wasJustPressed('KeyF')) {
          this.toggleFullscreen();
        }
      }

      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastMessage = null;
          this.pushHudSnapshot();
        }
      }

      this.worldScene.update(
        dt,
        elapsed,
        this.gameState.getState(),
        this.input,
        this.audio
      );

      this.rendererSetup.renderer.render(
        this.worldScene.scene,
        this.worldScene.cameraController.camera
      );

      this.input.endFrame();

      // Throttled HUD updates (~12Hz) so React never fights the 60fps loop
      this.fpsAccum += rawDt;
      this.fpsFrames += 1;
      if (this.fpsAccum >= 0.5) {
        this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
        this.fpsAccum = 0;
        this.fpsFrames = 0;
      }

      this.hudTimer += dt;
      if (this.hudTimer >= 0.085) {
        this.hudTimer = 0;
        this.pushHudSnapshot();
      }

      if (this.rendererSetup.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.rendererSetup.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.rendererSetup.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  toggleFullscreen(): void {
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen();
      } else {
        void document.exitFullscreen();
      }
    } catch {
      // Fullscreen unavailable in some sandboxed iframes
    }
  }

  private pushHudSnapshot(): void {
    if (!this.onHudUpdate) return;
    this.onHudUpdate(
      this.worldScene.buildHudSnapshot(
        this.gameState,
        this.audio,
        this.currentFps,
        this.toastMessage
      )
    );
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResizeBound);
    this.input.dispose();
    this.audio.dispose();
    this.worldScene.dispose();
    this.assets.disposeAll();
    this.rendererSetup.dispose();
    this.bus.clear();
  }
}
