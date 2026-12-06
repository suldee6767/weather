'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Moon, Sun, Settings, ShieldAlert } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { TopNavShell } from '@/components/TopNavShell';
import { RefreshCw } from 'lucide-react';

export function AirPollutionView() {
  const { theme, toggleTheme, lang, airData, airLoading, refreshAirData } = useTenger();

  const avgAqi = airData?.avgAqi ?? null;
  const levelLabel = airData
    ? lang === 'mn'
      ? airData.level
      : airData.level_en
    : lang === 'mn'
    ? 'Ачаалж байна...'
    : 'Loading...';
  const pollutants = airData?.pollutants ?? {
    pm25: 0,
    pm10: 0,
    so2: 0,
    no2: 0,
    co: 0,
  };
  const stations = airData?.stations ?? [];
  const cleanest3 = airData?.cleanest3 ?? [];
  const polluted3 = airData?.polluted3 ?? [];
  const history = airData?.history?.slice(-24) ?? [];
  const maxHistoryAqi = Math.max(...history.map((h) => h.avgAqi || 1), 150);

  return (
    <div className="min-h-screen flex flex-col">
      {/* ==================== DESKTOP VIEW (md and up) ==================== */}
      <div className="hidden md:flex flex-col flex-1">
        <TopNavShell activeRoute="air" />

        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg"
        >
          {/* Hero AQI Card */}
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-body text-[12px] font-medium text-light-primary dark:text-dark-primary uppercase tracking-wide">
                {lang === 'mn'
                  ? `Улаанбаатар • Бодит хэмжилт (${airData?.source ?? 'Шалгаж байна'}) • 10 мин тутамд шинэчлэнэ`
                  : `Ulaanbaatar • Live Feed (${airData?.source ?? 'Loading'}) • Auto-refresh 10 min`}
              </span>
              <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? 'Агаарын бохирдол ба чанарын индекс' : 'Air Pollution & Quality Index'}
              </h1>
              <p className="font-body text-[16px] leading-6 text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {lang === 'mn'
                  ? 'Эмзэг бүлгийн хүмүүс гадаа удаан байхаас зайлсхийж, N95 амны хаалт зүүхийг зөвлөж байна.'
                  : 'Sensitive groups should avoid prolonged outdoor exposure and wear an N95 mask.'}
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
                    {levelLabel} • PM2.5: {airData ? `${pollutants.pm25} мкг/м³` : '—'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={airLoading}
                onClick={() => refreshAirData()}
                aria-label={lang === 'mn' ? 'Шинэчлэх' : 'Refresh'}
                className="w-11 h-11 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${airLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </section>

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

          {/* Live Station Comparison */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {stations.map((station) => {
              const badgeClass =
                station.tone === 'error'
                  ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                  : station.tone === 'tertiary'
                  ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                  : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';

              return (
                <article
                  key={station.id}
                  className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-gutter-xs">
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
                </article>
              );
            })}
          </section>

          {/* 24h Average AQI History & Cleanest/Polluted Top 3 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <article className="lg:col-span-6 bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-[16px] font-semibold">
                    {lang === 'mn' ? 'Сүүлийн 24 цагийн дундаж AQI' : 'Last 24h Average AQI'}
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {airData?.updatedAt
                      ? lang === 'mn'
                        ? `Шинэчилсэн: ${airData.updatedAt} (УБ цаг) • 10 мин тутамд`
                        : `Updated: ${airData.updatedAt} (UB time) • Every 10 min`
                      : lang === 'mn'
                      ? 'Бодит цагийн хэмжилтээс'
                      : 'From live readings'}
                  </p>
                </div>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-mono text-[12px] tabular-nums">
                  {lang === 'mn' ? 'Дундаж' : 'Avg'}: {avgAqi ?? '—'} ({levelLabel})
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
                {lang === 'mn' ? 'Хамгийн цэвэр 3' : 'Cleanest Top 3'}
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
                {lang === 'mn' ? 'Хамгийн бохир 3' : 'Most Polluted 3'}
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
        </motion.main>
      </div>

      {/* ==================== MOBILE VIEW (< md) ==================== */}
      <div className="flex md:hidden flex-col flex-1 max-w-md w-full mx-auto">
        <header className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20 px-gutter-md py-gutter-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-headline text-[16px] font-semibold">
              {lang === 'mn' ? 'Тэнгэр • Бохирдол' : 'Tenger • Pollution'}
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={lang === 'mn' ? 'Гэрэлтэй / Харанхуй горим' : 'Toggle theme'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
              </button>
              <Link
                href="/settings"
                aria-label={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <nav aria-label={lang === 'mn' ? 'Гар утасны цэс' : 'Mobile Navigation'} className="grid grid-cols-3 gap-gutter-xs">
            <Link
              href="/"
              className="text-center py-gutter-xs rounded-full bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium"
            >
              {lang === 'mn' ? 'Цаг агаар' : 'Weather'}
            </Link>
            <Link
              href="/air-pollution"
              aria-current="page"
              className="text-center py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium"
            >
              {lang === 'mn' ? 'Бохирдол' : 'Pollution'}
            </Link>
            <Link
              href="/atmospheric"
              className="text-center py-gutter-xs rounded-full bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium"
            >
              {lang === 'mn' ? 'Станцууд' : 'Stations'}
            </Link>
          </nav>
        </header>

        <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
          <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex items-center justify-between">
            <div>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'mn' ? 'Улаанбаатар AQI' : 'Ulaanbaatar AQI'}
              </span>
              <h1 className="font-headline text-[32px] leading-9 font-bold tabular-nums">{avgAqi ?? '—'}</h1>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {levelLabel} • {airData?.updatedAt ?? ''}
              </p>
            </div>
            <ShieldAlert className="w-8 h-8 text-warning" aria-hidden="true" />
          </section>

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
                {lang === 'mn' ? 'Сүүлийн 24 цагийн дундаж AQI' : '24h Average AQI'}
              </span>
              <span className="font-mono text-[12px] text-light-primary dark:text-dark-primary tabular-nums">
                {lang === 'mn' ? 'Дундаж' : 'Avg'}: {avgAqi ?? '—'}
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
        </main>
      </div>
    </div>
  );
}
