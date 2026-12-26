import { NextRequest, NextResponse } from 'next/server';
import { CITY_WEATHER, type LocationDetailResponse } from '@/lib/tenger-data';
import { getAimagById, getSoumById } from '@/lib/mongolia-locations';
import { findNearestSoum } from '@/lib/geo-utils';
import {
  parseOpenMeteoForecast,
  toCityAirMetrics,
  type OpenMeteoAirItem,
  type OpenMeteoForecastItem,
} from '@/lib/weather-utils';

const locationCache = new Map<string, { data: LocationDetailResponse; expiresAt: number }>();
const CACHE_TTL_MS = 9 * 60 * 1000 + 45 * 1000;

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')?.trim() || '';
  const latParam = req.nextUrl.searchParams.get('lat');
  const lonParam = req.nextUrl.searchParams.get('lon');

  const parsedLat = latParam !== null ? Number(latParam) : NaN;
  const parsedLon = lonParam !== null ? Number(lonParam) : NaN;
  const isGps =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLon) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLon >= -180 &&
    parsedLon <= 180;

  let queryLat = 0;
  let queryLon = 0;
  let cacheKey = '';
  let soum = getSoumById(id);
  let aimag = soum ? getAimagById(soum.aimagId) : undefined;

  if (isGps) {
    queryLat = parsedLat;
    queryLon = parsedLon;
    const roundedLat = parsedLat.toFixed(3);
    const roundedLon = parsedLon.toFixed(3);
    cacheKey = `gps:${roundedLat},${roundedLon}`;
    const nearest = findNearestSoum(parsedLat, parsedLon);
    soum = nearest.soum;
    aimag = nearest.aimag;
  } else {
    if (!soum) {
      return NextResponse.json({ error: 'Location not found' }, { status: 404 });
    }
    aimag = getAimagById(soum.aimagId);
    queryLat = soum.lat;
    queryLon = soum.lon;
    cacheKey = soum.id;
  }

  if (!soum || !aimag) {
    return NextResponse.json({ error: 'Location not found' }, { status: 404 });
  }

  const nowMs = Date.now();
  const cached = locationCache.get(cacheKey);
  if (cached && nowMs < cached.expiresAt) {
    return NextResponse.json({ ...cached.data, cached: true });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${queryLat}&longitude=${queryLon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,dew_point_2m,is_day&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,wind_direction_10m,weather_code,is_day,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&timezone=Asia%2FUlaanbaatar&forecast_days=7`;
    const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${queryLat}&longitude=${queryLon}&current=us_aqi,pm2_5,pm10,sulphur_dioxide,nitrogen_dioxide,carbon_monoxide&hourly=us_aqi&past_hours=24&forecast_hours=1`;

    const [weatherRes, airRes] = await Promise.allSettled([
      fetch(weatherUrl, { signal: controller.signal, cache: 'no-store' }),
      fetch(airUrl, { signal: controller.signal, cache: 'no-store' }),
    ]);
    clearTimeout(timer);

    const weatherJson: OpenMeteoForecastItem | undefined =
      weatherRes.status === 'fulfilled' && weatherRes.value.ok
        ? await weatherRes.value.json()
        : undefined;

    const airJson: OpenMeteoAirItem | undefined =
      airRes.status === 'fulfilled' && airRes.value.ok
        ? await airRes.value.json()
        : undefined;

    const hasRealWeather = typeof weatherJson?.current?.temperature_2m === 'number';
    const hasRealAir = typeof airJson?.current?.us_aqi === 'number';

    if (!hasRealWeather && cached) {
      return NextResponse.json({ ...cached.data, cached: true });
    }
    if (!hasRealWeather) {
      return NextResponse.json(
        { error: 'Unable to fetch location weather right now' },
        { status: 503 }
      );
    }

    const displayNameMn =
      soum.id === 'ub-sukhbaatar' && !isGps
        ? 'Улаанбаатар'
        : `${soum.name_mn} · ${aimag.name_mn}`;
    const displayNameEn =
      soum.id === 'ub-sukhbaatar' && !isGps
        ? 'Ulaanbaatar'
        : `${soum.name_en} · ${aimag.name_en}`;

    const weather = parseOpenMeteoForecast(weatherJson, {
      name_mn: displayNameMn,
      name_en: displayNameEn,
      lat: queryLat,
      lon: queryLon,
      elev: soum.isCenter ? aimag.elev : soum.elev,
      fallback: CITY_WEATHER.ulaanbaatar,
    });

    const air = hasRealAir
      ? toCityAirMetrics(airJson)
      : cached?.data.air ?? toCityAirMetrics(airJson);
    const hourlyTimes = airJson?.hourly?.time ?? [];
    const hourlyAqi = airJson?.hourly?.us_aqi ?? [];
    const history = hourlyTimes.length > 0
      ? hourlyTimes
          .map((at, idx) => {
            const v = hourlyAqi[idx];
            if (typeof v !== 'number' || !Number.isFinite(v)) return null;
            return {
              at,
              avgAqi: Math.round(v),
            };
          })
          .filter((pt): pt is { at: string; avgAqi: number } => pt !== null)
          .slice(-24)
      : cached?.data.history ?? [];

    const ubTimeStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ulaanbaatar',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(nowMs));

    const payload: LocationDetailResponse = {
      locationId: isGps ? 'gps' : soum.id,
      aimagId: aimag.id,
      name_mn: soum.name_mn,
      name_en: soum.name_en,
      aimagName_mn: aimag.name_mn,
      aimagName_en: aimag.name_en,
      weather,
      air,
      history,
      updatedAt: ubTimeStr,
      cached: false,
      lat: queryLat,
      lon: queryLon,
      isGps,
    };

    if (hasRealWeather && hasRealAir) {
      locationCache.set(cacheKey, { data: payload, expiresAt: nowMs + CACHE_TTL_MS });
    }
    return NextResponse.json(payload);
  } catch {
    if (cached) {
      return NextResponse.json({ ...cached.data, cached: true });
    }
    return NextResponse.json(
      { error: 'Unable to fetch location weather and air quality' },
      { status: 503 }
    );
  }
}
