'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import type { AirStationReading, RadarLayer } from '@/lib/tenger-data';

const TILE_SIZE = 256;
const MIN_ZOOM = 4;
const MAX_ZOOM = 17;

const LAYER_OVERLAYS: Record<RadarLayer, string> = {
  precip: 'from-sky-500/18 via-cyan-400/8 to-blue-700/20',
  aqi: 'from-amber-500/18 via-orange-500/10 to-rose-600/18',
  wind: 'from-teal-500/15 via-emerald-400/8 to-slate-700/15',
  temp: 'from-orange-400/15 via-amber-300/8 to-indigo-600/18',
};

function clamp(min: number, max: number, v: number): number {
  return Math.max(min, Math.min(max, v));
}

function latToWorldY(lat: number, zoom: number): number {
  const clamped = clamp(-85.05112878, 85.05112878, lat);
  const sin = Math.sin((clamped * Math.PI) / 180);
  const scale = TILE_SIZE * Math.pow(2, zoom);
  return (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
}

function lngToWorldX(lng: number, zoom: number): number {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  return ((lng + 180) / 360) * scale;
}

function worldXToLng(x: number, zoom: number): number {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  return (x / scale) * 360 - 180;
}

function worldYToLat(y: number, zoom: number): number {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const n = Math.PI - (2 * Math.PI * y) / scale;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function getTileUrl(z: number, x: number, y: number, useEsriFallback: boolean): string {
  const maxTile = Math.pow(2, z);
  const wrappedX = ((x % maxTile) + maxTile) % maxTile;
  if (useEsriFallback) {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${wrappedX}`;
  }
  return `https://tile.openstreetmap.org/${z}/${wrappedX}/${y}.png`;
}

interface InteractiveTileMapProps {
  centerLat: number;
  centerLng: number;
  defaultZoom: number;
  isDark: boolean;
  layer: RadarLayer;
  lang: 'mn' | 'en';
  stations: { station: AirStationReading; uid: string; position: { lat: number; lng: number } }[];
  selectedStationUid?: string | null;
  onSelectStation?: (uid: string) => void;
  focusLabel?: string;
  showFocusPin?: boolean;
  userCoords?: { lat: number; lng: number } | null;
  gpsActive?: boolean;
  onLocate?: () => void;
  locating?: boolean;
  alt: string;
}

export function InteractiveTileMap({
  centerLat,
  centerLng,
  defaultZoom,
  isDark,
  layer,
  lang,
  stations,
  selectedStationUid,
  onSelectStation,
  focusLabel,
  showFocusPin = false,
  userCoords,
  gpsActive = false,
  onLocate,
  locating = false,
  alt,
}: InteractiveTileMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 360, height: 320 });
  const [view, setView] = useState(() => ({
    lat: centerLat,
    lng: centerLng,
    zoom: clamp(MIN_ZOOM, MAX_ZOOM, defaultZoom),
  }));
  const [useEsriFallback, setUseEsriFallback] = useState(false);
  const [openUid, setOpenUid] = useState<string | null>(null);

  const prevTargetRef = useRef(`${centerLat.toFixed(4)},${centerLng.toFixed(4)},${defaultZoom}`);

  // Track container size cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Recenter smoothly when selected location or GPS coordinates change
  useEffect(() => {
    const nextKey = `${centerLat.toFixed(4)},${centerLng.toFixed(4)},${defaultZoom}`;
    if (nextKey !== prevTargetRef.current) {
      prevTargetRef.current = nextKey;
      Promise.resolve().then(() => {
        setView({
          lat: centerLat,
          lng: centerLng,
          zoom: clamp(MIN_ZOOM, MAX_ZOOM, defaultZoom),
        });
      });
    }
  }, [centerLat, centerLng, defaultZoom]);

  const panByPixels = useCallback((dx: number, dy: number) => {
    setView((prev) => {
      const cx = lngToWorldX(prev.lng, prev.zoom) - dx;
      const cy = latToWorldY(prev.lat, prev.zoom) - dy;
      const maxWorld = TILE_SIZE * Math.pow(2, prev.zoom);
      return {
        ...prev,
        lng: worldXToLng(cx, prev.zoom),
        lat: worldYToLat(clamp(0, maxWorld, cy), prev.zoom),
      };
    });
  }, []);

  const zoomAt = useCallback(
    (delta: number, focalX?: number, focalY?: number) => {
      setView((prev) => {
        const nextZoom = clamp(MIN_ZOOM, MAX_ZOOM, prev.zoom + delta);
        if (nextZoom === prev.zoom) return prev;
        if (focalX === undefined || focalY === undefined) {
          return { ...prev, zoom: nextZoom };
        }
        const halfW = size.width / 2;
        const halfH = size.height / 2;
        const prevCenterX = lngToWorldX(prev.lng, prev.zoom);
        const prevCenterY = latToWorldY(prev.lat, prev.zoom);
        const focalWorldX = prevCenterX + (focalX - halfW);
        const focalWorldY = prevCenterY + (focalY - halfH);
        const focalLng = worldXToLng(focalWorldX, prev.zoom);
        const focalLat = worldYToLat(focalWorldY, prev.zoom);

        const nextFocalX = lngToWorldX(focalLng, nextZoom);
        const nextFocalY = latToWorldY(focalLat, nextZoom);
        const nextCenterX = nextFocalX - (focalX - halfW);
        const nextCenterY = nextFocalY - (focalY - halfH);
        const maxWorld = TILE_SIZE * Math.pow(2, nextZoom);

        return {
          zoom: nextZoom,
          lng: worldXToLng(nextCenterX, nextZoom),
          lat: worldYToLat(clamp(0, maxWorld, nextCenterY), nextZoom),
        };
      });
    },
    [size.width, size.height]
  );

  // Pointer & touch gesture tracking (1-finger drag + 2-finger pinch zoom + double-tap zoom)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number; accum: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      pinchRef.current = { dist, accum: 0 };
    } else if (pointersRef.current.size === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        const rect = e.currentTarget.getBoundingClientRect();
        zoomAt(1, e.clientX - rect.left, e.clientY - rect.top);
      }
      lastTapRef.current = now;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prevPt = pointersRef.current.get(e.pointerId);
    if (!prevPt) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const ratio = dist / Math.max(10, pinchRef.current.dist);
      pinchRef.current.dist = dist;
      pinchRef.current.accum += Math.log2(ratio);
      if (Math.abs(pinchRef.current.accum) >= 0.45) {
        const step = pinchRef.current.accum > 0 ? 1 : -1;
        pinchRef.current.accum = 0;
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          zoomAt(
            step,
            (p1.x + p2.x) / 2 - rect.left,
            (p1.y + p2.y) / 2 - rect.top
          );
        } else {
          zoomAt(step);
        }
      }
    } else if (pointersRef.current.size === 1) {
      const dx = e.clientX - prevPt.x;
      const dy = e.clientY - prevPt.y;
      if (dx !== 0 || dy !== 0) {
        panByPixels(dx, dy);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
  };

  // Wheel zoom with passive:false so desktop scroll inside map zooms cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const step = e.deltaY < 0 ? 1 : -1;
      zoomAt(step, e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  // Compute visible tiles
  const centerWorldX = lngToWorldX(view.lng, view.zoom);
  const centerWorldY = latToWorldY(view.lat, view.zoom);
  const topLeftX = centerWorldX - size.width / 2;
  const topLeftY = centerWorldY - size.height / 2;

  const tiles = useMemo(() => {
    const minTileX = Math.floor(topLeftX / TILE_SIZE);
    const maxTileX = Math.floor((topLeftX + size.width) / TILE_SIZE);
    const minTileY = Math.max(0, Math.floor(topLeftY / TILE_SIZE));
    const maxTileIdx = Math.pow(2, view.zoom) - 1;
    const maxTileY = Math.min(maxTileIdx, Math.floor((topLeftY + size.height) / TILE_SIZE));

    const arr: { key: string; url: string; left: number; top: number }[] = [];
    for (let tx = minTileX; tx <= maxTileX; tx++) {
      for (let ty = minTileY; ty <= maxTileY; ty++) {
        arr.push({
          key: `${view.zoom}-${tx}-${ty}-${useEsriFallback ? 'esri' : 'osm'}`,
          url: getTileUrl(view.zoom, tx, ty, useEsriFallback),
          left: tx * TILE_SIZE - topLeftX,
          top: ty * TILE_SIZE - topLeftY,
        });
      }
    }
    return arr;
  }, [topLeftX, topLeftY, size.width, size.height, view.zoom, useEsriFallback]);

  const projectPoint = (lat: number, lng: number) => ({
    x: lngToWorldX(lng, view.zoom) - topLeftX,
    y: latToWorldY(lat, view.zoom) - topLeftY,
  });

  const activeInfo = openUid
    ? stations.find((s) => s.uid === openUid || s.station.id === openUid) ?? null
    : null;

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label={alt}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-full min-h-48 overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing ${
        isDark ? 'bg-[#0b1220]' : 'bg-[#dce7f3]'
      }`}
    >
      {/* Slippy map tiles (free OpenStreetMap primary, Esri fallback, dark-mode filter) */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isDark ? 'invert hue-rotate-180 brightness-90 contrast-105 saturate-75' : ''
        }`}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            width={TILE_SIZE}
            height={TILE_SIZE}
            onError={() => {
              if (!useEsriFallback) setUseEsriFallback(true);
            }}
            style={{
              position: 'absolute',
              left: `${t.left}px`,
              top: `${t.top}px`,
              width: `${TILE_SIZE}px`,
              height: `${TILE_SIZE}px`,
              maxWidth: 'none',
            }}
          />
        ))}
      </div>

      {/* Subtle weather/AQI layer tint */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${LAYER_OVERLAYS[layer]}`}
      />

      {/* Live station markers projected at exact coordinates */}
      <div className="absolute inset-0 pointer-events-none">
        {stations.map(({ station, uid, position }) => {
          const pt = projectPoint(position.lat, position.lng);
          if (pt.x < -60 || pt.x > size.width + 60 || pt.y < -60 || pt.y > size.height + 60) {
            return null;
          }
          const isSelected = selectedStationUid === uid || selectedStationUid === station.id;
          const dimmed = gpsActive && !isSelected;
          const toneClass =
            station.aqi > 150
              ? 'bg-red-600 text-white border-red-200'
              : station.aqi > 100
              ? 'bg-amber-600 text-white border-amber-200'
              : station.aqi > 50
              ? 'bg-sky-700 text-white border-sky-200'
              : 'bg-emerald-600 text-white border-emerald-200';
          const label = lang === 'mn' ? station.name : station.name_en;

          return (
            <button
              key={uid}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectStation?.(uid);
                setOpenUid((prev) => (prev === uid ? null : uid));
              }}
              title={`${label} — ${station.aqi} AQI`}
              aria-label={`${label} — ${station.aqi} AQI`}
              aria-pressed={isSelected}
              style={{
                left: `${pt.x}px`,
                top: `${pt.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`pointer-events-auto absolute inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[11px] font-semibold tabular-nums shadow-md transition-all cursor-pointer ${toneClass} ${
                isSelected
                  ? 'scale-110 ring-2 ring-white z-30'
                  : dimmed
                  ? 'opacity-40 scale-90 z-10 hover:opacity-100'
                  : 'opacity-95 hover:scale-105 z-20'
              }`}
            >
              <span>{station.aqi}</span>
              {isSelected && (
                <span className="font-body text-[10px] font-medium max-w-28 truncate">
                  {label}
                </span>
              )}
            </button>
          );
        })}

        {/* Selected aimag/soum pin when outside UB & not GPS */}
        {showFocusPin && !gpsActive && (() => {
          const pt = projectPoint(centerLat, centerLng);
          if (pt.x < -60 || pt.x > size.width + 60 || pt.y < -60 || pt.y > size.height + 60) {
            return null;
          }
          return (
            <div
              style={{
                left: `${pt.x}px`,
                top: `${pt.y}px`,
                transform: 'translate(-50%, -100%)',
              }}
              className="pointer-events-none absolute z-30 flex flex-col items-center"
            >
              {focusLabel && (
                <span className="mb-1 px-2 py-0.5 rounded-md bg-[#0E1420]/90 text-slate-100 font-body text-[11px] font-semibold whitespace-nowrap border border-[#38BDF8]/40 shadow">
                  {focusLabel}
                </span>
              )}
              <span className="w-3.5 h-3.5 rounded-full bg-[#38BDF8] border-2 border-white shadow-md" />
            </div>
          );
        })()}

        {/* Exact User GPS blue dot */}
        {userCoords && (() => {
          const pt = projectPoint(userCoords.lat, userCoords.lng);
          if (pt.x < -40 || pt.x > size.width + 40 || pt.y < -40 || pt.y > size.height + 40) {
            return null;
          }
          return (
            <div
              style={{
                left: `${pt.x}px`,
                top: `${pt.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-none absolute z-40 flex items-center justify-center"
              aria-label={lang === 'mn' ? 'Таны одоогийн байршил' : 'Your current location'}
            >
              <span className="w-8 h-8 rounded-full bg-sky-400/30 animate-ping absolute" />
              <span className="w-4 h-4 rounded-full bg-[#2563EB] border-2 border-white shadow-lg relative" />
            </div>
          );
        })()}
      </div>

      {/* Selected Station Info Card */}
      {activeInfo && (
        <div
          className="absolute bottom-3 left-3 z-40 max-w-[230px] rounded-xl bg-[#0E1420]/92 backdrop-blur-md border border-white/[0.14] text-slate-100 p-2.5 shadow-xl flex flex-col gap-1"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="font-body text-[12px] font-semibold truncate">
              {lang === 'mn' ? activeInfo.station.name : activeInfo.station.name_en}
            </strong>
            <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-sky-600/80 text-white shrink-0">
              {activeInfo.station.aqi} AQI
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300 font-mono tabular-nums">
            <span>{lang === 'mn' ? activeInfo.station.level : activeInfo.station.level_en}</span>
            <span>PM2.5: {activeInfo.station.pm25 !== null ? activeInfo.station.pm25 : '—'}</span>
          </div>
          {activeInfo.station.source && (
            <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">
              {activeInfo.station.source}
            </span>
          )}
        </div>
      )}

      {/* Google-Maps-style Touch-Friendly Zoom & Locate Controls */}
      <div
        className="absolute bottom-3 right-3 z-40 flex flex-col gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {onLocate && (
          <button
            type="button"
            onClick={onLocate}
            disabled={locating}
            aria-label={lang === 'mn' ? 'Миний байршил руу очих' : 'Locate me'}
            title={lang === 'mn' ? 'Миний байршил' : 'My location'}
            className="w-10 h-10 rounded-xl bg-white/92 dark:bg-[#0E1626]/92 backdrop-blur-md border border-slate-300/80 dark:border-white/[0.15] text-slate-800 dark:text-slate-100 shadow-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
          >
            <LocateFixed
              className={`w-4 h-4 ${gpsActive ? 'text-[#2563EB] dark:text-[#38BDF8]' : ''} ${locating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
        <div className="flex flex-col rounded-xl overflow-hidden bg-white/92 dark:bg-[#0E1626]/92 backdrop-blur-md border border-slate-300/80 dark:border-white/[0.15] shadow-lg divide-y divide-slate-200 dark:divide-white/[0.1]">
          <button
            type="button"
            onClick={() => zoomAt(1)}
            disabled={view.zoom >= MAX_ZOOM}
            aria-label={lang === 'mn' ? 'Томруулах' : 'Zoom in'}
            className="w-10 h-10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer active:bg-slate-200/70 dark:active:bg-white/10 disabled:opacity-40"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomAt(-1)}
            disabled={view.zoom <= MIN_ZOOM}
            aria-label={lang === 'mn' ? 'Жижигрүүлэх' : 'Zoom out'}
            className="w-10 h-10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer active:bg-slate-200/70 dark:active:bg-white/10 disabled:opacity-40"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Attribution */}
      <div className="pointer-events-none absolute bottom-1 right-16 z-20 px-1.5 py-0.5 rounded bg-black/45 text-[9px] text-slate-200 font-body">
        {useEsriFallback ? '© Esri · OpenStreetMap' : '© OpenStreetMap'}
      </div>
    </div>
  );
}
