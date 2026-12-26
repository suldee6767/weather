'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Radio, ShieldAlert } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { CITY_WEATHER } from '@/lib/tenger-data';
import { getAimagById, getSoumById } from '@/lib/mongolia-locations';
import { RadarMapVisual } from '@/components/RadarMapVisual';
import { ClothingAdviceCard } from '@/components/ClothingAdviceCard';
import { AiInsightCard } from '@/components/AiInsightCard';

export function WeatherPortalView() {
  const {
    lang,
    viewMode,
    setViewMode,
    formatTemp,
    activeCity,
    activeAimagId,
    activeLocationId,
    locationDetail,
    aimagWeatherData,
    airData,
    selectedStationUid,
    selectStationUid,
    weatherData,
    gpsActive,
    userCoords,
  } = useTenger();

  const isSimple = viewMode === 'simple';
  const liveStations = airData?.stations ?? [];
  const activeAimag = getAimagById(activeAimagId);
  const activeSoum = getSoumById(activeLocationId);
  const matchedDetail =
    locationDetail &&
    ((gpsActive && locationDetail.isGps) || locationDetail.locationId === activeLocationId)
      ? locationDetail
      : null;

  const isUB = activeAimagId === 'ulaanbaatar';
  const cityAir =
    matchedDetail?.air ??
    airData?.aimags?.[activeAimagId] ??
    (isUB || activeAimagId === 'darkhan-uul' || activeAimagId === 'orkhon'
      ? airData?.cities?.[activeCity]
      : undefined);
  const liveAqi = cityAir?.aqi ?? (isUB ? airData?.avgAqi : undefined);
  const livePm25 = cityAir?.pm25 ?? (isUB ? airData?.pollutants.pm25 : undefined);
  const liveLevel = cityAir
    ? lang === 'mn'
      ? cityAir.level
      : cityAir.level_en
    : isUB && airData
    ? lang === 'mn'
      ? airData.level
      : airData.level_en
    : lang === 'mn'
    ? 'Ачаалж байна'
    : 'Loading';
  const cityBase = CITY_WEATHER[activeCity];
  const activeWeather =
    matchedDetail?.weather ??
    aimagWeatherData?.[activeAimagId] ??
    (isUB ? weatherData?.ulaanbaatar : undefined);
  const activeTitle =
    gpsActive && userCoords
      ? lang === 'mn'
        ? 'Таны одоогийн байршил'
        : 'Your Current Location'
      : activeSoum
      ? lang === 'mn'
        ? activeSoum.id === 'ub-sukhbaatar'
          ? activeAimag.name_mn
          : `${activeSoum.name_mn} · ${activeAimag.name_mn}`
        : activeSoum.id === 'ub-sukhbaatar'
        ? activeAimag.name_en
        : `${activeSoum.name_en} · ${activeAimag.name_en}`
      : lang === 'mn'
      ? activeAimag.name_mn
      : activeAimag.name_en;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Website Hero Section */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1"
      >
        <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl py-6 sm:py-10 lg:py-gutter-xl mb-4 sm:mb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-sm">
                <span className="inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-secondary-container dark:bg-[#182942] border border-transparent dark:border-[#38BDF8]/30 text-light-on-secondary-container dark:text-[#38BDF8]">
                  <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-body text-[12px] font-medium">
                    {lang === 'mn'
                      ? `21 аймаг, 330+ сумын шууд мэдээ`
                      : `Live data across 21 aimags & 330+ soums`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setViewMode(isSimple ? 'full' : 'simple')}
                  className="px-3 py-1.5 min-h-[36px] sm:min-h-0 rounded-full bg-light-surface-container-lowest dark:bg-[#0E1420] border border-light-outline-variant dark:border-white/[0.08] text-light-on-surface dark:text-slate-200 font-body text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  {lang === 'mn'
                    ? isSimple
                      ? 'Горим: Энгийн (Simple)'
                      : 'Горим: Бүтэн (Full)'
                    : isSimple
                    ? 'Mode: Simple'
                    : 'Mode: Full'}
                </button>
              </div>
              <h1 className="font-headline text-[26px] sm:text-[32px] leading-tight lg:text-[48px] lg:leading-[54px] font-bold tracking-tight text-light-on-surface dark:text-white text-balance">
                {lang === 'mn'
                  ? 'Цаг агаар ба агаарын чанарын нэгдсэн платформ'
                  : 'Unified Weather & Air Quality Platform'}
              </h1>
              <p className="font-body text-[14px] sm:text-[15px] leading-6 text-light-on-surface-variant dark:text-slate-300 max-w-prose">
                {lang === 'mn'
                  ? 'Бодит цагийн нарийн тоосонцор (PM2.5, PM10), хур тунадасны радар болон 7 хоногийн урьдчилсан мэдээг нэг дороос хянаарай.'
                  : 'Track real-time particulate matter (PM2.5, PM10), live precipitation radar, and 7-day forecasts in one place.'}
              </p>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <article className="bg-white/20 dark:bg-white/[0.05] backdrop-blur-sm border border-white/30 dark:border-white/[0.1] rounded-2xl p-4 sm:p-gutter-lg flex flex-col gap-gutter-md">
                <header className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-headline text-[20px] sm:text-[22px] leading-7 font-semibold text-light-on-surface dark:text-white break-words">
                      {activeTitle}
                    </h2>
                    <p className="font-body text-[13px] sm:text-[14px] text-light-on-surface-variant dark:text-slate-400">
                      {activeWeather
                        ? lang === 'mn'
                          ? `${activeWeather.cond_mn} • Салхи ${activeWeather.windSpeed} м/с`
                          : `${activeWeather.cond_en} • Wind ${activeWeather.windSpeed} m/s`
                        : lang === 'mn'
                        ? 'Ачаалж байна • 10 мин тутамд шинэчлэнэ'
                        : 'Loading • Auto-refresh every 10 min'}
                    </p>
                  </div>
                  <span className="font-headline text-[28px] sm:text-[32px] leading-9 font-bold text-light-on-surface dark:text-white tabular-nums shrink-0">
                    {activeWeather ? formatTemp(activeWeather.tempC, true) : '—'}
                  </span>
                </header>

                <div className="bg-light-tertiary-container dark:bg-amber-500/15 border border-transparent dark:border-amber-500/30 text-light-on-tertiary-container dark:text-amber-300 rounded-xl p-3 sm:p-gutter-md flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="font-body text-[14px] sm:text-[15px] font-semibold block break-words">
                        {lang === 'mn' ? `Агаарын чанар: ${liveLevel}` : `Air Quality: ${liveLevel}`}
                      </span>
                      <span className="font-mono text-[12px] sm:text-[13px] block tabular-nums">
                        PM2.5: {livePm25 !== undefined ? `${livePm25} мкг/м³` : '—'}
                      </span>
                    </div>
                  </div>
                  <span className="font-headline text-[22px] sm:text-[24px] font-bold tabular-nums shrink-0">
                    {liveAqi ?? '—'}
                  </span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* District Air Pollution Stations Grid */}
        {!isSimple && (
          <>
            <section className="max-w-7xl mx-auto px-0 sm:px-2 lg:px-page-margin pt-2 sm:pt-gutter-xl flex flex-col gap-4 sm:gap-gutter-lg">
              <AiInsightCard />
              <ClothingAdviceCard
                tempC={activeWeather?.tempC ?? cityBase.tempC}
                feelsC={activeWeather?.feelsC ?? cityBase.feelsC}
                windSpeed={activeWeather?.windSpeed ?? cityBase.windSpeed}
                condText={activeWeather?.cond_en ?? cityBase.cond_en}
                aqi={liveAqi ?? cityBase.aqi}
              />
            </section>

            <section className="max-w-7xl mx-auto px-0 sm:px-2 lg:px-page-margin py-6 sm:py-gutter-xl flex flex-col gap-4 sm:gap-gutter-lg">
              <header className="flex flex-wrap items-end justify-between gap-gutter-md">
                <div className="min-w-0">
                  <h2 className="font-headline text-[22px] sm:text-[28px] leading-tight sm:leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {lang === 'mn'
                      ? 'Дүүрэг болон станцуудын агаарын бохирдол'
                      : 'District & Station Air Pollution'}
                  </h2>
                  <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'mn'
                      ? 'Бодит цагийн AQI индекс ба нарийн тоосонцрын хэмжилт'
                      : 'Real-time AQI index and particulate matter measurements'}
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
                {liveStations.map((station) => {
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
                      className={`text-left backdrop-blur-md border rounded-2xl p-4 sm:p-gutter-lg h-full flex flex-col justify-between gap-gutter-md cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'bg-sky-500/20 dark:bg-[#38BDF8]/18 border-sky-500/60 dark:border-[#38BDF8]/70'
                          : 'bg-white/22 dark:bg-[#0D1524]/25 border-white/35 dark:border-white/[0.1] hover:bg-white/30 dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <header className="flex items-center justify-between gap-gutter-xs w-full">
                        <h3 className="font-body text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {lang === 'mn' ? station.name : station.name_en}
                        </h3>
                        <span className={`font-mono text-[12px] px-gutter-sm py-gutter-xs rounded-full shrink-0 ${badgeClass}`}>
                          {lang === 'mn' ? station.level : station.level_en}
                        </span>
                      </header>
                      <div>
                        <p className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {station.aqi} AQI
                        </p>
                        <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          PM2.5: {station.pm25 !== null ? `${station.pm25.toFixed(1)} мкг/м³` : '—'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Radar Preview Banner */}
            <section className="max-w-7xl mx-auto px-0 sm:px-2 lg:px-page-margin pb-6 sm:pb-gutter-xl">
              <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 sm:p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-gutter-lg items-center">
                <div className="lg:col-span-5 flex flex-col gap-gutter-sm min-w-0">
                  <h2 className="font-headline text-[20px] sm:text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {lang === 'mn' ? 'Агаарын урсгал ба утааны тархалт' : 'Airflow & Smoke Dispersion'}
                  </h2>
                  <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'mn'
                      ? 'Салхины чиглэл болон уулын хөндийн агаарын солилцоог шууд радар дээрээс ажиглаарай.'
                      : 'Monitor wind direction and mountain valley air circulation directly on the live radar.'}
                  </p>
                </div>
                <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant h-56">
                  <RadarMapVisual
                    alt={lang === 'mn' ? `${activeTitle} цаг уурын радар` : `${activeTitle} weather radar`}
                    className="w-full h-56 object-cover block"
                    layer="aqi"
                    stations={liveStations}
                    selectedStationUid={selectedStationUid}
                    onSelectStation={selectStationUid}
                    lang={lang}
                  />
                </div>
              </article>
            </section>
          </>
        )}
      </motion.main>

      {/* Website Footer */}
      <footer className="bg-white/22 dark:bg-[#0D1524]/28 backdrop-blur-md border-t border-white/35 dark:border-white/[0.1] py-4 sm:py-gutter-lg rounded-2xl mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-md">
          <span className="font-body text-[13px] sm:text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'mn'
              ? '© 2026 Тэнгэр.мн — Цаг агаар ба агаарын чанарын хяналт'
              : '© 2026 Tenger.mn — Weather & Air Quality Monitoring'}
          </span>
          <span className="font-mono text-[11px] sm:text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'mn'
              ? 'Өгөгдлийн эх сурвалж: Ус цаг уурын хүрээлэн'
              : 'Source: National Agency for Meteorology & Environmental Monitoring'}
          </span>
        </div>
      </footer>
    </div>
  );
}
