import * as THREE from 'three';

export class LightingRig {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly rimLight: THREE.DirectionalLight;

  constructor(scene: THREE.Scene, isSoftwareGl: boolean) {
    // Deep obsidian-teal abyss & brooding mist for chiaroscuro point-light pools
    scene.background = new THREE.Color(0x070a0d);
    scene.fog = new THREE.FogExp2(0x0c1316, 0.0072);

    // Cool teal-slate moonlight sky vs deep shadow-earth fill (lets warm candles/forge pop)
    this.hemiLight = new THREE.HemisphereLight(0x82a8b4, 0x11191a, 0.94);
    this.hemiLight.position.set(0, 40, 0);
    scene.add(this.hemiLight);

    // Primary Moonlit Key Light (angled top-left to carve crisp bevels on flagstones & roofs)
    this.keyLight = new THREE.DirectionalLight(0xbcd6e6, 1.32);
    this.keyLight.position.set(-24, 42, -26);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 110;
    const d = 32;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.022;
    scene.add(this.keyLight);
    scene.add(this.keyLight.target);

    // Subtle deep slate-indigo rim/backlight for silhouette separation
    this.rimLight = new THREE.DirectionalLight(0x526b82, 0.36);
    this.rimLight.position.set(24, 18, 28);
    scene.add(this.rimLight);
  }

  followTarget(x: number, z: number): void {
    this.keyLight.position.set(x - 24, 42, z - 26);
    this.keyLight.target.position.set(x, 0, z);
  }
}
