# Technical Standards

## Rendering Pipeline
- **Logical Resolution**: Fixed `640 × 360` WebGL backbuffer (`renderer.setPixelRatio(1)`, `antialias: false`) upscaled via CSS `image-rendering: pixelated` in either Aspect Fit or Integer Snap mode.
- **Orthographic 2.5D Camera**:
  - Frustum: `40 × 22.5` world units (`16:9` exact).
  - Pixel Density: Exact `16` logical screen pixels per world unit (`0.0625` world units per pixel).
  - Pixel Snapping: Camera focus coordinates snap to `0.0625` increments to eliminate texture shimmer during motion.
  - Camera Angle: Elevated offset `(0, +30, +22)` looking at `(focusX, 0, focusZ)` (~53.7° pitch).
- **Textures & Materials**:
  - All procedural textures use `THREE.NearestFilter` for min/mag filtering, `generateMipmaps = false`, and `THREE.SRGBColorSpace` for albedo maps.
  - Shared `MeshStandardMaterial` library with varied roughness/metalness (`0.25–0.95`) and `RoomEnvironment` PMREM reflections for forged iron and steel.
- **Performance**:
  - Repeated props (gravestones, dead trees, branches, crystals, fences, lanterns, boulders, grass tufts) are batched into `THREE.InstancedMesh` draws with `computeBoundingSphere()`.
  - Particle pools pre-allocate `Float32Array` buffers; zero per-frame object allocations in update loops.
  - Software WebGL (`SwiftShader`/`llvmpipe`) automatically disables shadow maps and uses GPU `fenceSync` `afterDraw` frame pacing.
