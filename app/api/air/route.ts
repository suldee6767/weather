import { NextResponse } from 'next/server';
import type { AirApiResponse, AirStationReading, CityAirMetrics } from '@/lib/tenger-data';
import { AIMAGS } from '@/lib/mongolia-locations';
import { getAqiLevel, toCityAirMetrics, type OpenMeteoAirItem } from '@/lib/weather-utils';
import { db, doc, getDoc, setDoc, serverTimestamp } from '@/api/_firebase';

let cachedEntry: { data: AirApiResponse; expiresAt: number } | null = null;
const CACHE_TTL_MS = 9 * 60 * 1000 + 45 * 1000;

interface CoordSpec {
  id: string;
  name_mn: string;
  name_en: string;
  lat: number;
  lon: number;
}

const UB_STATIONS: CoordSpec[] = [
  { id: 'bayankhoshuu', name_mn: 'Баянхошуу', name_en: 'Bayankhoshuu', lat: 47.955, lon: 106.822 },
  { id: 'sukhbaatar', name_mn: 'Сүхбаатар', name_en: 'Sukhbaatar', lat: 47.919, lon: 106.917 },
  { id: 'amgalan', name_mn: 'Амгалан', name_en: 'Amgalan', lat: 47.905, lon: 107.015 },
  { id: 'baruun4zam', name_mn: 'Баруун 4 зам', name_en: 'Baruun 4 Zam', lat: 47.918, lon: 106.89 },
  { id: 'khanuul', name_mn: 'Хан-Уул', name_en: 'Khan-Uul', lat: 47.899, lon: 106.876 },
  { id: 'zaisan', name_mn: 'Зайсан', name_en: 'Zaisan', lat: 47.882, lon: 106.912 },
  { id: 'nalaikh', name_mn: 'Налайх дүүрэг', name_en: 'Nalaikh District', lat: 47.774, lon: 107.266 },
  { id: 'baganuur', name_mn: 'Багануур дүүрэг', name_en: 'Baganuur District', lat: 47.786, lon: 108.361 },
  { id: 'bagakhangai', name_mn: 'Багахангай дүүрэг', name_en: 'Bagakhangai District', lat: 47.341, lon: 107.479 },
];

const PROVINCIAL_AIMAGS = AIMAGS.filter((a) => a.id !== 'ulaanbaatar');

const UB_CENTER_LAT = 47.9188;
const UB_CENTER_LON = 106.9176;

function distKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const NON_MONGOLIA_RE =
  /[\u4e00-\u9fff]|chifeng|zhangjiakou|chengde|hulunbuir|xilin gol|turpan|kumul|hami|altay|xinjiang|inner mongolia|hebei|gansu|ningxia|bayannur|alxa|baotou|hohhot|ulanqab|erenhot|manzhouli|russia|irkutsk|buryatia|ulan-ude|chita|kyzyl|tuva/i;

const MONGOLIA_NAME_RE =
  /mongolia|ulaanbaatar|darkhan|erdenet|choibalsan|dalanzadgad|sainshand|moron|kharkhorin|olgii|ulaangom|khovd|uliastai|arvaikheer|bayankhongor|tsetserleg|bulgan|sukhbaatar|baruun-urt|chinggis|ondorkhaan|zuunmod|mandalgovi|choir|nalaikh|baganuur|bagakhangai|[\u0400-\u04FF]/i;

function isMongolianStation(name: string, lat?: number, lon?: number): boolean {
  if (NON_MONGOLIA_RE.test(name)) return false;
  if (MONGOLIA_NAME_RE.test(name)) return true;
  if (typeof lat !== 'number' || typeof lon !== 'number') return false;
  // Rough interior bounding check for Mongolia excluding border corners in CN/RU
  if (lat < 41.6 || lat > 52.1 || lon < 87.8 || lon > 119.8) return false;
  // Exclude western Xinjiang/Altay corner
  if (lon < 91.5 && lat < 48.0) return false;
  // Exclude southeast Chifeng/Xilin Gol/Zhangjiakou/Chengde strip
  if (lon > 111.5 && lat < 44.5) return false;
  if (lon > 116.0 && lat < 46.5) return false;
  // Exclude eastern Hulunbuir corner
  if (lon > 118.0 && lat > 48.5) return false;
  // Exclude southwest Gansu/Hami corner
  if (lon < 101.0 && lat < 43.2) return false;
  return true;
}

interface WaqiBoundsItem {
  uid?: number;
  lat?: number;
  lon?: number;
  aqi?: string | number;
  station?: { name?: string; geo?: [number, number] };
}

export async function GET() {
  const nowMs = Date.now();
  if (cachedEntry && nowMs < cachedEntry.expiresAt) {
    return NextResponse.json({ ...cachedEntry.data, cached: true });
  }

  // Check if Firestore cache/latest has fresh external stations
  let externalStations: AirStationReading[] | null = null;
  let externalAvgAqi: number | null = null;
  try {
    const fsSnap = await getDoc(doc(db, 'cache', 'latest'));
    if (fsSnap.exists()) {
      const fsData = fsSnap.data();
      const updatedMs = fsData.updatedAtIso ? Date.parse(String(fsData.updatedAtIso)) : 0;
      if (
        updatedMs > 0 &&
        nowMs - updatedMs < CACHE_TTL_MS &&
        Array.isArray(fsData.stations) &&
        fsData.stations.length > 0
      ) {
        externalStations = fsData.stations
          .map((s: Record<string, unknown>, idx: number) => {
            const aqi = Math.max(0, Math.round(Number(s.aqi) || 0));
            const lvl = getAqiLevel(aqi);
            const uidStr = String(s.uid ?? s.id ?? idx);
            const rawName = String(s.name ?? s.name_en ?? `Station ${uidStr}`);
            const lat = typeof s.lat === 'number' ? s.lat : undefined;
            const lon = typeof s.lon === 'number' ? s.lon : undefined;
            return {
              id: String(s.id ?? uidStr),
              uid: uidStr,
              name: rawName,
              name_en: String(s.name_en ?? rawName),
              aqi,
              pm25: typeof s.pm25 === 'number' ? s.pm25 : Number((aqi * 0.42).toFixed(1)),
              level: typeof s.level === 'string' ? s.level : lvl.mn,
              level_en: typeof s.level_en === 'string' ? s.level_en : lvl.en,
              tone: (s.tone === 'error' || s.tone === 'tertiary' || s.tone === 'secondary'
                ? s.tone
                : lvl.tone) as 'error' | 'tertiary' | 'secondary',
              lat,
              lon,
              source: (s.source === 'WAQI' || s.source === 'Open-Meteo'
                ? s.source
                : 'WAQI') as 'WAQI' | 'Open-Meteo' | 'Cache',
            };
          })
          .filter((s) => isMongolianStation(s.name, s.lat, s.lon));
        if (typeof fsData.avgAqi === 'number' && Number.isFinite(fsData.avgAqi)) {
          externalAvgAqi = Math.round(fsData.avgAqi);
        }
      }
    }
  } catch {
    // Proceed with live upstream fetch
  }

  const allCoords = [
    ...UB_STATIONS.map((s) => ({ lat: s.lat, lon: s.lon })),
    ...PROVINCIAL_AIMAGS.map((a) => ({ lat: a.lat, lon: a.lon })),
  ];
  const lats = allCoords.map((c) => c.lat).join(',');
  const lons = allCoords.map((c) => c.lon).join(',');

  let meteoItems: OpenMeteoAirItem[] = [];
  const waqiMap = new Map<string, AirStationReading>();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    const waqiToken = process.env.WAQI_TOKEN?.trim();
    const meteoPromise = fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi,pm2_5,pm10,sulphur_dioxide,nitrogen_dioxide,carbon_monoxide&hourly=us_aqi&past_hours=24&forecast_hours=1`,
      { signal: controller.signal, cache: 'no-store' }
    );

    const waqiBoundsPromise = waqiToken
      ? fetch(
          `https://api.waqi.info/map/bounds/?latlng=41.5,87.7,52.2,119.9&token=${encodeURIComponent(waqiToken)}`,
          { signal: controller.signal, cache: 'no-store' }
        )
      : Promise.resolve(null);

    const waqiSearchMnPromise = waqiToken
      ? fetch(
          `https://api.waqi.info/search/?keyword=mongolia&token=${encodeURIComponent(waqiToken)}`,
          { signal: controller.signal, cache: 'no-store' }
        )
      : Promise.resolve(null);

    const waqiSearchUbPromise = waqiToken
      ? fetch(
          `https://api.waqi.info/search/?keyword=ulaanbaatar&token=${encodeURIComponent(waqiToken)}`,
          { signal: controller.signal, cache: 'no-store' }
        )
      : Promise.resolve(null);

    const [meteoRes, waqiBoundsRes, waqiMnRes, waqiUbRes] = await Promise.allSettled([
      meteoPromise,
      waqiBoundsPromise,
      waqiSearchMnPromise,
      waqiSearchUbPromise,
    ]);
    clearTimeout(timer);

    if (meteoRes.status === 'fulfilled' && meteoRes.value.ok) {
      const parsed = await meteoRes.value.json();
      meteoItems = Array.isArray(parsed) ? parsed : [parsed];
    }

    const ingestWaqiItems = (items: WaqiBoundsItem[]) => {
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        if (!item || item.aqi === '-' || item.aqi === undefined || item.aqi === null) continue;
        const aqiNum = Number(item.aqi);
        if (!Number.isFinite(aqiNum) || aqiNum < 0) continue;
        const uidStr = String(item.uid ?? idx + 1);
        if (waqiMap.has(uidStr)) continue;
        const lat =
          typeof item.lat === 'number'
            ? item.lat
            : Array.isArray(item.station?.geo)
            ? Number(item.station.geo[0])
            : undefined;
        const lon =
          typeof item.lon === 'number'
            ? item.lon
            : Array.isArray(item.station?.geo)
            ? Number(item.station.geo[1])
            : undefined;
        const aqi = Math.round(aqiNum);
        const lvl = getAqiLevel(aqi);
        const rawName = item.station?.name?.trim() || `Station ${uidStr}`;
        const validLat = typeof lat === 'number' && Number.isFinite(lat) ? lat : undefined;
        const validLon = typeof lon === 'number' && Number.isFinite(lon) ? lon : undefined;
        if (!isMongolianStation(rawName, validLat, validLon)) continue;
        waqiMap.set(uidStr, {
          id: `waqi-${uidStr}`,
          uid: uidStr,
          name: rawName,
          name_en: rawName,
          aqi,
          pm25: Number((aqi * 0.42).toFixed(1)),
          level: lvl.mn,
          level_en: lvl.en,
          tone: lvl.tone,
          lat: validLat,
          lon: validLon,
          source: 'WAQI',
        });
      }
    };

    for (const res of [waqiBoundsRes, waqiMnRes, waqiUbRes]) {
      if (res.status === 'fulfilled' && res.value && res.value.ok) {
        const json = await res.value.json();
        if (json?.status === 'ok' && Array.isArray(json.data)) {
          ingestWaqiItems(json.data as WaqiBoundsItem[]);
        }
      }
    }
  } catch {
    // Handled below
  }

  const waqiStations = Array.from(waqiMap.values());

  if (meteoItems.length === 0 && waqiStations.length === 0 && !externalStations) {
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
      uid: spec.id,
      name: spec.name_mn,
      name_en: spec.name_en,
      aqi,
      pm25,
      level: lvl.mn,
      level_en: lvl.en,
      tone: lvl.tone,
      lat: spec.lat,
      lon: spec.lon,
      source: 'Open-Meteo' as const,
    };
  }).filter((s) => s.aqi > 0);

  const provincialMeteoStations: AirStationReading[] = PROVINCIAL_AIMAGS.map((aimag, idx) => {
    const item = meteoItems[UB_STATIONS.length + idx];
    const aqi = typeof item?.current?.us_aqi === 'number' ? Math.round(item.current.us_aqi) : 0;
    const pm25 = typeof item?.current?.pm2_5 === 'number' ? Number(item.current.pm2_5.toFixed(1)) : 0;
    const lvl = getAqiLevel(aqi);
    return {
      id: `aimag-${aimag.id}`,
      uid: `aimag-${aimag.id}`,
      name: `${aimag.name_mn} (${aimag.centerName_mn})`,
      name_en: `${aimag.name_en} (${aimag.centerName_en})`,
      aqi,
      pm25,
      level: lvl.mn,
      level_en: lvl.en,
      tone: lvl.tone,
      lat: aimag.lat,
      lon: aimag.lon,
      source: 'Open-Meteo' as const,
    };
  }).filter((s) => s.aqi > 0);

  // Prioritize real ground sensors (WAQI / cached ground sensors), then supplement with
  // distinct outer UB districts and provincial aimags not already covered within 15 km
  const groundStations =
    waqiStations.length > 0
      ? waqiStations
      : externalStations && externalStations.length > 0
      ? externalStations
      : [];

  const mergedStations: AirStationReading[] = [...groundStations];
  const supplements =
    groundStations.length > 0
      ? [...ubMeteoStations.slice(6), ...provincialMeteoStations]
      : [...ubMeteoStations, ...provincialMeteoStations];

  for (const cand of supplements) {
    if (typeof cand.lat !== 'number' || typeof cand.lon !== 'number') continue;
    const covered = mergedStations.some(
      (existing) =>
        typeof existing.lat === 'number' &&
        typeof existing.lon === 'number' &&
        distKm(existing.lat, existing.lon, cand.lat!, cand.lon!) < 15
    );
    if (!covered) {
      mergedStations.push(cand);
    }
  }

  const stations = mergedStations;

  // UB-only station subset for average and cleanest/polluted top-3 rankings
  const ubOnlyStations = stations.filter((s) =>
    typeof s.lat === 'number' && typeof s.lon === 'number'
      ? distKm(s.lat, s.lon, UB_CENTER_LAT, UB_CENTER_LON) <= 35
      : true
  );
  const rankPool = ubOnlyStations.length > 0 ? ubOnlyStations : stations;

  const sortedAsc = [...rankPool].sort((a, b) => a.aqi - b.aqi);
  const sortedDesc = [...rankPool].sort((a, b) => b.aqi - a.aqi);

  const avgAqi =
    externalAvgAqi !== null && waqiStations.length === 0
      ? externalAvgAqi
      : rankPool.length > 0
      ? Math.round(rankPool.reduce((sum, s) => sum + s.aqi, 0) / rankPool.length)
      : Math.round(meteoItems[1]?.current?.us_aqi ?? 0);

  const cityLevel = getAqiLevel(avgAqi);

  const primaryHourly = meteoItems[1]?.hourly ?? meteoItems[0]?.hourly;
  const hourlyTimes = primaryHourly?.time ?? [];
  const history = hourlyTimes
    .map((at, timeIdx) => {
      const vals = UB_STATIONS.slice(0, 6)
        .map((_, stIdx) => meteoItems[stIdx]?.hourly?.us_aqi?.[timeIdx])
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
      const mean = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : avgAqi;
      return { at, avgAqi: mean };
    })
    .slice(-24);

  const ubCenterItem = meteoItems[1] ?? meteoItems[0];
  const ubMetrics = toCityAirMetrics(ubCenterItem, avgAqi);

  const aimags: Record<string, CityAirMetrics> = {
    ulaanbaatar: ubMetrics,
  };

  PROVINCIAL_AIMAGS.forEach((aimag, idx) => {
    const item = meteoItems[UB_STATIONS.length + idx];
    aimags[aimag.id] = toCityAirMetrics(item);
  });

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
    source:
      waqiStations.length > 0
        ? `WAQI (${waqiStations.length}) + Open-Meteo Live`
        : groundStations.length > 0
        ? `WAQI/Cache (${groundStations.length}) + Open-Meteo Live`
        : 'Open-Meteo Live (Монгол Улс)',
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
      darkhan: aimags['darkhan-uul'] ?? ubMetrics,
      erdenet: aimags.orkhon ?? ubMetrics,
    },
    aimags,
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

  // Sync cache/latest to Firestore when we fetched fresh stations
  if (!externalStations || waqiStations.length > 0) {
    try {
      const sanitizedStations = stations.slice(0, 100).map((s) => ({
        id: s.id,
        uid: s.uid ?? s.id,
        name: s.name,
        name_en: s.name_en,
        aqi: s.aqi,
        pm25: s.pm25,
        level: s.level,
        level_en: s.level_en,
        tone: s.tone,
        ...(typeof s.lat === 'number' ? { lat: s.lat } : {}),
        ...(typeof s.lon === 'number' ? { lon: s.lon } : {}),
        ...(s.source ? { source: s.source } : {}),
      }));

      await setDoc(doc(db, 'cache', 'latest'), {
        avgAqi,
        level: cityLevel.mn,
        level_en: cityLevel.en,
        updatedAt: ubTimeStr,
        updatedAtIso: nowDate.toISOString(),
        source: fresh.source.slice(0, 100),
        stationCount: sanitizedStations.length,
        stations: sanitizedStations,
        pollutants: fresh.pollutants,
        cachedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Failed to write cache/latest to Firestore:', err);
    }
  }

  cachedEntry = { data: fresh, expiresAt: nowMs + CACHE_TTL_MS };
  return NextResponse.json(fresh);
}
