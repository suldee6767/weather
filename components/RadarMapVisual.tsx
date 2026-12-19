'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import radarMapImg from '@/src/assets/images/ulaanbaatar_radar_map_1796528413052.jpg';
import type { AirStationReading, RadarLayer } from '@/lib/tenger-data';
import { useTenger } from '@/components/TengerProvider';
import { getAimagById, getSoumById } from '@/lib/mongolia-locations';

interface RadarMapVisualProps {
  alt: string;
  className?: string;
  layer?: RadarLayer;
  timelineIndex?: number;
  stations?: AirStationReading[];
  selectedStationUid?: string | null;
  onSelectStation?: (uid: string) => void;
  lang?: 'mn' | 'en';
  focusCoords?: { lat: number; lng: number; label?: string } | null;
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

function resolveStationLatLng(
  station: AirStationReading
): { lat: number; lng: number } | null {
  const key = (station.id || station.uid || '').toLowerCase();
  const fallback = FALLBACK_COORDS[key];
  const lat = typeof station.lat === 'number' ? station.lat : fallback?.lat;
  const lng = typeof station.lon === 'number' ? station.lon : fallback?.lon;
  if (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return { lat, lng };
  }
  return null;
}

function projectToMapPercent(station: AirStationReading, index: number): { top: number; left: number } {
  const coords = resolveStationLatLng(station);
  if (coords) {
    const left = clamp(12, 88, ((coords.lng - 106.78) / 0.27) * 100);
    const top = clamp(16, 78, ((47.97 - coords.lat) / 0.11) * 100);
    return { top, left };
  }

  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    top: clamp(18, 76, 24 + row * 26),
    left: clamp(16, 84, 22 + col * 28),
  };
}

interface StationMarkerProps {
  station: AirStationReading;
  position: { lat: number; lng: number };
  isSelected: boolean;
  isInfoOpen: boolean;
  lang: 'mn' | 'en';
  onOpen: (uid: string) => void;
  onCloseInfo: () => void;
}

function StationAdvancedMarker({
  station,
  position,
  isSelected,
  isInfoOpen,
  lang,
  onOpen,
  onCloseInfo,
}: StationMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const uid = String(station.uid ?? station.id);
  const label = lang === 'mn' ? station.name : station.name_en;
  const levelLabel = lang === 'mn' ? station.level : station.level_en;

  const badgeBg =
    station.aqi > 150
      ? 'bg-red-600 text-white border-red-200'
      : station.aqi > 100
      ? 'bg-amber-600 text-white border-amber-200'
      : 'bg-sky-700 text-white border-sky-200';

  const pillDot =
    station.aqi > 150
      ? 'bg-red-600'
      : station.aqi > 100
      ? 'bg-amber-600'
      : 'bg-sky-700';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={`${label} — ${station.aqi} AQI`}
        zIndex={isSelected || isInfoOpen ? 40 : 10}
        onClick={() => onOpen(uid)}
      >
        <div
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[11px] font-semibold tabular-nums shadow-md transition-transform duration-150 cursor-pointer ${badgeBg} ${
            isSelected ? 'scale-110 ring-2 ring-white' : 'hover:scale-105 opacity-95'
          }`}
        >
          <span>{station.aqi}</span>
          {isSelected && (
            <span className="font-body text-[10px] font-medium max-w-24 truncate">
              {label}
            </span>
          )}
        </div>
      </AdvancedMarker>

      {isInfoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={230} onCloseClick={onCloseInfo}>
          <div className="text-slate-900 font-body text-xs flex flex-col gap-1 py-0.5">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[13px] font-semibold text-slate-950 truncate">
                {label}
              </strong>
              <span
                className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold text-white shrink-0 ${pillDot}`}
              >
                {station.aqi} AQI
              </span>
            </div>
            <div className="text-[11px] text-slate-700 flex items-center justify-between gap-2">
              <span>{levelLabel}</span>
              <span className="font-mono tabular-nums">PM2.5: {station.pm25}</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 tabular-nums">
              {position.lat.toFixed(3)}°N, {position.lng.toFixed(3)}°E
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapCameraSync({
  mapId,
  focusLat,
  focusLng,
  focusZoom,
  stationLat,
  stationLng,
  selectedStationUid,
}: {
  mapId: string;
  focusLat: number;
  focusLng: number;
  focusZoom: number;
  stationLat: number | null;
  stationLng: number | null;
  selectedStationUid: string | null | undefined;
}) {
  const map = useMap(mapId);
  const lastFocusRef = useRef<string>(`${focusLat.toFixed(4)},${focusLng.toFixed(4)}`);
  const lastStationRef = useRef<string | null | undefined>(selectedStationUid);

  useEffect(() => {
    if (!map) return;
    const key = `${focusLat.toFixed(4)},${focusLng.toFixed(4)}`;
    if (key !== lastFocusRef.current) {
      lastFocusRef.current = key;
      map.panTo({ lat: focusLat, lng: focusLng });
      map.setZoom(focusZoom);
    }
  }, [map, focusLat, focusLng, focusZoom]);

  useEffect(() => {
    if (!map) return;
    if (
      selectedStationUid &&
      selectedStationUid !== lastStationRef.current &&
      stationLat !== null &&
      stationLng !== null
    ) {
      lastStationRef.current = selectedStationUid;
      map.panTo({ lat: stationLat, lng: stationLng });
    } else {
      lastStationRef.current = selectedStationUid;
    }
  }, [map, selectedStationUid, stationLat, stationLng]);

  return null;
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
  focusCoords,
}: RadarMapVisualProps) {
  const {
    mapsApiKey,
    mapsQuotaExceeded,
    theme,
    activeAimagId,
    activeLocationId,
    liveWeatherBg,
    weatherScene,
  } = useTenger();

  const [failed, setFailed] = useState(false);
  const [mapLoadError, setMapLoadError] = useState(false);
  const [mapMode, setMapMode] = useState<'roadmap' | 'hybrid' | 'radar'>('roadmap');
  const [openInfoUid, setOpenInfoUid] = useState<string | null>(null);
  const rawId = useId();
  const mapInstanceId = useMemo(
    () => `tenger-map-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawId]
  );

  const activeAimag = getAimagById(activeAimagId);
  const activeSoum = getSoumById(activeLocationId);

  const focusLat = focusCoords?.lat ?? activeSoum?.lat ?? activeAimag.lat ?? 47.918;
  const focusLng = focusCoords?.lng ?? activeSoum?.lon ?? activeAimag.lon ?? 106.917;
  const focusLabel =
    focusCoords?.label ??
    (activeSoum
      ? lang === 'mn'
        ? activeSoum.name_mn
        : activeSoum.name_en
      : lang === 'mn'
      ? activeAimag.name_mn
      : activeAimag.name_en);
  const focusZoom = activeAimagId === 'ulaanbaatar' ? 11 : 10;

  const isDarkMap =
    theme === 'dark' ||
    (liveWeatherBg && (weatherScene.phase === 'night' || weatherScene.phase === 'dusk'));

  const stationMarkers = useMemo(() => {
    if (!stations || stations.length === 0) return [];
    return stations
      .map((station) => {
        const position = resolveStationLatLng(station);
        if (!position) return null;
        return {
          station,
          uid: String(station.uid ?? station.id),
          position,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [stations]);

  const selectedStationPos = useMemo(() => {
    if (!selectedStationUid) return null;
    const hit = stationMarkers.find(
      (m) => m.uid === selectedStationUid || m.station.id === selectedStationUid
    );
    return hit ? hit.position : null;
  }, [stationMarkers, selectedStationUid]);

  const canRenderGoogleMaps =
    Boolean(mapsApiKey) && !mapsQuotaExceeded && !mapLoadError && mapMode !== 'radar';

  const shiftX = (timelineIndex - 1) * 4;

  const handleStationClick = (uid: string) => {
    onSelectStation?.(uid);
    setOpenInfoUid((prev) => (prev === uid ? null : uid));
  };

  return (
    <div className="relative w-full h-full min-h-48 overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container">
      {canRenderGoogleMaps && mapsApiKey ? (
        <APIProvider
          apiKey={mapsApiKey}
          libraries={['marker']}
          language={lang === 'mn' ? 'mn' : 'en'}
          region="MN"
          onError={() => setMapLoadError(true)}
        >
          <GoogleMap
            id={mapInstanceId}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            defaultCenter={{ lat: focusLat, lng: focusLng }}
            defaultZoom={focusZoom}
            mapTypeId={mapMode === 'hybrid' ? 'hybrid' : 'roadmap'}
            colorScheme={isDarkMap ? ColorScheme.DARK : ColorScheme.LIGHT}
            gestureHandling="cooperative"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={true}
            zoomControl={true}
            className="w-full h-full min-h-48"
          >
            <MapCameraSync
              mapId={mapInstanceId}
              focusLat={focusLat}
              focusLng={focusLng}
              focusZoom={focusZoom}
              stationLat={selectedStationPos?.lat ?? null}
              stationLng={selectedStationPos?.lng ?? null}
              selectedStationUid={selectedStationUid}
            />

            {activeAimagId !== 'ulaanbaatar' && (
              <AdvancedMarker
                position={{ lat: focusLat, lng: focusLng }}
                title={focusLabel}
                zIndex={30}
              >
                <Pin
                  background="#00355F"
                  borderColor="#A0C9FF"
                  glyphColor="#FFFFFF"
                />
              </AdvancedMarker>
            )}

            {stationMarkers.map(({ station, uid, position }) => {
              const isSelected =
                selectedStationUid === uid || selectedStationUid === station.id;
              return (
                <StationAdvancedMarker
                  key={uid}
                  station={station}
                  position={position}
                  isSelected={isSelected}
                  isInfoOpen={openInfoUid === uid}
                  lang={lang}
                  onOpen={handleStationClick}
                  onCloseInfo={() => setOpenInfoUid(null)}
                />
              );
            })}
          </GoogleMap>
        </APIProvider>
      ) : (
        <>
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

          {activeAimagId === 'ulaanbaatar' && onSelectStation && stations && stations.length > 0 ? (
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
          ) : activeAimagId !== 'ulaanbaatar' ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="inline-flex flex-col items-center gap-1 px-3 py-2 rounded-xl bg-[#0E1420]/85 border border-[#38BDF8]/45 backdrop-blur-md text-slate-100 shadow-lg">
                <span className="font-body text-[12px] font-semibold">{focusLabel}</span>
                <span className="font-mono text-[10px] text-[#38BDF8] tabular-nums">
                  {focusLat.toFixed(2)}°N · {focusLng.toFixed(2)}°E
                </span>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Map Layer / Mode Switcher (positioned top-right clear of Google Maps bottom attribution) */}
      {Boolean(mapsApiKey) && !mapsQuotaExceeded && !mapLoadError && (
        <div
          role="group"
          aria-label={lang === 'mn' ? 'Газрын зургийн горим' : 'Map mode'}
          className="absolute top-3 right-14 z-10 inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
        >
          {(
            [
              { id: 'roadmap' as const, mn: 'Газрын зураг', en: 'Map' },
              { id: 'hybrid' as const, mn: 'Хиймэл дагуул', en: 'Satellite' },
              { id: 'radar' as const, mn: 'Радар', en: 'Radar' },
            ] as const
          ).map((mode) => {
            const active = mapMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMapMode(mode.id)}
                className={`px-2 py-1 rounded-lg font-body text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {lang === 'mn' ? mode.mn : mode.en}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
