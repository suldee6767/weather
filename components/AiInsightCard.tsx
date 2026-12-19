'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { LocateFixed, Sparkles, RefreshCw, ShieldAlert } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import type { AirStationReading } from '@/lib/tenger-data';

interface InsightPayload {
  key: string;
  station: string;
  stationName: string;
  aqi: number;
  avgAqi: number;
  level: string;
  mask: string;
  warn: string;
  text: string;
  cached: boolean;
}

const FALLBACK_COORDS: Record<string, { lat: number; lon: number }> = {
  bayankhoshuu: { lat: 47.955, lon: 106.822 },
  sukhbaatar: { lat: 47.919, lon: 106.917 },
  amgalan: { lat: 47.905, lon: 107.015 },
  baruun4zam: { lat: 47.918, lon: 106.89 },
  khanuul: { lat: 47.899, lon: 106.876 },
  zaisan: { lat: 47.882, lon: 106.912 },
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getStationCoords(s: AirStationReading): { lat: number; lon: number } | null {
  if (typeof s.lat === 'number' && typeof s.lon === 'number') {
    return { lat: s.lat, lon: s.lon };
  }
  const key = (s.id || s.uid || '').toLowerCase();
  return FALLBACK_COORDS[key] ?? null;
}

export function AiInsightCard({ compact = false }: { compact?: boolean }) {
  const { lang, airData, selectedStationUid, selectStationUid } = useTenger();
  const stations = airData?.stations ?? [];

  const activeUid =
    selectedStationUid ??
    (stations[0] ? String(stations[0].uid ?? stations[0].id) : null);

  const [insight, setInsight] = useState<InsightPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [locating, setLocating] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const fetchInsight = useCallback(
    async (stationUid: string, isCancelled?: () => boolean) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `/api/insight?station=${encodeURIComponent(stationUid)}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (isCancelled?.()) return;
        if (!res.ok) {
          setErrorMsg(data?.error || 'Зөвлөгөө ачаалахад алдаа гарлаа.');
          return;
        }
        setInsight(data as InsightPayload);
      } catch {
        if (isCancelled?.()) return;
        setErrorMsg(
          lang === 'mn'
            ? 'Сүлжээний алдаа гарлаа. Дахин оролдоно уу.'
            : 'Network error loading insight.'
        );
      } finally {
        if (!isCancelled?.()) {
          setLoading(false);
        }
      }
    },
    [lang]
  );

  useEffect(() => {
    if (!activeUid) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        fetchInsight(activeUid, () => cancelled);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeUid, fetchInsight]);

  const handleMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(
        lang === 'mn'
          ? 'Таны төхөөрөмж байршил тодорхойлохыг дэмжихгүй байна.'
          : 'Geolocation is not supported by your browser.'
      );
      return;
    }
    if (stations.length === 0) return;

    setLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Use coordinates transiently in memory only — never persist location
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        let nearestUid: string | null = null;
        let minDist = Infinity;

        for (const s of stations) {
          const coords = getStationCoords(s);
          if (!coords) continue;
          const dist = haversineKm(userLat, userLon, coords.lat, coords.lon);
          if (dist < minDist) {
            minDist = dist;
            nearestUid = String(s.uid ?? s.id);
          }
        }

        if (!nearestUid && stations[0]) {
          nearestUid = String(stations[0].uid ?? stations[0].id);
        }

        setLocating(false);
        if (nearestUid) {
          selectStationUid(nearestUid);
        }
      },
      () => {
        setLocating(false);
        setGpsError(
          lang === 'mn'
            ? 'Байршлын зөвшөөрөл олгогдоогүй тул газрын зургаас станцаа сонгоно уу.'
            : 'Location permission denied. Please select a station on the map.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const activeStation = stations.find(
    (s) => String(s.uid ?? s.id) === activeUid || s.id === activeUid
  );

  const badgeToneClass =
    insight && insight.aqi > 150
      ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
      : insight && insight.aqi > 100
      ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
      : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

  return (
    <article className="h-full bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-light-primary/15 dark:bg-[#38BDF8]/15 border border-light-primary/25 dark:border-[#38BDF8]/30 text-light-primary dark:text-[#38BDF8] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-headline text-[16px] leading-6 font-semibold text-light-on-surface dark:text-slate-100">
              {lang === 'mn' ? 'AI зөвлөгөө' : 'AI Air Insight'}
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400 truncate tabular-nums">
              {insight
                ? `${insight.stationName} · ${insight.aqi} AQI`
                : activeStation
                ? `${lang === 'mn' ? activeStation.name : activeStation.name_en} · ${activeStation.aqi} AQI`
                : lang === 'mn'
                ? 'Станц сонгох эсвэл байршлаар хайна уу'
                : 'Select a station or use your location'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          {stations.length > 0 && (
            <select
              aria-label={lang === 'mn' ? 'Станц сонгох' : 'Select station'}
              value={activeUid ?? ''}
              onChange={(e) => selectStationUid(e.target.value)}
              className="rounded-xl bg-white/30 dark:bg-white/[0.06] border border-white/35 dark:border-white/[0.1] px-2.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 font-body text-[12px] text-light-on-surface dark:text-slate-100 cursor-pointer min-w-0 flex-1 sm:flex-none w-full sm:w-auto sm:max-w-44 truncate"
            >
              {stations.map((s) => {
                const uid = String(s.uid ?? s.id);
                return (
                  <option key={uid} value={uid}>
                    {lang === 'mn' ? s.name : s.name_en} ({s.aqi})
                  </option>
                );
              })}
            </select>
          )}

          <button
            type="button"
            onClick={handleMyLocation}
            disabled={locating || stations.length === 0}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl bg-light-primary dark:bg-[#38BDF8] text-white dark:text-[#062134] font-body text-[12px] font-semibold cursor-pointer disabled:opacity-50 transition-opacity duration-150 whitespace-nowrap shrink-0"
          >
            <LocateFixed
              className={`w-3.5 h-3.5 shrink-0 ${locating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{locating ? (lang === 'mn' ? 'Тодорхойлж байна...' : 'Locating...') : (lang === 'mn' ? 'Миний байршил' : 'My Location')}</span>
          </button>
        </div>
      </header>

      {gpsError && (
        <p className="font-body text-[12px] text-amber-400">{gpsError}</p>
      )}

      {loading ? (
        <div className="flex flex-col gap-2 py-1" aria-busy="true">
          <div className="h-4 w-full rounded bg-light-surface-container-high dark:bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-11/12 rounded bg-light-surface-container-high dark:bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-4/5 rounded bg-light-surface-container-high dark:bg-white/[0.06] animate-pulse" />
        </div>
      ) : errorMsg ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3">
          <span className="font-body text-[13px] text-light-on-surface dark:text-slate-200">
            {errorMsg}
          </span>
          {activeUid && (
            <button
              type="button"
              onClick={() => fetchInsight(activeUid)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-light-surface-container-lowest dark:bg-[#0E1420] border border-light-outline-variant dark:border-white/[0.08] font-body text-[12px] cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>{lang === 'mn' ? 'Дахин' : 'Retry'}</span>
            </button>
          )}
        </div>
      ) : insight ? (
        <div className="flex flex-col gap-3">
          <p className="font-body text-[14px] leading-6 text-light-on-surface dark:text-slate-200">
            {insight.text}
          </p>

          {!compact && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant/40 dark:border-white/[0.08]">
              <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? 'Түвшин' : 'Level'}
                </span>
                <span className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold ${badgeToneClass}`}>
                  {insight.level}
                </span>
              </div>
              <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? 'Маск' : 'Mask'}
                </span>
                <span className="font-body text-[12px] font-medium text-light-on-surface dark:text-slate-100 truncate">
                  {insight.mask}
                </span>
              </div>
              <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? 'Хотын дундаж' : 'City Avg'}
                </span>
                <span className="font-mono text-[12px] font-semibold tabular-nums text-light-on-surface dark:text-slate-100">
                  {insight.avgAqi} AQI
                </span>
              </div>
            </div>
          )}

          {insight.warn && insight.warn !== '—' && (
            <div className="flex items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'mn' ? `Анхаарах: ${insight.warn}` : `Risk group: ${insight.warn}`}
              </span>
            </div>
          )}
        </div>
      ) : null}
    </article>
  );
}
