'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  CloudSun,
  Languages,
  X,
  Search,
  Moon,
  Sun,
  Settings,
  Umbrella,
  Clock,
  CloudMoon,
  Cloud,
  CloudSnow,
  CloudRain,
  Wind,
  Thermometer,
  Radar,
  Play,
  Pause,
  Gauge,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { CITY_WEATHER, CityKey, RadarLayer } from '@/lib/tenger-data';
import { RadarMapVisual } from '@/components/RadarMapVisual';

const RADAR_TIMES = ['18:00', '18:45', '19:30', '20:30', '21:30', '23:00'];

function ForecastIcon({ type, className }: { type: 'moon' | 'cloud' | 'snow' | 'sun' | 'partly'; className?: string }) {
  if (type === 'moon') return <CloudMoon className={className} aria-hidden="true" />;
  if (type === 'snow') return <CloudSnow className={className} aria-hidden="true" />;
  if (type === 'sun') return <Sun className={className} aria-hidden="true" />;
  if (type === 'partly') return <CloudSun className={className} aria-hidden="true" />;
  return <Cloud className={className} aria-hidden="true" />;
}

export function WeatherRadarDashboard() {
  const {
    theme,
    toggleTheme,
    lang,
    setLang,
    toggleLang,
    unit,
    toggleUnit,
    formatTemp,
    viewMode,
    setViewMode,
    activeCity,
    setActiveCity,
    langPromptOpen,
    dismissLangPrompt,
    airData,
    weatherData,
  } = useTenger();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [radarLayer, setRadarLayer] = useState<RadarLayer>('precip');
  const [timelineIdx, setTimelineIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const baseCity = CITY_WEATHER[activeCity];
  const liveWeather = weatherData?.[activeCity];
  const city = liveWeather ? { ...baseCity, ...liveWeather } : baseCity;
  const liveAir = airData?.cities?.[activeCity];
  const displayAqi = liveAir?.aqi ?? city.aqi;
  const displayAqiLevel = liveAir ? (lang === 'mn' ? liveAir.level : liveAir.level_en) : lang === 'mn' ? city.aqiLevel_mn : city.aqiLevel_en;
  const displayPm25 = liveAir?.pm25 ?? city.pm25;
  const displayPm10 = liveAir?.pm10 ?? city.pm10;
  const displaySo2 = liveAir?.so2 ?? city.so2;
  const displayNo2 = liveAir?.no2 ?? city.no2;
  const displayCo = liveAir?.co ?? city.co;

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setTimelineIdx((prev) => (prev + 1) % RADAR_TIMES.length);
    }, 900);
    return () => clearInterval(id);
  }, [isPlaying]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('дархан') || q.includes('darkhan')) {
      setActiveCity('darkhan');
      setSearchFeedback(null);
    } else if (q.includes('эрдэнэт') || q.includes('erdenet')) {
      setActiveCity('erdenet');
      setSearchFeedback(null);
    } else if (q.includes('улаан') || q.includes('ulaan') || q.includes('ub')) {
      setActiveCity('ulaanbaatar');
      setSearchFeedback(null);
    } else {
      setSearchFeedback(
        lang === 'mn'
          ? 'Улаанбаатар, Дархан, Эрдэнэт хотуудаас сонгоно уу.'
          : 'Try searching Ulaanbaatar, Darkhan, or Erdenet.'
      );
    }
  };

  const layerDescriptions: Record<RadarLayer, { mn: string; en: string; legendMn: string; legendEn: string; min: string; max: string }> = {
    precip: {
      mn: 'Хур тунадас ба үүлний шилжилт — Баруун хойд чиглэл',
      en: 'Precipitation & cloud drift — Northwest flow',
      legendMn: 'Эрчим (мм/цаг):',
      legendEn: 'Intensity (mm/h):',
      min: '0.2',
      max: '12+',
    },
    aqi: {
      mn: 'Агаарын бохирдол ба PM2.5 тархалт — Хөндийн урсгал',
      en: 'Air pollution & PM2.5 plume — Valley dispersion',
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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Language Onboarding Prompt Bar (Desktop + Mobile) */}
      {langPromptOpen && (
        <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container px-gutter-md md:px-page-margin py-gutter-xs md:py-gutter-sm">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-body text-[12px] md:text-[14px] leading-5">
                Хэлээ сонгоно уу / Choose your language:
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setLang('mn');
                  dismissLangPrompt();
                }}
                className="px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-body text-[12px] font-medium cursor-pointer"
              >
                Монгол (MN)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  dismissLangPrompt();
                }}
                className="px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary border border-light-outline-variant font-body text-[12px] font-medium cursor-pointer"
              >
                English (EN)
              </button>
              <button
                type="button"
                onClick={dismissLangPrompt}
                aria-label={lang === 'mn' ? 'Хаах' : 'Close'}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-primary-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== DESKTOP VIEW (md and up) ==================== */}
      <div className="hidden md:flex flex-col flex-1">
        <header className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            {/* Brand & Quick City Switcher */}
            <div className="flex items-center gap-gutter-lg">
              <Link href="/" className="flex items-center gap-gutter-sm shrink-0">
                <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
                  <CloudSun className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-headline text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface block">
                    {lang === 'mn' ? 'Тэнгэр' : 'Tenger'}
                  </span>
                  <span className="font-body text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    {lang === 'mn' ? 'Цаг уурын хяналт' : 'Weather & Air Monitor'}
                  </span>
                </div>
              </Link>

              <nav aria-label={lang === 'mn' ? 'Хот сонгох' : 'Select city'} className="flex items-center gap-gutter-sm">
                {(['ulaanbaatar', 'darkhan', 'erdenet'] as CityKey[]).map((key) => {
                  const selected = activeCity === key;
                  const label = lang === 'mn' ? CITY_WEATHER[key].name_mn : CITY_WEATHER[key].name_en;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveCity(key)}
                      className={
                        selected
                          ? 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer'
                          : 'inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low font-body text-[14px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer'
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mode, Theme, Language & Search Controls */}
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {/* Simple / Full Mode Segmented Control */}
              <div
                className="inline-flex items-center p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                role="group"
                aria-label={lang === 'mn' ? 'Харагдацын горим' : 'Display Mode'}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('simple')}
                  className={
                    viewMode === 'simple'
                      ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium transition-colors duration-150 cursor-pointer'
                      : 'px-gutter-md py-gutter-xs rounded-full font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors duration-150 cursor-pointer'
                  }
                >
                  {lang === 'mn' ? 'Энгийн' : 'Simple'}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('full')}
                  className={
                    viewMode === 'full'
                      ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium transition-colors duration-150 cursor-pointer'
                      : 'px-gutter-md py-gutter-xs rounded-full font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors duration-150 cursor-pointer'
                  }
                >
                  {lang === 'mn' ? 'Бүтэн' : 'Full'}
                </button>
              </div>

              {/* Searchbar */}
              <form
                onSubmit={handleSearch}
                role="search"
                className="hidden xl:flex items-center bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-gutter-md py-gutter-xs w-52 focus-within:border-light-primary"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (searchFeedback) setSearchFeedback(null);
                  }}
                  aria-label={lang === 'mn' ? 'Хот хайх' : 'Search city'}
                  placeholder={lang === 'mn' ? 'Хот хайх...' : 'Search city...'}
                  className="w-full bg-transparent border-none focus:outline-none font-body text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant p-0"
                />
                <button
                  type="submit"
                  aria-label={lang === 'mn' ? 'Хайх' : 'Search'}
                  className="inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant pl-gutter-sm cursor-pointer"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {/* Unit Toggle */}
              <button
                type="button"
                onClick={toggleUnit}
                aria-label={lang === 'mn' ? 'Температурын нэгж солих' : 'Toggle temperature unit'}
                className="inline-flex items-center justify-center px-gutter-md h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-[14px] font-medium cursor-pointer"
              >
                °{unit}
              </button>

              {/* Language Quick Toggle */}
              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'mn' ? 'Хэл солих' : 'Toggle language'}
                className="inline-flex items-center justify-center px-gutter-md h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-[12px] font-medium cursor-pointer"
              >
                {lang.toUpperCase()}
              </button>

              {/* Navigation Tabs */}
              <nav aria-label={lang === 'mn' ? 'Дэлгэцүүд' : 'Screens'} className="hidden lg:flex items-center gap-gutter-xs">
                <Link
                  href="/"
                  aria-current="page"
                  className="px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium whitespace-nowrap"
                >
                  {lang === 'mn' ? 'Цаг агаар' : 'Weather'}
                </Link>
                <Link
                  href="/air-pollution"
                  className="px-gutter-md py-gutter-xs rounded-full bg-transparent hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 text-light-on-surface dark:text-dark-on-surface font-body text-[12px] font-medium whitespace-nowrap"
                >
                  {lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution'}
                </Link>
                <Link
                  href="/atmospheric"
                  className="px-gutter-md py-gutter-xs rounded-full bg-transparent hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 text-light-on-surface dark:text-dark-on-surface font-body text-[12px] font-medium whitespace-nowrap"
                >
                  {lang === 'mn' ? 'Станцууд' : 'Stations'}
                </Link>
                <Link
                  href="/portal"
                  className="px-gutter-md py-gutter-xs rounded-full bg-transparent hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 text-light-on-surface dark:text-dark-on-surface font-body text-[12px] font-medium whitespace-nowrap"
                >
                  {lang === 'mn' ? 'Веб сайт' : 'Web Portal'}
                </Link>
              </nav>

              {/* Dark / Light Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={lang === 'mn' ? 'Гэрэлтэй болон харанхуй горим' : 'Toggle theme'}
                title={lang === 'mn' ? 'Гэрэлтэй / Харанхуй горим' : 'Toggle theme'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {/* Settings Gear */}
              <Link
                href="/settings"
                aria-label={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
                title={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {searchFeedback && (
            <div className="max-w-7xl mx-auto px-page-margin pb-gutter-sm text-[12px] text-warning font-body">
              {searchFeedback}
            </div>
          )}
        </header>

        {/* Simple Mode View */}
        {viewMode === 'simple' ? (
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 max-w-3xl w-full mx-auto px-page-margin py-gutter-xl"
          >
            <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
              <header className="flex items-center justify-between gap-gutter-md">
                <div>
                  <span className="font-body text-[12px] font-medium text-light-primary dark:text-dark-primary uppercase tracking-wide">
                    {lang === 'mn' ? 'Энгийн горим • Шуурхай зөвлөмж' : 'Simple Mode • Quick Advice'}
                  </span>
                  <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {lang === 'mn' ? city.name_mn : city.name_en}
                  </h1>
                </div>
                <span className="font-headline text-[64px] leading-[68px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {formatTemp(city.tempC)}
                </span>
              </header>

              <div className="bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container rounded-2xl p-gutter-lg flex items-start gap-gutter-md">
                <Umbrella className="w-7 h-7 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-[16px] leading-6 font-semibold">
                    {lang === 'mn' ? 'Өнөөдрийн гол зөвлөмж' : "Today's Key Advice"}
                  </h2>
                  <p className="font-body text-[16px] leading-6">
                    {lang === 'mn'
                      ? 'Гадаа бороо, нойтон цас орох магадлалтай тул шүхэр авч явах нь чухал. Дулаан хувцаслаарай.'
                      : 'Chance of rain or wet snow outside — bringing an umbrella is essential. Dress warmly.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-md flex items-center justify-between">
                  <span className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution'}
                  </span>
                  <span className="font-mono text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {displayAqi} AQI • {displayAqiLevel}
                  </span>
                </div>
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-md flex items-center justify-between">
                  <span className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'mn' ? 'Салхи' : 'Wind'}
                  </span>
                  <span className="font-mono text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {city.windSpeed} {lang === 'mn' ? 'м/с' : 'm/s'}
                  </span>
                </div>
              </div>

              <footer className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewMode('full')}
                  className="px-gutter-lg py-gutter-sm rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] font-medium cursor-pointer"
                >
                  {lang === 'mn' ? 'Дэлгэрэнгүй мэдээлэл харах' : 'View Full Details'}
                </button>
              </footer>
            </article>
          </motion.main>
        ) : (
          /* Full Mode Dashboard Content */
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-lg"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              {/* Left Column: Current Weather, Hourly, 7-Day Forecast */}
              <section className="lg:col-span-4 flex flex-col gap-gutter-lg" aria-label={lang === 'mn' ? 'Үндсэн урьдчилсан мэдээ' : 'Primary forecast'}>
                {/* Current Conditions Card */}
                <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {lang === 'mn' ? city.name_mn : city.name_en}
                      </h1>
                      <p className="font-mono text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {city.coords}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-mono text-[12px] font-medium tabular-nums">{city.time}</span>
                    </span>
                  </header>

                  <div className="flex items-center justify-between gap-gutter-md py-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-headline text-[56px] leading-[60px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatTemp(city.tempC)}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-body text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {lang === 'mn' ? city.cond_mn : city.cond_en}
                        </span>
                        <span className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {lang === 'mn' ? 'Мэдрэгдэх: ' : 'Feels like: '}
                          {formatTemp(city.feelsC)}
                        </span>
                      </div>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-primary dark:text-dark-primary">
                      <CloudMoon className="w-8 h-8" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? 'Өдрийн дээд' : 'Day High'}
                      </span>
                      <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatTemp(city.highC, true)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? 'Шөнийн доод' : 'Night Low'}
                      </span>
                      <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatTemp(city.lowC, true)}
                      </span>
                    </div>
                  </div>
                </article>

                {/* Hourly Forecast Card */}
                <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between">
                    <h2 className="font-body text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? 'Цаг тутмын төлөв' : 'Hourly Forecast'}
                    </h2>
                    <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {lang === 'mn' ? 'Дараагийн 18 цаг' : 'Next 18 Hours'}
                    </span>
                  </header>

                  <div className="grid grid-cols-6 gap-gutter-xs text-center">
                    {city.hourly.map((slot, idx) => (
                      <div
                        key={slot.time_en}
                        className={
                          idx === 0
                            ? 'flex flex-col items-center gap-gutter-xs p-gutter-xs rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                            : 'flex flex-col items-center gap-gutter-xs p-gutter-xs rounded-xl'
                        }
                      >
                        <span className="font-mono text-[12px] font-medium tabular-nums">
                          {lang === 'mn' ? slot.time_mn : slot.time_en}
                        </span>
                        <ForecastIcon
                          type={slot.icon}
                          className={`w-4 h-4 ${
                            slot.icon === 'snow'
                              ? 'text-precip-accent'
                              : slot.icon === 'sun'
                              ? 'text-solar-accent'
                              : idx === 0
                              ? 'text-light-primary dark:text-dark-primary'
                              : 'text-light-secondary dark:text-dark-secondary'
                          }`}
                        />
                        <span className="font-mono text-[14px] font-medium tabular-nums">
                          {formatTemp(slot.tempC)}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>

                {/* 7-Day Outlook Card */}
                <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between">
                    <h2 className="font-body text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? '7 хоногийн мэдээ' : '7-Day Outlook'}
                    </h2>
                    <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {lang === 'mn' ? 'Доод / Дээд' : 'Low / High'}
                    </span>
                  </header>

                  <div className="flex flex-col gap-gutter-sm">
                    {city.weekly.map((day, idx) => (
                      <div
                        key={day.day_en}
                        className={`grid grid-cols-12 items-center gap-gutter-sm py-gutter-xs ${
                          idx > 0 ? 'border-t border-light-surface-container dark:border-dark-surface-container' : ''
                        }`}
                      >
                        <span className="col-span-4 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface">
                          {lang === 'mn' ? day.day_mn : day.day_en}
                        </span>
                        <div className="col-span-2 flex justify-center">
                          <ForecastIcon
                            type={day.icon}
                            className={`w-4 h-4 ${
                              day.icon === 'sun'
                                ? 'text-solar-accent'
                                : day.icon === 'snow'
                                ? 'text-precip-accent'
                                : 'text-light-secondary dark:text-dark-secondary'
                            }`}
                          />
                        </div>
                        <span className="col-span-2 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                          {formatTemp(day.lowC)}
                        </span>
                        <div className="col-span-2 h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              day.accent === 'precip' ? 'bg-precip-accent' : 'bg-light-primary dark:bg-dark-primary'
                            }`}
                            style={{ width: `${day.barPct}%` }}
                          />
                        </div>
                        <span className="col-span-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                          {formatTemp(day.highC)}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              </section>

              {/* Right Column: Interactive Weather Radar, Air Pollution & Metrics Grid */}
              <section className="lg:col-span-8 flex flex-col gap-gutter-lg" aria-label={lang === 'mn' ? 'Радар ба нарийвчилсан үзүүлэлт' : 'Radar & metrics'}>
                {/* Weather Radar Module */}
                <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div>
                      <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {lang === 'mn' ? 'Шууд цаг уурын радар' : 'Live Weather Radar'}
                      </h2>
                      <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? currentLayerInfo.mn : currentLayerInfo.en}
                      </p>
                    </div>

                    {/* Radar Layer Selector Chips */}
                    <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label={lang === 'mn' ? 'Радарын давхарга' : 'Radar layers'}>
                      {(
                        [
                          { id: 'precip' as const, mn: 'Хур тунадас', en: 'Precipitation', icon: CloudRain, iconClass: '' },
                          { id: 'aqi' as const, mn: 'Агаарын бохирдол', en: 'Air Pollution', icon: ShieldAlert, iconClass: 'text-warning' },
                          { id: 'wind' as const, mn: 'Салхи', en: 'Wind', icon: Wind, iconClass: 'text-light-primary dark:text-dark-primary' },
                          { id: 'temp' as const, mn: 'Температур', en: 'Temperature', icon: Thermometer, iconClass: 'text-solar-accent' },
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
                            className={
                              active
                                ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer'
                                : 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-[14px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer'
                            }
                          >
                            <Icon className={`w-4 h-4 ${active ? '' : layer.iconClass}`} aria-hidden="true" />
                            <span>{lang === 'mn' ? layer.mn : layer.en}</span>
                          </button>
                        );
                      })}
                    </div>
                  </header>

                  {/* Radar Map Viewport */}
                  <div className="relative rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant h-80">
                    <RadarMapVisual
                      alt={lang === 'mn' ? 'Улаанбаатар хотын цаг уурын радарын зураг' : 'Ulaanbaatar live weather radar map'}
                      className="w-full h-80 object-cover block"
                      layer={radarLayer}
                      timelineIndex={timelineIdx}
                    />

                    <div className="absolute top-gutter-md left-gutter-md bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/80 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-xl px-gutter-md py-gutter-xs flex items-center gap-gutter-xs">
                      <Radar className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                      <span className="font-body text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface">
                        {lang === 'mn' ? `${city.name_mn} станц • Шууд` : `${city.name_en} Station • Live`}
                      </span>
                    </div>

                    <div className="absolute bottom-gutter-md left-gutter-md bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/80 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-xl px-gutter-md py-gutter-xs flex items-center gap-gutter-sm">
                      <span className="font-body text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface">
                        {lang === 'mn' ? currentLayerInfo.legendMn : currentLayerInfo.legendEn}
                      </span>
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {currentLayerInfo.min}
                        </span>
                        <div className="w-24 h-2 rounded-full bg-light-secondary-container overflow-hidden flex">
                          <div className="w-1/3 h-full bg-light-secondary-container" />
                          <div className="w-1/3 h-full bg-precip-accent" />
                          <div className="w-1/3 h-full bg-light-primary" />
                        </div>
                        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {currentLayerInfo.max}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Radar Timeline Scrubber */}
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[14px] font-medium cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{isPlaying ? (lang === 'mn' ? 'Зогсоох' : 'Pause') : (lang === 'mn' ? 'Тоглуулах' : 'Play')}</span>
                    </button>
                    <div className="flex-1 flex items-center gap-gutter-md min-w-48">
                      <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        18:00
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={RADAR_TIMES.length - 1}
                        value={timelineIdx}
                        onChange={(e) => setTimelineIdx(Number(e.target.value))}
                        aria-label={lang === 'mn' ? 'Радарын цагийн шугам' : 'Radar timeline'}
                        className="w-full accent-light-primary cursor-pointer"
                      />
                      <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        23:00
                      </span>
                    </div>
                    <span className="font-mono text-[14px] font-medium text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-md py-gutter-xs rounded-xl tabular-nums">
                      {RADAR_TIMES[timelineIdx]}
                    </span>
                  </div>
                </article>

                {/* Air Pollution & Particulate Matter Breakdown Card */}
                <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-10 h-10 rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-center justify-center">
                        <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {lang === 'mn' ? 'Агаарын бохирдол ба чанар' : 'Air Pollution & Quality'}
                        </h2>
                        <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {lang === 'mn'
                            ? 'Эмзэг бүлгийн хүмүүс гадаа удаан байхаас зайлсхийх зөвлөмжтэй'
                            : 'Sensitive groups should limit prolonged outdoor activity'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {displayAqi} AQI
                      </span>
                      <span className="font-body text-[12px] font-medium px-gutter-md py-gutter-xs rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container">
                        {displayAqiLevel}
                      </span>
                    </div>
                  </header>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
                    {[
                      { label: 'PM2.5', value: displayPm25, unit: 'мкг/м³' },
                      { label: 'PM10', value: displayPm10, unit: 'мкг/м³' },
                      { label: 'SO₂', value: displaySo2, unit: 'ppb' },
                      { label: 'NO₂', value: displayNo2, unit: 'ppb' },
                      { label: 'CO', value: displayCo, unit: 'ppm' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-md flex flex-col gap-gutter-xs"
                      >
                        <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.label}
                        </span>
                        <span className="font-mono text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {item.value}
                        </span>
                        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Detailed Meteorological Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
                  <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wide">
                        {lang === 'mn' ? 'Салхи ба чиглэл' : 'Wind & Direction'}
                      </h3>
                      <Wind className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    </header>
                    <div className="flex flex-col gap-gutter-xs">
                      <p className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {city.windSpeed} {lang === 'mn' ? 'м/с' : 'm/s'}
                      </p>
                      <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn'
                          ? `${city.windDir_mn} • Хүчрэлт ${city.windGust} м/с`
                          : `${city.windDir_en} • Gusts ${city.windGust} m/s`}
                      </p>
                    </div>
                  </article>

                  <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wide">
                        {lang === 'mn' ? 'Агаарын даралт' : 'Air Pressure'}
                      </h3>
                      <Gauge className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    </header>
                    <div className="flex flex-col gap-gutter-xs">
                      <p className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {city.pressure} {lang === 'mn' ? 'гПа' : 'hPa'}
                      </p>
                      <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? city.pressureTrend_mn : city.pressureTrend_en}
                      </p>
                    </div>
                  </article>

                  <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg h-full flex flex-col justify-between gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wide">
                        {lang === 'mn' ? 'Чийгшил' : 'Humidity'}
                      </h3>
                      <Droplets className="w-4 h-4 text-precip-accent" aria-hidden="true" />
                    </header>
                    <div className="flex flex-col gap-gutter-xs">
                      <p className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {city.humidity}%
                      </p>
                      <p className="font-body text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? 'Шүүдэр тогтох цэг: ' : 'Dew point: '}
                        {formatTemp(city.dewPointC, true)}
                      </p>
                    </div>
                  </article>
                </div>
              </section>
            </div>
          </motion.main>
        )}
      </div>

      {/* ==================== MOBILE VIEW (< md) ==================== */}
      <div className="flex md:hidden flex-col flex-1 max-w-md w-full mx-auto">
        {/* Mobile App Bar */}
        <header className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <CloudSun className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <span className="font-headline text-[16px] leading-5 font-semibold text-light-on-surface dark:text-dark-on-surface block">
                {lang === 'mn' ? city.name_mn : city.name_en}
              </span>
              <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant block tabular-nums">
                {city.time} • 47.92°N
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'full' ? 'simple' : 'full')}
              className="px-gutter-sm h-9 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] font-medium cursor-pointer"
            >
              {viewMode === 'full' ? 'Full' : 'Simple'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={lang === 'mn' ? 'Горим солих' : 'Toggle theme'}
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
        </header>

        {/* Mobile Transparent Tab Bar */}
        <nav
          aria-label={lang === 'mn' ? 'Гар утасны цэс' : 'Mobile Navigation'}
          className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs grid grid-cols-3 gap-gutter-xs"
        >
          <Link
            href="/"
            aria-current="page"
            className="text-center py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium"
          >
            {lang === 'mn' ? 'Цаг агаар' : 'Weather'}
          </Link>
          <Link
            href="/air-pollution"
            className="text-center py-gutter-xs rounded-full bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium"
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

        {viewMode === 'simple' ? (
          <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
            <section className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-body text-[12px] font-medium text-light-primary dark:text-dark-primary">
                  {lang === 'mn' ? 'Энгийн горим' : 'Simple Mode'}
                </span>
                <span className="font-headline text-[32px] leading-9 font-bold tabular-nums">
                  {formatTemp(city.tempC, true)}
                </span>
              </div>
              <div className="bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container rounded-xl p-gutter-md flex items-start gap-gutter-sm">
                <Umbrella className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="font-body text-[14px] leading-5">
                  {lang === 'mn'
                    ? 'Гадаа бороо орох магадлалтай тул шүхэр авч явах нь чухал.'
                    : 'Chance of rain outside — bringing an umbrella is essential.'}
                </p>
              </div>
            </section>
          </main>
        ) : (
          <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
            {/* Current Weather Hero Card */}
            <section
              className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container rounded-2xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
              aria-label={lang === 'mn' ? 'Одоогийн цаг агаар' : 'Current weather'}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-body text-[12px] font-medium text-light-on-primary-container uppercase tracking-wide block">
                    {lang === 'mn' ? 'Одоогийн нөхцөл' : 'Current Conditions'}
                  </span>
                  <h1 className="font-headline text-[32px] leading-9 font-bold tabular-nums">
                    {formatTemp(city.tempC, true)}
                  </h1>
                </div>
                <div className="flex flex-col items-end gap-gutter-xs">
                  <CloudMoon className="w-8 h-8" aria-hidden="true" />
                  <span className="font-body text-[14px] text-light-on-primary-container">
                    {lang === 'mn' ? city.cond_mn : city.cond_en} • {formatTemp(city.feelsC)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-sm border-t border-light-primary-container">
                <div>
                  <span className="font-body text-[12px] text-light-on-primary-container block">
                    {lang === 'mn' ? 'Дээд / Доод' : 'High / Low'}
                  </span>
                  <span className="font-mono text-[12px] tabular-nums">
                    {formatTemp(city.highC)} / {formatTemp(city.lowC)}
                  </span>
                </div>
                <div>
                  <span className="font-body text-[12px] text-light-on-primary-container block">
                    {lang === 'mn' ? 'Салхи' : 'Wind'}
                  </span>
                  <span className="font-mono text-[12px] tabular-nums">
                    {city.windSpeed} {lang === 'mn' ? 'м/с' : 'm/s'}
                  </span>
                </div>
                <div>
                  <span className="font-body text-[12px] text-light-on-primary-container block">AQI</span>
                  <span className="font-mono text-[12px] tabular-nums">
                    {displayAqi} • {displayAqiLevel}
                  </span>
                </div>
              </div>
            </section>

            {/* Air Quality & Pollution Card */}
            <section
              className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md flex flex-col gap-gutter-md shadow-sm"
              aria-label={lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution'}
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <ShieldAlert className="w-5 h-5 text-warning" aria-hidden="true" />
                  <div>
                    <h2 className="font-body text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution'}
                    </h2>
                    <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {lang === 'mn' ? 'Эмзэг бүлгийн хүмүүст анхаарах' : 'Caution for sensitive groups'}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[14px] font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container tabular-nums">
                  {displayAqi} AQI
                </span>
              </header>

              <div className="grid grid-cols-3 gap-gutter-xs">
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">PM2.5</span>
                  <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {displayPm25}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">мкг/м³</span>
                </div>
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">PM10</span>
                  <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {displayPm10}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">мкг/м³</span>
                </div>
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-xl p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">SO₂ / NO₂</span>
                  <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {displaySo2} / {displayNo2}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">ppb</span>
                </div>
              </div>
            </section>

            {/* Mobile Weather Radar Card */}
            <section
              className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-md flex flex-col gap-gutter-sm shadow-sm"
              aria-label={lang === 'mn' ? 'Шууд радар' : 'Live Radar'}
            >
              <header className="flex items-center justify-between">
                <h2 className="font-body text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'mn' ? 'Шууд радар' : 'Live Radar'}
                </h2>
                <span className="font-body text-[12px] font-medium text-light-primary dark:text-dark-primary">
                  {lang === 'mn' ? 'Агаарын бохирдол' : 'Air Quality'}
                </span>
              </header>

              <div className="relative rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant h-44">
                <RadarMapVisual
                  alt={lang === 'mn' ? 'Улаанбаатар хотын цаг уурын радарын зураг' : 'Ulaanbaatar radar map'}
                  className="w-full h-44 object-cover block"
                />
                <div className="absolute bottom-gutter-sm left-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/80 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-xl px-gutter-sm py-gutter-xs">
                  <span className="font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {city.time} • {lang === 'mn' ? 'Шууд' : 'Live'}
                  </span>
                </div>
              </div>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
