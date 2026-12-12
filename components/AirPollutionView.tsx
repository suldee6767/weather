'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, RefreshCw, Search, MapPin } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { AiInsightCard } from '@/components/AiInsightCard';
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
  } = useTenger();

  const [soumQuery, setSoumQuery] = useState('');

  const activeAimag = getAimagById(activeAimagId);
  const activeSoum = getSoumById(activeLocationId);
  const matchedDetail = locationDetail?.locationId === activeLocationId ? locationDetail : null;
  const fallbackAimagAir = airData?.aimags?.[activeAimagId];
  const fallbackAimagWeather = aimagWeatherData?.[activeAimagId];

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

  const avgAqi = activeAir?.aqi ?? airData?.avgAqi ?? null;
  const levelLabel = activeAir
    ? lang === 'mn'
      ? activeAir.level
      : activeAir.level_en
    : airData
    ? lang === 'mn'
      ? airData.level
      : airData.level_en
    : lang === 'mn'
    ? 'Ачаалж байна...'
    : 'Loading...';

  const pollutants = activeAir
    ? {
        pm25: activeAir.pm25,
        pm10: activeAir.pm10,
        so2: activeAir.so2,
        no2: activeAir.no2,
        co: activeAir.co,
      }
    : airData?.pollutants ?? {
        pm25: 0,
        pm10: 0,
        so2: 0,
        no2: 0,
        co: 0,
      };

  const stations = airData?.stations ?? [];
  const cleanest3 = airData?.cleanest3 ?? [];
  const polluted3 = airData?.polluted3 ?? [];
  const history = (matchedDetail?.history?.length ? matchedDetail.history : airData?.history ?? []).slice(-24);
  const maxHistoryAqi = Math.max(...history.map((h) => h.avgAqi || 1), 150);

  const activeLocationTitle = activeSoum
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
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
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
                className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-xs"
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
            <article className="lg:col-span-6 bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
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

            <article className="lg:col-span-3 bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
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

            <article className="lg:col-span-3 bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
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
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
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
                <div className="flex items-center gap-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-3 py-1.5 focus-within:border-light-primary">
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
                  <input
                    type="search"
                    value={soumQuery}
                    onChange={(e) => setSoumQuery(e.target.value)}
                    aria-label={lang === 'mn' ? 'Сум, аймаг хайх' : 'Search soum or aimag'}
                    placeholder={lang === 'mn' ? 'Сум, аймаг хайх...' : 'Search soum or aimag...'}
                    className="w-full bg-transparent border-none focus:outline-none font-body text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant p-0"
                  />
                </div>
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
            <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-xl bg-light-surface-container-low/70 dark:bg-dark-surface-container/70 border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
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
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-high/70 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container'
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
                        ? 'bg-light-primary/15 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-low/65 dark:bg-dark-surface-container/65 border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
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

          {/* UB Live Station Comparison */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {stations.map((station) => {
              const badgeClass =
                station.tone === 'error'
                  ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                  : station.tone === 'tertiary'
                  ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                  : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

              const stUid = String(station.uid ?? station.id);
              const isSelected = selectedStationUid === stUid || selectedStationUid === station.id;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => selectStationUid(stUid)}
                  className={`text-left backdrop-blur-md border rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-light-primary/15 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-xs w-full">
                    <h2 className="font-body text-[16px] font-semibold truncate">
                      {lang === 'mn' ? station.name : station.name_en}
                    </h2>
                    <span className={`px-gutter-sm py-gutter-xs rounded-full font-mono text-[12px] shrink-0 ${badgeClass}`}>
                      {lang === 'mn' ? station.level : station.level_en}
                    </span>
                  </div>
                  <p className="font-headline text-[28px] leading-[34px] font-semibold tabular-nums">
                    {station.aqi} AQI
                  </p>
                  <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    PM2.5: {station.pm25.toFixed(1)} мкг/м³
                  </p>
                </button>
              );
            })}
          </section>
        </motion.main>
      </div>

      {/* ==================== MOBILE VIEW (< md) ==================== */}
      <div className="flex md:hidden flex-col flex-1 max-w-md w-full mx-auto">
        <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex items-center justify-between gap-gutter-sm">
            <div>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeLocationTitle} {activeTempC !== null ? `· ${formatTemp(activeTempC, true)}` : ''}
              </span>
              <h1 className="font-headline text-[32px] leading-9 font-bold tabular-nums">{avgAqi ?? '—'} AQI</h1>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {levelLabel} • {matchedDetail?.updatedAt ?? airData?.updatedAt ?? ''}
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                disabled={airLoading || locationLoading}
                onClick={() => refreshAirData()}
                aria-label={lang === 'mn' ? 'Шинэчлэх' : 'Refresh'}
                className="w-10 h-10 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${airLoading || locationLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
              <ShieldAlert className="w-8 h-8 text-warning" aria-hidden="true" />
            </div>
          </section>

          <AiInsightCard />

          <section className="grid grid-cols-2 gap-gutter-sm">
            <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">PM2.5</span>
              <p className="font-headline text-[22px] leading-7 font-semibold tabular-nums">{pollutants.pm25} мкг/м³</p>
            </article>
            <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">PM10</span>
              <p className="font-headline text-[22px] leading-7 font-semibold tabular-nums">{pollutants.pm10} мкг/м³</p>
            </article>
            <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate block">
                {polluted3[0] ? (lang === 'mn' ? polluted3[0].name : polluted3[0].name_en) : '—'}
              </span>
              <p className="font-headline text-[22px] leading-7 font-semibold tabular-nums">
                {polluted3[0] ? `${polluted3[0].aqi} AQI` : '—'}
              </p>
            </article>
            <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate block">
                {cleanest3[0] ? (lang === 'mn' ? cleanest3[0].name : cleanest3[0].name_en) : '—'}
              </span>
              <p className="font-headline text-[22px] leading-7 font-semibold tabular-nums">
                {cleanest3[0] ? `${cleanest3[0].aqi} AQI` : '—'}
              </p>
            </article>
          </section>

          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn' ? 'Сүүлийн 24 цагийн AQI' : '24h Average AQI'}
              </span>
              <span className="font-mono text-[12px] text-light-primary dark:text-dark-primary tabular-nums">
                {avgAqi ?? '—'} AQI
              </span>
            </div>
            <div className="h-16 flex items-end gap-gutter-xs pt-gutter-xs" aria-label={lang === 'mn' ? '24 цагийн AQI график' : '24h AQI Chart'}>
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
            <div className="flex justify-between font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span>{lang === 'mn' ? '24ц өмнө' : '24h ago'}</span>
              <span>{lang === 'mn' ? '12ц' : '12h'}</span>
              <span>{lang === 'mn' ? 'Одоо' : 'Now'}</span>
            </div>
          </section>

          {/* Mobile 21 Aimags Compact List */}
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-[15px] font-semibold">
              {lang === 'mn' ? 'Бүх 21 аймаг & Улаанбаатар' : 'All 21 Aimags & UB'}
            </h2>
            <div className="grid grid-cols-2 gap-1.5">
              {AIMAGS.map((aimag) => {
                const selected = aimag.id === activeAimagId;
                const aAir = airData?.aimags?.[aimag.id];
                const aW = aimagWeatherData?.[aimag.id];
                return (
                  <button
                    key={aimag.id}
                    type="button"
                    onClick={() => selectAimag(aimag.id as AimagId)}
                    className={`p-2 rounded-xl border text-left cursor-pointer ${
                      selected
                        ? 'bg-light-primary/15 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-low/65 dark:bg-dark-surface-container/65 border-light-outline-variant/60'
                    }`}
                  >
                    <span className="font-body text-[12px] font-semibold block truncate">
                      {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {aW ? formatTemp(aW.tempC, true) : '—'} · {aAir ? `${aAir.aqi} AQI` : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
