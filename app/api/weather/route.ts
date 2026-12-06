import { NextResponse } from 'next/server';
import type { CityKey, CityWeather, DailySlot, HourlySlot } from '@/lib/tenger-data';
import { CITY_WEATHER } from '@/lib/tenger-data';

type LiveCityWeather = Omit<CityWeather, 'aqi' | 'aqiLevel_mn' | 'aqiLevel_en' | 'pm25' | 'pm10' | 'so2' | 'no2' | 'co'>;

let cachedWeather: { data: Record<CityKey, LiveCityWeather>; expiresAt: number } | null = null;
const CACHE_TTL_MS = 9 * 60 * 1000 + 45 * 1000;

const CITIES: { key: CityKey; lat: number; lon: number }[] = [
  { key: 'ulaanbaatar', lat: 47.92, lon: 106.91 },
  { key: 'darkhan', lat: 49.49, lon: 105.92 },
  { key: 'erdenet', lat: 49.03, lon: 104.08 },
];

function mapWmoCondition(code: number, isDay = 1): { mn: string; en: string; hourlyIcon: HourlySlot['icon']; dailyIcon: DailySlot['icon'] } {
  if (code === 0) {
    return {
      mn: 'Цэлмэг',
      en: 'Clear',
      hourlyIcon: isDay ? 'sun' : 'moon',
      dailyIcon: 'sun',
    };
  }
  if (code >= 1 && code <= 3) {
    return {
      mn: code === 3 ? 'Үүлэрхэг' : 'Багавтар үүлтэй',
      en: code === 3 ? 'Overcast' : 'Partly Cloudy',
      hourlyIcon: isDay ? 'cloud' : 'moon',
      dailyIcon: 'partly',
    };
  }
  if (code === 45 || code === 48) {
    return {
      mn: 'Манантай',
      en: 'Foggy',
      hourlyIcon: 'cloud',
      dailyIcon: 'partly',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      mn: 'Цас орно',
      en: 'Snow',
      hourlyIcon: 'snow',
      dailyIcon: 'snow',
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) {
    return {
      mn: 'Хур тунадас',
      en: 'Precipitation',
      hourlyIcon: 'cloud',
      dailyIcon: 'snow',
    };
  }
  return {
    mn: 'Үүлэрхэг',
    en: 'Cloudy',
    hourlyIcon: 'cloud',
    dailyIcon: 'partly',
  };
}

function mapWindDir(deg: number): { mn: string; en: string } {
  const dirs = [
    { mn: 'Хойд (N)', en: 'North (N)' },
    { mn: 'Зүүн хойд (NE)', en: 'Northeast (NE)' },
    { mn: 'Зүүн (E)', en: 'East (E)' },
    { mn: 'Зүүн өмнөд (SE)', en: 'Southeast (SE)' },
    { mn: 'Өмнөд (S)', en: 'South (S)' },
    { mn: 'Баруун өмнөд (SW)', en: 'Southwest (SW)' },
    { mn: 'Баруун (W)', en: 'West (W)' },
    { mn: 'Баруун хойд (NW)', en: 'Northwest (NW)' },
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function getWeekdayLabels(isoDate: string, idx: number): { mn: string; en: string } {
  if (idx === 0) return { mn: 'Өнөөдөр', en: 'Today' };
  const date = new Date(`${isoDate}T12:00:00+08:00`);
  const day = date.getUTCDay();
  const mnNames = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
  const enNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return { mn: mnNames[day] ?? isoDate, en: enNames[day] ?? isoDate };
}

interface OpenMeteoForecastItem {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    pressure_msl?: number;
    wind_speed_10m?: number;
    wind_gusts_10m?: number;
    wind_direction_10m?: number;
    weather_code?: number;
    dew_point_2m?: number;
    is_day?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    weather_code?: number[];
    is_day?: number[];
    pressure_msl?: number[];
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}

export async function GET() {
  const nowMs = Date.now();
  if (cachedWeather && nowMs < cachedWeather.expiresAt) {
    return NextResponse.json({ cached: true, cities: cachedWeather.data });
  }

  try {
    const lats = CITIES.map((c) => c.lat).join(',');
    const lons = CITIES.map((c) => c.lon).join(',');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,dew_point_2m,is_day&hourly=temperature_2m,weather_code,is_day,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&timezone=Asia%2FUlaanbaatar&forecast_days=7`,
      { signal: controller.signal, cache: 'no-store' }
    );
    clearTimeout(timer);

    if (res.ok) {
      const parsed = await res.json();
      const items: OpenMeteoForecastItem[] = Array.isArray(parsed) ? parsed : [parsed];
      const result = {} as Record<CityKey, LiveCityWeather>;

      CITIES.forEach((spec, idx) => {
        const base = CITY_WEATHER[spec.key];
        const item = items[idx];
        const cur = item?.current;
        if (!cur || typeof cur.temperature_2m !== 'number') {
          result[spec.key] = base;
          return;
        }

        const cond = mapWmoCondition(cur.weather_code ?? 0, cur.is_day ?? 1);
        const windDir = mapWindDir(cur.wind_direction_10m ?? 315);
        const currentIso = cur.time ?? '';
        const currentHourPrefix = currentIso.slice(0, 13);

        const hourlyTimes = item?.hourly?.time ?? [];
        let startIdx = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
        if (startIdx < 0) startIdx = 0;

        const hourly: HourlySlot[] = [0, 3, 6, 9, 12, 15].map((offset, slotIdx) => {
          const hIdx = Math.min(startIdx + offset, Math.max(0, hourlyTimes.length - 1));
          const tStr = hourlyTimes[hIdx]?.slice(11, 16) ?? base.hourly[slotIdx]?.time_en ?? '00:00';
          const tempVal = item?.hourly?.temperature_2m?.[hIdx];
          const wmo = item?.hourly?.weather_code?.[hIdx] ?? 0;
          const dayFlag = item?.hourly?.is_day?.[hIdx] ?? 1;
          const mapped = mapWmoCondition(wmo, dayFlag);
          return {
            time_mn: slotIdx === 0 ? 'Одоо' : tStr,
            time_en: slotIdx === 0 ? 'Now' : tStr,
            icon: mapped.hourlyIcon,
            tempC: typeof tempVal === 'number' ? Math.round(tempVal) : Math.round(cur.temperature_2m!),
          };
        });

        const dailyTimes = item?.daily?.time ?? [];
        const dailyMax = item?.daily?.temperature_2m_max ?? [];
        const dailyMin = item?.daily?.temperature_2m_min ?? [];
        const dailyWmo = item?.daily?.weather_code ?? [];

        const weekHigh = dailyMax.length ? Math.max(...dailyMax) : base.highC;
        const weekLow = dailyMin.length ? Math.min(...dailyMin) : base.lowC;
        const span = Math.max(1, weekHigh - weekLow);

        const weekly: DailySlot[] = dailyTimes.slice(0, 7).map((dIso, dIdx) => {
          const labels = getWeekdayLabels(dIso, dIdx);
          const dLow = Math.round(dailyMin[dIdx] ?? base.lowC);
          const dHigh = Math.round(dailyMax[dIdx] ?? base.highC);
          const mapped = mapWmoCondition(dailyWmo[dIdx] ?? 0, 1);
          const barPct = Math.max(25, Math.min(100, Math.round(((dHigh - weekLow) / span) * 100)));
          return {
            day_mn: labels.mn,
            day_en: labels.en,
            icon: mapped.dailyIcon,
            lowC: dLow,
            highC: dHigh,
            barPct,
            accent: mapped.dailyIcon === 'snow' ? 'precip' : 'primary',
          };
        });

        const pNow = item?.hourly?.pressure_msl?.[startIdx];
        const pPrev = item?.hourly?.pressure_msl?.[Math.max(0, startIdx - 3)];
        const pDiff = typeof pNow === 'number' && typeof pPrev === 'number' ? Number((pNow - pPrev).toFixed(1)) : 0;
        const pSign = pDiff > 0 ? `+${pDiff}` : `${pDiff}`;
        const pLabelMn = Math.abs(pDiff) < 0.5 ? 'Тогтвортой' : pDiff > 0 ? 'Өсөлттэй' : 'Бууралттай';
        const pLabelEn = Math.abs(pDiff) < 0.5 ? 'Steady' : pDiff > 0 ? 'Rising' : 'Falling';

        result[spec.key] = {
          key: spec.key,
          name_mn: base.name_mn,
          name_en: base.name_en,
          coords: base.coords,
          time: currentIso.slice(11, 16) || base.time,
          tempC: Math.round(cur.temperature_2m),
          feelsC: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
          highC: Math.round(dailyMax[0] ?? cur.temperature_2m),
          lowC: Math.round(dailyMin[0] ?? cur.temperature_2m),
          cond_mn: cond.mn,
          cond_en: cond.en,
          windSpeed: Number((cur.wind_speed_10m ?? base.windSpeed).toFixed(1)),
          windDir_mn: windDir.mn,
          windDir_en: windDir.en,
          windGust: Math.round(cur.wind_gusts_10m ?? cur.wind_speed_10m ?? base.windGust),
          pressure: Math.round(cur.pressure_msl ?? base.pressure),
          pressureTrend_mn: `${pLabelMn} • ${pSign} гПа / 3 цаг`,
          pressureTrend_en: `${pLabelEn} • ${pSign} hPa / 3 hr`,
          humidity: Math.round(cur.relative_humidity_2m ?? base.humidity),
          dewPointC: Math.round(cur.dew_point_2m ?? base.dewPointC),
          hourly: hourly.length > 0 ? hourly : base.hourly,
          weekly: weekly.length > 0 ? weekly : base.weekly,
        };
      });

      cachedWeather = { data: result, expiresAt: nowMs + CACHE_TTL_MS };
      return NextResponse.json({ cached: false, cities: result });
    }
  } catch {
    // Handled below
  }

  if (cachedWeather) {
    return NextResponse.json({ cached: true, cities: cachedWeather.data });
  }
  return NextResponse.json({ error: 'Unable to fetch live weather forecast' }, { status: 503 });
}
