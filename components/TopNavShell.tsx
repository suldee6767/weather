'use client';

import React from 'react';
import Link from 'next/link';
import { CloudSun, Moon, Sun, Settings } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';

interface TopNavShellProps {
  activeRoute: 'radar' | 'air' | 'atmospheric' | 'portal' | 'settings';
  showThemeBtn?: boolean;
}

export function TopNavShell({ activeRoute, showThemeBtn = true }: TopNavShellProps) {
  const { theme, toggleTheme, lang } = useTenger();

  const navItems = [
    { href: '/', key: 'radar' as const, label: lang === 'mn' ? 'Цаг агаар & Радар' : 'Weather & Radar' },
    { href: '/air-pollution', key: 'air' as const, label: lang === 'mn' ? 'Агаарын бохирдол' : 'Air Pollution' },
    { href: '/atmospheric', key: 'atmospheric' as const, label: lang === 'mn' ? 'Станцууд' : 'Stations' },
    { href: '/portal', key: 'portal' as const, label: lang === 'mn' ? 'Веб сайт' : 'Web Portal' },
  ];

  return (
    <header className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-lg">
          <Link href="/" className="flex items-center gap-gutter-sm shrink-0">
            <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <CloudSun className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-headline text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {lang === 'mn' ? 'Тэнгэр' : 'Tenger'}
            </span>
          </Link>

          <nav aria-label={lang === 'mn' ? 'Үндсэн цэс' : 'Main Navigation'} className="flex flex-wrap items-center gap-gutter-xs">
            {navItems.map((item) => {
              const isActive = activeRoute === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] leading-5 font-medium whitespace-nowrap transition-colors duration-150'
                      : 'px-gutter-md py-gutter-xs rounded-full bg-transparent hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 text-light-on-surface dark:text-dark-on-surface font-body text-[14px] leading-5 font-medium whitespace-nowrap transition-colors duration-150'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {showThemeBtn && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={lang === 'mn' ? 'Гэрэлтэй / Харанхуй горим' : 'Toggle light or dark mode'}
              title={lang === 'mn' ? 'Гэрэлтэй / Харанхуй горим' : 'Toggle light or dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            href="/settings"
            aria-current={activeRoute === 'settings' ? 'page' : undefined}
            aria-label={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
            title={lang === 'mn' ? 'Тохиргоо' : 'Settings'}
            className={
              activeRoute === 'settings'
                ? 'inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary transition-colors duration-150'
                : 'inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150'
            }
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
