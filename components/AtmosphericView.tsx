'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ShieldAlert,
  AirVent,
  Droplets,
} from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { ATMOSPHERIC_STATIONS, AtmosphericStation } from '@/lib/tenger-data';
import { RadarMapVisual } from '@/components/RadarMapVisual';
import { AiInsightCard } from '@/components/AiInsightCard';

type MobileTab = 'today' | 'map' | 'advice' | 'products';

export function AtmosphericView() {
  const {
    theme,
    lang,
    bgGradient,
    liveWeatherBg,
    formatTemp,
    airData,
    weatherData,
    selectedStationUid,
    selectStationUid,
  } = useTenger();

  const [selectedKey, setSelectedKey] = useState<AtmosphericStation['key']>('bayanzurkh');
  const [mobileCleanMode, setMobileCleanMode] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('today');

  const ubWeather = weatherData?.ulaanbaatar;

  const liveStationsList = ATMOSPHERIC_STATIONS.map((base) => {
    const matchId =
      base.key === 'bayanzurkh'
        ? 'amgalan'
        : base.key === 'songinokhairkhan'
        ? 'bayankhoshuu'
        : base.key;
    const liveMatch = airData?.stations?.find((s) => s.id === matchId);
    const nextTime = airData?.updatedAt ?? ubWeather?.time ?? base.time;
    const nextTemp = ubWeather?.tempC ?? base.tempC;
    const nextWind = ubWeather?.windSpeed ?? base.windMs;
    if (!liveMatch) {
      return {
        ...base,
        tempC: nextTemp,
        windMs: nextWind,
        time: nextTime,
      };
    }
    const pct = Math.max(6, Math.min(94, Math.round((liveMatch.aqi / 320) * 100)));
    return {
      ...base,
      aqi: liveMatch.aqi,
      pm25: liveMatch.pm25,
      status_mn: liveMatch.level,
      status_en: liveMatch.level_en,
      tempC: nextTemp,
      windMs: nextWind,
      time: nextTime,
      dotLeft: `${pct}%`,
    };
  });

  const station =
    liveStationsList.find((s) => s.key === selectedKey) ?? liveStationsList[0];

  const desktopBgStyle =
    !liveWeatherBg && theme === 'light' && !bgGradient
      ? { background: station.bgLight }
      : undefined;

  const mobileDisplayStation = mobileCleanMode
    ? liveStationsList[4] // Zaisan
    : station;

  const mobileBgStyle =
    !liveWeatherBg && theme === 'light' && !bgGradient
      ? {
          background: mobileCleanMode
            ? 'linear-gradient(170deg, #cbe7fb 0%, #a5d4f7 50%, #c1c8f2 100%)'
            : station.bgLight,
        }
      : undefined;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] lg:min-h-screen flex flex-col">
      {/* ==================== DESKTOP VIEW (lg and up) ==================== */}
      <div className="hidden lg:flex flex-row min-h-screen flex-1 gap-gutter-lg p-gutter-lg" style={desktopBgStyle}>
        {/* Inner District Stations Selector Panel */}
        <section
          aria-label={lang === 'mn' ? 'Дүүргийн станцууд' : 'District stations'}
          className="w-64 shrink-0 bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-md self-start flex flex-col gap-gutter-sm"
        >
          <span className="px-gutter-xs font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider block">
            {lang === 'mn' ? 'Улаанбаатарын станцууд' : 'UB Stations'}
          </span>

          <div className="flex flex-col gap-gutter-xs" role="listbox" aria-label={lang === 'mn' ? 'Станцууд' : 'Stations'}>
            {liveStationsList.map((s) => {
              const isActive = s.key === selectedKey;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedKey(s.key);
                    const matchId =
                      s.key === 'bayanzurkh'
                        ? 'amgalan'
                        : s.key === 'songinokhairkhan'
                        ? 'bayankhoshuu'
                        : s.key;
                    const liveMatch = airData?.stations?.find(
                      (st) => st.id === matchId || st.uid === matchId
                    );
                    selectStationUid(String(liveMatch?.uid ?? liveMatch?.id ?? matchId));
                  }}
                  className={
                    isActive
                      ? 'w-full flex items-center justify-between p-gutter-sm rounded-xl bg-sky-500/20 dark:bg-[#38BDF8]/18 border border-sky-500/50 dark:border-[#38BDF8]/50 text-left transition-colors duration-150 cursor-pointer'
                      : 'w-full flex items-center justify-between p-gutter-sm rounded-xl bg-transparent hover:bg-white/20 dark:hover:bg-white/[0.06] border border-transparent text-left transition-colors duration-150 cursor-pointer'
                  }
                >
                  <div>
                    <span className="font-body text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface block">
                      {lang === 'mn' ? s.name_mn : s.name_en}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {s.time} • {lang === 'mn' ? s.status_mn : s.status_en}
                    </span>
                  </div>
                  <span className="font-headline text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {s.aqi}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Atmospheric Content */}
        <motion.main
          key={station.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="flex-1 p-gutter-md flex flex-col justify-between gap-gutter-xl"
        >
          {/* Top Hero Readout */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn'
                  ? `${station.name_mn.toUpperCase()} • ${station.time} ШИНЭЧИЛСЭН`
                  : `${station.name_en.toUpperCase()} • UPDATED ${station.time}`}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-[64px] leading-[68px] tracking-tight text-light-on-surface dark:text-dark-on-surface tabular-nums font-normal">
                {station.aqi}
              </h1>
              <p className="font-body text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? station.status_mn : station.status_en}
              </p>
              <p className="font-mono text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                PM2.5 {station.pm25} • {formatTemp(station.tempC, true)} •{' '}
                {lang === 'mn' ? `салхи ${station.windMs} м/с` : `wind ${station.windMs} m/s`}
              </p>
            </div>

            {/* Rainbow AQI Spectrum Bar */}
            <div className="max-w-md flex flex-col gap-gutter-xs pt-gutter-xs">
              <div className="relative h-1.5 rounded-full aqi-spectrum">
                <span
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-light-surface-container-lowest border-2 border-light-on-surface transition-all duration-200"
                  style={{ left: station.dotLeft }}
                />
              </div>
              <div className="flex justify-between font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                <span>0</span>
                <span>100</span>
                <span>200</span>
                <span>300+</span>
              </div>
            </div>
          </section>

          {/* AI Station Insight Card */}
          <AiInsightCard />

          {/* Bottom Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {/* Column 1 */}
            <div className="flex flex-col gap-gutter-md">
              <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                  {lang === 'mn' ? 'Өнөөдөр' : 'Today'}
                </span>
                <h2 className="font-body text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'mn' ? station.advice_mn : station.advice_en}
                </h2>
                <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn' ? station.adviceSub_mn : station.adviceSub_en}
                </p>
              </article>

              <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                  {lang === 'mn' ? 'Илүү аюултай' : 'At Higher Risk'}
                </span>
                <div className="flex flex-wrap gap-gutter-sm font-body text-[13px] text-light-on-surface dark:text-dark-on-surface">
                  <span>{lang === 'mn' ? 'Хүүхэд' : 'Children'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'mn' ? 'Ахмад настан' : 'Seniors'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'mn' ? 'Жирэмсэн эх' : 'Pregnant women'}</span>
                </div>
              </article>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-gutter-md">
              <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                  {lang === 'mn' ? 'Юу хийх вэ' : 'What to do'}
                </span>
                <ol className="flex flex-col gap-gutter-xs font-body text-[14px] text-light-on-surface dark:text-dark-on-surface">
                  <li>
                    <span className="font-mono text-[12px] text-light-on-surface-variant mr-gutter-xs">01</span>
                    {lang === 'mn' ? '30 минутаас удаан бүү бай' : 'Limit outdoor stay under 30 mins'}
                  </li>
                  <li>
                    <span className="font-mono text-[12px] text-light-on-surface-variant mr-gutter-xs">02</span>
                    {lang === 'mn' ? 'KN95 маск зүү' : 'Wear a KN95 mask'}
                  </li>
                  <li>
                    <span className="font-mono text-[12px] text-light-on-surface-variant mr-gutter-xs">03</span>
                    {lang === 'mn' ? 'Цонхоо хаа, 14:00-д салхил' : 'Keep windows shut, air out at 14:00'}
                  </li>
                </ol>
              </article>

              <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                  {lang === 'mn' ? 'Санал болгож буй бараа' : 'Recommended Gear'}
                </span>
                <div className="grid grid-cols-3 gap-gutter-xs">
                  <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl p-gutter-sm text-center flex flex-col items-center gap-1">
                    <ShieldAlert className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span className="font-body text-[12px] block">KN95</span>
                  </div>
                  <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl p-gutter-sm text-center flex flex-col items-center gap-1">
                    <AirVent className="w-4 h-4 text-precip-accent" aria-hidden="true" />
                    <span className="font-body text-[12px] block">HEPA</span>
                  </div>
                  <div className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl p-gutter-sm text-center flex flex-col items-center gap-1">
                    <Droplets className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                    <span className="font-body text-[12px] block">{lang === 'mn' ? 'Чийгшүүлэгч' : 'Humidifier'}</span>
                  </div>
                </div>
              </article>
            </div>

            {/* Column 3: Interactive Station Map */}
            <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn' ? 'Газрын зураг' : 'Station Map'}
              </span>
              <div className="relative flex-1 min-h-48 rounded-xl overflow-hidden border border-light-outline-variant/50">
                <RadarMapVisual
                  alt={lang === 'mn' ? 'Улаанбаатарын агаарын чанарын газрын зураг' : 'Ulaanbaatar air quality map'}
                  className="w-full h-full object-cover min-h-48 block"
                  layer="aqi"
                  stations={airData?.stations}
                  selectedStationUid={selectedStationUid}
                  onSelectStation={(uid) => {
                    selectStationUid(uid);
                    const keyMap: Record<string, AtmosphericStation['key']> = {
                      amgalan: 'bayanzurkh',
                      bayankhoshuu: 'songinokhairkhan',
                      sukhbaatar: 'sukhbaatar',
                      khanuul: 'khanuul',
                      zaisan: 'zaisan',
                    };
                    if (keyMap[uid]) setSelectedKey(keyMap[uid]);
                  }}
                  lang={lang}
                />
              </div>
            </article>
          </section>
        </motion.main>
      </div>

      {/* ==================== MOBILE VIEW (< lg) ==================== */}
      <div className="flex lg:hidden flex-col justify-between min-h-[calc(100vh-3.5rem)] flex-1 w-full rounded-2xl overflow-x-clip" style={mobileBgStyle}>
        {/* Top Metadata & Clean/Smoggy Quick Switcher */}
        <header className="px-4 sm:px-gutter-lg pt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] sm:text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider min-w-0 truncate">
            {lang === 'mn'
              ? `${mobileDisplayStation.name_mn.toUpperCase()} • ${mobileDisplayStation.time}`
              : `${mobileDisplayStation.name_en.toUpperCase()} • ${mobileDisplayStation.time}`}
          </span>
          <button
            type="button"
            onClick={() => setMobileCleanMode((v) => !v)}
            className="px-3 py-1.5 min-h-[36px] rounded-full bg-light-surface-container-lowest/55 dark:bg-dark-surface-container/65 border border-light-outline-variant/50 dark:border-dark-outline-variant font-body text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            {lang === 'mn' ? 'Цэвэр / Утаатай' : 'Clean / Smog'}
          </button>
        </header>

        {/* Tab 1: Өнөөдөр */}
        {mobileTab === 'today' && (
          <main className="flex-1 px-4 sm:px-gutter-lg py-5 sm:py-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm pt-2 sm:pt-gutter-md">
              <h1 className="font-headline text-[48px] sm:text-[64px] leading-none sm:leading-[68px] text-light-on-surface dark:text-dark-on-surface tabular-nums font-normal">
                {mobileDisplayStation.aqi}
              </h1>
              <p className="font-body text-[20px] sm:text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? mobileDisplayStation.status_mn : mobileDisplayStation.status_en}
              </p>
              <p className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                PM2.5 {mobileDisplayStation.pm25} • {formatTemp(mobileDisplayStation.tempC, true)} •{' '}
                {lang === 'mn' ? `салхи ${mobileDisplayStation.windMs} м/с` : `wind ${mobileDisplayStation.windMs} m/s`}
              </p>

              <div className="flex flex-col gap-gutter-xs pt-gutter-sm">
                <div className="relative h-1.5 rounded-full aqi-spectrum">
                  <span
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-light-surface-container-lowest border-2 border-light-on-surface"
                    style={{ left: mobileDisplayStation.dotLeft }}
                  />
                </div>
                <div className="flex justify-between font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span>0</span>
                  <span>100</span>
                  <span>200</span>
                  <span>300+</span>
                </div>
              </div>
            </div>

            <article className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn' ? 'Өнөөдөр' : 'Today'}
              </span>
              <h2 className="font-body text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? mobileDisplayStation.advice_mn : mobileDisplayStation.advice_en}
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'mn' ? mobileDisplayStation.adviceSub_mn : mobileDisplayStation.adviceSub_en}
              </p>
            </article>
          </main>
        )}

        {/* Tab 2: Газрын зураг */}
        {mobileTab === 'map' && (
          <main className="flex-1 px-4 sm:px-gutter-lg py-4 sm:py-gutter-md flex flex-col gap-gutter-md">
            <h2 className="font-headline text-[22px] font-semibold">
              {lang === 'mn' ? 'Газрын зураг' : 'Station Map'}
            </h2>
            <div className="relative rounded-2xl overflow-hidden border border-light-outline-variant/50 h-56">
              <RadarMapVisual
                alt={lang === 'mn' ? 'Станцуудын газрын зураг' : 'Stations map'}
                className="w-full h-56 object-cover block"
                layer="aqi"
                stations={airData?.stations}
                selectedStationUid={selectedStationUid}
                onSelectStation={selectStationUid}
                lang={lang}
              />
            </div>
            <AiInsightCard />
            <div className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-body text-[12px] text-light-on-surface-variant uppercase">
                {lang === 'mn' ? 'Хамгийн цэвэр' : 'Cleanest'}
              </span>
              <div className="flex justify-between font-body text-[14px]">
                <span>{lang === 'mn' ? 'Зайсан' : 'Zaisan'}</span>
                <span className="font-mono tabular-nums">{liveStationsList[4].aqi}</span>
              </div>
              <div className="flex justify-between font-body text-[14px]">
                <span>{lang === 'mn' ? 'Хан-Уул' : 'Khan-Uul'}</span>
                <span className="font-mono tabular-nums">{liveStationsList[3].aqi}</span>
              </div>
            </div>
          </main>
        )}

        {/* Tab 3: Зөвлөгөө */}
        {mobileTab === 'advice' && (
          <main className="flex-1 px-4 sm:px-gutter-lg py-4 sm:py-gutter-md flex flex-col gap-gutter-md">
            <AiInsightCard />
            <h2 className="font-headline text-[22px] font-semibold">
              {lang === 'mn' ? 'Юу хийх вэ?' : 'What to do?'}
            </h2>
            <ol className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md font-body text-[14px]">
              <li>01 • {lang === 'mn' ? 'Гадуур 30 минутаас удаан бүү бай' : 'Stay outdoors less than 30 mins'}</li>
              <li>02 • {lang === 'mn' ? 'KN95 маск зүү' : 'Wear a KN95 mask'}</li>
              <li>03 • {lang === 'mn' ? 'Цонхоо хаа, 14:00-д салхил' : 'Close windows, ventilate at 14:00'}</li>
            </ol>
            <div className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-md flex flex-col gap-gutter-sm">
              <span className="font-body text-[12px] text-light-on-surface-variant uppercase">
                {lang === 'mn' ? 'Илүү аюултай' : 'Higher Risk Groups'}
              </span>
              <div className="flex flex-wrap gap-gutter-sm font-body text-[13px]">
                <span>{lang === 'mn' ? 'Хүүхэд' : 'Children'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'mn' ? 'Ахмад настан' : 'Seniors'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'mn' ? 'Жирэмсэн эх' : 'Pregnant women'}</span>
              </div>
            </div>
          </main>
        )}

        {/* Tab 4: Бараа */}
        {mobileTab === 'products' && (
          <main className="flex-1 px-4 sm:px-gutter-lg py-4 sm:py-gutter-md flex flex-col gap-gutter-md">
            <h2 className="font-headline text-[22px] font-semibold">
              {lang === 'mn' ? 'Санал болгож буй бараа' : 'Recommended Gear'}
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              <div className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-md flex items-center gap-gutter-md">
                <ShieldAlert className="w-6 h-6 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <div>
                  <span className="font-body text-[16px] font-semibold block">
                    {lang === 'mn' ? 'KN95 маск' : 'KN95 Mask'}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant">
                    {lang === 'mn' ? '5 ширхэг • 12,000₮' : '5 pack • 12,000₮'}
                  </span>
                </div>
              </div>
              <div className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-md flex items-center gap-gutter-md">
                <AirVent className="w-6 h-6 text-precip-accent" aria-hidden="true" />
                <div>
                  <span className="font-body text-[16px] font-semibold block">
                    {lang === 'mn' ? 'HEPA шүүлтүүр' : 'HEPA Purifier'}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant">
                    {lang === 'mn' ? '1 ширхэг • 89,000₮' : '1 unit • 89,000₮'}
                  </span>
                </div>
              </div>
              <div className="bg-white/22 dark:bg-[#0D1524]/25 backdrop-blur-md border border-white/30 dark:border-white/[0.1] rounded-2xl p-gutter-md flex items-center gap-gutter-md">
                <Droplets className="w-6 h-6 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <div>
                  <span className="font-body text-[16px] font-semibold block">
                    {lang === 'mn' ? 'Чийгшүүлэгч' : 'Humidifier'}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant">
                    {lang === 'mn' ? 'Өрөөнд • 65,000₮' : 'Indoor • 65,000₮'}
                  </span>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* Transparent Bottom 4-Tab Bar */}
        <nav
          aria-label={lang === 'mn' ? 'Үндсэн цэс' : 'Bottom Navigation'}
          className="sticky bottom-0 z-20 bg-white/60 dark:bg-[#0D1524]/70 backdrop-blur-xl border-t border-white/35 dark:border-white/[0.12] px-2 py-2 grid grid-cols-4 gap-1 text-center rounded-b-2xl"
        >
          {(
            [
              { id: 'today' as const, mn: 'Өнөөдөр', en: 'Today' },
              { id: 'map' as const, mn: 'Зураг', en: 'Map' },
              { id: 'advice' as const, mn: 'Зөвлөгөө', en: 'Advice' },
              { id: 'products' as const, mn: 'Бараа', en: 'Gear' },
            ] as const
          ).map((t) => {
            const active = mobileTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMobileTab(t.id)}
                className={
                  active
                    ? 'min-h-[44px] px-1 rounded-xl bg-sky-500/20 dark:bg-[#38BDF8]/18 flex items-center justify-center font-body text-[12px] text-light-on-surface dark:text-dark-on-surface font-semibold cursor-pointer leading-tight'
                    : 'min-h-[44px] px-1 rounded-xl flex items-center justify-center font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer leading-tight'
                }
              >
                {lang === 'mn' ? t.mn : t.en}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
