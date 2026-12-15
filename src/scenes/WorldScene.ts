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
import { CameraController } from '../rendering/CameraController';
import { LightingRig } from '../rendering/LightingRig';
import { CollisionDebugVisualizer } from '../systems/CollisionDebugVisualizer';
import { CollisionSystem } from '../systems/CollisionSystem';
import { InteractionSystem } from '../systems/InteractionSystem';
import { RegionSystem } from '../systems/RegionSystem';
import { WorldManager } from '../world/WorldManager';

export class WorldScene {
  readonly scene = new THREE.Scene();
  readonly cameraController = new CameraController();
  private readonly lighting: LightingRig;
  private readonly world: WorldManager;
  private readonly player: PlayerEntity;
  private readonly collision: CollisionSystem;
  private readonly collisionDebug: CollisionDebugVisualizer;
  private readonly regionSystem: RegionSystem;
  private readonly interactionSystem: InteractionSystem;
  private readonly unsubscribeDebug: () => void;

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
    this.collision = new CollisionSystem(this.world.getCollisionRegistry());
    this.collisionDebug = new CollisionDebugVisualizer(
      this.scene,
      this.world.getCollisionRegistry()
    );
    this.regionSystem = new RegionSystem(bus);
    this.interactionSystem = new InteractionSystem(
      this.world.getInteractables(),
      bus,
      audio
    );

    this.unsubscribeDebug = bus.on('debug:toggled', ({ enabled }) => {
      this.collisionDebug.setEnabled(enabled);
      if (enabled) {
        this.collisionDebug.update(
          this.player.getX(),
          this.player.getZ(),
          this.player.getCollider(),
          this.collision.getDebugSnapshot()
        );
      }
    });

    this.cameraController.snapTo(this.player.getX(), this.player.getZ());
  }

  onEnterPlaying(): void {
    this.cameraController.snapTo(this.player.getX(), this.player.getZ());
  }

  getNavigationDiagnostics() {
    return {
      playerX: this.player.getX(),
      playerZ: this.player.getZ(),
      movementState: this.player.getMovementState(),
      facingLabel: this.player.getFacingLabel(),
      facingAngle: this.player.getFacingAngle(),
      collider: {
        radius: this.player.getCollider().radius,
        offsetX: this.player.getCollider().offsetX,
        offsetZ: this.player.getCollider().offsetZ,
        enabled: this.player.getCollider().enabled,
      },
      debugVisualizerEnabled: this.collisionDebug.isEnabled(),
      collisionStats: this.world.getCollisionRegistry().getStats(),
      debugSnapshot: this.collision.getDebugSnapshot(),
      regionId: this.regionSystem.getCurrentRegion().id,
    };
  }

  teleportForDebug(x: number, z: number): void {
    const resolved = this.collision.resolveMovement(
      x,
      z,
      this.player.getCollider().radius
    );
    this.player.setPosition(resolved.x, resolved.z);
    this.cameraController.snapTo(resolved.x, resolved.z);
    this.lighting.followTarget(resolved.x, resolved.z);
    this.regionSystem.update(resolved.x, resolved.z);
    this.interactionSystem.update(resolved.x, resolved.z);
    if (this.collisionDebug.isEnabled()) {
      this.collisionDebug.update(
        resolved.x,
        resolved.z,
        this.player.getCollider(),
        this.collision.getDebugSnapshot()
      );
    }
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
      this.cameraController.updateTitlePan(elapsed);
      this.lighting.followTarget(0, 0);
      return;
    }

    if (gameState === 'playing') {
      this.player.update(dt, elapsed, input, this.collision, audio);
      const px = this.player.getX();
      const pz = this.player.getZ();

      this.cameraController.follow(px, pz, dt);
      this.lighting.followTarget(px, pz);
      this.regionSystem.update(px, pz);
      this.interactionSystem.update(px, pz);

      if (this.collisionDebug.isEnabled()) {
        this.collisionDebug.update(
          px,
          pz,
          this.player.getCollider(),
          this.collision.getDebugSnapshot()
        );
      }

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
      debugMode: stateMgr.isDebugMode(),
      nearbyInteractable: this.interactionSystem.getActiveTarget(),
      toastMessage,
    };
  }

  dispose(): void {
    this.unsubscribeDebug();
    this.collisionDebug.dispose();
    this.world.dispose();
    this.player.dispose();
  }
}
