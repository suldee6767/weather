'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, RefreshCw, Search, MapPin, LocateFixed } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { AiInsightCard } from '@/components/AiInsightCard';
import { formatDistance, haversineKm } from '@/lib/geo-utils';
import {
  AIMAGS,
  AimagId,
  getAimagById,
  getSoumById,
  getSoumsByAimag,
  searchMongoliaLocations,
} from '@/lib/mongolia-locations';

export function AirPollutionView() {
  const {
    lang,
    formatTemp,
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
    userCoords,
    gpsActive,
    gpsLocating,
    gpsError,
    locateUser,
    nearestStation,
  } = useTenger();

  const [soumQuery, setSoumQuery] = useState('');
  const [mobileSection, setMobileSection] = useState<'overview' | 'stations' | 'aimags'>('overview');

  const activeAimag = getAimagById(activeAimagId);
  const activeSoum = getSoumById(activeLocationId);
  const matchedDetail =
    locationDetail &&
    ((gpsActive && locationDetail.isGps) || locationDetail.locationId === activeLocationId)
      ? locationDetail
      : null;
  const fallbackAimagAir = airData?.aimags?.[activeAimagId];
  const fallbackAimagWeather = aimagWeatherData?.[activeAimagId];

  const useNearestSensor = Boolean(
    gpsActive && nearestStation && nearestStation.distanceKm <= 10
  );

  const activeAir = matchedDetail?.air ?? fallbackAimagAir ?? null;
  const activeTempC = matchedDetail?.weather.tempC ?? fallbackAimagWeather?.tempC ?? null;
  const activeCond = matchedDetail
    ? lang === 'mn'
      ? matchedDetail.weather.cond_mn
      : matchedDetail.weather.cond_en
    : fallbackAimagWeather
    ? lang === 'mn'
      ? fallbackAimagWeather.cond_mn
      : fallbackAimagWeather.cond_en
    : null;

  const isUB = activeAimagId === 'ulaanbaatar';
  const avgAqi = useNearestSensor
    ? nearestStation!.station.aqi
    : activeAir?.aqi ?? (isUB ? airData?.avgAqi ?? null : null);
  const levelLabel = useNearestSensor
    ? lang === 'mn'
      ? nearestStation!.station.level
      : nearestStation!.station.level_en
    : activeAir
    ? lang === 'mn'
      ? activeAir.level
      : activeAir.level_en
    : isUB && airData
    ? lang === 'mn'
      ? airData.level
      : airData.level_en
    : lang === 'mn'
    ? 'Ачаалж байна...'
    : 'Loading...';

  const basePollutants = activeAir
    ? {
        pm25: activeAir.pm25,
        pm10: activeAir.pm10,
        so2: activeAir.so2,
        no2: activeAir.no2,
        co: activeAir.co,
      }
    : isUB && airData?.pollutants
    ? airData.pollutants
    : {
        pm25: 0,
        pm10: 0,
        so2: 0,
        no2: 0,
        co: 0,
      };
  const pollutants =
    useNearestSensor && nearestStation!.station.pm25 !== null
      ? { ...basePollutants, pm25: nearestStation!.station.pm25 }
      : basePollutants;

  const sortedStations = useMemo(() => {
    const list = airData?.stations ?? [];
    if (!userCoords) {
      return list.map((station) => ({ station, distanceKm: null as number | null }));
    }
    return list
      .map((station) => ({
        station,
        distanceKm:
          typeof station.lat === 'number' && typeof station.lon === 'number'
            ? haversineKm(userCoords.lat, userCoords.lon, station.lat, station.lon)
            : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
  }, [airData?.stations, userCoords]);

  const cleanest3 = airData?.cleanest3 ?? [];
  const polluted3 = airData?.polluted3 ?? [];
  const history = (matchedDetail?.history?.length ? matchedDetail.history : airData?.history ?? []).slice(-24);
  const maxHistoryAqi = Math.max(...history.map((h) => h.avgAqi || 1), 150);

  const activeLocationTitle =
    gpsActive && userCoords
      ? lang === 'mn'
        ? `Таны одоогийн байршил (${activeSoum?.name_mn ?? activeAimag.name_mn})`
        : `Your Current Location (${activeSoum?.name_en ?? activeAimag.name_en})`
      : activeSoum
      ? lang === 'mn'
        ? `${activeAimag.name_mn} · ${activeSoum.name_mn}`
        : `${activeAimag.name_en} · ${activeSoum.name_en}`
      : lang === 'mn'
      ? activeAimag.name_mn
      : activeAimag.name_en;

  const soumsInAimag = useMemo(() => getSoumsByAimag(activeAimagId), [activeAimagId]);
  const soumSearchMatches = useMemo(
    () => (soumQuery.trim().length > 0 ? searchMongoliaLocations(soumQuery, 12) : []),
    [soumQuery]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* ==================== DESKTOP VIEW (md and up) ==================== */}
      <div className="hidden md:flex flex-col flex-1">
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg"
        >
          {/* Hero AQI + Weather Card for Active Aimag/Soum */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-body text-[12px] font-medium text-light-primary dark:text-dark-primary uppercase tracking-wide">
                {lang === 'mn'
                  ? `${activeLocationTitle} • Бодит хэмжилт${activeTempC !== null ? ` • ${formatTemp(activeTempC, true)} (${activeCond})` : ''} • 10 мин тутамд`
                  : `${activeLocationTitle} • Live Feed${activeTempC !== null ? ` • ${formatTemp(activeTempC, true)} (${activeCond})` : ''} • Auto-refresh 10 min`}
              </span>
              <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn'
                  ? `${activeLocationTitle} — Агаарын бохирдол`
                  : `${activeLocationTitle} — Air Pollution`}
              </h1>
              <p className="font-body text-[16px] leading-6 text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {avgAqi !== null && avgAqi > 100
                  ? lang === 'mn'
                    ? 'Эмзэг бүлгийн хүмүүс гадаа удаан байхаас зайлсхийж, N95 амны хаалт зүүхийг зөвлөж байна.'
                    : 'Sensitive groups should avoid prolonged outdoor exposure and wear an N95 mask.'
                  : lang === 'mn'
                  ? 'Агаарын чанар харьцангуй хэвийн байна. Гадаа алхах болон өрөөгөө агааржуулахад тохиромжтой.'
                  : 'Air quality is moderate to fair. Suitable for normal outdoor activity and ventilation.'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={locateUser}
                  disabled={gpsLocating}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-body text-[12px] font-semibold cursor-pointer disabled:opacity-50 transition-colors ${
                    gpsActive
                      ? 'bg-sky-500/20 dark:bg-[#38BDF8]/20 border-sky-500/60 dark:border-[#38BDF8]/60 text-light-primary dark:text-[#38BDF8]'
                      : 'bg-white/25 dark:bg-white/[0.06] border-white/40 dark:border-white/[0.12] text-light-on-surface dark:text-slate-100'
                  }`}
                >
                  <LocateFixed className={`w-3.5 h-3.5 ${gpsLocating ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{gpsActive ? (lang === 'mn' ? 'GPS идэвхтэй' : 'GPS Active') : lang === 'mn' ? 'Миний байршил' : 'My Location'}</span>
                </button>
                {useNearestSensor && nearestStation && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-white/25 dark:bg-white/[0.06] border border-white/35 dark:border-white/[0.1] font-mono text-[11px] text-light-on-surface dark:text-slate-200">
                    {lang === 'mn' ? nearestStation.station.name : nearestStation.station.name_en} · {formatDistance(nearestStation.distanceKm, lang)}
                  </span>
                )}
              </div>
              {gpsError && (
                <p className="font-body text-[12px] text-amber-600 dark:text-amber-400">{gpsError}</p>
              )}
            </div>

            <div className="flex items-center gap-gutter-sm">
              <div className="bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container rounded-2xl p-gutter-lg flex items-center gap-gutter-md">
                <ShieldAlert className="w-8 h-8 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-headline text-[32px] leading-9 font-bold tabular-nums block">
                    {avgAqi !== null ? `${avgAqi} AQI` : '— AQI'}
                  </span>
                  <span className="font-body text-[16px] font-semibold block">
                    {levelLabel} • PM2.5: {pollutants.pm25} мкг/м³
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={airLoading || locationLoading}
                onClick={() => refreshAirData()}
                aria-label={lang === 'mn' ? 'Шинэчлэх' : 'Refresh'}
                className="w-11 h-11 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${airLoading || locationLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* AI Station-Specific Advice Card */}
          <AiInsightCard />

          {/* Pollutant Breakdown */}
          <section className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-md">
            {[
              { name: 'PM2.5', value: pollutants.pm25, unit: 'мкг/м³' },
              { name: 'PM10', value: pollutants.pm10, unit: 'мкг/м³' },
              { name: 'SO₂', value: pollutants.so2, unit: 'ppb' },
              { name: 'NO₂', value: pollutants.no2, unit: 'ppb' },
              { name: 'CO', value: pollutants.co, unit: 'ppm' },
            ].map((item) => (
              <article
                key={item.name}
                className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-xs"
              >
                <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.name}
                </span>
                <span className="font-mono text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {item.value}
                </span>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.unit}
                </span>
              </article>
            ))}
          </section>

          {/* 24h Average AQI History & Cleanest/Polluted Top 3 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <article className="lg:col-span-6 bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-[16px] font-semibold">
                    {lang === 'mn'
                      ? `${activeLocationTitle} · 24 цагийн дундаж AQI`
                      : `${activeLocationTitle} · Last 24h AQI`}
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {airData?.updatedAt
                      ? lang === 'mn'
                        ? `Шинэчилсэн: ${matchedDetail?.updatedAt ?? airData.updatedAt} (УБ цаг) • 10 мин тутамд`
                        : `Updated: ${matchedDetail?.updatedAt ?? airData.updatedAt} (UB time) • Every 10 min`
                      : lang === 'mn'
                      ? 'Бодит цагийн хэмжилтээс'
                      : 'From live readings'}
                  </p>
                </div>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-mono text-[12px] tabular-nums">
                  {avgAqi ?? '—'} AQI ({levelLabel})
                </span>
              </div>

              <div className="h-24 flex items-end gap-gutter-xs pt-gutter-sm" aria-label={lang === 'mn' ? '24 цагийн дундаж AQI график' : '24h average AQI chart'}>
                {history.map((item, idx) => {
                  const pct = Math.max(12, Math.min(100, Math.round((item.avgAqi / maxHistoryAqi) * 100)));
                  return (
                    <div
                      key={`${item.at}-${idx}`}
                      className="flex-1 bg-light-primary/80 dark:bg-dark-primary/80 rounded-sm transition-all duration-150"
                      style={{ height: `${pct}%` }}
                      title={`${item.at.slice(11, 16) || '—'} — ${item.avgAqi} AQI`}
                    />
                  );
                })}
              </div>

              <div className="flex justify-between font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                <span>{lang === 'mn' ? '24 цагийн өмнө' : '24h ago'}</span>
                <span>{lang === 'mn' ? '12 цагийн өмнө' : '12h ago'}</span>
                <span>{lang === 'mn' ? 'Одоо' : 'Now'}</span>
              </div>
            </article>

            <article className="lg:col-span-3 bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-[16px] font-semibold">
                {lang === 'mn' ? 'УБ — Хамгийн цэвэр 3' : 'UB — Cleanest Top 3'}
              </h2>
              <ul className="flex flex-col gap-gutter-xs font-body text-[14px]">
                {cleanest3.map((s) => (
                  <li key={s.name} className="flex justify-between">
                    <span>{lang === 'mn' ? s.name : s.name_en}</span>
                    <span className="font-mono tabular-nums">{s.aqi} AQI</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="lg:col-span-3 bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-[16px] font-semibold">
                {lang === 'mn' ? 'УБ — Хамгийн бохир 3' : 'UB — Most Polluted 3'}
              </h2>
              <ul className="flex flex-col gap-gutter-xs font-body text-[14px]">
                {polluted3.map((s) => (
                  <li key={s.name} className="flex justify-between">
                    <span>{lang === 'mn' ? s.name : s.name_en}</span>
                    <span className="font-mono tabular-nums">{s.aqi} AQI</span>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          {/* All 21 Aimags + Ulaanbaatar & Soums Live Air Pollution + Weather Explorer */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'mn'
                    ? 'Бүх 21 аймаг, 330+ сум — Агаарын бохирдол ба Цаг агаар'
                    : 'All 21 Aimags & 330+ Soums — Air Pollution & Weather'}
                </h2>
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn'
                    ? 'Аймаг эсвэл сум сонгож тухайн бүсийн бодит цагийн AQI, PM2.5 болон температурыг харна уу'
                    : 'Select or search any aimag or soum for real-time AQI, PM2.5, and temperature'}
                </p>
              </div>

              <div className="relative w-72">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (soumSearchMatches.length > 0) {
                      selectLocation(soumSearchMatches[0].soum.id);
                      setSoumQuery('');
                    }
                  }}
                  role="search"
                  className="flex items-center gap-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-3 py-1.5 focus-within:border-light-primary"
                >
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
                  <input
                    type="search"
                    value={soumQuery}
                    onChange={(e) => setSoumQuery(e.target.value)}
                    aria-label={lang === 'mn' ? 'Сум, аймаг хайх' : 'Search soum or aimag'}
                    placeholder={lang === 'mn' ? 'Сум, аймаг хайх (жишээ: Хэнтий Дадал)...' : 'Search soum or aimag...'}
                    className="w-full bg-transparent border-none focus:outline-none font-body text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant p-0"
                  />
                </form>
                {soumQuery.trim().length > 0 && soumSearchMatches.length === 0 && (
                  <p className="mt-1 px-2 font-body text-[11px] text-amber-500">
                    {lang === 'mn' ? 'Тохирох аймаг, сум олдсонгүй.' : 'No matching location found.'}
                  </p>
                )}
                {soumSearchMatches.length > 0 && (
                  <div className="absolute right-0 mt-1.5 w-full max-h-64 overflow-y-auto rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-1.5 z-30 flex flex-col gap-0.5">
                    {soumSearchMatches.map(({ soum, aimag }) => (
                      <button
                        key={soum.id}
                        type="button"
                        onClick={() => {
                          selectLocation(soum.id);
                          setSoumQuery('');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-body text-[13px] font-medium truncate">
                          {lang === 'mn' ? `${soum.name_mn} (${aimag.name_mn})` : `${soum.name_en} (${aimag.name_en})`}
                        </span>
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </header>

            {/* Soums of currently active aimag */}
            <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08]">
              <span className="font-body text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn'
                  ? `${activeAimag.name_mn} аймгийн сумд (${soumsInAimag.length})`
                  : `${activeAimag.name_en} Soums (${soumsInAimag.length})`}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {soumsInAimag.map((soum) => {
                  const selected = soum.id === activeLocationId;
                  return (
                    <button
                      key={soum.id}
                      type="button"
                      onClick={() => selectLocation(soum.id)}
                      className={`px-2.5 py-1 rounded-lg font-body text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'bg-light-primary/90 dark:bg-[#38BDF8]/85 text-white dark:text-[#062134]'
                          : 'bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] text-light-on-surface dark:text-dark-on-surface hover:bg-white/30 dark:hover:bg-white/[0.1]'
                      }`}
                    >
                      {lang === 'mn' ? soum.name_mn : soum.name_en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 22 Aimags Live Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
              {AIMAGS.map((aimag) => {
                const selected = aimag.id === activeAimagId;
                const aAir = airData?.aimags?.[aimag.id];
                const aWeather = aimagWeatherData?.[aimag.id];
                return (
                  <button
                    key={aimag.id}
                    type="button"
                    onClick={() => selectAimag(aimag.id as AimagId)}
                    className={`p-gutter-md rounded-xl border text-left transition-colors duration-150 cursor-pointer flex flex-col gap-1 ${
                      selected
                        ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70 backdrop-blur-sm'
                        : 'bg-white/18 dark:bg-white/[0.04] border-white/30 dark:border-white/[0.08] hover:bg-white/28 dark:hover:bg-white/[0.09]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                      </span>
                      <span className="font-mono text-[13px] font-semibold text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                        {aWeather ? formatTemp(aWeather.tempC, true) : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      <span>{aAir ? `${aAir.aqi} AQI · ${lang === 'mn' ? aAir.level : aAir.level_en}` : '— AQI'}</span>
                      <span>PM2.5: {aAir ? aAir.pm25 : '—'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Live Stations (Sorted by distance when GPS is active) */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn'
                  ? `Бүх идэвхтэй станцууд (${sortedStations.length})`
                  : `All Active Stations (${sortedStations.length})`}
              </h2>
              {gpsActive && userCoords && (
                <span className="font-mono text-[12px] text-light-primary dark:text-[#38BDF8]">
                  {lang === 'mn' ? 'Хамгийн ойроос эхлэн эрэмбэлэв' : 'Sorted by nearest distance'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {sortedStations.map(({ station, distanceKm }, idx) => {
                const badgeClass =
                  station.tone === 'error'
                    ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                    : station.tone === 'tertiary'
                    ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                    : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

                const stUid = String(station.uid ?? station.id);
                const isSelected = selectedStationUid === stUid || selectedStationUid === station.id;
                const isNearest = Boolean(gpsActive && idx === 0 && distanceKm !== null);
                return (
                  <button
                    key={stUid}
                    type="button"
                    onClick={() => selectStationUid(stUid)}
                    className={`text-left backdrop-blur-md border rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70'
                        : 'bg-white/22 dark:bg-[#0D1524]/25 border-white/35 dark:border-white/[0.1] hover:bg-white/30 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-xs w-full">
                      <h3 className="font-body text-[16px] font-semibold truncate">
                        {lang === 'mn' ? station.name : station.name_en}
                      </h3>
                      <span className={`px-gutter-sm py-gutter-xs rounded-full font-mono text-[12px] shrink-0 ${badgeClass}`}>
                        {lang === 'mn' ? station.level : station.level_en}
                      </span>
                    </div>
                    <p className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums">
                      {station.aqi} AQI
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="font-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        PM2.5: {station.pm25 !== null ? `${station.pm25.toFixed(1)} мкг/м³` : '—'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {distanceKm !== null && (
                          <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold ${isNearest ? 'bg-sky-500/25 text-light-primary dark:text-[#38BDF8]' : 'bg-white/20 dark:bg-white/[0.08] text-light-on-surface-variant dark:text-slate-300'}`}>
                            {isNearest ? `${lang === 'mn' ? 'Ойр' : 'Near'} · ` : ''}{formatDistance(distanceKm, lang)}
                          </span>
                        )}
                        {station.source && (
                          <span className="px-1.5 py-0.5 rounded bg-white/20 dark:bg-white/[0.08] font-mono text-[10px] text-light-on-surface-variant dark:text-slate-300">
                            {station.source}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </motion.main>
      </div>

      {/* ==================== MOBILE VIEW (< md) ==================== */}
      <div className="flex md:hidden flex-col flex-1 w-full px-3">
        <main className="flex-1 py-2.5 flex flex-col gap-3">
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                {activeLocationTitle} {activeTempC !== null ? `· ${formatTemp(activeTempC, true)}` : ''}
              </span>
              <h1 className="font-headline text-[30px] leading-9 font-bold tabular-nums">{avgAqi ?? '—'} AQI</h1>
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
                {levelLabel}{matchedDetail?.updatedAt ?? airData?.updatedAt ? ` · ${matchedDetail?.updatedAt ?? airData?.updatedAt}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={gpsLocating}
                onClick={locateUser}
                aria-label={lang === 'mn' ? 'Миний байршил' : 'My Location'}
                className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-50 ${
                  gpsActive
                    ? 'bg-sky-500/25 dark:bg-[#38BDF8]/25 border-sky-500/60 dark:border-[#38BDF8]/60 text-light-primary dark:text-[#38BDF8]'
                    : 'bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <LocateFixed className={`w-4 h-4 ${gpsLocating ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={airLoading || locationLoading}
                onClick={() => refreshAirData()}
                aria-label={lang === 'mn' ? 'Шинэчлэх' : 'Refresh'}
                className="w-11 h-11 shrink-0 rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/70 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${airLoading || locationLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </section>

          {gpsError && (
            <p className="px-1 font-body text-[12px] text-amber-600 dark:text-amber-400">{gpsError}</p>
          )}

          {/* Miller's Law: 3-tab mobile segmented switch */}
          <div
            role="tablist"
            aria-label={lang === 'mn' ? 'Агаарын мэдээллийн хэсэг' : 'Air quality sections'}
            className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/25 dark:bg-[#0D1524]/35 backdrop-blur-md border border-white/35 dark:border-white/[0.12]"
          >
            {(
              [
                { id: 'overview' as const, mn: 'Тойм', en: 'Overview' },
                { id: 'stations' as const, mn: `Станцууд (${sortedStations.length})`, en: `Stations (${sortedStations.length})` },
                { id: 'aimags' as const, mn: 'Аймгууд', en: 'Aimags' },
              ] as const
            ).map((tab) => {
              const active = mobileSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobileSection(tab.id)}
                  className={`min-h-[44px] px-2 rounded-xl font-body text-[12px] font-medium transition-colors cursor-pointer truncate ${
                    active
                      ? 'bg-light-primary dark:bg-[#38BDF8] text-white dark:text-[#062134] font-semibold'
                      : 'text-light-on-surface-variant dark:text-slate-300'
                  }`}
                >
                  {lang === 'mn' ? tab.mn : tab.en}
                </button>
              );
            })}
          </div>

          {mobileSection === 'overview' && (
            <>
              <AiInsightCard />

              <section className="grid grid-cols-2 gap-2.5">
                <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-3.5 min-w-0">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">PM2.5</span>
                  <p className="font-headline text-[19px] leading-6 font-semibold tabular-nums truncate">{pollutants.pm25} мкг/м³</p>
                </article>
                <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-3.5 min-w-0">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">PM10</span>
                  <p className="font-headline text-[19px] leading-6 font-semibold tabular-nums truncate">{pollutants.pm10} мкг/м³</p>
                </article>
                <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-3.5 min-w-0">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate block">
                    {polluted3[0] ? (lang === 'mn' ? polluted3[0].name : polluted3[0].name_en) : '—'}
                  </span>
                  <p className="font-headline text-[19px] leading-6 font-semibold tabular-nums">
                    {polluted3[0] ? `${polluted3[0].aqi} AQI` : '—'}
                  </p>
                </article>
                <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-3.5 min-w-0">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate block">
                    {cleanest3[0] ? (lang === 'mn' ? cleanest3[0].name : cleanest3[0].name_en) : '—'}
                  </span>
                  <p className="font-headline text-[19px] leading-6 font-semibold tabular-nums">
                    {cleanest3[0] ? `${cleanest3[0].aqi} AQI` : '—'}
                  </p>
                </article>
              </section>

              <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider truncate">
                    {lang === 'mn' ? 'Сүүлийн 24 цагийн AQI' : '24h Average AQI'}
                  </span>
                  <span className="font-mono text-[12px] text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                    {avgAqi ?? '—'} AQI
                  </span>
                </div>
                <div className="h-16 flex items-end gap-1 pt-1" aria-label={lang === 'mn' ? '24 цагийн AQI график' : '24h AQI Chart'}>
                  {history.slice(-12).map((item, idx) => {
                    const pct = Math.max(12, Math.min(100, Math.round((item.avgAqi / maxHistoryAqi) * 100)));
                    return (
                      <div
                        key={`${item.at}-m-${idx}`}
                        className="flex-1 bg-light-primary/80 dark:bg-dark-primary/80 rounded-sm"
                        style={{ height: `${pct}%` }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span>{lang === 'mn' ? '24ц өмнө' : '24h ago'}</span>
                  <span>{lang === 'mn' ? '12ц' : '12h'}</span>
                  <span>{lang === 'mn' ? 'Одоо' : 'Now'}</span>
                </div>
              </section>
            </>
          )}

          {mobileSection === 'stations' && (
            <section className="flex flex-col gap-2">
              {gpsActive && userCoords && (
                <p className="px-1 font-mono text-[11px] text-light-primary dark:text-[#38BDF8]">
                  {lang === 'mn' ? 'Хамгийн ойроос эхлэн эрэмбэлсэн' : 'Sorted by nearest distance'}
                </p>
              )}
              {sortedStations.map(({ station, distanceKm }, idx) => {
                const stUid = String(station.uid ?? station.id);
                const isSelected = selectedStationUid === stUid || selectedStationUid === station.id;
                const isNearest = Boolean(gpsActive && idx === 0 && distanceKm !== null);
                return (
                  <button
                    key={stUid}
                    type="button"
                    onClick={() => {
                      selectStationUid(stUid);
                      setMobileSection('overview');
                    }}
                    className={`w-full min-h-[56px] text-left backdrop-blur-md border rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70'
                        : 'bg-white/24 dark:bg-[#0D1524]/28 border-white/35 dark:border-white/[0.1]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-body text-[14px] font-semibold block truncate">
                        {lang === 'mn' ? station.name : station.name_en}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 block truncate tabular-nums">
                        PM2.5 {station.pm25 !== null ? station.pm25.toFixed(1) : '—'}
                        {distanceKm !== null
                          ? ` · ${isNearest ? `${lang === 'mn' ? 'Ойр ' : 'Near '}` : ''}${formatDistance(distanceKm, lang)}`
                          : ''}
                        {station.source ? ` · ${station.source}` : ''}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-headline text-[20px] leading-6 font-bold tabular-nums block">
                        {station.aqi}
                      </span>
                      <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-slate-400 block">
                        {lang === 'mn' ? station.level : station.level_en}
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>
          )}

          {mobileSection === 'aimags' && (
            <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-3.5 flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2">
                {AIMAGS.map((aimag) => {
                  const selected = aimag.id === activeAimagId;
                  const aAir = airData?.aimags?.[aimag.id];
                  const aW = aimagWeatherData?.[aimag.id];
                  return (
                    <button
                      key={aimag.id}
                      type="button"
                      onClick={() => {
                        selectAimag(aimag.id as AimagId);
                        setMobileSection('overview');
                      }}
                      className={`p-3 min-w-0 min-h-[52px] rounded-xl border text-left cursor-pointer flex flex-col justify-center ${
                        selected
                          ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70'
                          : 'bg-white/18 dark:bg-white/[0.04] border-white/30 dark:border-white/[0.08]'
                      }`}
                    >
                      <span className="font-body text-[13px] font-semibold block truncate">
                        {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate block">
                        {aW ? formatTemp(aW.tempC, true) : '—'} · {aAir ? `${aAir.aqi} AQI` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
