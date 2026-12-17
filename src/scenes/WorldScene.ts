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
import {
  TIME_OF_DAY_PRESETS,
  TimeOfDayPresetId,
  getNextVisualPresetId,
} from '../data/lightingPresets';
import { DayPhase, GamePhaseState, HudSnapshot } from '../data/types';
import { LOCKED_ENTRANCES, WORLD_BOUNDARY_SEGMENTS } from '../data/worldBoundaries';
import { PlayerEntity } from '../entities/PlayerEntity';
import { CameraController } from '../rendering/CameraController';
import { LightingRig } from '../rendering/LightingRig';
import { CollisionDebugVisualizer } from '../systems/CollisionDebugVisualizer';
import { CollisionSystem } from '../systems/CollisionSystem';
import { InteractionSystem } from '../systems/InteractionSystem';
import { PathDebugVisualizer } from '../systems/PathDebugVisualizer';
import {
  PathClearanceReport,
  PathNetworkValidator,
  PathTopologyReport,
} from '../systems/PathNetworkValidator';
import { RegionDebugVisualizer } from '../systems/RegionDebugVisualizer';
import { RegionManager } from '../systems/RegionManager';
import {
  WorldBoundaryValidationReport,
  WorldBoundaryValidator,
} from '../systems/WorldBoundaryValidator';
import { WorldManager } from '../world/WorldManager';

export class WorldScene {
  readonly scene = new THREE.Scene();
  readonly cameraController = new CameraController();
  private readonly lighting: LightingRig;
  private readonly world: WorldManager;
  private readonly player: PlayerEntity;
  private readonly collision: CollisionSystem;
  private readonly collisionDebug: CollisionDebugVisualizer;
  private readonly regionManager: RegionManager;
  private readonly regionDebug: RegionDebugVisualizer;
  private readonly pathValidator: PathNetworkValidator;
  private readonly pathTopologyReport: PathTopologyReport;
  private readonly pathDebug: PathDebugVisualizer;
  private readonly boundaryValidator: WorldBoundaryValidator;
  private readonly boundaryValidationReport: WorldBoundaryValidationReport;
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
    this.world = new WorldManager(this.scene, assets);
    this.lighting.registerScenePointLights(
      this.scene,
      this.world.getExternallyManagedLights()
    );
    this.player = new PlayerEntity(this.scene, assets);
    this.collision = new CollisionSystem(this.world.getCollisionRegistry());
    this.collisionDebug = new CollisionDebugVisualizer(
      this.scene,
      this.world.getCollisionRegistry()
    );
    this.regionManager = new RegionManager(bus, {
      initialSpawn: { x: this.player.getX(), z: this.player.getZ() },
    });
    this.lighting.setRegion(this.regionManager.getCurrentRegion().id, true);
    this.regionDebug = new RegionDebugVisualizer(this.scene, this.regionManager);
    this.pathValidator = new PathNetworkValidator();
    this.pathTopologyReport = this.pathValidator.validateTopology();
    this.pathDebug = new PathDebugVisualizer(this.scene);
    this.boundaryValidator = new WorldBoundaryValidator();
    this.boundaryValidationReport = this.boundaryValidator.validate(
      this.world.getCollisionRegistry(),
      this.cameraController
    );
    this.interactionSystem = new InteractionSystem(
      this.world.getInteractables(),
      bus,
      audio
    );

    this.unsubscribeDebug = bus.on('debug:toggled', ({ enabled }) => {
      this.collisionDebug.setEnabled(enabled);
      this.regionDebug.setEnabled(enabled);
      this.pathDebug.setEnabled(enabled);
      if (enabled) {
        this.collisionDebug.update(
          this.player.getX(),
          this.player.getZ(),
          this.player.getCollider(),
          this.collision.getDebugSnapshot(),
          this.cameraController.getFocusX(),
          this.cameraController.getFocusZ(),
          this.cameraController.getZoom()
        );
      }
    });

    this.cameraController.snapTo(this.player.getX(), this.player.getZ());
  }

  onEnterPlaying(isNewSession = false): void {
    if (isNewSession) {
      this.player.setPosition(0, 4.6);
      this.regionManager.resetSession(0, 4.6);
      this.interactionSystem.update(0, 4.6);
      this.lighting.setRegion(this.regionManager.getCurrentRegion().id, true);
      this.lighting.followTarget(0, 4.6);
    }
    this.cameraController.snapTo(this.player.getX(), this.player.getZ());
  }

  setVisualPreset(presetId: TimeOfDayPresetId, immediate = false): void {
    this.lighting.setPreset(presetId, immediate);
    if (immediate) {
      this.world.getAtmosphere().snapToTargets(
        this.cameraController.getFocusX(),
        this.cameraController.getFocusZ(),
        this.lighting.getEffectiveTargets()
      );
    }
  }

  cycleVisualPreset(): TimeOfDayPresetId {
    const next = getNextVisualPresetId(this.lighting.getPresetId());
    this.lighting.setPreset(next, false);
    return next;
  }

  getVisualPreset(): TimeOfDayPresetId {
    return this.lighting.getPresetId();
  }

  setAtmosphereEnabled(enabled: boolean): void {
    this.world.getAtmosphere().setEnabled(enabled);
  }

  isAtmosphereEnabled(): boolean {
    return this.world.getAtmosphere().isEnabled();
  }

  getToneMappingExposure(): number {
    return this.lighting.getExposure();
  }

  getLightingDiagnostics() {
    return this.lighting.getDiagnostics();
  }

  getAtmosphereDiagnostics() {
    return this.world.getAtmosphere().getDiagnostics();
  }

  getRegionManager(): RegionManager {
    return this.regionManager;
  }

  getRegionDiagnostics() {
    const current = this.regionManager.getCurrentRegion();
    const prev = this.regionManager.getPreviousRegion();
    return {
      currentRegionId: current.id,
      currentRegionName: current.name,
      currentRegionAccess: current.accessState,
      previousRegionId: prev ? prev.id : null,
      previousRegionName: prev ? prev.name : null,
      discoveredRegionIds: this.regionManager.getDiscoveredRegionIds(),
      discoverySnapshot: this.regionManager.getDiscoverySnapshot(),
      nearbyLockedEntrance: this.regionManager.getNearbyLockedEntrance(),
      regionDebugVisualizerEnabled: this.regionDebug.isEnabled(),
      pathDebugVisualizerEnabled: this.pathDebug.isEnabled(),
    };
  }

  getPathDiagnostics() {
    return {
      topology: this.pathTopologyReport,
      pathsCount: this.pathValidator.getPaths().length,
      poisCount: this.pathValidator.getPois().length,
      pathDebugVisualizerEnabled: this.pathDebug.isEnabled(),
    };
  }

  validatePathsClearance(): PathClearanceReport {
    return this.pathValidator.validateClearance(
      this.collision,
      this.player.getCollider().radius
    );
  }

  getBoundaryDiagnostics() {
    return {
      validation: this.boundaryValidationReport,
      worldBoundarySegmentsCount: WORLD_BOUNDARY_SEGMENTS.length,
      lockedEntrances: LOCKED_ENTRANCES,
      cameraBoundary: this.cameraController.getBoundaryConfig(),
      cameraFocus: {
        x: this.cameraController.getFocusX(),
        z: this.cameraController.getFocusZ(),
        zoom: this.cameraController.getZoom(),
      },
      boundaryDebugEnabled: this.collisionDebug.isEnabled(),
    };
  }

  getNavigationDiagnostics() {
    const currentRegion = this.regionManager.getCurrentRegion();
    const previousRegion = this.regionManager.getPreviousRegion();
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
      regionDebugVisualizerEnabled: this.regionDebug.isEnabled(),
      pathDebugVisualizerEnabled: this.pathDebug.isEnabled(),
      collisionStats: this.world.getCollisionRegistry().getStats(),
      debugSnapshot: this.collision.getDebugSnapshot(),
      regionId: currentRegion.id,
      regionName: currentRegion.name,
      previousRegionId: previousRegion ? previousRegion.id : null,
      discoveredRegionIds: this.regionManager.getDiscoveredRegionIds(),
      nearbyLockedEntrance: this.regionManager.getNearbyLockedEntrance(),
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
    this.regionManager.update(resolved.x, resolved.z);
    this.lighting.setRegion(this.regionManager.getCurrentRegion().id, true);
    this.interactionSystem.update(resolved.x, resolved.z);
    if (this.collisionDebug.isEnabled()) {
      this.collisionDebug.update(
        resolved.x,
        resolved.z,
        this.player.getCollider(),
        this.collision.getDebugSnapshot(),
        this.cameraController.getFocusX(),
        this.cameraController.getFocusZ(),
        this.cameraController.getZoom()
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
    if (gameState === 'title') {
      this.cameraController.updateTitlePan(elapsed);
      this.lighting.followTarget(0, 0);
      this.lighting.update(dt, elapsed);
      this.world.update(
        elapsed,
        dt,
        this.cameraController.getFocusX(),
        this.cameraController.getFocusZ(),
        this.lighting.getLocalLightMultiplier('forge'),
        this.lighting.getEffectiveTargets()
      );
      return;
    }

    if (gameState === 'playing') {
      this.player.update(dt, elapsed, input, this.collision, audio);
      const px = this.player.getX();
      const pz = this.player.getZ();

      this.cameraController.follow(px, pz, dt);
      this.lighting.followTarget(px, pz);
      this.regionManager.update(px, pz);
      this.lighting.setRegion(this.regionManager.getCurrentRegion().id);
      this.interactionSystem.update(px, pz);

      if (this.collisionDebug.isEnabled()) {
        this.collisionDebug.update(
          px,
          pz,
          this.player.getCollider(),
          this.collision.getDebugSnapshot(),
          this.cameraController.getFocusX(),
          this.cameraController.getFocusZ(),
          this.cameraController.getZoom()
        );
      }

      const distToForge = Math.hypot(px, pz);
      audio.updateSpatialForgeVolume(distToForge, dt);

      if (input.wasAnyJustPressed(['KeyE', 'Space'])) {
        this.interactionSystem.triggerActive();
      }
    }

    this.lighting.update(dt, elapsed);
    this.world.update(
      elapsed,
      dt,
      this.cameraController.getFocusX(),
      this.cameraController.getFocusZ(),
      this.lighting.getLocalLightMultiplier('forge'),
      this.lighting.getEffectiveTargets()
    );
  }

  buildHudSnapshot(
    stateMgr: GameStateManager,
    audio: AudioManager,
    fps: number,
    toastMessage: string | null
  ): HudSnapshot {
    const region = this.regionManager.getCurrentRegion();
    const prev = this.regionManager.getPreviousRegion();
    const presetId = this.lighting.getPresetId();
    const preset = TIME_OF_DAY_PRESETS[presetId];
    return {
      day: stateMgr.getDay(),
      dayPhase: preset.dayPhaseLabel as DayPhase,
      gameState: stateMgr.getState(),
      regionId: region.id,
      regionName: region.name,
      regionSubtitle: region.subtitle,
      regionAccess: region.accessState,
      previousRegionId: prev ? prev.id : null,
      isCurrentRegionDiscovered: this.regionManager.isRegionDiscovered(region.id),
      discoveredRegionIds: this.regionManager.getDiscoveredRegionIds(),
      nearbyLockedEntrance: this.regionManager.getNearbyLockedEntrance(),
      playerX: Number(this.player.getX().toFixed(1)),
      playerZ: Number(this.player.getZ().toFixed(1)),
      facingLabel: this.player.getFacingLabel(),
      fps,
      isMuted: audio.getMuted(),
      debugMode: stateMgr.isDebugMode(),
      visualPreset: presetId,
      visualPresetLabel: preset.label,
      atmosphereEnabled: this.world.getAtmosphere().isEnabled(),
      nearbyInteractable: this.interactionSystem.getActiveTarget(),
      toastMessage,
    };
  }

  dispose(): void {
    this.unsubscribeDebug();
    this.collisionDebug.dispose();
    this.regionDebug.dispose();
    this.pathDebug.dispose();
    this.world.dispose();
    this.player.dispose();
  }
}
