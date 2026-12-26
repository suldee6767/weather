'use client';

import React, { useState } from 'react';
import { Shirt, Footprints, Snowflake, Sun, Wind, ShieldAlert, Umbrella, ChevronDown, ChevronUp } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { getClothingAdvice, ClothingAdviceItem } from '@/lib/tenger-data';

interface ClothingAdviceCardProps {
  tempC: number;
  feelsC: number;
  windSpeed?: number;
  condText?: string;
  aqi?: number;
  compact?: boolean;
  allowTempTest?: boolean;
}

const TEST_PRESETS = [-30, -25, -15, -5, 5, 18, 26];

function CategoryIcon({ category }: { category: ClothingAdviceItem['category'] }) {
  if (category === 'footwear') return <Footprints className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (category === 'accessory') return <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (category === 'mid') return <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <Shirt className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

export function ClothingAdviceCard({
  tempC,
  feelsC,
  windSpeed = 0,
  condText = '',
  aqi = 0,
  compact = false,
  allowTempTest = true,
}: ClothingAdviceCardProps) {
  const { lang, unit, formatTemp } = useTenger();
  const [testTempC, setTestTempC] = useState<number | null>(null);
  const [showTempTest, setShowTempTest] = useState<boolean>(false);

  const activeTemp = testTempC !== null ? testTempC : tempC;
  const activeFeels = testTempC !== null ? testTempC - (windSpeed >= 6 ? 4 : 2) : feelsC;

  const advice = getClothingAdvice({
    tempC: activeTemp,
    feelsC: activeFeels,
    windSpeed,
    condText,
    aqi,
    unit,
  });

  const badgeClass =
    advice.tone === 'error'
      ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
      : advice.tone === 'tertiary'
      ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
      : advice.tone === 'secondary'
      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
      : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';

  const extras = lang === 'mn' ? advice.extras_mn : advice.extras_en;

  return (
    <article className="h-full bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badgeClass}`}>
            <Shirt className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="font-body text-[11px] font-medium text-light-on-surface-variant dark:text-slate-400 uppercase tracking-wider block">
              {lang === 'mn' ? 'Хувцаслалтын зөвлөгөө' : 'Clothing Advice'}
            </span>
            <h2 className="font-headline text-[16px] leading-6 font-semibold text-light-on-surface dark:text-slate-100 break-words">
              {lang === 'mn' ? advice.headline_mn : advice.headline_en}
            </h2>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold shrink-0 ${badgeClass}`}>
          {lang === 'mn' ? advice.badge_mn : advice.badge_en}
        </span>
      </header>

      <p className="font-body text-[13px] leading-5 text-light-on-surface dark:text-slate-300">
        {lang === 'mn' ? advice.summary_mn : advice.summary_en}
      </p>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {advice.items.map((item) => (
            <div
              key={item.category}
              className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl px-3 py-2.5 flex items-center gap-2.5"
            >
              <span className="text-light-primary dark:text-[#38BDF8]">
                <CategoryIcon category={item.category} />
              </span>
              <span className="font-body text-[12px] leading-4 text-light-on-surface dark:text-slate-200">
                {lang === 'mn' ? item.label_mn : item.label_en}
              </span>
            </div>
          ))}
        </div>
      )}

      {extras.length > 0 && (
        <div className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant/60 dark:border-white/[0.06]">
          {extras.map((tip, idx) => {
            const isAqi = tip.includes('AQI') || tip.includes('маск');
            const isWind = tip.includes('м/с') || tip.includes('m/s');
            return (
              <div
                key={idx}
                className="flex items-center gap-2 font-body text-[12px] text-light-on-surface-variant dark:text-slate-400"
              >
                {isAqi ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                ) : isWind ? (
                  <Wind className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                ) : (
                  <Umbrella className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                )}
                <span>{tip}</span>
              </div>
            );
          })}
        </div>
      )}

      {allowTempTest && (
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={() => setShowTempTest((prev) => !prev)}
            aria-expanded={showTempTest}
            className="sm:hidden inline-flex items-center justify-between w-full min-h-[40px] px-3 rounded-xl bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] font-body text-[12px] font-medium text-light-on-surface-variant dark:text-slate-300 cursor-pointer"
          >
            <span>
              {lang === 'mn' ? 'Өөр хэмээр турших' : 'Test different temp'}
              {testTempC !== null ? ` (${formatTemp(testTempC)})` : ''}
            </span>
            {showTempTest ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          <div
            className={`${
              showTempTest ? 'flex' : 'hidden sm:flex'
            } flex-wrap items-center gap-1.5`}
          >
            <span className="hidden sm:inline font-body text-[11px] text-light-on-surface-variant dark:text-slate-400 mr-1">
              {lang === 'mn' ? 'Хэмээр шалгах:' : 'Test temp:'}
            </span>
            <button
              type="button"
              onClick={() => setTestTempC(null)}
              className={
                testTempC === null
                  ? 'px-3 py-2 sm:px-2 sm:py-0.5 min-h-[40px] sm:min-h-0 rounded-lg sm:rounded-md bg-light-primary/90 dark:bg-[#38BDF8]/85 text-white dark:text-[#062134] font-mono text-[11px] font-semibold cursor-pointer'
                  : 'px-3 py-2 sm:px-2 sm:py-0.5 min-h-[40px] sm:min-h-0 rounded-lg sm:rounded-md bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] text-light-on-surface-variant dark:text-slate-300 font-mono text-[11px] cursor-pointer'
              }
            >
              {lang === 'mn' ? `Бодит (${formatTemp(tempC)})` : `Live (${formatTemp(tempC)})`}
            </button>
            {TEST_PRESETS.map((preset) => {
              const selected = testTempC === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTestTempC(preset)}
                  className={
                    selected
                      ? 'px-3 py-2 sm:px-2 sm:py-0.5 min-h-[40px] sm:min-h-0 rounded-lg sm:rounded-md bg-light-primary/90 dark:bg-[#38BDF8]/85 text-white dark:text-[#062134] font-mono text-[11px] font-semibold tabular-nums cursor-pointer'
                      : 'px-3 py-2 sm:px-2 sm:py-0.5 min-h-[40px] sm:min-h-0 rounded-lg sm:rounded-md bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] text-light-on-surface-variant dark:text-slate-300 font-mono text-[11px] tabular-nums cursor-pointer'
                  }
                >
                  {formatTemp(preset)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}
