'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import radarMapImg from '@/src/assets/images/ulaanbaatar_radar_map_1796528413052.jpg';
import type { AirStationReading, RadarLayer } from '@/lib/tenger-data';

interface RadarMapVisualProps {
  alt: string;
  className?: string;
  layer?: RadarLayer;
  timelineIndex?: number;
  stations?: AirStationReading[];
  selectedStationUid?: string | null;
  onSelectStation?: (uid: string) => void;
  lang?: 'mn' | 'en';
}

const LAYER_OVERLAYS: Record<RadarLayer, string> = {
  precip: 'from-sky-500/20 via-cyan-400/10 to-blue-700/25',
  aqi: 'from-amber-500/25 via-orange-500/15 to-rose-600/25',
  wind: 'from-teal-500/20 via-emerald-400/10 to-slate-700/20',
  temp: 'from-orange-400/20 via-amber-300/10 to-indigo-600/25',
};

const FALLBACK_COORDS: Record<string, { lat: number; lon: number }> = {
  bayankhoshuu: { lat: 47.955, lon: 106.822 },
  sukhbaatar: { lat: 47.919, lon: 106.917 },
  amgalan: { lat: 47.905, lon: 107.015 },
  baruun4zam: { lat: 47.918, lon: 106.89 },
  khanuul: { lat: 47.899, lon: 106.876 },
  zaisan: { lat: 47.882, lon: 106.912 },
};

function clamp(min: number, max: number, val: number): number {
  return Math.max(min, Math.min(max, val));
}

function projectToMapPercent(station: AirStationReading, index: number): { top: number; left: number } {
  const key = (station.id || station.uid || '').toLowerCase();
  const fallback = FALLBACK_COORDS[key];
  const lat = typeof station.lat === 'number' ? station.lat : fallback?.lat;
  const lon = typeof station.lon === 'number' ? station.lon : fallback?.lon;

  if (typeof lat === 'number' && typeof lon === 'number') {
    const left = clamp(12, 88, ((lon - 106.78) / 0.27) * 100);
    const top = clamp(16, 78, ((47.97 - lat) / 0.11) * 100);
    return { top, left };
  }

  // Spread fallback positions cleanly if coordinates are missing
  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    top: clamp(18, 76, 24 + row * 26),
    left: clamp(16, 84, 22 + col * 28),
  };
}

export function RadarMapVisual({
  alt,
  className = 'w-full h-80 object-cover block',
  layer = 'precip',
  timelineIndex = 1,
  stations,
  selectedStationUid,
  onSelectStation,
  lang = 'mn',
}: RadarMapVisualProps) {
  const [failed, setFailed] = useState(false);

  const shiftX = (timelineIndex - 1) * 4;

  return (
    <div className="relative w-full h-full overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container">
      {!failed ? (
        <Image
          src={radarMapImg}
          alt={alt}
          className={`${className} transition-transform duration-300 ease-out`}
          style={{ transform: `scale(1.04) translateX(${shiftX}px)` }}
          referrerPolicy="no-referrer"
          priority
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="w-full h-full min-h-48 flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-400 dark:from-slate-800 dark:to-slate-900 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-sm">
          {alt}
        </div>
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${LAYER_OVERLAYS[layer]} transition-colors duration-200`}
      />

      {onSelectStation && stations && stations.length > 0 && (
        <div className="absolute inset-0">
          {stations.map((s, idx) => {
            const uid = String(s.uid ?? s.id);
            const isSelected = selectedStationUid === uid || selectedStationUid === s.id;
            const pos = projectToMapPercent(s, idx);
            const toneClass =
              s.aqi > 150
                ? 'bg-light-error text-light-on-error'
                : s.aqi > 100
                ? 'bg-light-tertiary text-light-on-tertiary'
                : 'bg-light-secondary text-light-on-secondary';
            const label = lang === 'mn' ? s.name : s.name_en;

            return (
              <button
                key={uid}
                type="button"
                onClick={() => onSelectStation(uid)}
                title={`${label} — ${s.aqi} AQI`}
                aria-label={`${label} — ${s.aqi} AQI`}
                aria-pressed={isSelected}
                style={{
                  top: `${pos.top}%`,
                  left: `${pos.left}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold tabular-nums cursor-pointer transition-all duration-150 ${toneClass} ${
                  isSelected
                    ? 'ring-2 ring-white dark:ring-slate-100 scale-110 shadow-md z-10'
                    : 'opacity-90 hover:opacity-100 hover:scale-105 shadow-sm'
                }`}
              >
                <span>{s.aqi}</span>
                {isSelected && (
                  <span className="font-body text-[10px] font-medium max-w-24 truncate">
                    {label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
