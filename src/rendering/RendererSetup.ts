import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 360;

export function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class RendererSetup {
  readonly renderer: THREE.WebGLRenderer;
  readonly isSoftwareGl: boolean;
  private readonly container: HTMLElement;
  private readonly envRT: THREE.WebGLRenderTarget;
  private integerScaleMode = false;

  constructor(container: HTMLElement, scene: THREE.Scene) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();

    // Disable antialias so 640x360 pixel art remains razor-sharp with zero edge blur
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(LOGICAL_WIDTH, LOGICAL_HEIGHT, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.className = 'pixelated-canvas block';
    canvas.style.imageRendering = 'pixelated';
    this.container.appendChild(canvas);

    // Procedural Studio Reflection Environment for metals (anvil, iron fences, blades)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.handleResize();
  }

  setIntegerScaleMode(enabled: boolean): void {
    this.integerScaleMode = enabled;
    this.handleResize();
  }

  getIntegerScaleMode(): boolean {
    return this.integerScaleMode;
  }

  handleResize(): void {
    const cw = this.container.clientWidth || window.innerWidth;
    const ch = this.container.clientHeight || window.innerHeight;
    const targetAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
    const viewAspect = cw / ch;

    let displayW: number;
    let displayH: number;

    if (this.integerScaleMode) {
      const intScale = Math.max(
        1,
        Math.floor(Math.min(cw / LOGICAL_WIDTH, ch / LOGICAL_HEIGHT))
      );
      displayW = LOGICAL_WIDTH * intScale;
      displayH = LOGICAL_HEIGHT * intScale;
    } else if (viewAspect >= targetAspect) {
      displayH = ch;
      displayW = Math.round(ch * targetAspect);
    } else {
      displayW = cw;
      displayH = Math.round(cw / targetAspect);
    }

    const canvas = this.renderer.domElement;
    canvas.style.width = `${displayW}px`;
    canvas.style.height = `${displayH}px`;
  }

  dispose(): void {
    this.envRT.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
