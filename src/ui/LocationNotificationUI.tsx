import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EventBus } from '../core/EventBus';
import { RegionAccessState, RegionId } from '../data/types';
import { REGION_ACCESS_META } from './CurrentRegionHUD';
import { Divider, Panel, StatusIndicator, StatusKind } from './design-system';

interface RegionBannerItem {
  key: string;
  mode: 'discovered' | 'revisit' | 'locked';
  regionId: RegionId;
  title: string;
  description?: string;
  accessLabel: string;
  statusKind: StatusKind;
  durationMs: number;
}

interface LocationNotificationUIProps {
  bus: EventBus | null;
}

export const LocationNotificationUI: React.FC<LocationNotificationUIProps> = ({ bus }) => {
  const prefersReducedMotion = useReducedMotion();
  const [banner, setBanner] = useState<RegionBannerItem | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastLockedToastAtRef = useRef<Record<string, number>>({});
  const seqRef = useRef(0);

  useEffect(() => {
    if (!bus) return;

    const showBanner = (item: RegionBannerItem) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setBanner(item);
      timerRef.current = window.setTimeout(() => {
        setBanner(null);
        timerRef.current = null;
      }, item.durationMs);
    };

    const unsubEntered = bus.on('region:entered', (payload) => {
      const access = REGION_ACCESS_META[payload.accessState as RegionAccessState];
      seqRef.current += 1;

      if (payload.discovered) {
        showBanner({
          key: `disc-${payload.regionId}-${seqRef.current}`,
          mode: 'discovered',
          regionId: payload.regionId,
          title: payload.name,
          description: payload.description,
          accessLabel: access.text,
          statusKind: access.statusKind,
          durationMs: 3600,
        });
      } else {
        showBanner({
          key: `revisit-${payload.regionId}-${seqRef.current}`,
          mode: 'revisit',
          regionId: payload.regionId,
          title: payload.name,
          accessLabel: access.text,
          statusKind: access.statusKind,
          durationMs: 2200,
        });
      }
    });

    const unsubLocked = bus.on('region:locked-entrance-nearby', ({ entrance }) => {
      if (!entrance) return;
      const now = Date.now();
      const lastShown = lastLockedToastAtRef.current[entrance.entranceId] ?? 0;
      if (now - lastShown < 4500) return;

      lastLockedToastAtRef.current[entrance.entranceId] = now;
      seqRef.current += 1;
      showBanner({
        key: `locked-${entrance.entranceId}-${seqRef.current}`,
        mode: 'locked',
        regionId: entrance.regionId,
        title: entrance.regionName,
        description: entrance.lockedMessage,
        accessLabel: 'Sealed Entrance',
        statusKind: 'locked',
        durationMs: 2800,
      });
    });

    const unsubState = bus.on('state:changed', ({ state }) => {
      if (state === 'title') {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        lastLockedToastAtRef.current = {};
        setBanner(null);
      }
    });

    return () => {
      unsubEntered();
      unsubLocked();
      unsubState();
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [bus]);

  const transition = prefersReducedMotion
    ? { duration: 0.05 }
    : { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-28 lg:top-5 left-1/2 -translate-x-1/2 z-20 flex justify-center w-max max-w-[min(28rem,calc(100vw-2rem))]"
    >
      <AnimatePresence mode="wait">
        {banner && (
          <motion.div
            key={banner.key}
            data-testid={`location-banner-${banner.mode}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.98 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.99 }
            }
            transition={transition}
          >
            <Panel
              variant="elevated"
              tone={banner.mode === 'locked' ? 'arcane' : 'bronze'}
              ornateCorners
              className="px-7 py-2.5 text-center"
            >
              {banner.mode === 'discovered' && (
                <div className="text-[11px] font-mono-hud tracking-[0.2em] uppercase text-amber-300 mb-1">
                  Location Discovered
                </div>
              )}

              <Divider tone={banner.mode === 'locked' ? 'arcane' : 'bronze'} className="mb-1.5" />

              <div className="font-display text-base sm:text-lg font-semibold tracking-[0.16em] uppercase text-slate-50 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                {banner.title}
              </div>

              {banner.description && (
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-snug max-w-sm mx-auto">
                  {banner.description}
                </p>
              )}

              <div className="mt-1.5 flex items-center justify-center gap-2 text-[11px] font-mono-hud tracking-[0.12em] uppercase">
                <StatusIndicator kind={banner.statusKind} label={banner.accessLabel} />
                {banner.mode === 'discovered' && (
                  <span className="text-amber-200">New Region Discovered</span>
                )}
              </div>

              <Divider tone={banner.mode === 'locked' ? 'arcane' : 'bronze'} className="mt-1.5" />
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
