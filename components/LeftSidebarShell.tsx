'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  CloudSun,
  Globe,
  Languages,
  MapPin,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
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
  } = useTenger();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  const navItems = [
    {
      href: '/',
      labelMn: 'Цаг агаар & Радар',
      labelEn: 'Weather & Radar',
      icon: CloudSun,
    },
    {
      href: '/air-pollution',
      labelMn: 'Агаарын бохирдол',
      labelEn: 'Air Pollution',
      icon: ShieldAlert,
    },
    {
      href: '/atmospheric',
      labelMn: 'Станцууд',
      labelEn: 'Stations',
      icon: Radio,
    },
    {
      href: '/portal',
      labelMn: 'Веб сайт',
      labelEn: 'Web Portal',
      icon: Globe,
    },
  ];

  const currentAimag = getAimagById(activeAimagId);
  const currentSoum = getSoumById(activeLocationId);
  const soumsInAimag = useMemo(() => getSoumsByAimag(activeAimagId), [activeAimagId]);

  const searchResults = useMemo(
    () => (sidebarSearch.trim().length > 0 ? searchMongoliaLocations(sidebarSearch, 12) : []),
    [sidebarSearch]
  );

  const navigateIfNeeded = () => {
    setMobileOpen(false);
    if (pathname !== '/' && pathname !== '/air-pollution' && pathname !== '/portal') {
      router.push('/');
    }
  };

  const handleChooseLocation = (soumId: string) => {
    selectLocation(soumId);
    setSidebarSearch('');
    navigateIfNeeded();
  };

  const handleChooseAimag = (aimagId: AimagId) => {
    selectAimag(aimagId);
    setSidebarSearch('');
    navigateIfNeeded();
  };

  const activeNav = navItems.find((n) => n.href === pathname);
  const activeRouteTitle =
    pathname === '/settings'
      ? lang === 'mn'
        ? 'Тохиргоо'
        : 'Settings'
      : activeNav
      ? lang === 'mn'
        ? activeNav.labelMn
        : activeNav.labelEn
      : lang === 'mn'
      ? 'Тэнгэр'
      : 'Tenger';

  const activeTemp =
    locationDetail?.locationId === activeLocationId
      ? locationDetail.weather.tempC
      : aimagWeatherData?.[activeAimagId]?.tempC ?? -14;

  const activeLocationLabel = currentSoum
    ? lang === 'mn'
      ? `${currentAimag.name_mn} · ${currentSoum.name_mn}`
      : `${currentAimag.name_en} · ${currentSoum.name_en}`
    : lang === 'mn'
    ? currentAimag.name_mn
    : currentAimag.name_en;

  const renderSidebarContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col justify-between h-full gap-gutter-md">
      {/* Top Zone: Corner Collapse/Close + Brand + Nav + Aimags & Soums */}
      <div className="flex flex-col gap-gutter-md min-h-0 overflow-y-auto pr-0.5">
        {/* Top-left corner brand & collapse control */}
        <div
          className={`flex items-center ${
            isCompact ? 'justify-center' : 'justify-between'
          } gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60`}
        >
          {!isCompact && (
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-gutter-sm min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <CloudSun className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="font-headline text-[16px] leading-5 font-semibold text-light-on-surface dark:text-dark-on-surface block truncate">
                  {lang === 'mn' ? 'Тэнгэр' : 'Tenger'}
                </span>
                <span className="font-body text-[11px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                  {lang === 'mn' ? '21 аймаг · 330+ сум' : '21 Aimags · 330+ Soums'}
                </span>
              </div>
            </Link>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={lang === 'mn' ? 'Цэс хаах' : 'Close menu'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={
                collapsed
                  ? lang === 'mn'
                    ? 'Цэсийг дэлгэх'
                    : 'Expand sidebar'
                  : lang === 'mn'
                  ? 'Цэсийг хураах'
                  : 'Collapse sidebar'
              }
              title={
                collapsed
                  ? lang === 'mn'
                    ? 'Цэсийг дэлгэх'
                    : 'Expand sidebar'
                  : lang === 'mn'
                  ? 'Цэсийг хураах'
                  : 'Collapse sidebar'
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Routes */}
        <nav aria-label={lang === 'mn' ? 'Үндсэн цэс' : 'Main Navigation'} className="flex flex-col gap-gutter-xs">
          {!isCompact && (
            <span className="px-gutter-xs font-body text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
              {lang === 'mn' ? 'Цэсүүд' : 'Sections'}
            </span>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const label = lang === 'mn' ? item.labelMn : item.labelEn;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                title={isCompact ? label : undefined}
                className={`flex items-center ${
                  isCompact ? 'justify-center px-2' : 'gap-gutter-sm px-gutter-sm'
                } py-2 rounded-xl font-body text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/80 dark:hover:bg-dark-surface-container/80'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {!isCompact && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* All Aimags & Soums Selector (Хотууд · Аймаг · Сум) */}
        {isCompact ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title={activeLocationLabel}
            aria-label={lang === 'mn' ? 'Аймаг сум сонгох' : 'Select aimag and soum'}
            className="w-full h-10 rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center cursor-pointer"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <span className="px-gutter-xs font-body text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
              {lang === 'mn' ? 'Аймаг · Сум · Хот' : 'Aimags & Soums'}
            </span>

            {/* Search any Aimag or Soum */}
            <div className="relative">
              <div className="flex items-center gap-1.5 bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant rounded-xl px-2.5 py-1.5 focus-within:border-light-primary">
                <Search className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  aria-label={lang === 'mn' ? 'Аймаг, сум хайх' : 'Search aimag or soum'}
                  placeholder={lang === 'mn' ? 'Аймаг, сум хайх...' : 'Search aimag/soum...'}
                  className="w-full bg-transparent border-none focus:outline-none font-body text-[12px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant p-0"
                />
              </div>

              {searchResults.length > 0 && (
                <div
                  role="listbox"
                  aria-label={lang === 'mn' ? 'Хайлтын илэрц' : 'Search results'}
                  className="mt-1 max-h-48 overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-md p-1 flex flex-col gap-0.5"
                >
                  {searchResults.map(({ soum, aimag }) => {
                    const aTemp = aimagWeatherData?.[aimag.id]?.tempC;
                    return (
                      <button
                        key={soum.id}
                        type="button"
                        onClick={() => handleChooseLocation(soum.id)}
                        className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-body text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface block truncate">
                            {lang === 'mn' ? soum.name_mn : soum.name_en}
                          </span>
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                            {lang === 'mn' ? aimag.name_mn : aimag.name_en}
                          </span>
                        </div>
                        {typeof aTemp === 'number' && (
                          <span className="font-mono text-[11px] tabular-nums text-light-primary dark:text-dark-primary shrink-0">
                            {formatTemp(aTemp, true)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Aimag Select */}
            <label htmlFor="sidebar-aimag-select" className="sr-only">
              {lang === 'mn' ? 'Аймаг / Хот сонгох' : 'Select Aimag'}
            </label>
            <select
              id="sidebar-aimag-select"
              value={activeAimagId}
              onChange={(e) => handleChooseAimag(e.target.value as AimagId)}
              className="w-full rounded-xl bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 font-body text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              {AIMAGS.map((aimag) => {
                const t = aimagWeatherData?.[aimag.id]?.tempC;
                const aqi = airData?.aimags?.[aimag.id]?.aqi;
                const name = lang === 'mn' ? aimag.name_mn : aimag.name_en;
                const suffix =
                  typeof t === 'number'
                    ? ` (${formatTemp(t)}${typeof aqi === 'number' && aqi > 0 ? ` · ${aqi} AQI` : ''})`
                    : '';
                return (
                  <option key={aimag.id} value={aimag.id}>
                    {name}
                    {suffix}
                  </option>
                );
              })}
            </select>

            {/* Soum / District Select */}
            <label htmlFor="sidebar-soum-select" className="sr-only">
              {lang === 'mn' ? 'Сум / Дүүрэг сонгох' : 'Select Soum or District'}
            </label>
            <select
              id="sidebar-soum-select"
              value={activeLocationId}
              onChange={(e) => handleChooseLocation(e.target.value)}
              className="w-full rounded-xl bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 font-body text-[12px] text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              {soumsInAimag.map((soum) => (
                <option key={soum.id} value={soum.id}>
                  {lang === 'mn' ? soum.name_mn : soum.name_en}
                </option>
              ))}
            </select>

            {/* Quick Major Cities Strip */}
            <div className="grid grid-cols-3 gap-1 pt-0.5">
              {(
                [
                  { id: 'ub-sukhbaatar', aimag: 'ulaanbaatar' as AimagId, mn: 'УБ', en: 'UB' },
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
                    className={`px-1.5 py-1.5 rounded-lg font-body text-[11px] font-medium truncate transition-colors duration-150 cursor-pointer ${
                      selected
                        ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'bg-light-surface-container-low/70 dark:bg-dark-surface-container/70 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {lang === 'mn' ? fav.mn : fav.en}
                    {typeof t === 'number' ? ` ${formatTemp(t)}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Zone: Light/Night Mode, Language/Unit & Settings */}
      <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
        {isCompact ? (
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={lang === 'mn' ? 'Гэрэлтэй / Шөнийн горим' : 'Light / Night Mode'}
            title={lang === 'mn' ? 'Гэрэлтэй / Шөнийн горим' : 'Light / Night Mode'}
            className="w-full h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="px-gutter-xs font-body text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
              {lang === 'mn' ? 'Дэлгэцийн горим' : 'Appearance'}
            </span>
            <div
              role="group"
              aria-label={lang === 'mn' ? 'Гэрэлтэй болон шөнийн горим' : 'Light and night mode'}
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-light-surface-container-low/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-body text-[12px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  theme === 'light'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'mn' ? 'Өдөр' : 'Light'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-body text-[12px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'mn' ? 'Шөнө' : 'Night'}</span>
              </button>
            </div>
          </div>
        )}

        {!isCompact && (
          <div className="grid grid-cols-2 gap-gutter-xs">
            <button
              type="button"
              onClick={toggleUnit}
              aria-label={lang === 'mn' ? 'Температурын нэгж солих' : 'Toggle temperature unit'}
              className="py-1.5 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
            >
              °{unit}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'mn' ? 'Хэл солих' : 'Toggle language'}
              className="py-1.5 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
            >
              {lang === 'mn' ? 'MN / EN' : 'EN / MN'}
            </button>
          </div>
        )}

        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          aria-current={pathname === '/settings' ? 'page' : undefined}
          title={isCompact ? (lang === 'mn' ? 'Тохиргоо' : 'Settings') : undefined}
          className={`flex items-center ${
            isCompact ? 'justify-center px-2' : 'gap-gutter-sm px-gutter-sm'
          } py-2 rounded-xl font-body text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
            pathname === '/settings'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-low/70 dark:bg-dark-surface-container/70 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!isCompact && <span>{lang === 'mn' ? 'Тохиргоо' : 'Settings'}</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* ==================== DESKTOP LEFT SIDEBAR (md and up) ==================== */}
      <aside
        aria-label={lang === 'mn' ? 'Зүүн талын үндсэн цэс' : 'Left navigation sidebar'}
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-light-surface-container-lowest/65 dark:bg-dark-surface-container-low/80 backdrop-blur-md border-r border-light-outline-variant dark:border-dark-outline-variant transition-[width] duration-150 z-30 ${
          collapsed ? 'w-[76px] p-3' : 'w-64 p-gutter-md'
        }`}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* ==================== MOBILE TOP-LEFT CORNER BAR (< md) ==================== */}
      <header className="flex md:hidden items-center justify-between gap-gutter-sm sticky top-0 z-30 h-14 px-gutter-sm bg-light-surface-container-lowest/75 dark:bg-dark-surface-container-low/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={lang === 'mn' ? 'Зүүн цэсийг нээх' : 'Open navigation menu'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <span className="font-headline text-[15px] leading-5 font-semibold text-light-on-surface dark:text-dark-on-surface block truncate">
              {activeRouteTitle}
            </span>
            <span className="font-mono text-[11px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate tabular-nums">
              {activeLocationLabel} · {formatTemp(activeTemp, true)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={lang === 'mn' ? 'Өдөр / Шөнө солих' : 'Toggle light or night mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
          <Link
            href="/settings"
            aria-label={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border ${
              pathname === '/settings'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
            }`}
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* ==================== MOBILE LEFT SLIDE-OVER DRAWER (< md) ==================== */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              aria-label={lang === 'mn' ? 'Гар утасны зүүн цэс' : 'Mobile left navigation'}
              className="relative w-72 max-w-[85vw] h-full bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-lg border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-xl z-10"
            >
              {renderSidebarContent(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== MAIN CONTENT VIEWPORT ==================== */}
      <div className="flex-1 min-w-0 flex flex-col">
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
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
