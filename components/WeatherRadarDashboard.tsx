'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Gauge,
  LocateFixed,
  Pause,
  Play,
  Radar,
  RefreshCw,
  Search,
  ShieldAlert,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { CITY_WEATHER, HourlySlot, RadarLayer } from '@/lib/tenger-data';
import {
  AIMAGS,
  AimagId,
  getAimagById,
  getSoumById,
  searchMongoliaLocations,
} from '@/lib/mongolia-locations';
import { formatDistance } from '@/lib/geo-utils';
import { formatCoords } from '@/lib/weather-utils';
import { RadarMapVisual } from '@/components/RadarMapVisual';
import { PushAlertButton } from '@/components/PushAlertButton';
import { ClothingAdviceCard } from '@/components/ClothingAdviceCard';
import { AiInsightCard } from '@/components/AiInsightCard';

const RADAR_TIMES = ['18:00', '18:45', '19:30', '20:30', '21:30', '23:00'];

function ForecastIcon({
  type,
  className,
}: {
  type: 'moon' | 'cloud' | 'snow' | 'sun' | 'partly';
  className?: string;
}) {
  if (type === 'moon') return <CloudMoon className={className} aria-hidden="true" />;
  if (type === 'snow') return <CloudSnow className={className} aria-hidden="true" />;
  if (type === 'sun') return <Sun className={className} aria-hidden="true" />;
  if (type === 'partly') return <CloudSun className={className} aria-hidden="true" />;
  return <Cloud className={className} aria-hidden="true" />;
}

function HeroWeatherEmblem({ condEn }: { condEn: string }) {
  const lower = condEn.toLowerCase();
  if (lower.includes('snow')) {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-sky-400/15 blur-xl" />
        <CloudSnow className="w-14 h-14 text-sky-300 relative drop-shadow" aria-hidden="true" />
      </div>
    );
  }
  if (lower.includes('rain') || lower.includes('precip')) {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-sky-400/15 blur-xl" />
        <CloudRain className="w-14 h-14 text-sky-300 relative drop-shadow" aria-hidden="true" />
      </div>
    );
  }
  if (lower.includes('clear')) {
    return (
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-1 rounded-full bg-amber-400/20 blur-xl" />
        <svg viewBox="0 0 64 64" className="w-15 h-15 relative drop-shadow" aria-hidden="true">
          <defs>
            <radialGradient id="heroSunGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="18" fill="url(#heroSunGrad)" />
        </svg>
      </div>
    );
  }
  return (
    <div className="relative w-18 h-16 flex items-center justify-center">
      <div className="absolute inset-1 rounded-full bg-amber-400/15 blur-xl" />
      <svg viewBox="0 0 72 64" className="w-18 h-16 relative drop-shadow" aria-hidden="true">
        <defs>
          <radialGradient id="heroPartlySun" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          <linearGradient id="heroCloudGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <circle cx="44" cy="24" r="13" fill="url(#heroPartlySun)" />
        <path
          d="M22 48h27a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 24.2 27a10.5 10.5 0 0 0-2.2 21z"
          fill="url(#heroCloudGrad)"
          stroke="rgba(226,232,240,0.35)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function HourlySparkline({
  slots,
  selectedIdx,
}: {
  slots: HourlySlot[];
  selectedIdx: number;
}) {
  if (slots.length < 2) return null;
  const temps = slots.map((s) => s.tempC);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const span = Math.max(2, maxT - minT);

  const width = 700;
  const height = 46;
  const padY = 10;
  const count = slots.length;

  const pts = slots.map((s, idx) => {
    const x = ((idx + 0.5) / count) * width;
    const norm = (s.tempC - minT) / span;
    const y = height - padY - norm * (height - padY * 2);
    return { x, y };
  });

  // Smooth cubic bezier curve through points
  let pathD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    pathD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  return (
    <div className="w-full h-11 overflow-hidden select-none" aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="hourlyCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <path
          d={pathD}
          fill="none"
          stroke="url(#hourlyCurveGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {pts.map((p, idx) => {
          const active = idx === selectedIdx;
          return (
            <g key={idx}>
              {active && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="6.5"
                  fill="rgba(56, 189, 248, 0.25)"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? 3.8 : 2.2}
                fill={active ? '#38BDF8' : '#CBD5E1'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function WeatherRadarDashboard() {
  const {
    lang,
    formatTemp,
    viewMode,
    setViewMode,
    activeCity,
    activeAimagId,
    activeLocationId,
    selectAimag,
    selectLocation,
    locationDetail,
    locationLoading,
    aimagWeatherData,
    airData,
    airLoading,
    refreshAirData,
    selectedStationUid,
    selectStationUid,
    weatherData,
    userCoords,
    gpsActive,
    gpsLocating,
    gpsError,
    locateUser,
    nearestStation,
  } = useTenger();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [radarLayer, setRadarLayer] = useState<RadarLayer>('aqi');
  const [timelineIdx, setTimelineIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hourlyStart, setHourlyStart] = useState<number>(0);
  const [selectedHourGlobal, setSelectedHourGlobal] = useState<number>(0);
  const [detailsExpanded, setDetailsExpanded] = useState<boolean>(false);
  const [radarControlsOpen, setRadarControlsOpen] = useState<boolean>(false);
  const [aimagsExpanded, setAimagsExpanded] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeAimag = getAimagById(activeAimagId);
  const activeSoum = getSoumById(activeLocationId);
  const baseCity = CITY_WEATHER[activeCity];
  const matchedDetail =
    locationDetail &&
    ((gpsActive && locationDetail.isGps) || locationDetail.locationId === activeLocationId)
      ? locationDetail
      : null;
  const fallbackWeather = aimagWeatherData?.[activeAimagId] ?? (activeAimagId === 'ulaanbaatar' ? weatherData?.ulaanbaatar : undefined);
  const resolvedNameMn =
    gpsActive && userCoords
      ? 'Таны одоогийн байршил'
      : activeSoum && activeSoum.id !== 'ub-sukhbaatar'
      ? `${activeSoum.name_mn} · ${activeAimag.name_mn}`
      : activeAimag.name_mn;
  const resolvedNameEn =
    gpsActive && userCoords
      ? 'Your Current Location'
      : activeSoum && activeSoum.id !== 'ub-sukhbaatar'
      ? `${activeSoum.name_en} · ${activeAimag.name_en}`
      : activeAimag.name_en;
  const resolvedCoords = formatCoords(
    gpsActive && userCoords ? userCoords.lat : activeSoum?.lat ?? activeAimag.lat,
    gpsActive && userCoords ? userCoords.lon : activeSoum?.lon ?? activeAimag.lon,
    activeSoum?.isCenter ? activeAimag.elev : activeSoum?.elev
  );
  const city = matchedDetail
    ? {
        ...baseCity,
        ...matchedDetail.weather,
        name_mn: resolvedNameMn,
        name_en: resolvedNameEn,
        ...(gpsActive && userCoords ? { coords: resolvedCoords } : {}),
      }
    : fallbackWeather
    ? {
        ...baseCity,
        ...fallbackWeather,
        name_mn: resolvedNameMn,
        name_en: resolvedNameEn,
        coords: resolvedCoords,
      }
    : {
        ...baseCity,
        name_mn: resolvedNameMn,
        name_en: resolvedNameEn,
        coords: resolvedCoords,
      };

  const useNearestSensor = Boolean(
    gpsActive && nearestStation && nearestStation.distanceKm <= 10
  );

  const liveAir =
    matchedDetail?.air ??
    airData?.aimags?.[activeAimagId] ??
    (activeAimagId === 'ulaanbaatar' || activeAimagId === 'darkhan-uul' || activeAimagId === 'orkhon'
      ? airData?.cities?.[activeCity]
      : undefined);
  const displayAqi = useNearestSensor
    ? nearestStation!.station.aqi
    : liveAir?.aqi ?? city.aqi;
  const displayAqiLevel = useNearestSensor
    ? lang === 'mn'
      ? nearestStation!.station.level
      : nearestStation!.station.level_en
    : liveAir
    ? lang === 'mn'
      ? liveAir.level
      : liveAir.level_en
    : lang === 'mn'
    ? city.aqiLevel_mn
    : city.aqiLevel_en;
  const displayPm25 =
    useNearestSensor && nearestStation!.station.pm25 !== null
      ? nearestStation!.station.pm25
      : liveAir?.pm25 ?? city.pm25;
  const displayPm10 = liveAir?.pm10 ?? city.pm10;
  const displaySo2 = liveAir?.so2 ?? city.so2;
  const displayNo2 = liveAir?.no2 ?? city.no2;
  const displayCo = liveAir?.co ?? city.co;

  const searchSuggestions =
    searchQuery.trim().length > 0 ? searchMongoliaLocations(searchQuery, 8) : [];

  // Cmd/Ctrl + K focuses search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setTimelineIdx((prev) => (prev + 1) % RADAR_TIMES.length);
    }, 900);
    return () => clearInterval(id);
  }, [isPlaying]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    const matches = searchMongoliaLocations(q, 1);
    if (matches.length > 0) {
      selectLocation(matches[0].soum.id);
      setSearchQuery('');
      setSearchFeedback(null);
    } else {
      setSearchFeedback(
        lang === 'mn'
          ? 'Тохирох аймаг, сум олдсонгүй. Өөр нэрээр хайна уу.'
          : 'No matching aimag or soum found.'
      );
    }
  };

  // Hourly windowing (show 7 slots at a time)
  const allHourly = city.hourly;
  const visibleCount = Math.min(7, allHourly.length);
  const maxStart = Math.max(0, allHourly.length - visibleCount);
  const clampedStart = Math.min(hourlyStart, maxStart);
  const visibleHourly = allHourly.slice(clampedStart, clampedStart + visibleCount);
  const safeSelectedGlobal = Math.min(selectedHourGlobal, Math.max(0, allHourly.length - 1));
  const selectedHourSlot = allHourly[safeSelectedGlobal] ?? allHourly[0];
  const selectedLocalIdx =
    safeSelectedGlobal >= clampedStart && safeSelectedGlobal < clampedStart + visibleCount
      ? safeSelectedGlobal - clampedStart
      : 0;

  const handleShiftHourly = (dir: -1 | 1) => {
    const nextStart = Math.max(0, Math.min(maxStart, clampedStart + dir * 2));
    setHourlyStart(nextStart);
    if (safeSelectedGlobal < nextStart || safeSelectedGlobal >= nextStart + visibleCount) {
      setSelectedHourGlobal(nextStart);
    }
  };

  const handleScrubHour = (idx: number) => {
    setSelectedHourGlobal(idx);
    if (idx < clampedStart) {
      setHourlyStart(idx);
    } else if (idx >= clampedStart + visibleCount) {
      setHourlyStart(Math.min(maxStart, idx - visibleCount + 1));
    }
  };

  // Parse coordinates & elevation cleanly for hero metadata
  const [coordsPart, elevPart] = city.coords.split('•').map((s) => s.trim());
  const todayMonthDay = useMemo(() => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Ulaanbaatar',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(new Date());
      const m = parts.find((p) => p.type === 'month')?.value ?? '12';
      const d = parts.find((p) => p.type === 'day')?.value ?? '13';
      return `${m}/${d}`;
    } catch {
      return '12/13';
    }
  }, []);

  const firstWeekDate = city.weekly[0]?.dateStr ?? todayMonthDay;
  const lastWeekDate = city.weekly[city.weekly.length - 1]?.dateStr ?? '';
  const weekRangeLabel = lastWeekDate ? `${firstWeekDate} – ${lastWeekDate}` : firstWeekDate;

  // Weekly global min/max for authentic temperature range bars
  const weekTemps = city.weekly.flatMap((d) => [d.lowC, d.highC]);
  const weekMinTemp = weekTemps.length ? Math.min(...weekTemps) : city.lowC;
  const weekMaxTemp = weekTemps.length ? Math.max(...weekTemps) : city.highC;
  const weekSpan = Math.max(1, weekMaxTemp - weekMinTemp);

  // 24h mini AQI bar chart
  const aqiHistory = (matchedDetail?.history?.length ? matchedDetail.history : airData?.history ?? []).slice(-12);
  const maxHistAqi = Math.max(...aqiHistory.map((h) => h.avgAqi || 1), 160);

  const shortWindDir = lang === 'mn'
    ? (selectedHourSlot?.windDirShort_mn ?? 'З')
    : (selectedHourSlot?.windDirShort_en ?? 'E');

  const subtitleLabel =
    gpsActive && userCoords
      ? lang === 'mn'
        ? `${activeSoum?.name_mn ?? activeAimag.name_mn} · ${activeAimag.name_mn}`
        : `${activeSoum?.name_en ?? activeAimag.name_en} · ${activeAimag.name_en}`
      : activeAimag.id === 'ulaanbaatar'
      ? lang === 'mn'
        ? 'Нийслэл · Туулын хөндий'
        : 'Capital · Tuul Valley'
      : activeSoum && !activeSoum.isCenter
      ? lang === 'mn'
        ? `${activeAimag.name_mn} аймаг`
        : `${activeAimag.name_en} Aimag`
      : lang === 'mn'
      ? `${activeAimag.name_mn} · ${activeAimag.centerName_mn}`
      : `${activeAimag.name_en} · ${activeAimag.centerName_en}`;

  const valleyFeatureLabel =
    gpsActive && nearestStation
      ? `${lang === 'mn' ? nearestStation.station.name : nearestStation.station.name_en} · ${formatDistance(nearestStation.distanceKm, lang)}`
      : activeAimag.id === 'ulaanbaatar'
      ? lang === 'mn'
        ? 'Богд хааны хөндий'
        : 'Bogd Khan Valley'
      : lang === 'mn'
      ? activeSoum?.name_mn ?? activeAimag.centerName_mn
      : activeSoum?.name_en ?? activeAimag.centerName_en;

  const layerDescriptions: Record<
    RadarLayer,
    { mn: string; en: string; legendMn: string; legendEn: string; min: string; max: string }
  > = {
    precip: {
      mn: 'Хур тунадас ба үүлний шилжилт — Баруун хойд чиглэл',
      en: 'Precipitation & cloud drift — Northwest flow',
      legendMn: 'Эрчим (мм/цаг):',
      legendEn: 'Intensity (mm/h):',
      min: '0.2',
      max: '12+',
    },
    aqi: {
      mn: 'Агаарын бохирдол ба PM2.5 тархалт — Станц бүрээр',
      en: 'Air pollution & PM2.5 plume — Live stations',
      legendMn: 'Индекс (AQI):',
      legendEn: 'Index (AQI):',
      min: '35',
      max: '250+',
    },
    wind: {
      mn: 'Салхины хурд ба чиглэл — 10м өндөрт',
      en: 'Wind velocity & gusts — 10m altitude',
      legendMn: 'Хурд (м/с):',
      legendEn: 'Speed (m/s):',
      min: '1.0',
      max: '15+',
    },
    temp: {
      mn: 'Гадаргын агаарын температур — Дулааны зураглал',
      en: 'Surface air temperature — Thermal gradient',
      legendMn: 'Хэм (°C):',
      legendEn: 'Temp (°C):',
      min: '-28°',
      max: '-5°',
    },
  };

  const currentLayerInfo = layerDescriptions[radarLayer];

  const aqiSeverityClass =
    displayAqi > 150
      ? 'bg-red-500/20 text-red-300 border-red-500/35 dark:bg-red-500/20 dark:text-red-300'
      : displayAqi > 100
      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/35'
      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30';

  const scrollToSection = (id: string, layer?: RadarLayer) => {
    if (layer) setRadarLayer(layer);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ==================== TOP COMPACT SEARCH & METADATA HEADER ==================== */}
      <header className="px-3 md:px-0 pb-3 pt-2.5 md:pt-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        {/* Search Bar across 21 aimags & 330+ soums */}
        <div className="relative flex-1 min-w-0 w-full sm:max-w-md">
          <form
            onSubmit={handleSearch}
            role="search"
            className="flex items-center gap-2 rounded-xl bg-white/25 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 focus-within:border-[#38BDF8] transition-colors"
          >
            <Search className="w-4 h-4 text-light-on-surface-variant dark:text-slate-400 shrink-0" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (searchFeedback) setSearchFeedback(null);
              }}
              aria-label={lang === 'mn' ? 'Аймаг, сум хайх' : 'Search aimag or soum'}
              placeholder={
                lang === 'mn'
                  ? 'Аймаг, сум хайх (жишээ: Хархорин, Ө...)'
                  : 'Search aimag or soum (e.g. Kharkhorin)...'
              }
              className="w-full bg-transparent border-none focus:outline-none font-body text-[13px] text-light-on-surface dark:text-slate-100 placeholder:text-light-on-surface-variant dark:placeholder:text-slate-500 p-0"
            />
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-light-surface-container dark:bg-[#1C2536] border border-light-outline-variant/60 dark:border-white/[0.08] font-mono text-[10px] text-light-on-surface-variant dark:text-slate-400 shrink-0 cursor-pointer"
            >
              ⌘K
            </button>
          </form>

          {searchSuggestions.length > 0 && (
            <div
              role="listbox"
              aria-label={lang === 'mn' ? 'Аймаг сумын илэрц' : 'Location suggestions'}
              className="absolute left-0 right-0 mt-1.5 max-h-72 overflow-y-auto rounded-2xl bg-white/75 dark:bg-[#0E1626]/75 backdrop-blur-xl border border-white/50 dark:border-white/[0.14] shadow-2xl p-1.5 z-40 flex flex-col gap-0.5"
            >
              {searchSuggestions.map(({ soum, aimag }) => {
                const temp = aimagWeatherData?.[aimag.id]?.tempC;
                return (
                  <button
                    key={soum.id}
                    type="button"
                    onClick={() => {
                      selectLocation(soum.id);
                      setSearchQuery('');
                      setSearchFeedback(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-light-surface-container dark:hover:bg-white/[0.05] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-body text-[13px] font-semibold text-light-on-surface dark:text-slate-100 block truncate">
                        {lang === 'mn' ? soum.name_mn : soum.name_en}
                      </span>
                      <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400 block truncate">
                        {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                      </span>
                    </div>
                    {typeof temp === 'number' && (
                      <span className="font-mono text-[12px] tabular-nums text-light-primary dark:text-[#38BDF8] shrink-0">
                        {formatTemp(temp, true)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {searchFeedback && (
            <p className="mt-1 font-body text-[12px] text-warning">{searchFeedback}</p>
          )}
        </div>

        {/* Right Unboxed Live Metadata & Refresh */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 flex-wrap">
          <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] sm:text-[12px] text-light-on-surface-variant dark:text-slate-400 tabular-nums min-w-0">
            <span className="text-light-on-surface dark:text-slate-200 font-medium">
              {lang === 'mn' ? 'Шууд мэдээ' : 'Live'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{elevPart || '1,350 м'}</span>
            <span aria-hidden="true">·</span>
            <span>
              {city.time} {lang === 'mn' ? 'УБ' : 'UB'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{todayMonthDay}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          <button
            type="button"
            disabled={gpsLocating}
            onClick={locateUser}
            aria-label={lang === 'mn' ? 'Миний байршил' : 'My Location'}
            title={lang === 'mn' ? 'Одоогийн байршлаа тогтоох' : 'Use my current GPS location'}
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl backdrop-blur-md border font-body text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
              gpsActive
                ? 'bg-sky-500/20 dark:bg-[#38BDF8]/20 border-[#38BDF8] text-light-primary dark:text-[#38BDF8]'
                : 'bg-white/25 dark:bg-[#0D1524]/30 border-white/40 dark:border-white/[0.12] text-light-on-surface-variant dark:text-slate-200 hover:border-[#38BDF8]/40'
            }`}
          >
            <LocateFixed
              className={`w-3.5 h-3.5 shrink-0 ${gpsLocating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              {gpsLocating
                ? lang === 'mn'
                  ? 'Хайж байна...'
                  : 'Locating...'
                : lang === 'mn'
                ? 'Миний байршил'
                : 'My Location'}
            </span>
          </button>

          <PushAlertButton />

          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'full' ? 'simple' : 'full')}
            className="flex-1 sm:flex-none px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-white/25 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] font-body text-[13px] sm:text-[12px] font-medium text-light-on-surface-variant dark:text-slate-200 hover:border-[#38BDF8]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            {viewMode === 'simple'
              ? lang === 'mn'
                ? 'Бүтэн горим'
                : 'Full view'
              : lang === 'mn'
              ? 'Энгийн горим'
              : 'Simple'}
          </button>

          <button
            type="button"
            disabled={airLoading || locationLoading}
            onClick={() => refreshAirData()}
            aria-label={lang === 'mn' ? 'Мэдээ шинэчлэх' : 'Refresh data'}
            className="w-11 h-11 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-white/25 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] flex items-center justify-center text-light-on-surface dark:text-slate-200 hover:border-[#38BDF8]/50 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${airLoading || locationLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
          </div>
        </div>
      </header>
      {gpsError && (
        <p className="px-3 md:px-0 -mt-1 pb-2 font-body text-[12px] text-amber-600 dark:text-amber-400">
          {gpsError}
        </p>
      )}

      {/* ==================== SIMPLE MODE VIEW ==================== */}
      {viewMode === 'simple' ? (
        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 px-3 md:px-0 py-2 max-w-3xl mx-auto w-full flex flex-col gap-4"
        >
          <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-body text-[11px] sm:text-[12px] font-medium text-light-primary dark:text-[#38BDF8] uppercase tracking-wide block">
                  {lang === 'mn' ? 'Энгийн горим · Шуурхай зөвлөмж' : 'Simple Mode · Quick Advice'}
                </span>
                <h1 className="font-headline text-[22px] sm:text-[28px] font-bold text-light-on-surface dark:text-slate-100 break-words">
                  {lang === 'mn' ? city.name_mn : city.name_en}
                </h1>
              </div>
              <span className="font-headline text-[42px] sm:text-[56px] leading-none font-bold tracking-tight text-light-on-surface dark:text-slate-100 tabular-nums shrink-0">
                {formatTemp(city.tempC)}
              </span>
            </header>

            <ClothingAdviceCard
              tempC={city.tempC}
              feelsC={city.feelsC}
              windSpeed={city.windSpeed}
              condText={city.cond_en}
              aqi={displayAqi}
            />

            <AiInsightCard />
          </article>
        </motion.main>
      ) : (
        /* ==================== FULL BENTO DASHBOARD ==================== */
        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 px-3 md:px-0 pb-6 flex flex-col gap-4"
        >
          {/* PRIMARY 2-COLUMN BENTO GRID MATCHING SCREENSHOT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* LEFT COLUMN (Hero + Hourly Sparkline + Air & Valley Conditions) */}
            <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
              {/* 1. HERO ATMOSPHERIC MOUNTAIN CARD */}
              <section
                aria-label={lang === 'mn' ? 'Одоогийн цаг агаар' : 'Current weather hero'}
                className="relative overflow-hidden rounded-2xl border border-white/40 dark:border-white/[0.12] bg-gradient-to-br from-[#182942]/45 via-[#131D2D]/32 to-[#0D131D]/45 backdrop-blur-md text-slate-100 p-4 sm:p-6 min-h-[188px] sm:min-h-[212px] flex flex-col justify-between gap-5 sm:gap-6"
              >
                {/* Layered Dark Atmospheric Mountain Ridge Silhouette */}
                <svg
                  viewBox="0 0 900 320"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="mtnSkyMist" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.45" />
                      <stop offset="50%" stopColor="#121C2C" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#090D15" stopOpacity="0.85" />
                    </linearGradient>
                    <linearGradient id="mtnBack" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#263B59" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#0E1522" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="mtnFront" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#182538" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#0B1019" stopOpacity="0.98" />
                    </linearGradient>
                  </defs>
                  <rect width="900" height="320" fill="url(#mtnSkyMist)" />
                  <path
                    d="M0 240 L110 190 L215 215 L340 165 L455 198 L580 140 L705 180 L810 128 L900 158 L900 320 L0 320 Z"
                    fill="url(#mtnBack)"
                  />
                  <path
                    d="M0 275 L150 230 L275 252 L410 205 L545 242 L685 195 L815 225 L900 198 L900 320 L0 320 Z"
                    fill="url(#mtnFront)"
                  />
                </svg>

                {/* Top Row: Location + Summary | Weather Icon */}
                <div className="relative z-10 flex items-start justify-between gap-3 sm:gap-4">
                  <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h1 className="font-headline text-[24px] sm:text-[28px] md:text-[34px] leading-tight font-bold tracking-tight text-white break-words">
                        {lang === 'mn' ? city.name_mn : city.name_en}
                      </h1>
                      <span className="font-body text-[12px] text-slate-300/80">
                        {subtitleLabel}
                      </span>
                    </div>
                    <p className="font-body text-[12px] sm:text-[13px] text-slate-300/90 tabular-nums leading-snug">
                      {lang === 'mn' ? city.cond_mn : city.cond_en} ·{' '}
                      {lang === 'mn' ? 'Хур тунадас' : 'Precip'}:{' '}
                      {selectedHourSlot?.precipProb ?? 0}% ·{' '}
                      {lang === 'mn' ? 'Салхи' : 'Wind'}: {city.windSpeed}{' '}
                      {lang === 'mn' ? 'м/с' : 'm/s'} {shortWindDir}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <HeroWeatherEmblem condEn={city.cond_en} />
                  </div>
                </div>

                {/* Bottom Row: Big Temp + High/Low/Feels | Valley & Coords */}
                <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 sm:gap-4">
                  <div className="flex flex-wrap items-end gap-x-4 gap-y-1.5 sm:gap-5">
                    <span className="font-headline text-[46px] sm:text-[54px] md:text-[64px] leading-none font-bold tracking-tight text-white tabular-nums">
                      {formatTemp(city.tempC)}
                    </span>
                    <div className="flex flex-col gap-0.5 sm:gap-1 pb-0.5 sm:pb-1">
                      <span className="font-mono text-[12px] sm:text-[13px] text-slate-200 tabular-nums">
                        {lang === 'mn' ? 'Их' : 'High'}: {formatTemp(city.highC)} ·{' '}
                        {lang === 'mn' ? 'Бага' : 'Low'}: {formatTemp(city.lowC)}
                      </span>
                      <span className="font-body text-[12px] sm:text-[13px] font-medium text-amber-400 tabular-nums">
                        {lang === 'mn' ? 'Мэдрэгдэх нь' : 'Feels like'} {formatTemp(city.feelsC)}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right flex flex-col gap-0.5 sm:ml-auto">
                    <span className="font-body text-[12px] font-medium text-slate-200">
                      {valleyFeatureLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {coordsPart?.replace(',', ' ·') || '47.92°N · 106.92°E'}
                    </span>
                  </div>
                </div>
              </section>

              {/* 2. INTERACTIVE HOURLY FORECAST + CURVED SPARKLINE */}
              <section
                aria-label={lang === 'mn' ? 'Цаг тутмын мэдээ' : 'Hourly forecast'}
                className="rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex flex-col gap-3"
              >
                {/* Header */}
                <header className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="font-headline text-[12px] font-semibold tracking-wider uppercase text-light-on-surface-variant dark:text-slate-300">
                      {lang === 'mn' ? 'ЦАГ ТУТМЫН МЭДЭЭ (1 ЦАГААР)' : 'HOURLY FORECAST (1H)'}
                    </h2>
                    <span className="font-mono text-[11px] text-light-primary dark:text-[#38BDF8] tabular-nums">
                      {allHourly[0]?.time_en ?? '10:00'} – {allHourly[allHourly.length - 1]?.time_en ?? '09:00'}{' '}
                      {lang === 'mn' ? 'УБ' : 'UB'}
                    </span>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={clampedStart <= 0}
                      onClick={() => handleShiftHourly(-1)}
                      aria-label={lang === 'mn' ? 'Өмнөх цагууд' : 'Previous hours'}
                      className="w-7 h-7 rounded-full bg-white/25 dark:bg-white/[0.07] border border-white/35 dark:border-white/[0.12] flex items-center justify-center text-light-on-surface dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={clampedStart >= maxStart}
                      onClick={() => handleShiftHourly(1)}
                      aria-label={lang === 'mn' ? 'Дараагийн цагууд' : 'Next hours'}
                      className="w-7 h-7 rounded-full bg-white/25 dark:bg-white/[0.07] border border-white/35 dark:border-white/[0.12] flex items-center justify-center text-light-on-surface dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </header>

                {/* Curved SVG Temperature Line */}
                <HourlySparkline slots={visibleHourly} selectedIdx={selectedLocalIdx} />

                {/* Clickable Hourly Cards (smooth horizontal swipe on mobile, 7-col grid on sm+) */}
                <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2 pb-1 sm:pb-0 sm:grid sm:grid-cols-7 sm:overflow-visible">
                  {visibleHourly.map((slot, localIdx) => {
                    const globalIdx = clampedStart + localIdx;
                    const isSelected = globalIdx === safeSelectedGlobal;
                    const isFirstOverall = globalIdx === 0;
                    return (
                      <button
                        key={`${slot.time_en}-${globalIdx}`}
                        type="button"
                        onClick={() => setSelectedHourGlobal(globalIdx)}
                        className={`min-w-[74px] shrink-0 snap-start sm:min-w-0 rounded-xl py-2.5 px-1.5 flex flex-col items-center justify-between gap-2 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 backdrop-blur-sm border-sky-500/60 dark:border-[#38BDF8]/70'
                            : 'bg-white/18 dark:bg-white/[0.04] border-white/30 dark:border-white/[0.09] hover:bg-white/28 dark:hover:bg-white/[0.09] hover:border-[#38BDF8]/45'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] font-medium tabular-nums ${
                            isSelected
                              ? 'text-light-primary dark:text-[#38BDF8]'
                              : 'text-light-on-surface-variant dark:text-slate-400'
                          }`}
                        >
                          {lang === 'mn' ? slot.time_mn : slot.time_en}
                        </span>
                        <ForecastIcon
                          type={slot.icon}
                          className={`w-4 h-4 ${
                            slot.icon === 'sun'
                              ? 'text-amber-400'
                              : slot.icon === 'snow'
                              ? 'text-sky-400'
                              : slot.icon === 'moon'
                              ? 'text-indigo-300'
                              : 'text-sky-300'
                          }`}
                        />
                        <span className="font-headline text-[16px] font-bold text-light-on-surface dark:text-slate-100 tabular-nums">
                          {formatTemp(slot.tempC)}
                        </span>
                        <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-slate-400 tabular-nums truncate max-w-full">
                          {isFirstOverall
                            ? lang === 'mn'
                              ? 'Одоо'
                              : 'Now'
                            : `${slot.windSpeed ?? city.windSpeed} ${lang === 'mn' ? 'м/с' : 'm/s'}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Scrubber Bar (hidden on narrow phones where horizontal swipe is primary) */}
                {allHourly.length > 1 && (
                  <div className="hidden sm:flex items-center gap-2 pt-1">
                    <input
                      type="range"
                      min={0}
                      max={allHourly.length - 1}
                      value={safeSelectedGlobal}
                      onChange={(e) => handleScrubHour(Number(e.target.value))}
                      aria-label={lang === 'mn' ? 'Цагийн гулсагч' : 'Hourly timeline scrubber'}
                      className="w-full h-1.5 rounded-full accent-[#38BDF8] bg-light-surface-container-high dark:bg-[#1E293B] cursor-pointer"
                    />
                  </div>
                )}

                {/* Selected Hour Detail Strip */}
                {selectedHourSlot && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-light-outline-variant/40 dark:border-white/[0.06] font-body text-[12px]">
                    <span className="font-medium text-light-on-surface dark:text-slate-200 tabular-nums">
                      {lang === 'mn' ? selectedHourSlot.time_mn : selectedHourSlot.time_en} —{' '}
                      {lang === 'mn'
                        ? selectedHourSlot.cond_mn ?? city.cond_mn
                        : selectedHourSlot.cond_en ?? city.cond_en}
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                      {lang === 'mn' ? 'Мэдрэгдэх' : 'Feels'}:{' '}
                      {formatTemp(selectedHourSlot.feelsC ?? city.feelsC)} ·{' '}
                      {lang === 'mn' ? 'Салхи' : 'Wind'}:{' '}
                      {selectedHourSlot.windSpeed ?? city.windSpeed}{' '}
                      {lang === 'mn' ? 'м/с' : 'm/s'} {shortWindDir} ·{' '}
                      {lang === 'mn' ? 'Чийгшил' : 'Humidity'}:{' '}
                      {selectedHourSlot.humidity ?? city.humidity}% ·{' '}
                      {lang === 'mn' ? 'Хур' : 'Precip'}: {selectedHourSlot.precipProb ?? 0}%
                    </span>
                  </div>
                )}
              </section>

              {/* 3. AIR & VALLEY CONDITIONS SECTION */}
              <section
                aria-label={lang === 'mn' ? 'Агаар ба тал нутгийн нөхцөл' : 'Air & valley conditions'}
                className="rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex flex-col gap-4"
              >
                <header className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                    <h2 className="font-headline text-[12px] font-semibold tracking-wider uppercase text-light-on-surface-variant dark:text-slate-300">
                      {lang === 'mn' ? 'АГААР БА ТАЛ НУТГИЙН НӨХЦӨЛ' : 'AIR & VALLEY CONDITIONS'}
                    </h2>
                    <span
                      className={`font-mono text-[12px] font-semibold tabular-nums ${
                        displayAqi > 150
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      · {displayAqi} AQI · {displayAqiLevel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailsExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-full bg-light-primary/15 dark:bg-[#182942] border border-light-primary/30 dark:border-[#38BDF8]/30 text-light-primary dark:text-[#38BDF8] font-body text-[12px] font-medium cursor-pointer shrink-0"
                  >
                    <span>{lang === 'mn' ? 'Дэлгэрэнгүй' : 'Details'}</span>
                    {detailsExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </header>

                {/* 3 Summary Condition Cards (2+1 grid on mobile, 3-col on sm+) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {/* Feels Like Card */}
                  <div className="rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.09] p-4 flex flex-col justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-light-on-surface-variant dark:text-slate-400">
                      <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-body text-[12px]">
                        {lang === 'mn' ? 'Мэдрэгдэх дулаан' : 'Feels Like'}
                      </span>
                    </div>
                    <span className="font-headline text-[28px] leading-8 font-bold text-light-on-surface dark:text-white tabular-nums">
                      {formatTemp(city.feelsC)}
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
                      {city.feelsC <= -20
                        ? lang === 'mn'
                          ? 'Хөндийн жихүүн салхи'
                          : 'Crisp valley wind chill'
                        : lang === 'mn'
                        ? `Бодит агаараас ${Math.abs(city.tempC - city.feelsC)}° зөрүүтэй`
                        : `${Math.abs(city.tempC - city.feelsC)}° wind chill offset`}
                    </span>
                  </div>

                  {/* Wind Card */}
                  <div className="rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.09] p-4 flex flex-col justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-light-on-surface-variant dark:text-slate-400">
                      <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-body text-[12px]">
                        {lang === 'mn' ? 'Салхи' : 'Wind'}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-headline text-[28px] leading-8 font-bold text-light-on-surface dark:text-white tabular-nums">
                        {city.windSpeed}
                      </span>
                      <span className="font-body text-[14px] text-light-on-surface-variant dark:text-slate-300">
                        {lang === 'mn' ? 'м/с' : 'm/s'}
                      </span>
                    </div>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                      {shortWindDir} · {lang === 'mn' ? 'Ширүүсэлт' : 'Gusts'} {city.windGust}{' '}
                      {lang === 'mn' ? 'м/с' : 'm/s'}
                    </span>
                  </div>

                  {/* Air Quality Mini 24h Card */}
                  <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.09] p-4 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-light-on-surface-variant dark:text-slate-400">
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-body text-[12px]">
                          {lang === 'mn' ? 'Агаарын чанар' : 'Air Quality'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToSection('radar-panel', 'aqi')}
                        className="font-body text-[11px] font-medium text-light-primary dark:text-[#38BDF8] hover:underline cursor-pointer shrink-0"
                      >
                        {lang === 'mn' ? 'Утааны зураг →' : 'Smoke map →'}
                      </button>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-headline text-[28px] leading-8 font-bold text-light-on-surface dark:text-white tabular-nums">
                        {displayAqi}
                      </span>
                      <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 tabular-nums">
                        PM2.5 · {displayPm25} µg/m³
                      </span>
                    </div>
                    {useNearestSensor && nearestStation && (
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-light-primary dark:text-[#38BDF8] truncate">
                        <span className="truncate">
                          {lang === 'mn' ? nearestStation.station.name : nearestStation.station.name_en}
                        </span>
                        <span className="shrink-0">
                          {formatDistance(nearestStation.distanceKm, lang)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-end gap-1 pt-1">
                      <div className="flex-1 h-4 flex items-end gap-1" aria-hidden="true">
                        {(aqiHistory.length > 0
                          ? aqiHistory
                          : Array.from({ length: 9 }, (_, i) => ({
                              at: String(i),
                              avgAqi: Math.max(40, displayAqi - (8 - i) * 4),
                            }))
                        )
                          .slice(-9)
                          .map((h, idx) => {
                            const pct = Math.max(25, Math.min(100, Math.round((h.avgAqi / maxHistAqi) * 100)));
                            const barColor =
                              h.avgAqi > 150
                                ? 'bg-red-400'
                                : h.avgAqi > 50
                                ? 'bg-amber-400'
                                : 'bg-emerald-400';
                            return (
                              <span
                                key={`${h.at}-${idx}`}
                                className={`flex-1 rounded-[2px] ${barColor}`}
                                style={{ height: `${pct}%` }}
                              />
                            );
                          })}
                      </div>
                      <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-slate-500 pl-1">
                        {lang === 'mn' ? '24ц' : '24h'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expandable Detailed Pollutants & Pressure/Humidity */}
                {detailsExpanded && (
                  <div className="pt-2 border-t border-light-outline-variant/40 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {[
                      { label: 'PM2.5', value: String(displayPm25), unit: 'µg/m³' },
                      { label: 'PM10', value: String(displayPm10), unit: 'µg/m³' },
                      { label: 'SO₂', value: String(displaySo2), unit: 'ppb' },
                      { label: 'NO₂', value: String(displayNo2), unit: 'ppb' },
                      { label: 'CO', value: String(displayCo), unit: 'ppm' },
                      { label: lang === 'mn' ? 'Даралт' : 'Pressure', value: String(city.pressure), unit: 'hPa' },
                      { label: lang === 'mn' ? 'Чийгшил' : 'Humidity', value: `${city.humidity}%`, unit: formatTemp(city.dewPointC, true) },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] px-3 py-2.5 flex flex-col gap-0.5"
                      >
                        <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                          {m.label}
                        </span>
                        <span className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-slate-100 tabular-nums">
                          {m.value}
                        </span>
                        <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-slate-500 tabular-nums">
                          {m.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT RAIL COLUMN (7-Day Outlook + Bottom Weather/AI Alert Card) */}
            <aside className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5">
              {/* 7-Day Outlook */}
              <div className="flex flex-col gap-4">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-[12px] font-semibold tracking-wider uppercase text-light-on-surface-variant dark:text-slate-300">
                    {lang === 'mn' ? '7 ХОНОГИЙН ТӨЛӨВ' : '7-DAY OUTLOOK'}
                  </h2>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                    {weekRangeLabel}
                  </span>
                </header>

                <div className="flex flex-col divide-y divide-light-outline-variant/35 dark:divide-white/[0.05]">
                  {city.weekly.map((day, idx) => {
                    const leftPct = Math.max(
                      0,
                      Math.min(82, Math.round(((day.lowC - weekMinTemp) / weekSpan) * 100))
                    );
                    const rightPct = Math.max(
                      leftPct + 18,
                      Math.min(100, Math.round(((day.highC - weekMinTemp) / weekSpan) * 100))
                    );
                    const widthPct = Math.max(18, rightPct - leftPct);

                    return (
                      <div
                        key={`${day.day_en}-${idx}`}
                        className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-2 sm:grid sm:grid-cols-12"
                      >
                        <div className="w-[78px] shrink-0 sm:w-auto sm:col-span-4 min-w-0">
                          <span className="font-body text-[13px] font-semibold text-light-on-surface dark:text-slate-100 block truncate">
                            {lang === 'mn' ? day.day_mn : day.day_en}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-500 tabular-nums">
                            {day.dateStr ?? ''}
                          </span>
                        </div>

                        <div className="shrink-0 sm:col-span-4 flex items-center gap-1.5 min-w-0">
                          <ForecastIcon
                            type={day.icon}
                            className={`w-4 h-4 shrink-0 ${
                              day.icon === 'sun'
                                ? 'text-amber-400'
                                : day.icon === 'snow'
                                ? 'text-sky-400'
                                : 'text-slate-300'
                            }`}
                          />
                          <span className="hidden sm:inline font-body text-[11px] text-light-on-surface-variant dark:text-slate-400 truncate">
                            {lang === 'mn'
                              ? day.cond_mn ?? 'Багавтар үүлтэй'
                              : day.cond_en ?? 'Partly Cloudy'}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 sm:col-span-4 flex items-center gap-1.5 sm:gap-2">
                          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-slate-400 tabular-nums w-8 text-right shrink-0">
                            {formatTemp(day.lowC)}
                          </span>
                          <div className="flex-1 min-w-[44px] h-1.5 rounded-full bg-light-surface-container-high dark:bg-[#1E293B] relative overflow-hidden">
                            <div
                              className="absolute top-0 bottom-0 rounded-full"
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                                background:
                                  day.accent === 'precip'
                                    ? 'linear-gradient(90deg, #38BDF8 0%, #60A5FA 100%)'
                                    : 'linear-gradient(90deg, #38BDF8 0%, #F59E0B 100%)',
                              }}
                            />
                          </div>
                          <span className="font-mono text-[12px] font-semibold text-light-on-surface dark:text-slate-100 tabular-nums w-8 text-right shrink-0">
                            {formatTemp(day.highC)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Weather & AI Alert Summary Card */}
              <div className="rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.09] p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Snowflake className="w-3.5 h-3.5 text-light-primary dark:text-[#38BDF8]" aria-hidden="true" />
                    <span className="font-body text-[12px] font-semibold text-light-on-surface dark:text-slate-200">
                      {lang === 'mn' ? 'Цаг агаарын анхааруулга' : 'Weather & Air Alert'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ai-insight-panel')}
                    className="font-body text-[11px] font-medium text-light-primary dark:text-[#38BDF8] hover:underline cursor-pointer shrink-0"
                  >
                    {lang === 'mn' ? 'AI зөвлөгөө →' : 'AI Advice →'}
                  </button>
                </div>
                <p className="font-body text-[12px] leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                  {displayAqi > 150
                    ? lang === 'mn'
                      ? `${city.name_mn} орчимд AQI ${displayAqi} (${displayAqiLevel}) байгаа тул гадуур гарахдаа заавал KN95/N95 маск зүүж, цонхоо хаалттай байлгаарай.`
                      : `AQI is ${displayAqi} (${displayAqiLevel}) around ${city.name_en}. Wear a KN95/N95 mask outdoors and keep windows closed.`
                    : displayAqi > 100
                    ? lang === 'mn'
                      ? `Орой болон шөнийн цагаар агаарын урсгал суларч утаа тогтох төлөвтэй тул KN95 амны хаалт хэрэглэхийг зөвлөж байна.`
                      : `Airflow slows overnight causing haze accumulation — sensitive groups should wear a KN95 mask outdoors.`
                    : city.tempC <= -20
                    ? lang === 'mn'
                      ? `Хүйтний эрч чанга (${formatTemp(city.tempC, true)}) байгаа тул дулаан нэхий/өдөн хувцас өмсөж, гадаа удаан зогсохоос сэргийлээрэй.`
                      : `Extreme cold (${formatTemp(city.tempC, true)}) — wear insulated winter gear and limit prolonged outdoor exposure.`
                    : lang === 'mn'
                    ? `Одоогийн байдлаар агаар ${displayAqiLevel.toLowerCase()} (${displayAqi} AQI). Салхилахад тохиромжтой, станц бүрийн нарийн зөвлөгөөг доороос харна уу.`
                    : `Air quality is ${displayAqiLevel.toLowerCase()} (${displayAqi} AQI). Check station-level AI advice below for hourly timing.`}
                </p>
              </div>
            </aside>
          </div>

          {/* ==================== INTERACTIVE RADAR MAP & AI INSIGHT BENTO ROW ==================== */}
          <section
            id="radar-panel"
            aria-label={lang === 'mn' ? 'Шууд цаг уурын радар ба станцууд' : 'Live weather radar & stations'}
            className="rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex flex-col gap-4"
          >
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[16px] sm:text-[18px] leading-6 font-semibold text-light-on-surface dark:text-slate-100">
                  {lang === 'mn' ? 'Шууд цаг уурын радар & Станцууд' : 'Live Weather Radar & Stations'}
                </h2>
                <p className="font-body text-[12px] sm:text-[13px] text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? currentLayerInfo.mn : currentLayerInfo.en}
                </p>
              </div>

              <div className="flex overflow-x-auto no-scrollbar max-w-full sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0" role="group" aria-label={lang === 'mn' ? 'Радарын давхарга' : 'Radar layers'}>
                {(
                  [
                    { id: 'aqi' as const, mn: 'Агаарын бохирдол', en: 'Air Pollution', icon: ShieldAlert },
                    { id: 'precip' as const, mn: 'Хур тунадас', en: 'Precipitation', icon: CloudRain },
                    { id: 'wind' as const, mn: 'Салхи', en: 'Wind', icon: Wind },
                    { id: 'temp' as const, mn: 'Температур', en: 'Temperature', icon: Thermometer },
                  ] as const
                ).map((layer) => {
                  const Icon = layer.icon;
                  const active = radarLayer === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRadarLayer(layer.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl border font-body text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary/90 dark:bg-[#38BDF8]/85 text-white dark:text-[#062134] border-transparent font-semibold backdrop-blur-sm'
                          : 'bg-white/20 dark:bg-white/[0.05] border-white/35 dark:border-white/[0.1] text-light-on-surface dark:text-slate-200 hover:bg-white/30 dark:hover:bg-white/[0.09] hover:border-[#38BDF8]/40'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'mn' ? layer.mn : layer.en}</span>
                    </button>
                  );
                })}
              </div>
            </header>

            <div className="relative rounded-xl overflow-hidden border border-light-outline-variant dark:border-white/[0.08] h-64 sm:h-80">
              <RadarMapVisual
                alt={lang === 'mn' ? `${city.name_mn} цаг уурын радарын зураг` : `${city.name_en} live weather radar map`}
                className="w-full h-64 sm:h-80 object-cover block"
                layer={radarLayer}
                timelineIndex={timelineIdx}
                stations={airData?.stations}
                selectedStationUid={selectedStationUid}
                onSelectStation={selectStationUid}
                lang={lang}
              />

              <div className="pointer-events-none absolute top-3 left-3 bg-[#0E1420]/85 backdrop-blur-md border border-white/[0.12] rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                <Radar className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span className="font-body text-[12px] font-medium text-slate-100">
                  {lang === 'mn' ? `${city.name_mn} · Шууд` : `${city.name_en} · Live`}
                </span>
              </div>
            </div>

            {/* Mobile Progressive Disclosure Toggle for Radar Timeline */}
            <div className="flex sm:hidden items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setRadarControlsOpen((prev) => !prev)}
                aria-expanded={radarControlsOpen}
                className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-white/25 dark:bg-white/[0.06] border border-white/35 dark:border-white/[0.12] font-body text-[12px] font-medium text-light-on-surface dark:text-slate-200 cursor-pointer"
              >
                {radarControlsOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{lang === 'mn' ? 'Цагийн хөдөлгөөн & Тайлбар' : 'Timeline & Legend'}</span>
              </button>
              <span className="font-mono text-[12px] text-light-primary dark:text-[#38BDF8] tabular-nums">
                {RADAR_TIMES[timelineIdx]}
              </span>
            </div>

            {/* Legend & Timeline Scrubber */}
            <div
              className={`${
                radarControlsOpen ? 'flex' : 'hidden sm:flex'
              } flex-wrap items-center justify-between gap-3 sm:gap-4 pt-1`}
            >
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl bg-light-primary/15 dark:bg-[#182942] border border-light-primary/30 dark:border-[#38BDF8]/30 text-light-primary dark:text-[#38BDF8] font-body text-[12px] font-medium cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{isPlaying ? (lang === 'mn' ? 'Зогсоох' : 'Pause') : (lang === 'mn' ? 'Тоглуулах' : 'Play')}</span>
                </button>
                <span className="font-mono text-[12px] font-medium text-light-primary dark:text-[#38BDF8] bg-white/25 dark:bg-white/[0.06] border border-white/35 dark:border-white/[0.1] px-2.5 py-2 sm:py-1.5 rounded-xl tabular-nums">
                  {RADAR_TIMES[timelineIdx]}
                </span>
              </div>

              <div className="flex-1 flex items-center gap-2.5 sm:gap-3 min-w-[140px]">
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 tabular-nums shrink-0">
                  18:00
                </span>
                <input
                  type="range"
                  min={0}
                  max={RADAR_TIMES.length - 1}
                  value={timelineIdx}
                  onChange={(e) => setTimelineIdx(Number(e.target.value))}
                  aria-label={lang === 'mn' ? 'Радарын цагийн шугам' : 'Radar timeline'}
                  className="w-full h-1.5 accent-[#38BDF8] cursor-pointer"
                />
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 tabular-nums shrink-0">
                  23:00
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-light-on-surface-variant dark:text-slate-400">
                <span>{lang === 'mn' ? currentLayerInfo.legendMn : currentLayerInfo.legendEn}</span>
                <span>{currentLayerInfo.min}</span>
                <div className="w-16 sm:w-20 h-1.5 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#F59E0B]" />
                <span>{currentLayerInfo.max}</span>
              </div>
            </div>
          </section>

          {/* AI STATION INSIGHT + CLOTHING ADVICE ROW */}
          <section id="ai-insight-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-6 flex flex-col min-w-0">
              <AiInsightCard />
            </div>
            <div className="lg:col-span-6 flex flex-col min-w-0">
              <ClothingAdviceCard
                tempC={city.tempC}
                feelsC={city.feelsC}
                windSpeed={city.windSpeed}
                condText={city.cond_en}
                aqi={displayAqi}
              />
            </div>
          </section>

          {/* PRESSURE / HUMIDITY & ALL 21 AIMAGS QUICK MATRIX */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <article className="rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 min-w-0">
                <div className="min-w-0">
                  <span className="font-body text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400 block">
                    {lang === 'mn' ? 'Агаарын даралт' : 'Air Pressure'}
                  </span>
                  <span className="font-headline text-[24px] sm:text-[26px] font-bold text-light-on-surface dark:text-white tabular-nums block">
                    {city.pressure} {lang === 'mn' ? 'гПа' : 'hPa'}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400 truncate block">
                    {lang === 'mn' ? city.pressureTrend_mn : city.pressureTrend_en}
                  </span>
                </div>
                <Gauge className="w-6 h-6 text-light-primary dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
              </article>

              <article className="rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 min-w-0">
                <div className="min-w-0">
                  <span className="font-body text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400 block">
                    {lang === 'mn' ? 'Харьцангуй чийгшил' : 'Relative Humidity'}
                  </span>
                  <span className="font-headline text-[24px] sm:text-[26px] font-bold text-light-on-surface dark:text-white tabular-nums block">
                    {city.humidity}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400 tabular-nums truncate block">
                    {lang === 'mn' ? 'Шүүдэр тогтох цэг: ' : 'Dew point: '}
                    {formatTemp(city.dewPointC, true)}
                  </span>
                </div>
                <Droplets className="w-6 h-6 text-[#38BDF8] shrink-0" aria-hidden="true" />
              </article>
            </div>

            <article className="lg:col-span-8 rounded-2xl bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] p-4 sm:p-5 flex flex-col gap-3 min-w-0">
              <header className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-headline text-[16px] font-semibold text-light-on-surface dark:text-slate-100">
                    {lang === 'mn'
                      ? 'Монгол Улсын 21 аймаг ба Улаанбаатар'
                      : 'All 21 Aimags & Ulaanbaatar'}
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
                    {lang === 'mn'
                      ? 'Аймаг дээр дарж тухайн бүсийн цаг агаар болон AQI-г шууд хараарай'
                      : 'Select any aimag for live local weather and AQI'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAimagsExpanded((prev) => !prev)}
                  aria-expanded={aimagsExpanded}
                  className="md:hidden inline-flex items-center gap-1 px-3 min-h-[40px] rounded-xl bg-light-primary/15 dark:bg-[#182942] border border-light-primary/30 dark:border-[#38BDF8]/30 text-light-primary dark:text-[#38BDF8] font-body text-[12px] font-medium shrink-0 cursor-pointer"
                >
                  <span>{aimagsExpanded ? (lang === 'mn' ? 'Хураах' : 'Hide') : (lang === 'mn' ? 'Харах' : 'Show')}</span>
                  {aimagsExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </header>

              <div className={`${aimagsExpanded ? 'grid' : 'hidden md:grid'} grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2`}>
                {AIMAGS.map((aimag) => {
                  const isSel = activeAimagId === aimag.id;
                  const w = aimagWeatherData?.[aimag.id];
                  const a = airData?.aimags?.[aimag.id];
                  return (
                    <button
                      key={aimag.id}
                      type="button"
                      onClick={() => selectAimag(aimag.id as AimagId)}
                      className={`p-2.5 min-w-0 min-h-[48px] rounded-xl text-left border transition-colors cursor-pointer flex flex-col justify-center gap-0.5 ${
                        isSel
                          ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70 backdrop-blur-sm'
                          : 'bg-white/18 dark:bg-white/[0.04] border-white/30 dark:border-white/[0.08] hover:bg-white/28 dark:hover:bg-white/[0.09] hover:border-[#38BDF8]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 min-w-0">
                        <span className="font-body text-[12px] font-semibold text-light-on-surface dark:text-slate-100 truncate">
                          {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                        </span>
                        <span className="font-mono text-[12px] font-semibold tabular-nums text-light-primary dark:text-[#38BDF8] shrink-0">
                          {w ? formatTemp(w.tempC, true) : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 min-w-0 font-mono text-[10px] text-light-on-surface-variant dark:text-slate-400 tabular-nums">
                        <span className="truncate">
                          {lang === 'mn' ? aimag.centerName_mn : aimag.centerName_en}
                        </span>
                        <span className="shrink-0">{a ? `${a.aqi} AQI` : '—'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </article>
          </section>
        </motion.main>
      )}
    </div>
  );
}
