import type { AirStationReading } from '@/lib/tenger-data';
import {
  getAimagById,
  SOUM_LOCATIONS,
  type AimagSpec,
  type SoumLocation,
} from '@/lib/mongolia-locations';

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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

export function formatDistance(distanceKm: number, lang: 'mn' | 'en'): string {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return '';
  if (distanceKm < 1) {
    const meters = Math.max(10, Math.round((distanceKm * 1000) / 10) * 10);
    return lang === 'mn' ? `${meters} м` : `${meters} m`;
  }
  const km = distanceKm < 10 ? distanceKm.toFixed(1) : Math.round(distanceKm).toString();
  return lang === 'mn' ? `${km} км` : `${km} km`;
}

export function findNearestSoum(
  lat: number,
  lon: number
): { soum: SoumLocation; aimag: AimagSpec; distanceKm: number } {
  let best = SOUM_LOCATIONS[0];
  let minDist = Infinity;

  for (const s of SOUM_LOCATIONS) {
    const d = haversineKm(lat, lon, s.lat, s.lon);
    if (d < minDist) {
      minDist = d;
      best = s;
    }
  }

  return {
    soum: best,
    aimag: getAimagById(best.aimagId),
    distanceKm: minDist,
  };
}

export function findNearestStation(
  lat: number,
  lon: number,
  stations: AirStationReading[]
): { station: AirStationReading; distanceKm: number } | null {
  let best: AirStationReading | null = null;
  let minDist = Infinity;

  for (const s of stations) {
    if (typeof s.lat !== 'number' || typeof s.lon !== 'number') continue;
    if (!Number.isFinite(s.lat) || !Number.isFinite(s.lon)) continue;
    const d = haversineKm(lat, lon, s.lat, s.lon);
    if (d < minDist) {
      minDist = d;
      best = s;
    }
  }

  if (!best) return null;
  return { station: best, distanceKm: minDist };
}
