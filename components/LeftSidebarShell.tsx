'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Building2,
  CloudRain,
  CloudSun,
  LocateFixed,
  Map as MapIcon,
  Menu,
  MessageSquareText,
  Moon,
  Search,
  Settings,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { getConditionLabel } from '@/lib/weather-scene';
import {
  AIMAGS,
  AimagId,
  getAimagById,
  getSoumById,
  getSoumsByAimag,
  searchMongoliaLocations,
} from '@/lib/mongolia-locations';

export function LeftSidebarShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    theme,
    setTheme,
    lang,
    setLang,
    toggleLang,
    unit,
    toggleUnit,
    formatTemp,
    activeAimagId,
    activeLocationId,
    selectAimag,
    selectLocation,
    locationDetail,
    aimagWeatherData,
    airData,
    langPromptOpen,
    dismissLangPrompt,
    liveWeatherBg,
    toggleLiveWeatherBg,
    weatherScene,
    mapsQuotaExceeded,
    gpsActive,
    gpsLocating,
    locateUser,
  } = useTenger();

  const [aimagDrawerOpen, setAimagDrawerOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const navItems = [
    {
      id: 'weather',
      href: '/',
      labelMn: 'Цаг агаар',
      labelEn: 'Weather',
      icon: CloudSun,
    },
    {
      id: 'aimag',
      href: '#aimags',
      labelMn: 'Аймаг, сум',
      labelEn: 'Aimags',
      icon: Building2,
    },
    {
      id: 'map',
      href: '/#radar-panel',
      labelMn: 'Зураг',
      labelEn: 'Radar',
      icon: MapIcon,
    },
    {
      id: 'air',
      href: '/air-pollution',
      labelMn: 'Утаа',
      labelEn: 'Air',
      icon: Wind,
    },
    {
      id: 'advisor',
      href: '/atmospheric',
      labelMn: 'Зөвлөгч',
      labelEn: 'Advisor',
      icon: MessageSquareText,
    },
    {
      id: 'stats',
      href: '/portal',
      labelMn: 'Статистик',
      labelEn: 'Stats',
      icon: BarChart3,
    },
    {
      id: 'settings',
      href: '/settings',
      labelMn: 'Тохиргоо',
      labelEn: 'Settings',
      icon: Settings,
    },
  ];

  const currentAimag = getAimagById(activeAimagId);
  const currentSoum = getSoumById(activeLocationId);
  const soumsInAimag = useMemo(() => getSoumsByAimag(activeAimagId), [activeAimagId]);

  const searchResults = useMemo(
    () => (sidebarSearch.trim().length > 0 ? searchMongoliaLocations(sidebarSearch, 14) : []),
    [sidebarSearch]
  );

  useEffect(() => {
    if (!aimagDrawerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setAimagDrawerOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAimagDrawerOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [aimagDrawerOpen]);

  const navigateAfterPick = () => {
    setMobileOpen(false);
    setAimagDrawerOpen(false);
    if (pathname !== '/' && pathname !== '/air-pollution' && pathname !== '/portal') {
      router.push('/');
    }
  };

  const handleChooseLocation = (soumId: string) => {
    selectLocation(soumId);
    setSidebarSearch('');
    navigateAfterPick();
  };

  const handleChooseAimag = (aimagId: AimagId) => {
    selectAimag(aimagId);
    setSidebarSearch('');
  };

  const activeTemp =
    locationDetail &&
    ((gpsActive && locationDetail.isGps) || locationDetail.locationId === activeLocationId)
      ? locationDetail.weather.tempC
      : aimagWeatherData?.[activeAimagId]?.tempC ?? -24;

  const baseLocationLabel = currentSoum
    ? lang === 'mn'
      ? `${currentAimag.name_mn} · ${currentSoum.name_mn}`
      : `${currentAimag.name_en} · ${currentSoum.name_en}`
    : lang === 'mn'
    ? currentAimag.name_mn
    : currentAimag.name_en;
  const activeLocationLabel = gpsActive
    ? lang === 'mn'
      ? `Таны байршил · ${currentSoum?.name_mn ?? currentAimag.name_mn}`
      : `Your Location · ${currentSoum?.name_en ?? currentAimag.name_en}`
    : baseLocationLabel;

  const activeRouteTitle =
    pathname === '/settings'
      ? lang === 'mn'
        ? 'Тохиргоо'
        : 'Settings'
      : pathname === '/air-pollution'
      ? lang === 'mn'
        ? 'Агаарын бохирдол'
        : 'Air Pollution'
      : pathname === '/atmospheric'
      ? lang === 'mn'
        ? 'Зөвлөгч ба станцууд'
        : 'Advisor & Stations'
      : pathname === '/portal'
      ? lang === 'mn'
        ? 'Статистик'
        : 'Statistics'
      : lang === 'mn'
      ? 'Тэнгэр'
      : 'Tenger';

  const handleNavClick = (item: (typeof navItems)[number]) => {
    if (item.id === 'aimag') {
      setAimagDrawerOpen((prev) => !prev);
      return;
    }
    setAimagDrawerOpen(false);
    if (item.id === 'map') {
      if (pathname === '/') {
        const el = document.getElementById('radar-panel');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        router.push('/#radar-panel');
      }
      return;
    }
    router.push(item.href);
  };

  return (
    <div className="min-h-screen w-full max-w-[1460px] mx-auto md:px-4 md:py-4 flex flex-col md:flex-row md:gap-4 overflow-x-clip">
      {/* ==================== DESKTOP SLIM ICON RAIL (md and up) ==================== */}
      <div className="hidden md:block relative shrink-0 z-30" ref={drawerRef}>
        <aside
          aria-label={lang === 'mn' ? 'Үндсэн цэс' : 'Primary navigation rail'}
          className="sticky top-4 h-[calc(100vh-2rem)] w-[84px] rounded-2xl bg-white/30 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] py-3.5 px-2 flex flex-col items-center justify-between gap-3 shadow-lg shadow-black/5 dark:shadow-black/25"
        >
          {/* Top Brand + Vertical Icon-Over-Label Nav */}
          <div className="w-full flex flex-col items-center gap-3 min-h-0 overflow-y-auto no-scrollbar">
            <Link
              href="/"
              onClick={() => setAimagDrawerOpen(false)}
              className="flex flex-col items-center gap-1 group pb-2 border-b border-light-outline-variant/40 dark:border-white/[0.08] w-full"
            >
              <div className="w-9 h-9 rounded-full bg-light-primary/15 dark:bg-white/[0.08] backdrop-blur-sm border border-light-primary/25 dark:border-white/[0.14] text-light-primary dark:text-[#38BDF8] flex items-center justify-center transition-colors group-hover:border-[#38BDF8]/60">
                <CloudSun className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="font-headline text-[11px] font-semibold text-light-on-surface dark:text-slate-200 tracking-tight">
                {lang === 'mn' ? 'Тэнгэр' : 'Tenger'}
              </span>
            </Link>

            <nav aria-label={lang === 'mn' ? 'Дэлгэцийн цэс' : 'Sections'} className="w-full flex flex-col items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.id === 'aimag'
                    ? aimagDrawerOpen
                    : item.id === 'map'
                    ? false
                    : pathname === item.href;
                const label = lang === 'mn' ? item.labelMn : item.labelEn;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    aria-current={isActive && item.id !== 'aimag' ? 'page' : undefined}
                    aria-expanded={item.id === 'aimag' ? aimagDrawerOpen : undefined}
                    className={`w-full flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/20 dark:bg-[#38BDF8]/20 backdrop-blur-sm text-light-primary dark:text-[#38BDF8] border border-sky-500/35 dark:border-[#38BDF8]/40'
                        : 'text-light-on-surface-variant dark:text-slate-300/85 hover:bg-white/25 dark:hover:bg-white/[0.07] hover:text-light-on-surface dark:hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-body text-[10px] leading-3 font-medium text-center truncate w-full">
                      {label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Controls: Install PWA, Theme, Live Weather Bg, Language, °C / °F Pill */}
          <div className="w-full flex flex-col items-center gap-2 pt-2 border-t border-light-outline-variant/40 dark:border-white/[0.06]">
            <PWAInstallButton variant="sidebar-rail" />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={lang === 'mn' ? 'Гэрэлтэй / Шөнийн горим' : 'Toggle theme'}
                title={theme === 'dark' ? (lang === 'mn' ? 'Өдрийн горим' : 'Light Mode') : (lang === 'mn' ? 'Шөнийн горим' : 'Night Mode')}
                className="w-8 h-8 rounded-full bg-white/25 dark:bg-white/[0.07] border border-white/40 dark:border-white/[0.12] flex items-center justify-center text-light-on-surface dark:text-slate-200 hover:border-[#38BDF8]/50 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={toggleLiveWeatherBg}
                aria-pressed={liveWeatherBg}
                aria-label={lang === 'mn' ? 'Цаг агаарын амьд дэвсгэр' : 'Live weather background'}
                title={
                  liveWeatherBg
                    ? `${weatherScene.timeLabel} · ${getConditionLabel(weatherScene.condition, lang)}`
                    : lang === 'mn'
                    ? 'Цаг агаарын амьд дэвсгэр асаах'
                    : 'Enable live weather background'
                }
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  liveWeatherBg
                    ? 'bg-[#38BDF8]/90 text-[#062134] border-transparent'
                    : 'bg-white/25 dark:bg-white/[0.07] border-white/40 dark:border-white/[0.12] text-light-on-surface-variant dark:text-slate-300 hover:text-slate-100'
                }`}
              >
                <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'mn' ? 'Хэл солих' : 'Switch language'}
              className="px-2 py-0.5 rounded-md font-mono text-[10px] font-medium text-light-on-surface-variant dark:text-slate-400 hover:text-light-on-surface dark:hover:text-slate-200 cursor-pointer"
            >
              {lang === 'mn' ? 'MN' : 'EN'}
            </button>

            <div
              role="group"
              aria-label={lang === 'mn' ? 'Температурын нэгж' : 'Temperature unit'}
              className="flex flex-col items-center p-1 rounded-full bg-white/20 dark:bg-white/[0.06] border border-white/35 dark:border-white/[0.12] gap-1"
            >
              <button
                type="button"
                onClick={() => unit !== 'C' && toggleUnit()}
                className={`w-8 h-8 rounded-full font-mono text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                  unit === 'C'
                    ? 'bg-light-primary dark:bg-[#38BDF8] text-white dark:text-[#062134]'
                    : 'text-light-on-surface-variant dark:text-slate-400 hover:text-light-on-surface dark:hover:text-slate-200'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => unit !== 'F' && toggleUnit()}
                className={`w-8 h-8 rounded-full font-mono text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                  unit === 'F'
                    ? 'bg-light-primary dark:bg-[#38BDF8] text-white dark:text-[#062134]'
                    : 'text-light-on-surface-variant dark:text-slate-400 hover:text-light-on-surface dark:hover:text-slate-200'
                }`}
              >
                °F
              </button>
            </div>
          </div>
        </aside>

        {/* Floating Aimag & Soum Picker Popover beside Slim Rail */}
        <AnimatePresence>
          {aimagDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              role="dialog"
              aria-label={lang === 'mn' ? 'Аймаг, сум сонгогч' : 'Aimag & Soum selector'}
              className="fixed left-[104px] top-4 w-[360px] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl bg-white/70 dark:bg-[#0E1626]/65 backdrop-blur-xl border border-white/50 dark:border-white/[0.14] shadow-2xl p-4 z-50 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-[15px] font-semibold text-light-on-surface dark:text-slate-100">
                    {lang === 'mn' ? '21 аймаг · 330+ сум' : '21 Aimags · 330+ Soums'}
                  </h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
                    {activeLocationLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAimagDrawerOpen(false)}
                  aria-label={lang === 'mn' ? 'Хаах' : 'Close'}
                  className="w-8 h-8 rounded-lg bg-light-surface-container dark:bg-white/[0.05] flex items-center justify-center text-light-on-surface-variant dark:text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchResults.length > 0) {
                    handleChooseLocation(searchResults[0].soum.id);
                  }
                }}
                role="search"
                className="flex items-center gap-2 bg-white/40 dark:bg-white/[0.06] border border-white/40 dark:border-white/[0.1] rounded-xl px-3 py-2 focus-within:border-[#38BDF8]"
              >
                <Search className="w-4 h-4 text-light-on-surface-variant dark:text-slate-400 shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  placeholder={lang === 'mn' ? 'Аймаг, сум хайх (жишээ: Хэнтий Дадал)...' : 'Search aimag or soum...'}
                  className="w-full bg-transparent border-none focus:outline-none font-body text-[13px] text-light-on-surface dark:text-slate-100 placeholder:text-light-on-surface-variant dark:placeholder:text-slate-500 p-0"
                />
              </form>

              {sidebarSearch.trim().length > 0 && searchResults.length === 0 && (
                <p className="font-body text-[12px] text-amber-500 px-1">
                  {lang === 'mn'
                    ? 'Тохирох аймаг, сум олдсонгүй.'
                    : 'No matching aimag or soum found.'}
                </p>
              )}

              {searchResults.length > 0 && (
                <div className="max-h-48 overflow-y-auto rounded-xl bg-light-surface-container-low dark:bg-[#0E1420] border border-light-outline-variant dark:border-white/[0.08] p-1 flex flex-col gap-0.5">
                  {searchResults.map(({ soum, aimag }) => {
                    const aTemp = aimagWeatherData?.[aimag.id]?.tempC;
                    return (
                      <button
                        key={soum.id}
                        type="button"
                        onClick={() => handleChooseLocation(soum.id)}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-light-surface-container dark:hover:bg-white/[0.06] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-body text-[13px] font-semibold text-light-on-surface dark:text-slate-100 block truncate">
                            {lang === 'mn' ? soum.name_mn : soum.name_en}
                          </span>
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400 block truncate">
                            {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                          </span>
                        </div>
                        {typeof aTemp === 'number' && (
                          <span className="font-mono text-[12px] tabular-nums text-light-primary dark:text-[#38BDF8] shrink-0">
                            {formatTemp(aTemp, true)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'ub-sukhbaatar', aimag: 'ulaanbaatar' as AimagId, mn: 'Улаанбаатар', en: 'Ulaanbaatar' },
                    { id: 'dar-darkhan', aimag: 'darkhan-uul' as AimagId, mn: 'Дархан', en: 'Darkhan' },
                    { id: 'ork-bayan-ondor', aimag: 'orkhon' as AimagId, mn: 'Эрдэнэт', en: 'Erdenet' },
                  ] as const
                ).map((fav) => {
                  const selected = activeLocationId === fav.id;
                  const t = aimagWeatherData?.[fav.aimag]?.tempC;
                  return (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => handleChooseLocation(fav.id)}
                      className={`px-2 py-2 rounded-xl font-body text-[12px] font-medium truncate border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8]/50 text-light-primary dark:text-[#38BDF8]'
                          : 'bg-white/25 dark:bg-white/[0.05] border-white/35 dark:border-white/[0.08] text-light-on-surface-variant dark:text-slate-200'
                      }`}
                    >
                      {lang === 'mn' ? fav.mn : fav.en}
                      {typeof t === 'number' ? ` ${formatTemp(t)}` : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-body text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? 'Аймаг / Нийслэл' : 'Aimag / Capital'}
                </label>
                <select
                  value={activeAimagId}
                  onChange={(e) => handleChooseAimag(e.target.value as AimagId)}
                  className="w-full rounded-xl bg-white/40 dark:bg-[#0E1626]/70 border border-white/40 dark:border-white/[0.1] px-3 py-2 font-body text-[13px] text-light-on-surface dark:text-slate-100 cursor-pointer"
                >
                  {AIMAGS.map((aimag) => {
                    const t = aimagWeatherData?.[aimag.id]?.tempC;
                    const aqi = airData?.aimags?.[aimag.id]?.aqi;
                    return (
                      <option key={aimag.id} value={aimag.id}>
                        {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                        {typeof t === 'number' ? ` (${formatTemp(t)}${typeof aqi === 'number' && aqi > 0 ? ` · ${aqi} AQI` : ''})` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-body text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                  {lang === 'mn' ? `${currentAimag.name_mn} — Сум / Дүүрэг` : `${currentAimag.name_en} — Soums`}
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                  {soumsInAimag.map((soum) => {
                    const selected = soum.id === activeLocationId;
                    return (
                      <button
                        key={soum.id}
                        type="button"
                        onClick={() => handleChooseLocation(soum.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-body text-[12px] font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#38BDF8] text-[#062134] border-transparent font-semibold'
                            : 'bg-white/25 dark:bg-white/[0.05] border-white/35 dark:border-white/[0.08] text-light-on-surface dark:text-slate-200 hover:border-[#38BDF8]/40'
                        }`}
                      >
                        {lang === 'mn' ? soum.name_mn : soum.name_en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== MOBILE TOP BAR (< md) ==================== */}
      <header className="flex md:hidden items-center justify-between gap-2 sticky top-0 z-30 h-14 px-2.5 sm:px-3 bg-white/35 dark:bg-[#0D1524]/45 backdrop-blur-md border-b border-white/35 dark:border-white/[0.12]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={lang === 'mn' ? 'Цэс нээх' : 'Open navigation menu'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-light-primary dark:bg-[#182942] text-white dark:text-[#38BDF8] border border-transparent dark:border-[#38BDF8]/30 shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <span className="font-headline text-[15px] leading-5 font-semibold text-light-on-surface dark:text-slate-100 block truncate">
              {activeRouteTitle}
            </span>
            <span className="font-mono text-[11px] leading-4 text-light-on-surface-variant dark:text-slate-400 block truncate tabular-nums">
              {activeLocationLabel} · {formatTemp(activeTemp, true)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton variant="mobile-header" />
          <button
            type="button"
            disabled={gpsLocating}
            onClick={locateUser}
            aria-label={lang === 'mn' ? 'Миний байршил' : 'My Location'}
            className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border cursor-pointer disabled:opacity-50 transition-colors ${
              gpsActive
                ? 'bg-sky-500/25 dark:bg-[#38BDF8]/25 border-sky-500/60 dark:border-[#38BDF8]/60 text-light-primary dark:text-[#38BDF8]'
                : 'bg-white/25 dark:bg-white/[0.08] border-white/35 dark:border-white/[0.12] text-light-on-surface dark:text-slate-200'
            }`}
          >
            <LocateFixed className={`w-4 h-4 ${gpsLocating ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* ==================== MOBILE SLIDE-OVER DRAWER (< md) ==================== */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              aria-label={lang === 'mn' ? 'Гар утасны цэс' : 'Mobile navigation'}
              className="relative w-72 max-w-[85vw] h-full bg-white/70 dark:bg-[#0D1524]/70 backdrop-blur-xl border-r border-white/40 dark:border-white/[0.12] p-4 shadow-2xl z-10 flex flex-col justify-between gap-4 overflow-y-auto"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant/50 dark:border-white/[0.06]">
                  <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-light-primary/15 dark:bg-[#182942] text-light-primary dark:text-[#38BDF8] flex items-center justify-center">
                      <CloudSun className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="font-headline text-[15px] font-semibold block">
                        {lang === 'mn' ? 'Тэнгэр' : 'Tenger'}
                      </span>
                      <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                        {lang === 'mn' ? '21 аймаг · 330+ сум' : '21 Aimags · 330+ Soums'}
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label={lang === 'mn' ? 'Хаах' : 'Close'}
                    className="w-10 h-10 rounded-xl bg-light-surface-container dark:bg-white/[0.06] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1">
                  {navItems
                    .filter((item) => item.id !== 'aimag')
                    .map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            handleNavClick(item);
                          }}
                          className={`flex items-center gap-3 px-3 min-h-[44px] rounded-xl font-body text-[14px] font-medium cursor-pointer ${
                            isActive
                              ? 'bg-light-primary/15 dark:bg-[#182942] text-light-primary dark:text-[#38BDF8]'
                              : 'text-light-on-surface dark:text-slate-200 hover:bg-light-surface-container dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{lang === 'mn' ? item.labelMn : item.labelEn}</span>
                        </button>
                      );
                    })}
                </nav>

                <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant/50 dark:border-white/[0.06]">
                  <span className="font-body text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                    {lang === 'mn' ? 'Аймаг · Сум' : 'Aimag · Soum'}
                  </span>
                  <select
                    value={activeAimagId}
                    onChange={(e) => handleChooseAimag(e.target.value as AimagId)}
                    className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-[#0E1420] border border-light-outline-variant dark:border-white/[0.08] px-3 py-2 font-body text-[13px]"
                  >
                    {AIMAGS.map((aimag) => (
                      <option key={aimag.id} value={aimag.id}>
                        {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={activeLocationId}
                    onChange={(e) => handleChooseLocation(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-[#0E1420] border border-light-outline-variant dark:border-white/[0.08] px-3 py-2 font-body text-[13px]"
                  >
                    {soumsInAimag.map((soum) => (
                      <option key={soum.id} value={soum.id}>
                        {lang === 'mn' ? soum.name_mn : soum.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-light-outline-variant/50 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-xl bg-light-surface-container dark:bg-[#1A2332] border border-light-outline-variant dark:border-white/[0.08] font-body text-[12px] font-medium cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 shrink-0" aria-hidden="true" /> : <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  <span>{theme === 'dark' ? (lang === 'mn' ? 'Өдөр' : 'Light') : (lang === 'mn' ? 'Шөнө' : 'Dark')}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleLiveWeatherBg}
                  aria-pressed={liveWeatherBg}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 rounded-xl border font-body text-[12px] font-medium cursor-pointer transition-colors ${
                    liveWeatherBg
                      ? 'bg-[#38BDF8] text-[#062134] border-transparent font-semibold'
                      : 'bg-light-surface-container dark:bg-[#1A2332] border-light-outline-variant dark:border-white/[0.08]'
                  }`}
                >
                  <CloudRain className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'mn' ? 'Амьд арын зураг' : 'Live BG'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="min-h-[44px] rounded-xl bg-light-surface-container dark:bg-[#1A2332] border border-light-outline-variant dark:border-white/[0.08] font-mono text-[12px] font-medium cursor-pointer"
                >
                  {lang === 'mn' ? 'MN / EN' : 'EN / MN'}
                </button>
                <button
                  type="button"
                  onClick={toggleUnit}
                  className="min-h-[44px] rounded-xl bg-light-surface-container dark:bg-[#1A2332] border border-light-outline-variant dark:border-white/[0.08] font-mono text-[12px] font-semibold text-light-primary dark:text-[#38BDF8] cursor-pointer"
                >
                  °{unit}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== MAIN CONTENT VIEWPORT ==================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {mapsQuotaExceeded && (
          <div className="bg-amber-950/90 border-b border-amber-700/60 text-amber-100 px-4 py-2 text-xs text-center rounded-xl mb-2">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-200"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        {langPromptOpen && (
          <div className="bg-white/35 dark:bg-[#0D1524]/45 backdrop-blur-md border border-white/40 dark:border-white/[0.12] text-light-on-surface dark:text-slate-100 rounded-xl px-4 py-2 mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-[12px]">
              Хэлээ сонгоно уу / Choose your language:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLang('mn');
                  dismissLangPrompt();
                }}
                className="px-3 py-1 rounded-lg bg-[#38BDF8] text-[#062134] font-body text-[12px] font-semibold cursor-pointer"
              >
                Монгол (MN)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  dismissLangPrompt();
                }}
                className="px-3 py-1 rounded-lg bg-white/[0.08] text-slate-200 font-body text-[12px] font-medium cursor-pointer"
              >
                English (EN)
              </button>
              <button
                type="button"
                onClick={dismissLangPrompt}
                aria-label="Close"
                className="p-1 text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        <div
          className={`flex-1 min-w-0 ${
            pathname !== '/atmospheric'
              ? 'pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0'
              : ''
          }`}
        >
          {children}
        </div>
      </div>

      {/* ==================== MOBILE BOTTOM 4-TAB BAR (< md) ==================== */}
      {pathname !== '/atmospheric' && (
        <nav
          aria-label={lang === 'mn' ? 'Доод үндсэн цэс' : 'Mobile bottom navigation'}
          className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white/75 dark:bg-[#0D1524]/85 backdrop-blur-xl border-t border-white/45 dark:border-white/[0.12] px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1"
        >
          {(
            [
              { href: '/', mn: 'Цаг агаар', en: 'Weather', icon: CloudSun },
              { href: '/air-pollution', mn: 'Агаар', en: 'Air', icon: Wind },
              { href: '/atmospheric', mn: 'Зөвлөгч', en: 'Advisor', icon: MessageSquareText },
              { href: '/settings', mn: 'Тохиргоо', en: 'Settings', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-xl transition-colors ${
                  active
                    ? 'bg-sky-500/18 dark:bg-[#38BDF8]/18 text-light-primary dark:text-[#38BDF8]'
                    : 'text-light-on-surface-variant dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-body text-[11px] leading-3 font-medium truncate max-w-full">
                  {lang === 'mn' ? tab.mn : tab.en}
                </span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
