import React from 'react';
import { CameraDebugSnapshot } from '../rendering/CameraConfig';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../rendering/RendererSetup';

interface CameraDebugOverlayProps {
  debug: CameraDebugSnapshot;
  canvasWidth: number;
  canvasHeight: number;
}

export const CameraDebugOverlay: React.FC<CameraDebugOverlayProps> = ({
  debug,
  canvasWidth,
  canvasHeight,
}) => {
  const {
    deadZoneEnabled,
    deadZoneScreenRect,
    targetScreenPos,
    centerScreenPos,
    clampedLeft,
    clampedRight,
    clampedTop,
    clampedBottom,
  } = debug;

  return (
    <div className="fixed inset-0 z-[5] pointer-events-none flex items-center justify-center">
      <div
        className="relative"
        style={{
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`,
        }}
      >
        <svg
          viewBox={`0 0 ${LOGICAL_WIDTH} ${LOGICAL_HEIGHT}`}
          className="w-full h-full block overflow-visible"
          aria-hidden="true"
        >
          {/* Visible camera frustum boundary frame */}
          <rect
            x={1.5}
            y={1.5}
            width={LOGICAL_WIDTH - 3}
            height={LOGICAL_HEIGHT - 3}
            fill="none"
            stroke="rgba(148, 163, 184, 0.35)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />

          {/* World boundary clamp edge highlights */}
          {clampedLeft && (
            <line x1={2} y1={4} x2={2} y2={LOGICAL_HEIGHT - 4} stroke="#fb7185" strokeWidth={3} />
          )}
          {clampedRight && (
            <line
              x1={LOGICAL_WIDTH - 2}
              y1={4}
              x2={LOGICAL_WIDTH - 2}
              y2={LOGICAL_HEIGHT - 4}
              stroke="#fb7185"
              strokeWidth={3}
            />
          )}
          {clampedTop && (
            <line x1={4} y1={2} x2={LOGICAL_WIDTH - 4} y2={2} stroke="#fb7185" strokeWidth={3} />
          )}
          {clampedBottom && (
            <line
              x1={4}
              y1={LOGICAL_HEIGHT - 2}
              x2={LOGICAL_WIDTH - 4}
              y2={LOGICAL_HEIGHT - 2}
              stroke="#fb7185"
              strokeWidth={3}
            />
          )}

          {/* Dead-zone rectangle in logical camera space */}
          {deadZoneEnabled && (
            <rect
              x={deadZoneScreenRect.x}
              y={deadZoneScreenRect.y}
              width={deadZoneScreenRect.width}
              height={deadZoneScreenRect.height}
              fill="rgba(34, 211, 238, 0.05)"
              stroke="#22d3ee"
              strokeWidth={1}
              strokeDasharray="3 2"
            />
          )}

          {/* Offset vector between camera center and target */}
          <line
            x1={centerScreenPos.x}
            y1={centerScreenPos.y}
            x2={targetScreenPos.x}
            y2={targetScreenPos.y}
            stroke="rgba(251, 191, 36, 0.75)"
            strokeWidth={1}
          />

          {/* Camera focus center crosshair */}
          <g transform={`translate(${centerScreenPos.x}, ${centerScreenPos.y})`}>
            <line x1={-6} y1={0} x2={6} y2={0} stroke="#fbbf24" strokeWidth={1.2} />
            <line x1={0} y1={-6} x2={0} y2={6} stroke="#fbbf24" strokeWidth={1.2} />
            <circle cx={0} cy={0} r={2} fill="none" stroke="#fbbf24" strokeWidth={1} />
          </g>

          {/* Player world target marker */}
          <g transform={`translate(${targetScreenPos.x}, ${targetScreenPos.y})`}>
            <circle cx={0} cy={0} r={4} fill="none" stroke="#34d399" strokeWidth={1.2} />
            <circle cx={0} cy={0} r={1.5} fill="#34d399" />
          </g>
        </svg>
      </div>
    </div>
  );
};
