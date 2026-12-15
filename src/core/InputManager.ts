export interface MovementAxes {
  x: number;
  z: number;
}

export class InputManager {
  private heldKeys = new Set<string>();
  private justPressedKeys = new Set<string>();
  private disposed = false;

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (this.disposed) return;
    const code = e.code;

    // Prevent browser scrolling on space/arrows
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (!this.heldKeys.has(code)) {
      this.justPressedKeys.add(code);
    }
    this.heldKeys.add(code);
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private readonly onBlur = (): void => {
    this.heldKeys.clear();
    this.justPressedKeys.clear();
  };

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('contextmenu', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      this.heldKeys.clear();
      this.justPressedKeys.clear();
    }
  };

  isHeld(code: string): boolean {
    return this.heldKeys.has(code);
  }

  wasJustPressed(code: string): boolean {
    return this.justPressedKeys.has(code);
  }

  wasAnyJustPressed(codes: string[]): boolean {
    for (const c of codes) {
      if (this.justPressedKeys.has(c)) return true;
    }
    return false;
  }

  getRawMovementAxes(out: MovementAxes = { x: 0, z: 0 }): MovementAxes {
    let x = 0;
    let z = 0;

    if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) x -= 1;
    if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) x += 1;
    if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) z -= 1;
    if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) z += 1;

    out.x = x;
    out.z = z;
    return out;
  }

  getMovementAxes(): MovementAxes {
    const axes = this.getRawMovementAxes();
    if (axes.x !== 0 && axes.z !== 0) {
      const invLen = 1 / Math.SQRT2;
      axes.x *= invLen;
      axes.z *= invLen;
    }
    return axes;
  }

  clear(): void {
    this.heldKeys.clear();
    this.justPressedKeys.clear();
  }

  endFrame(): void {
    this.justPressedKeys.clear();
  }

  dispose(): void {
    this.disposed = true;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('contextmenu', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }
}
