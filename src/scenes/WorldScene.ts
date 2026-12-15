import * as THREE from 'three';
import { GeometryLibrary } from '../assets/GeometryLibrary';
import { MaterialLibrary } from '../assets/MaterialLibrary';
import { PixelArtGenerator } from '../assets/PixelArtGenerator';
import { AssetManager } from '../core/AssetManager';
import { AudioManager } from '../core/AudioManager';
import { EventBus } from '../core/EventBus';
import { GameStateManager } from '../core/GameStateManager';
import { InputManager } from '../core/InputManager';
import { LoadingManager } from '../core/LoadingManager';
import { GamePhaseState, HudSnapshot } from '../data/types';
import { PlayerEntity } from '../entities/PlayerEntity';
import { CameraManager } from '../rendering/CameraManager';
import { LightingRig } from '../rendering/LightingRig';
import { CollisionSystem } from '../systems/CollisionSystem';
import { InteractionSystem } from '../systems/InteractionSystem';
import { RegionSystem } from '../systems/RegionSystem';
import { WorldManager } from '../world/WorldManager';

export class WorldScene {
  readonly scene = new THREE.Scene();
  readonly cameraManager = new CameraManager();
  private readonly lighting: LightingRig;
  private readonly world: WorldManager;
  private readonly player: PlayerEntity;
  private readonly collision: CollisionSystem;
  private readonly regionSystem: RegionSystem;
  private readonly interactionSystem: InteractionSystem;

  constructor(
    isSoftwareGl: boolean,
    assets: AssetManager,
    loading: LoadingManager,
    bus: EventBus,
    audio: AudioManager
  ) {
    PixelArtGenerator.generateAll(assets);
    GeometryLibrary.buildAll(assets);
    MaterialLibrary.buildAll(assets);
    loading.markProceduralBatchComplete(assets.getAssetCount());

    this.lighting = new LightingRig(this.scene, isSoftwareGl);
    this.scene.environmentIntensity = 0.38;
    this.world = new WorldManager(this.scene, assets);
    this.player = new PlayerEntity(this.scene, assets);
    this.collision = new CollisionSystem(this.world.getColliders());
    this.regionSystem = new RegionSystem(bus);
    this.interactionSystem = new InteractionSystem(
      this.world.getInteractables(),
      bus,
      audio
    );

    this.cameraManager.setTarget(this.player.group);
    this.cameraManager.setMode('title_pan');
    this.cameraManager.snapTo();
  }

  onEnterPlaying(): void {
    this.cameraManager.setMode('follow');
    this.cameraManager.snapTo();
  }

  teleportForDebug(x: number, z: number): void {
    const resolved = this.collision.resolveMovement(x, z, 0.52);
    this.player.setPosition(resolved.x, resolved.z);
    this.cameraManager.snapTo();
    this.lighting.followTarget(resolved.x, resolved.z);
    this.regionSystem.update(resolved.x, resolved.z);
    this.interactionSystem.update(resolved.x, resolved.z);
  }

  update(
    dt: number,
    elapsed: number,
    gameState: GamePhaseState,
    input: InputManager,
    audio: AudioManager
  ): void {
    this.world.update(elapsed, dt);

    if (gameState === 'title') {
      this.cameraManager.setMode('title_pan');
      this.cameraManager.update(dt, elapsed);
      this.lighting.followTarget(0, 0);
      return;
    }

    if (gameState === 'playing') {
      this.player.update(dt, elapsed, input, this.collision, audio);
      const px = this.player.getX();
      const pz = this.player.getZ();

      this.cameraManager.setMode('follow');
      this.cameraManager.update(dt, elapsed);
      this.lighting.followTarget(px, pz);
      this.regionSystem.update(px, pz);
      this.interactionSystem.update(px, pz);

      const distToForge = Math.hypot(px, pz);
      audio.updateSpatialForgeVolume(distToForge, dt);

      if (input.wasAnyJustPressed(['KeyE', 'Space'])) {
        this.interactionSystem.triggerActive();
      }
    }
  }

  buildHudSnapshot(
    stateMgr: GameStateManager,
    audio: AudioManager,
    fps: number,
    toastMessage: string | null
  ): HudSnapshot {
    const region = this.regionSystem.getCurrentRegion();
    const debugMode = stateMgr.isDebugMode();
    return {
      day: stateMgr.getDay(),
      dayPhase: stateMgr.getDayPhase(),
      gameState: stateMgr.getState(),
      regionId: region.id,
      regionName: region.name,
      regionAccess: region.accessState,
      playerX: Number(this.player.getX().toFixed(1)),
      playerZ: Number(this.player.getZ().toFixed(1)),
      facingLabel: this.player.getFacingLabel(),
      fps,
      isMuted: audio.getMuted(),
      debugMode,
      nearbyInteractable: this.interactionSystem.getActiveTarget(),
      toastMessage,
      cameraDebug: debugMode ? this.cameraManager.getDebugSnapshot() : null,
    };
  }

  dispose(): void {
    this.world.dispose();
    this.player.dispose();
  }
}
