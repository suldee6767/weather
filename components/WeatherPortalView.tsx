'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { CloudSun, Moon, Sun, Settings, Radio, ShieldAlert } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { RadarMapVisual } from '@/components/RadarMapVisual';
import { ClothingAdviceCard } from '@/components/ClothingAdviceCard';

export function WeatherPortalView() {
  const {
    theme,
    toggleTheme,
    lang,
    setLang,
    viewMode,
    setViewMode,
    formatTemp,
    langPromptOpen,
    dismissLangPrompt,
    airData,
    weatherData,
  } = useTenger();

  const isSimple = viewMode === 'simple';
  const liveStations = airData?.stations ?? [];
  const liveAqi = airData?.avgAqi;
  const livePm25 = airData?.pollutants.pm25;
  const liveLevel = airData ? (lang === 'mn' ? airData.level : airData.level_en) : lang === 'mn' ? 'Ачаалж байна' : 'Loading';
  const ubWeather = weatherData?.ulaanbaatar;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Language Onboarding Prompt */}
      {langPromptOpen && (
        <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container px-page-margin py-gutter-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-body text-[12px] font-medium">
              Та хэлээ сонгоно уу / Choose your language:
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setLang('mn');
                  dismissLangPrompt();
                }}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-body text-[12px] font-medium cursor-pointer"
              >
                Монгол
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  dismissLangPrompt();
                }}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary font-body text-[12px] font-medium cursor-pointer"
              >
                English
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Website Navigation Header */}
      <header className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-lg">
            <Link href="/portal" className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
                <CloudSun className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? 'Тэнгэр.мн' : 'Tenger.mn'}
              </span>
            </Link>

            <nav aria-label={lang === 'mn' ? 'Үндсэн цэс' : 'Main Navigation'} className="hidden md:flex items-center gap-gutter-sm">
              <Link
                href="/portal"
                aria-current="page"
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] font-medium whitespace-nowrap"
              >
                {lang === 'mn' ? 'Нүүр' : 'Home'}
              </Link>
              <Link
                href="/"
                className="px-gutter-md py-gutter-xs rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 font-body text-[14px] font-medium whitespace-nowrap"
              >
                {lang === 'mn' ? 'Шууд радар' : 'Live Radar'}
              </Link>
              <Link
                href="/air-pollution"
                className="px-gutter-md py-gutter-xs rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 font-body text-[14px] font-medium whitespace-nowrap"
              >
                {lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution'}
              </Link>
              <Link
                href="/atmospheric"
                className="px-gutter-md py-gutter-xs rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 font-body text-[14px] font-medium whitespace-nowrap"
              >
                {lang === 'mn' ? 'Станцууд' : 'Stations'}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setViewMode(isSimple ? 'full' : 'simple')}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] font-medium cursor-pointer"
            >
              {lang === 'mn'
                ? isSimple
                  ? 'Горим: Энгийн (Simple)'
                  : 'Горим: Бүтэн (Full)'
                : isSimple
                ? 'Mode: Simple'
                : 'Mode: Full'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={lang === 'mn' ? 'Гэрэлтэй болон харанхуй горим' : 'Toggle light or dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <Link
              href="/settings"
              aria-label={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Website Hero Section */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1"
      >
        <section className="bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/90 border-b border-light-outline-variant dark:border-dark-outline-variant py-gutter-xl">
          <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-body text-[12px] font-medium">
                  {lang === 'mn'
                    ? `Улаанбаатар хотын ${airData?.stationCount ?? 6} станцын шууд мэдээ`
                    : `Live data from ${airData?.stationCount ?? 6} Ulaanbaatar stations`}
                </span>
              </span>
              <h1 className="font-headline text-[32px] leading-9 lg:text-[56px] lg:leading-[62px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                {lang === 'mn'
                  ? 'Цаг агаар ба агаарын чанарын нэгдсэн платформ'
                  : 'Unified Weather & Air Quality Platform'}
              </h1>
              <p className="font-body text-[16px] leading-6 text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {lang === 'mn'
                  ? 'Бодит цагийн нарийн тоосонцор (PM2.5, PM10), хур тунадасны радар болон 7 хоногийн урьдчилсан мэдээг нэг дороос хянаарай.'
                  : 'Track real-time particulate matter (PM2.5, PM10), live precipitation radar, and 7-day forecasts in one place.'}
              </p>
            </div>

            <div className="lg:col-span-5">
              <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between">
                  <div>
                    <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? 'Улаанбаатар' : 'Ulaanbaatar'}
                    </h2>
                    <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {ubWeather
                        ? lang === 'mn'
                          ? `${ubWeather.cond_mn} • Салхи ${ubWeather.windSpeed} м/с`
                          : `${ubWeather.cond_en} • Wind ${ubWeather.windSpeed} m/s`
                        : lang === 'mn'
                        ? 'Ачаалж байна • 10 мин тутамд шинэчлэнэ'
                        : 'Loading • Auto-refresh every 10 min'}
                    </p>
                  </div>
                  <span className="font-headline text-[32px] leading-9 font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {ubWeather ? formatTemp(ubWeather.tempC, true) : '—'}
                  </span>
                </header>

                <div className="bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container rounded-2xl p-gutter-md flex items-center justify-between">
                  <div className="flex items-center gap-gutter-sm">
                    <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="font-body text-[16px] font-semibold block">
                        {lang === 'mn' ? `Агаарын чанар: ${liveLevel}` : `Air Quality: ${liveLevel}`}
                      </span>
                      <span className="font-body text-[14px] block">
                        PM2.5: {livePm25 !== undefined ? `${livePm25} мкг/м³` : '—'}
                      </span>
                    </div>
                  </div>
                  <span className="font-headline text-[22px] font-semibold tabular-nums">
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
            <section className="max-w-7xl mx-auto px-page-margin pt-gutter-xl">
              <ClothingAdviceCard
                tempC={ubWeather?.tempC ?? -17}
                feelsC={ubWeather?.feelsC ?? -21}
                windSpeed={ubWeather?.windSpeed ?? 2.8}
                condText={ubWeather?.cond_en ?? 'Clear'}
                aqi={liveAqi ?? 138}
              />
            </section>

            <section className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
              <header className="flex flex-wrap items-end justify-between gap-gutter-md">
                <div>
                  <h2 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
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

                  return (
                    <article
                      key={station.id}
                      className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-md"
                    >
                      <header className="flex items-center justify-between gap-gutter-xs">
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
                          PM2.5: {station.pm25.toFixed(1)} мкг/м³
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Radar Preview Banner */}
            <section className="max-w-7xl mx-auto px-page-margin pb-gutter-xl">
              <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
                <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
                  <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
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
                    alt={lang === 'mn' ? 'Улаанбаатар хотын цаг уурын радар' : 'Ulaanbaatar weather radar'}
                    className="w-full h-56 object-cover block"
                  />
                </div>
              </article>
            </section>
          </>
        )}
      </motion.main>

      {/* Website Footer */}
      <footer className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'mn'
              ? '© 2026 Тэнгэр.мн — Цаг агаар ба агаарын чанарын хяналт'
              : '© 2026 Tenger.mn — Weather & Air Quality Monitoring'}
          </span>
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'mn'
              ? 'Өгөгдлийн эх сурвалж: Ус цаг уурын хүрээлэн'
              : 'Source: National Agency for Meteorology & Environmental Monitoring'}
          </span>
        </div>
      </footer>
    </div>
  );
}
