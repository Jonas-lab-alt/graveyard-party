# Camera Pixel Alignment & Viewport Preservation

## Problem Statement
In a `640x360` Nearest-Neighbor pixel-art Three.js pipeline, continuous floating-point camera coordinates shift texel sample centers by sub-pixel fractions each frame, causing shimmering ("pixel crawl") along flagstones, cliff edges, and building outlines. Quantizing the player entity instead would make character movement feel choppy.

## Separation of Smooth State and Snapped Transform
`CameraManager` keeps `focusX`, `focusZ`, and `deadZoneAnchorX/Z` in continuous floating-point world coordinates while `PlayerEntity` moves continuously. Only in `applyTransform()`—when writing `camera.position` and `camera.lookAt`—does the camera snap onto the exact screen-pixel grid:

1. **Horizontal pixel step (`pixelStepX`)**:
   $$\Delta x_{\text{px}} = \frac{\text{frustumWidth}}{\text{logicalWidth} \cdot \text{zoom}} = \frac{40}{640 \cdot \text{zoom}} = \frac{0.0625}{\text{zoom}}$$
2. **Vertical ground-projected pixel step (`pixelStepZ`)**:
   Because the camera pitches at $\theta = \arctan(30 / 22)$, moving 1 vertical pixel in view space ($\Delta y_{\text{view}} = 22.5 / (360 \cdot \text{zoom})$) corresponds to moving along world Z on the $y = 0$ plane by:
   $$\Delta z_{\text{px}} = \frac{\Delta y_{\text{view}}}{\sin\theta} = \frac{0.0625 / \text{zoom}}{30 / \sqrt{1384}} \approx \frac{0.077504}{\text{zoom}}$$
3. **Grid snapping**:
   ```ts
   snappedX = Math.round(focusX / pixelStepX) * pixelStepX;
   snappedZ = Math.round(focusZ / pixelStepZ) * pixelStepZ;
   ```

Shifting `(snappedX, 0, snappedZ)` in integer multiples of `(pixelStepX, pixelStepZ)` translates the orthographic view plane by **exact integer screen pixels** along both screen X and screen Y at any zoom level, eliminating ground and static geometry shimmer while leaving player motion smooth.

## Responsive Aspect Ratio & Letterboxing
- `RendererSetup` fixes the WebGL canvas buffer at `640x360` with `setPixelRatio(1)`, `antialias: false`, and CSS `image-rendering: pixelated`.
- On window resize, `RendererSetup.handleResize()` scales the CSS display size to preserve `16:9` aspect ratio cleanly (with `#090714` letterboxing/pillarboxing on non-16:9 viewports like `1024x768` and `800x600`, or exact integer scaling when enabled in Pause settings).
- `CameraManager.onViewportResize()` maintains the `40.0 x 22.5` orthographic frustum and updates projection caches without stretching or distorting pixels.
- `CameraDebugOverlay` matches the exact CSS canvas display box (`canvasWidth x canvasHeight`) with `viewBox="0 0 640 360"`, keeping debug geometry aligned 1:1 with the rendered frame across all screen resolutions.
