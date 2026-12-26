'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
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
import { LocateFixed, Minus, Plus } from 'lucide-react';
import type { AirStationReading, RadarLayer } from '@/lib/tenger-data';
import { useTenger } from '@/components/TengerProvider';
import { getAimagById, getSoumById } from '@/lib/mongolia-locations';
import { InteractiveTileMap } from '@/components/InteractiveTileMap';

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

const FALLBACK_COORDS: Record<string, { lat: number; lon: number }> = {
  bayankhoshuu: { lat: 47.955, lon: 106.822 },
  sukhbaatar: { lat: 47.919, lon: 106.917 },
  amgalan: { lat: 47.905, lon: 107.015 },
  baruun4zam: { lat: 47.918, lon: 106.89 },
  khanuul: { lat: 47.899, lon: 106.876 },
  zaisan: { lat: 47.882, lon: 106.912 },
};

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

interface StationMarkerProps {
  station: AirStationReading;
  position: { lat: number; lng: number };
  isSelected: boolean;
  dimmed: boolean;
  isInfoOpen: boolean;
  lang: 'mn' | 'en';
  onOpen: (uid: string) => void;
  onCloseInfo: () => void;
}

function StationAdvancedMarker({
  station,
  position,
  isSelected,
  dimmed,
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
      : station.aqi > 50
      ? 'bg-sky-700 text-white border-sky-200'
      : 'bg-emerald-600 text-white border-emerald-200';

  const pillDot =
    station.aqi > 150
      ? 'bg-red-600'
      : station.aqi > 100
      ? 'bg-amber-600'
      : station.aqi > 50
      ? 'bg-sky-700'
      : 'bg-emerald-600';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={`${label} — ${station.aqi} AQI`}
        zIndex={isSelected || isInfoOpen ? 40 : dimmed ? 5 : 15}
        onClick={() => onOpen(uid)}
      >
        <div
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[11px] font-semibold tabular-nums shadow-md transition-all duration-150 cursor-pointer ${badgeBg} ${
            isSelected
              ? 'scale-110 ring-2 ring-white'
              : dimmed
              ? 'opacity-40 scale-90 hover:opacity-100'
              : 'hover:scale-105 opacity-95'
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
              <span className="font-mono tabular-nums">PM2.5: {station.pm25 !== null ? station.pm25 : '—'}</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 tabular-nums flex items-center justify-between gap-2">
              <span>
                {position.lat.toFixed(3)}°N, {position.lng.toFixed(3)}°E
              </span>
              {station.source && <span className="uppercase">{station.source}</span>}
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
  gpsActive,
}: {
  mapId: string;
  focusLat: number;
  focusLng: number;
  focusZoom: number;
  stationLat: number | null;
  stationLng: number | null;
  selectedStationUid: string | null | undefined;
  gpsActive: boolean;
}) {
  const map = useMap(mapId);
  const lastFocusRef = useRef<string>(`${focusLat.toFixed(4)},${focusLng.toFixed(4)},${focusZoom}`);
  const lastStationRef = useRef<string | null | undefined>(selectedStationUid);

  useEffect(() => {
    if (!map) return;
    const key = `${focusLat.toFixed(4)},${focusLng.toFixed(4)},${focusZoom}`;
    if (key !== lastFocusRef.current) {
      lastFocusRef.current = key;
      map.panTo({ lat: focusLat, lng: focusLng });
      map.setZoom(focusZoom);
    }
  }, [map, focusLat, focusLng, focusZoom]);

  useEffect(() => {
    if (!map || gpsActive) return;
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
  }, [map, selectedStationUid, stationLat, stationLng, gpsActive]);

  return null;
}

function GoogleZoomControls({
  mapId,
  lang,
  gpsActive,
  locating,
  onLocate,
}: {
  mapId: string;
  lang: 'mn' | 'en';
  gpsActive: boolean;
  locating: boolean;
  onLocate: () => void;
}) {
  const map = useMap(mapId);

  const handleZoom = (delta: number) => {
    if (!map) return;
    const current = map.getZoom() ?? 11;
    map.setZoom(Math.max(4, Math.min(18, current + delta)));
  };

  return (
    <div className="absolute bottom-7 right-3 z-20 flex flex-col gap-1.5">
      <button
        type="button"
        onClick={onLocate}
        disabled={locating}
        aria-label={lang === 'mn' ? 'Миний байршил руу очих' : 'Locate me'}
        title={lang === 'mn' ? 'Миний байршил' : 'My location'}
        className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#0E1626]/95 backdrop-blur-md border border-slate-300/80 dark:border-white/[0.15] text-slate-800 dark:text-slate-100 shadow-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
      >
        <LocateFixed
          className={`w-4 h-4 ${gpsActive ? 'text-[#2563EB] dark:text-[#38BDF8]' : ''} ${locating ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div className="flex flex-col rounded-xl overflow-hidden bg-white/95 dark:bg-[#0E1626]/95 backdrop-blur-md border border-slate-300/80 dark:border-white/[0.15] shadow-lg divide-y divide-slate-200 dark:divide-white/[0.1]">
        <button
          type="button"
          onClick={() => handleZoom(1)}
          aria-label={lang === 'mn' ? 'Томруулах' : 'Zoom in'}
          className="w-10 h-10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer active:bg-slate-200/70 dark:active:bg-white/10"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-1)}
          aria-label={lang === 'mn' ? 'Жижигрүүлэх' : 'Zoom out'}
          className="w-10 h-10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer active:bg-slate-200/70 dark:active:bg-white/10"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function RadarMapVisual({
  alt,
  layer = 'precip',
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
    userCoords,
    gpsActive,
    gpsLocating,
    locateUser,
  } = useTenger();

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

  const focusLat =
    focusCoords?.lat ??
    (gpsActive && userCoords ? userCoords.lat : undefined) ??
    activeSoum?.lat ??
    activeAimag.lat ??
    47.918;
  const focusLng =
    focusCoords?.lng ??
    (gpsActive && userCoords ? userCoords.lon : undefined) ??
    activeSoum?.lon ??
    activeAimag.lon ??
    106.917;
  const focusLabel =
    focusCoords?.label ??
    (gpsActive
      ? lang === 'mn'
        ? 'Таны байршил'
        : 'Your location'
      : activeSoum
      ? lang === 'mn'
        ? activeSoum.name_mn
        : activeSoum.name_en
      : lang === 'mn'
      ? activeAimag.name_mn
      : activeAimag.name_en);
  const focusZoom = gpsActive ? 14 : activeAimagId === 'ulaanbaatar' ? 12 : 10;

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

  const handleStationClick = (uid: string) => {
    onSelectStation?.(uid);
    setOpenInfoUid((prev) => (prev === uid ? null : uid));
  };

  return (
    <div className="relative w-full h-full min-h-48 overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container touch-none">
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
            gestureHandling="greedy"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={true}
            zoomControl={false}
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
              gpsActive={gpsActive}
            />

            {gpsActive && userCoords && (
              <AdvancedMarker
                position={{ lat: userCoords.lat, lng: userCoords.lon }}
                title={lang === 'mn' ? 'Таны одоогийн байршил' : 'Your current location'}
                zIndex={50}
              >
                <div className="relative flex items-center justify-center">
                  <span className="w-8 h-8 rounded-full bg-sky-400/35 animate-ping absolute" />
                  <span className="w-4 h-4 rounded-full bg-[#2563EB] border-2 border-white shadow-lg relative" />
                </div>
              </AdvancedMarker>
            )}

            {!gpsActive && activeAimagId !== 'ulaanbaatar' && (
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
                  dimmed={gpsActive && !isSelected}
                  isInfoOpen={openInfoUid === uid}
                  lang={lang}
                  onOpen={handleStationClick}
                  onCloseInfo={() => setOpenInfoUid(null)}
                />
              );
            })}
          </GoogleMap>
          <GoogleZoomControls
            mapId={mapInstanceId}
            lang={lang}
            gpsActive={gpsActive}
            locating={gpsLocating}
            onLocate={locateUser}
          />
        </APIProvider>
      ) : (
        <InteractiveTileMap
          centerLat={focusLat}
          centerLng={focusLng}
          defaultZoom={focusZoom}
          isDark={isDarkMap}
          layer={layer}
          lang={lang}
          stations={stationMarkers}
          selectedStationUid={selectedStationUid}
          onSelectStation={onSelectStation}
          focusLabel={focusLabel}
          showFocusPin={activeAimagId !== 'ulaanbaatar'}
          userCoords={userCoords ? { lat: userCoords.lat, lng: userCoords.lon } : null}
          gpsActive={gpsActive}
          onLocate={locateUser}
          locating={gpsLocating}
          alt={alt}
        />
      )}

      {/* Map Layer / Mode Switcher */}
      {Boolean(mapsApiKey) && !mapsQuotaExceeded && !mapLoadError && (
        <div
          role="group"
          aria-label={lang === 'mn' ? 'Газрын зургийн горим' : 'Map mode'}
          className="absolute top-3 right-14 z-20 inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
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
