'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import radarMapImg from '@/src/assets/images/ulaanbaatar_radar_map_1796528413052.jpg';
import type { RadarLayer } from '@/lib/tenger-data';

interface RadarMapVisualProps {
  alt: string;
  className?: string;
  layer?: RadarLayer;
  timelineIndex?: number;
}

const LAYER_OVERLAYS: Record<RadarLayer, string> = {
  precip: 'from-sky-500/20 via-cyan-400/10 to-blue-700/25',
  aqi: 'from-amber-500/25 via-orange-500/15 to-rose-600/25',
  wind: 'from-teal-500/20 via-emerald-400/10 to-slate-700/20',
  temp: 'from-orange-400/20 via-amber-300/10 to-indigo-600/25',
};

export function RadarMapVisual({
  alt,
  className = 'w-full h-80 object-cover block',
  layer = 'precip',
  timelineIndex = 1,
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
    </div>
  );
}
