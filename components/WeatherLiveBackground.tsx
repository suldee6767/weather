'use client';

import React, { useMemo } from 'react';
import {
  DayPhase,
  getDayPhase,
  WeatherSceneCondition,
} from '@/lib/weather-scene';

interface WeatherLiveBackgroundProps {
  hour: number;
  minute?: number;
  condition: WeatherSceneCondition;
  windSpeed?: number;
  isDarkUi?: boolean;
}

function getSkyGradient(
  phase: DayPhase,
  condition: WeatherSceneCondition,
  isDarkUi: boolean
): string {
  const isStormy = condition === 'rain' || condition === 'cloudy' || condition === 'fog';

  if (phase === 'dawn') {
    if (condition === 'rain') {
      return isDarkUi
        ? 'linear-gradient(180deg, #1f2b3d 0%, #37485e 45%, #5b697c 78%, #8f7268 100%)'
        : 'linear-gradient(180deg, #566e88 0%, #7d93ab 45%, #b2bcc9 78%, #d8bfb2 100%)';
    }
    if (condition === 'snow') {
      return isDarkUi
        ? 'linear-gradient(180deg, #253347 0%, #44576f 52%, #7e8ea1 100%)'
        : 'linear-gradient(180deg, #748da8 0%, #a4b9ce 48%, #d9e2ec 82%, #f1dcd0 100%)';
    }
    if (isStormy) {
      return isDarkUi
        ? 'linear-gradient(180deg, #243247 0%, #465a73 50%, #7c8594 84%, #a88677 100%)'
        : 'linear-gradient(180deg, #6382a3 0%, #96b0ca 46%, #ccd4de 78%, #ebd0be 100%)';
    }
    return isDarkUi
      ? 'linear-gradient(180deg, #1d2d49 0%, #3a547a 42%, #7f7386 76%, #c68666 100%)'
      : 'linear-gradient(180deg, #5f91c7 0%, #8fb9e3 42%, #d8d5e4 74%, #f9c89f 100%)';
  }

  if (phase === 'day') {
    if (condition === 'rain') {
      return isDarkUi
        ? 'linear-gradient(180deg, #1d2939 0%, #33455c 50%, #4c6078 100%)'
        : 'linear-gradient(180deg, #5b728b 0%, #8399b0 48%, #b3c2d1 100%)';
    }
    if (condition === 'snow') {
      return isDarkUi
        ? 'linear-gradient(180deg, #263445 0%, #41556b 55%, #65798f 100%)'
        : 'linear-gradient(180deg, #98b1c9 0%, #c6d6e6 50%, #e7eef5 100%)';
    }
    if (condition === 'cloudy' || condition === 'fog') {
      return isDarkUi
        ? 'linear-gradient(180deg, #223044 0%, #3b4f68 55%, #556b84 100%)'
        : 'linear-gradient(180deg, #7999ba 0%, #a9c1d9 52%, #d8e4ef 100%)';
    }
    return isDarkUi
      ? 'linear-gradient(180deg, #0d2542 0%, #19416c 52%, #295f91 100%)'
      : 'linear-gradient(180deg, #5ea9e6 0%, #93ccf4 48%, #d6ecfc 100%)';
  }

  if (phase === 'dusk') {
    if (condition === 'rain' || condition === 'fog') {
      return 'linear-gradient(180deg, #131c2c 0%, #273549 52%, #4a4c5e 82%, #6d5959 100%)';
    }
    if (condition === 'snow') {
      return 'linear-gradient(180deg, #172235 0%, #31435d 55%, #5a657c 100%)';
    }
    return 'linear-gradient(180deg, #141c33 0%, #2d385c 44%, #6a4d6d 76%, #be7456 100%)';
  }

  if (condition === 'rain' || condition === 'fog') {
    return 'linear-gradient(180deg, #070b14 0%, #111927 52%, #1d2a3d 100%)';
  }
  if (condition === 'snow') {
    return 'linear-gradient(180deg, #09101c 0%, #162235 55%, #26364e 100%)';
  }
  if (condition === 'cloudy') {
    return 'linear-gradient(180deg, #080d18 0%, #131c2e 55%, #212e45 100%)';
  }
  return 'linear-gradient(180deg, #050914 0%, #0d182d 50%, #182947 100%)';
}

export function WeatherLiveBackground({
  hour,
  minute = 0,
  condition,
  windSpeed = 3,
  isDarkUi = false,
}: WeatherLiveBackgroundProps) {
  const phase = getDayPhase(hour);
  const skyGradient = useMemo(
    () => getSkyGradient(phase, condition, isDarkUi),
    [phase, condition, isDarkUi]
  );

  const rainTiltDeg = useMemo(() => {
    const clamped = Math.max(1, Math.min(12, windSpeed));
    return Math.round(5 + clamped * 0.85);
  }, [windSpeed]);

  const rainDrops = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const left = ((i * 23 + (i % 5) * 7) % 104) - 2;
        const isFront = i % 3 === 0;
        const dur = isFront ? 0.72 + (i % 4) * 0.08 : 1.05 + (i % 5) * 0.1;
        const delay = -((i * 0.37) % 1.4);
        const height = isFront ? 54 + (i % 3) * 14 : 32 + (i % 4) * 8;
        const opacity = isFront ? 0.52 : 0.28;
        return { id: i, left, dur, delay, height, opacity, isFront };
      }),
    []
  );

  const snowFlakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const left = (i * 19 + (i % 4) * 9) % 100;
        const size = 3 + (i % 4) * 1.4;
        const dur = 6.2 + (i % 6) * 1.1;
        const delay = -((i * 0.83) % 7);
        const sway = (i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 7);
        const opacity = 0.45 + (i % 4) * 0.14;
        return { id: i, left, size, dur, delay, sway, opacity };
      }),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => {
        const left = (i * 29 + 11) % 98;
        const top = (i * 17 + 5) % 58;
        const size = i % 5 === 0 ? 3 : 2;
        const dur = 2.8 + (i % 5) * 0.7;
        const delay = (i * 0.43) % 3.5;
        return { id: i, left, top, size, dur, delay };
      }),
    []
  );

  const showClouds =
    condition === 'partly' ||
    condition === 'cloudy' ||
    condition === 'rain' ||
    condition === 'snow' ||
    condition === 'fog';
  const denseClouds =
    condition === 'cloudy' || condition === 'rain' || condition === 'snow' || condition === 'fog';
  const showStars = phase === 'night' && (condition === 'clear' || condition === 'partly');
  const showMoon = phase === 'night';
  const showSun = phase === 'dawn' || phase === 'day' || phase === 'dusk';

  const totalHour = hour + minute / 60;
  const sunPosition = useMemo(() => {
    if (phase === 'dawn') {
      const progress = Math.max(0, Math.min(1, (totalHour - 5) / 3));
      return {
        top: `${62 - progress * 20}%`,
        right: `${12 + progress * 6}%`,
        color: 'rgba(255, 214, 153, 0.92)',
        halo: 'rgba(251, 169, 108, 0.42)',
        size: 72,
      };
    }
    if (phase === 'dusk') {
      const progress = Math.max(0, Math.min(1, (totalHour - 17) / 3));
      return {
        top: `${42 + progress * 24}%`,
        right: `${68 - progress * 8}%`,
        color: 'rgba(255, 179, 118, 0.88)',
        halo: 'rgba(234, 115, 72, 0.42)',
        size: 76,
      };
    }
    return {
      top: '10%',
      right: '14%',
      color: 'rgba(255, 246, 209, 0.94)',
      halo: 'rgba(253, 224, 138, 0.44)',
      size: 64,
    };
  }, [phase, totalHour]);

  const cloudTone = useMemo(() => {
    if (phase === 'night') {
      return condition === 'rain'
        ? 'rgba(30, 41, 59, 0.72)'
        : 'rgba(51, 65, 85, 0.55)';
    }
    if (phase === 'dusk') {
      return condition === 'rain'
        ? 'rgba(55, 65, 81, 0.65)'
        : 'rgba(148, 125, 140, 0.48)';
    }
    if (phase === 'dawn') {
      return condition === 'rain'
        ? 'rgba(90, 107, 128, 0.58)'
        : 'rgba(236, 226, 224, 0.55)';
    }
    return condition === 'rain'
      ? 'rgba(100, 116, 139, 0.55)'
      : 'rgba(255, 255, 255, 0.62)';
  }, [phase, condition]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none transition-[background] duration-700"
      style={{ background: skyGradient }}
    >
      {(phase === 'dawn' || phase === 'dusk') && (
        <div
          className="absolute inset-x-0 bottom-0 h-[46%]"
          style={{
            background:
              phase === 'dawn'
                ? condition === 'rain'
                  ? 'radial-gradient(ellipse 90% 60% at 75% 100%, rgba(244, 180, 138, 0.25) 0%, transparent 72%)'
                  : 'radial-gradient(ellipse 95% 65% at 75% 100%, rgba(253, 198, 137, 0.45) 0%, transparent 72%)'
                : 'radial-gradient(ellipse 95% 65% at 28% 100%, rgba(234, 124, 78, 0.36) 0%, transparent 72%)',
          }}
        />
      )}

      {showSun && (
        <div
          className="absolute weather-celestial rounded-full"
          style={{
            top: sunPosition.top,
            right: sunPosition.right,
            width: sunPosition.size,
            height: sunPosition.size,
            opacity: denseClouds ? (condition === 'rain' ? 0.22 : 0.4) : 0.95,
            background: `radial-gradient(circle, ${sunPosition.color} 0%, ${sunPosition.halo} 45%, transparent 74%)`,
            boxShadow: denseClouds ? 'none' : `0 0 80px 28px ${sunPosition.halo}`,
          }}
        />
      )}

      {showStars &&
        stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-white weather-star"
            style={
              {
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                '--dur': `${s.dur}s`,
                '--delay': `${s.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}

      {showMoon && (
        <div
          className="absolute weather-celestial rounded-full"
          style={{
            top: '11%',
            right: '14%',
            width: 54,
            height: 54,
            opacity: denseClouds ? 0.2 : 0.9,
            background:
              'radial-gradient(circle at 38% 38%, rgba(241, 245, 249, 0.96) 0%, rgba(203, 213, 225, 0.7) 48%, transparent 72%)',
            boxShadow: denseClouds
              ? 'none'
              : '0 0 64px 18px rgba(186, 210, 247, 0.22)',
          }}
        />
      )}

      {showClouds && (
        <div className="absolute inset-x-0 top-0 h-[55%] overflow-hidden">
          <div
            className="weather-cloud absolute -top-10 -left-[10%] w-[62%] h-44 rounded-full blur-3xl"
            style={
              {
                background: cloudTone,
                '--dur': '46s',
                '--delay': '-6s',
              } as React.CSSProperties
            }
          />
          <div
            className="weather-cloud absolute top-8 left-[28%] w-[58%] h-40 rounded-full blur-3xl"
            style={
              {
                background: cloudTone,
                '--dur': '54s',
                '--delay': '-18s',
              } as React.CSSProperties
            }
          />
          {denseClouds && (
            <>
              <div
                className="weather-cloud absolute top-24 -right-[8%] w-[60%] h-44 rounded-full blur-3xl"
                style={
                  {
                    background: cloudTone,
                    '--dur': '38s',
                    '--delay': '-10s',
                  } as React.CSSProperties
                }
              />
              <div
                className="weather-cloud absolute -top-6 left-[12%] w-[78%] h-36 rounded-full blur-2xl"
                style={
                  {
                    background: cloudTone,
                    '--dur': '62s',
                    '--delay': '-24s',
                  } as React.CSSProperties
                }
              />
            </>
          )}
        </div>
      )}

      {(condition === 'fog' || condition === 'rain') && (
        <div
          className="absolute inset-x-0 bottom-0 h-56"
          style={{
            background:
              condition === 'fog'
                ? 'linear-gradient(180deg, transparent 0%, rgba(226, 232, 240, 0.34) 55%, rgba(203, 213, 225, 0.5) 100%)'
                : phase === 'night' || phase === 'dusk'
                ? 'linear-gradient(180deg, transparent 0%, rgba(15, 23, 42, 0.25) 100%)'
                : 'linear-gradient(180deg, transparent 0%, rgba(148, 163, 184, 0.2) 100%)',
          }}
        />
      )}

      {condition === 'rain' && (
        <div
          className="absolute -inset-x-16 -top-24 bottom-0"
          style={{
            transform: `rotate(${rainTiltDeg}deg)`,
          }}
        >
          {rainDrops.map((drop) => (
            <span
              key={drop.id}
              className="absolute top-0 weather-rain-drop rounded-full"
              style={
                {
                  left: `${drop.left}%`,
                  width: drop.isFront ? 1.8 : 1.1,
                  height: drop.height,
                  background:
                    phase === 'night' || phase === 'dusk' || isDarkUi
                      ? `linear-gradient(180deg, transparent 0%, rgba(186, 230, 253, ${drop.opacity}) 70%, rgba(224, 242, 254, ${Math.min(1, drop.opacity + 0.2)}) 100%)`
                      : `linear-gradient(180deg, transparent 0%, rgba(241, 248, 255, ${drop.opacity + 0.18}) 70%, rgba(255, 255, 255, ${Math.min(1, drop.opacity + 0.28)}) 100%)`,
                  '--dur': `${drop.dur}s`,
                  '--delay': `${drop.delay}s`,
                  '--rain-dx': `${-Math.round(rainTiltDeg * 2.2)}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {condition === 'snow' && (
        <div className="absolute inset-0">
          {snowFlakes.map((flake) => (
            <span
              key={flake.id}
              className="absolute top-0 rounded-full bg-white weather-snow-flake"
              style={
                {
                  left: `${flake.left}%`,
                  width: flake.size,
                  height: flake.size,
                  opacity: flake.opacity,
                  boxShadow: '0 0 6px rgba(255,255,255,0.65)',
                  '--dur': `${flake.dur}s`,
                  '--delay': `${flake.delay}s`,
                  '--snow-sway': `${flake.sway}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
