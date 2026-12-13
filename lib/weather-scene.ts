export type WeatherSceneCondition = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow';
export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

export interface WeatherBgPreview {
  id: string;
  hour: number;
  minute: number;
  cond: WeatherSceneCondition;
  windSpeed?: number;
}

export const WEATHER_SCENE_PRESETS: Array<
  WeatherBgPreview & { label_mn: string; label_en: string }
> = [
  {
    id: 'dawn-rain',
    hour: 7,
    minute: 0,
    cond: 'rain',
    windSpeed: 5.5,
    label_mn: '07:00 · Өглөөний бороо',
    label_en: '07:00 · Morning Rain',
  },
  {
    id: 'day-clear',
    hour: 13,
    minute: 30,
    cond: 'clear',
    windSpeed: 2.5,
    label_mn: '13:30 · Нартай цэлмэг',
    label_en: '13:30 · Sunny Clear',
  },
  {
    id: 'dusk-cloudy',
    hour: 18,
    minute: 30,
    cond: 'cloudy',
    windSpeed: 4.0,
    label_mn: '18:30 · Үдшийн үүл',
    label_en: '18:30 · Dusk Clouds',
  },
  {
    id: 'night-snow',
    hour: 22,
    minute: 0,
    cond: 'snow',
    windSpeed: 3.5,
    label_mn: '22:00 · Шөнийн цас',
    label_en: '22:00 · Night Snow',
  },
  {
    id: 'night-clear',
    hour: 23,
    minute: 30,
    cond: 'clear',
    windSpeed: 1.5,
    label_mn: '23:30 · Одтой шөнө',
    label_en: '23:30 · Starry Night',
  },
];

export function normalizeWeatherCondition(
  condEn?: string | null,
  condMn?: string | null
): WeatherSceneCondition {
  const en = (condEn ?? '').toLowerCase();
  const mn = (condMn ?? '').toLowerCase();

  if (
    en.includes('snow') ||
    en.includes('sleet') ||
    en.includes('blizzard') ||
    mn.includes('цас')
  ) {
    return 'snow';
  }
  if (
    en.includes('precip') ||
    en.includes('rain') ||
    en.includes('drizzle') ||
    en.includes('shower') ||
    en.includes('storm') ||
    en.includes('thunder') ||
    mn.includes('бороо') ||
    mn.includes('хур тунадас') ||
    mn.includes('аянга')
  ) {
    return 'rain';
  }
  if (en.includes('fog') || en.includes('mist') || en.includes('haze') || mn.includes('манан')) {
    return 'fog';
  }
  if (en.includes('partly') || mn.includes('багавтар')) {
    return 'partly';
  }
  if (en.includes('overcast') || en.includes('cloud') || mn.includes('үүл')) {
    return 'cloudy';
  }
  return 'clear';
}

export function getDayPhase(hour: number): DayPhase {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

export function parseLiveHourMinute(weatherTime?: string | null): {
  hour: number;
  minute: number;
  label: string;
} {
  if (weatherTime) {
    const match = weatherTime.trim().match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      const h = Math.min(23, Math.max(0, Number(match[1])));
      const m = Math.min(59, Math.max(0, Number(match[2])));
      return {
        hour: h,
        minute: m,
        label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
      };
    }
  }

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ulaanbaatar',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '12') % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0') % 60;
    return {
      hour: h,
      minute: m,
      label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    };
  } catch {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    return {
      hour: h,
      minute: m,
      label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    };
  }
}

export function getConditionLabel(cond: WeatherSceneCondition, lang: 'mn' | 'en'): string {
  switch (cond) {
    case 'rain':
      return lang === 'mn' ? 'Бороотой' : 'Rain';
    case 'snow':
      return lang === 'mn' ? 'Цастай' : 'Snow';
    case 'fog':
      return lang === 'mn' ? 'Манантай' : 'Foggy';
    case 'cloudy':
      return lang === 'mn' ? 'Үүлэрхэг' : 'Cloudy';
    case 'partly':
      return lang === 'mn' ? 'Багавтар үүлтэй' : 'Partly Cloudy';
    case 'clear':
    default:
      return lang === 'mn' ? 'Цэлмэг' : 'Clear';
  }
}

export function getPhaseLabel(phase: DayPhase, lang: 'mn' | 'en'): string {
  switch (phase) {
    case 'dawn':
      return lang === 'mn' ? 'Өглөө эрт' : 'Early Morning';
    case 'day':
      return lang === 'mn' ? 'Өдөр' : 'Daytime';
    case 'dusk':
      return lang === 'mn' ? 'Орой / Бүрэнхий' : 'Evening / Dusk';
    case 'night':
    default:
      return lang === 'mn' ? 'Шөнө' : 'Night';
  }
}
