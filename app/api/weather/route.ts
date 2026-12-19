import { NextResponse } from 'next/server';
import { CITY_WEATHER, type CityKey, type LiveCityWeather } from '@/lib/tenger-data';
import { AIMAGS, type AimagId } from '@/lib/mongolia-locations';
import { parseOpenMeteoForecast, type OpenMeteoForecastItem } from '@/lib/weather-utils';

let cachedWeather: {
  cities: Record<CityKey, LiveCityWeather>;
  aimags: Record<AimagId, LiveCityWeather>;
  expiresAt: number;
} | null = null;

const CACHE_TTL_MS = 9 * 60 * 1000 + 45 * 1000;

export async function GET() {
  const nowMs = Date.now();
  if (cachedWeather && nowMs < cachedWeather.expiresAt) {
    return NextResponse.json({
      cached: true,
      cities: cachedWeather.cities,
      aimags: cachedWeather.aimags,
    });
  }

  try {
    const lats = AIMAGS.map((a) => a.lat).join(',');
    const lons = AIMAGS.map((a) => a.lon).join(',');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,dew_point_2m,is_day&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,wind_direction_10m,weather_code,is_day,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&timezone=Asia%2FUlaanbaatar&forecast_days=7`,
      { signal: controller.signal, cache: 'no-store' }
    );
    clearTimeout(timer);

    if (res.ok) {
      const parsed = await res.json();
      const items: OpenMeteoForecastItem[] = Array.isArray(parsed) ? parsed : [parsed];
      const aimags = {} as Record<AimagId, LiveCityWeather>;
      let validCount = 0;

      AIMAGS.forEach((spec, idx) => {
        if (typeof items[idx]?.current?.temperature_2m === 'number') {
          validCount += 1;
        }
        const fallbackBase =
          spec.id === 'darkhan-uul'
            ? CITY_WEATHER.darkhan
            : spec.id === 'orkhon'
            ? CITY_WEATHER.erdenet
            : CITY_WEATHER.ulaanbaatar;

        const parsedItem = parseOpenMeteoForecast(items[idx], {
          name_mn: spec.id === 'ulaanbaatar' ? spec.name_mn : `${spec.name_mn} (${spec.centerName_mn})`,
          name_en: spec.id === 'ulaanbaatar' ? spec.name_en : `${spec.name_en} (${spec.centerName_en})`,
          lat: spec.lat,
          lon: spec.lon,
          elev: spec.elev,
          fallback: fallbackBase,
        });

        aimags[spec.id] = parsedItem;
      });

      const cities: Record<CityKey, LiveCityWeather> = {
        ulaanbaatar: aimags.ulaanbaatar,
        darkhan: {
          ...aimags['darkhan-uul'],
          key: 'darkhan',
          name_mn: CITY_WEATHER.darkhan.name_mn,
          name_en: CITY_WEATHER.darkhan.name_en,
        },
        erdenet: {
          ...aimags.orkhon,
          key: 'erdenet',
          name_mn: CITY_WEATHER.erdenet.name_mn,
          name_en: CITY_WEATHER.erdenet.name_en,
        },
      };

      if (validCount === AIMAGS.length) {
        cachedWeather = { cities, aimags, expiresAt: nowMs + CACHE_TTL_MS };
      }
      return NextResponse.json({ cached: false, cities, aimags });
    }
  } catch {
    // Handled below
  }

  if (cachedWeather) {
    return NextResponse.json({
      cached: true,
      cities: cachedWeather.cities,
      aimags: cachedWeather.aimags,
    });
  }
  return NextResponse.json({ error: 'Unable to fetch live weather forecast' }, { status: 503 });
}
