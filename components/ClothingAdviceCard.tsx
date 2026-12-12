'use client';

import React, { useState } from 'react';
import { Shirt, Footprints, Snowflake, Sun, Wind, ShieldAlert, Umbrella } from 'lucide-react';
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
    <article className="bg-light-surface-container-lowest/55 dark:bg-dark-surface-container-low/75 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badgeClass}`}>
            <Shirt className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="font-body text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wide block">
              {lang === 'mn' ? 'Хувцаслалтын зөвлөгөө' : 'Clothing Advice'}
            </span>
            <h2 className="font-headline text-[16px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'mn' ? advice.headline_mn : advice.headline_en}
            </h2>
          </div>
        </div>
        <span className={`px-gutter-sm py-gutter-xs rounded-lg font-mono text-[12px] font-medium shrink-0 ${badgeClass}`}>
          {lang === 'mn' ? advice.badge_mn : advice.badge_en}
        </span>
      </header>

      <p className="font-body text-[14px] leading-5 text-light-on-surface dark:text-dark-on-surface">
        {lang === 'mn' ? advice.summary_mn : advice.summary_en}
      </p>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
          {advice.items.map((item) => (
            <div
              key={item.category}
              className="bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 rounded-xl px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"
            >
              <span className="text-light-primary dark:text-dark-primary">
                <CategoryIcon category={item.category} />
              </span>
              <span className="font-body text-[13px] leading-4 text-light-on-surface dark:text-dark-on-surface">
                {lang === 'mn' ? item.label_mn : item.label_en}
              </span>
            </div>
          ))}
        </div>
      )}

      {extras.length > 0 && (
        <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
          {extras.map((tip, idx) => {
            const isAqi = tip.includes('AQI') || tip.includes('маск');
            const isWind = tip.includes('м/с') || tip.includes('m/s');
            return (
              <div
                key={idx}
                className="flex items-center gap-gutter-xs font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {isAqi ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-warning shrink-0" aria-hidden="true" />
                ) : isWind ? (
                  <Wind className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                ) : (
                  <Umbrella className="w-3.5 h-3.5 text-precip-accent shrink-0" aria-hidden="true" />
                )}
                <span>{tip}</span>
              </div>
            );
          })}
        </div>
      )}

      {allowTempTest && (
        <div className="flex flex-wrap items-center gap-1.5 pt-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
            {lang === 'mn' ? 'Хэмээр шалгах:' : 'Test temp:'}
          </span>
          <button
            type="button"
            onClick={() => setTestTempC(null)}
            className={
              testTempC === null
                ? 'px-2 py-0.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-[11px] cursor-pointer'
                : 'px-2 py-0.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-[11px] cursor-pointer'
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
                    ? 'px-2 py-0.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-[11px] tabular-nums cursor-pointer'
                    : 'px-2 py-0.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-[11px] tabular-nums cursor-pointer'
                }
              >
                {formatTemp(preset)}
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
