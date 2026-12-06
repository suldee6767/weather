import { NextResponse } from 'next/server';
import type { AirApiResponse, AirStationReading, CityAirMetrics } from '@/lib/tenger-data';

let cachedEntry: { data: AirApiResponse; expiresAt: number } | null = null;
// Slightly under 10 minutes so a client polling every 10 minutes always triggers a fresh upstream fetch.
const CACHE_TTL_MS = 9 * 60 * 1000 + 45 * 1000;

interface CoordSpec {
  id: string;
  name_mn: string;
  name_en: string;
  lat: number;
  lon: number;
  cityKey?: 'ulaanbaatar' | 'darkhan' | 'erdenet';
}

const UB_STATIONS: CoordSpec[] = [
  { id: 'bayankhoshuu', name_mn: 'Баянхошуу', name_en: 'Bayankhoshuu', lat: 47.955, lon: 106.822 },
  { id: 'sukhbaatar', name_mn: 'Сүхбаатар', name_en: 'Sukhbaatar', lat: 47.919, lon: 106.917, cityKey: 'ulaanbaatar' },
  { id: 'amgalan', name_mn: 'Амгалан', name_en: 'Amgalan', lat: 47.905, lon: 107.015 },
  { id: 'baruun4zam', name_mn: 'Баруун 4 зам', name_en: 'Baruun 4 Zam', lat: 47.918, lon: 106.89 },
  { id: 'khanuul', name_mn: 'Хан-Уул', name_en: 'Khan-Uul', lat: 47.899, lon: 106.876 },
  { id: 'zaisan', name_mn: 'Зайсан', name_en: 'Zaisan', lat: 47.882, lon: 106.912 },
];

const EXTRA_CITIES: CoordSpec[] = [
  { id: 'darkhan', name_mn: 'Дархан', name_en: 'Darkhan', lat: 49.49, lon: 105.92, cityKey: 'darkhan' },
  { id: 'erdenet', name_mn: 'Эрдэнэт', name_en: 'Erdenet', lat: 49.03, lon: 104.08, cityKey: 'erdenet' },
];

function getAqiLevel(aqi: number): { mn: string; en: string; tone: 'error' | 'tertiary' | 'secondary' } {
  if (aqi <= 50) return { mn: 'Сайн', en: 'Good', tone: 'secondary' };
  if (aqi <= 100) return { mn: 'Хэвийн', en: 'Fair', tone: 'secondary' };
  if (aqi <= 150) return { mn: 'Дунд зэрэг', en: 'Moderate', tone: 'tertiary' };
  if (aqi <= 200) return { mn: 'Муу', en: 'Unhealthy', tone: 'error' };
  if (aqi <= 300) return { mn: 'Маш муу', en: 'Very Unhealthy', tone: 'error' };
  return { mn: 'Аюултай', en: 'Hazardous', tone: 'error' };
}

interface OpenMeteoAirItem {
  current?: {
    us_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    sulphur_dioxide?: number;
    nitrogen_dioxide?: number;
    carbon_monoxide?: number;
  };
  hourly?: {
    time?: string[];
    us_aqi?: (number | null)[];
  };
}

interface WaqiBoundsItem {
  uid?: number;
  lat?: number;
  lon?: number;
  aqi?: string | number;
  station?: { name?: string };
}

function toCityMetrics(item: OpenMeteoAirItem | undefined, overrideAqi?: number): CityAirMetrics {
  const cur = item?.current;
  const aqi =
    typeof overrideAqi === 'number'
      ? Math.round(overrideAqi)
      : typeof cur?.us_aqi === 'number'
      ? Math.round(cur.us_aqi)
      : 0;
  const lvl = getAqiLevel(aqi);
  return {
    aqi,
    level: lvl.mn,
    level_en: lvl.en,
    pm25: typeof cur?.pm2_5 === 'number' ? Number(cur.pm2_5.toFixed(1)) : 0,
    pm10: typeof cur?.pm10 === 'number' ? Number(cur.pm10.toFixed(1)) : 0,
    so2: typeof cur?.sulphur_dioxide === 'number' ? Math.round(cur.sulphur_dioxide) : 0,
    no2: typeof cur?.nitrogen_dioxide === 'number' ? Math.round(cur.nitrogen_dioxide) : 0,
    co: typeof cur?.carbon_monoxide === 'number' ? Number((cur.carbon_monoxide / 1000).toFixed(1)) : 0,
  };
}

export async function GET() {
  const nowMs = Date.now();
  if (cachedEntry && nowMs < cachedEntry.expiresAt) {
    return NextResponse.json({ ...cachedEntry.data, cached: true });
  }

  const allCoords = [...UB_STATIONS, ...EXTRA_CITIES];
  const lats = allCoords.map((c) => c.lat).join(',');
  const lons = allCoords.map((c) => c.lon).join(',');

  let meteoItems: OpenMeteoAirItem[] = [];
  let waqiStations: AirStationReading[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const waqiToken = process.env.WAQI_TOKEN?.trim();
    const meteoPromise = fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi,pm2_5,pm10,sulphur_dioxide,nitrogen_dioxide,carbon_monoxide&hourly=us_aqi&past_hours=24&forecast_hours=1`,
      { signal: controller.signal, cache: 'no-store' }
    );

    const waqiPromise = waqiToken
      ? fetch(
          `https://api.waqi.info/map/bounds/?latlng=47.80,106.70,48.00,107.10&token=${encodeURIComponent(waqiToken)}`,
          { signal: controller.signal, cache: 'no-store' }
        )
      : Promise.resolve(null);

    const [meteoRes, waqiRes] = await Promise.allSettled([meteoPromise, waqiPromise]);
    clearTimeout(timer);

    if (meteoRes.status === 'fulfilled' && meteoRes.value.ok) {
      const parsed = await meteoRes.value.json();
      meteoItems = Array.isArray(parsed) ? parsed : [parsed];
    }

    if (waqiRes.status === 'fulfilled' && waqiRes.value && waqiRes.value.ok) {
      const waqiJson = await waqiRes.value.json();
      if (waqiJson?.status === 'ok' && Array.isArray(waqiJson.data)) {
        waqiStations = (waqiJson.data as WaqiBoundsItem[])
          .filter((item) => item.aqi !== '-' && Number.isFinite(Number(item.aqi)))
          .map((item, idx) => {
            const aqi = Math.round(Number(item.aqi));
            const lvl = getAqiLevel(aqi);
            const rawName = item.station?.name?.trim() || `Station ${item.uid ?? idx + 1}`;
            return {
              id: `waqi-${item.uid ?? idx}`,
              name: rawName,
              name_en: rawName,
              aqi,
              pm25: Number((aqi * 0.42).toFixed(1)),
              level: lvl.mn,
              level_en: lvl.en,
              tone: lvl.tone,
            };
          });
      }
    }
  } catch {
    // Handled below
  }

  if (meteoItems.length === 0 && waqiStations.length === 0) {
    if (cachedEntry) {
      return NextResponse.json({ ...cachedEntry.data, cached: true });
    }
    return NextResponse.json(
      { error: 'Unable to fetch live air quality readings at this time.' },
      { status: 503 }
    );
  }

  const ubMeteoStations: AirStationReading[] = UB_STATIONS.map((spec, idx) => {
    const item = meteoItems[idx];
    const aqi = typeof item?.current?.us_aqi === 'number' ? Math.round(item.current.us_aqi) : 0;
    const pm25 = typeof item?.current?.pm2_5 === 'number' ? Number(item.current.pm2_5.toFixed(1)) : 0;
    const lvl = getAqiLevel(aqi);
    return {
      id: spec.id,
      name: spec.name_mn,
      name_en: spec.name_en,
      aqi,
      pm25,
      level: lvl.mn,
      level_en: lvl.en,
      tone: lvl.tone,
    };
  }).filter((s) => s.aqi > 0);

  const stations = waqiStations.length > 0 ? waqiStations : ubMeteoStations;
  const sortedAsc = [...stations].sort((a, b) => a.aqi - b.aqi);
  const sortedDesc = [...stations].sort((a, b) => b.aqi - a.aqi);

  const avgAqi =
    stations.length > 0
      ? Math.round(stations.reduce((sum, s) => sum + s.aqi, 0) / stations.length)
      : Math.round(meteoItems[1]?.current?.us_aqi ?? 0);

  const cityLevel = getAqiLevel(avgAqi);

  // Average hourly 24h history across UB stations from real Open-Meteo hourly arrays
  const primaryHourly = meteoItems[1]?.hourly ?? meteoItems[0]?.hourly;
  const hourlyTimes = primaryHourly?.time ?? [];
  const history = hourlyTimes
    .map((at, timeIdx) => {
      const vals = UB_STATIONS.map((_, stIdx) => meteoItems[stIdx]?.hourly?.us_aqi?.[timeIdx]).filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v)
      );
      const mean = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : avgAqi;
      return { at, avgAqi: mean };
    })
    .slice(-24);

  const ubCenterItem = meteoItems[1] ?? meteoItems[0];
  const darkhanItem = meteoItems[UB_STATIONS.length];
  const erdenetItem = meteoItems[UB_STATIONS.length + 1];

  const ubMetrics = toCityMetrics(ubCenterItem, avgAqi);
  const nowDate = new Date(nowMs);
  const nextRefreshDate = new Date(nowMs + CACHE_TTL_MS);
  const ubTimeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ulaanbaatar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(nowDate);

  const fresh: AirApiResponse = {
    avgAqi,
    level: cityLevel.mn,
    level_en: cityLevel.en,
    cached: false,
    isLive: true,
    updatedAt: ubTimeStr,
    updatedAtIso: nowDate.toISOString(),
    nextRefreshAtIso: nextRefreshDate.toISOString(),
    source: waqiStations.length > 0 ? 'WAQI + Open-Meteo Live' : 'Open-Meteo Live (Улаанбаатар)',
    stationCount: stations.length,
    pollutants: {
      pm25: ubMetrics.pm25,
      pm10: ubMetrics.pm10,
      so2: ubMetrics.so2,
      no2: ubMetrics.no2,
      co: ubMetrics.co,
    },
    stations,
    cities: {
      ulaanbaatar: ubMetrics,
      darkhan: toCityMetrics(darkhanItem),
      erdenet: toCityMetrics(erdenetItem),
    },
    cleanest3: sortedAsc.slice(0, 3).map((s) => ({
      name: s.name,
      name_en: s.name_en,
      aqi: s.aqi,
    })),
    polluted3: sortedDesc.slice(0, 3).map((s) => ({
      name: s.name,
      name_en: s.name_en,
      aqi: s.aqi,
    })),
    history,
  };

  cachedEntry = { data: fresh, expiresAt: nowMs + CACHE_TTL_MS };
  return NextResponse.json(fresh);
}
