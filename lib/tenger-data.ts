export type Language = 'mn' | 'en';
export type CityKey = 'ulaanbaatar' | 'darkhan' | 'erdenet';
export type RadarLayer = 'precip' | 'aqi' | 'wind' | 'temp';

export interface HourlySlot {
  time_mn: string;
  time_en: string;
  icon: 'moon' | 'cloud' | 'snow' | 'sun';
  tempC: number;
}

export interface DailySlot {
  day_mn: string;
  day_en: string;
  icon: 'sun' | 'snow' | 'partly';
  lowC: number;
  highC: number;
  barPct: number;
  accent?: 'precip' | 'primary';
}

export interface CityWeather {
  key: CityKey;
  name_mn: string;
  name_en: string;
  coords: string;
  time: string;
  tempC: number;
  feelsC: number;
  highC: number;
  lowC: number;
  cond_mn: string;
  cond_en: string;
  windSpeed: number;
  windDir_mn: string;
  windDir_en: string;
  windGust: number;
  pressure: number;
  pressureTrend_mn: string;
  pressureTrend_en: string;
  humidity: number;
  dewPointC: number;
  aqi: number;
  aqiLevel_mn: string;
  aqiLevel_en: string;
  pm25: number;
  pm10: number;
  so2: number;
  no2: number;
  co: number;
  hourly: HourlySlot[];
  weekly: DailySlot[];
}

export const CITY_WEATHER: Record<CityKey, CityWeather> = {
  ulaanbaatar: {
    key: 'ulaanbaatar',
    name_mn: 'Улаанбаатар',
    name_en: 'Ulaanbaatar',
    coords: '47.92°N, 106.91°E • 1,350 м',
    time: '18:45',
    tempC: -14,
    feelsC: -19,
    highC: -9,
    lowC: -21,
    cond_mn: 'Цэлмэг',
    cond_en: 'Clear',
    windSpeed: 5.4,
    windDir_mn: 'Баруун хойд (NW)',
    windDir_en: 'Northwest (NW)',
    windGust: 9,
    pressure: 1024,
    pressureTrend_mn: 'Тогтвортой • +1.8 гПа / 3 цаг',
    pressureTrend_en: 'Steady • +1.8 hPa / 3 hr',
    humidity: 62,
    dewPointC: -19,
    aqi: 138,
    aqiLevel_mn: 'Дунд зэрэг',
    aqiLevel_en: 'Moderate',
    pm25: 51.2,
    pm10: 88.4,
    so2: 24,
    no2: 38,
    co: 1.4,
    hourly: [
      { time_mn: 'Одоо', time_en: 'Now', icon: 'moon', tempC: -14 },
      { time_mn: '21:00', time_en: '21:00', icon: 'moon', tempC: -17 },
      { time_mn: '00:00', time_en: '00:00', icon: 'cloud', tempC: -19 },
      { time_mn: '03:00', time_en: '03:00', icon: 'snow', tempC: -21 },
      { time_mn: '06:00', time_en: '06:00', icon: 'cloud', tempC: -20 },
      { time_mn: '09:00', time_en: '09:00', icon: 'sun', tempC: -13 },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', icon: 'sun', lowC: -21, highC: -9, barPct: 75, accent: 'primary' },
      { day_mn: 'Ням', day_en: 'Sun', icon: 'snow', lowC: -22, highC: -11, barPct: 66, accent: 'precip' },
      { day_mn: 'Даваа', day_en: 'Mon', icon: 'partly', lowC: -23, highC: -12, barPct: 50, accent: 'primary' },
    ],
  },
  darkhan: {
    key: 'darkhan',
    name_mn: 'Дархан',
    name_en: 'Darkhan',
    coords: '49.49°N, 105.92°E • 705 м',
    time: '18:45',
    tempC: -12,
    feelsC: -16,
    highC: -7,
    lowC: -19,
    cond_mn: 'Багавтар үүлтэй',
    cond_en: 'Partly Cloudy',
    windSpeed: 3.8,
    windDir_mn: 'Хойд (N)',
    windDir_en: 'North (N)',
    windGust: 6,
    pressure: 1021,
    pressureTrend_mn: 'Бага зэрэг өсөлт • +0.9 гПа / 3 цаг',
    pressureTrend_en: 'Rising slightly • +0.9 hPa / 3 hr',
    humidity: 58,
    dewPointC: -18,
    aqi: 92,
    aqiLevel_mn: 'Хэвийн',
    aqiLevel_en: 'Fair',
    pm25: 31.4,
    pm10: 54.0,
    so2: 14,
    no2: 26,
    co: 0.9,
    hourly: [
      { time_mn: 'Одоо', time_en: 'Now', icon: 'moon', tempC: -12 },
      { time_mn: '21:00', time_en: '21:00', icon: 'cloud', tempC: -14 },
      { time_mn: '00:00', time_en: '00:00', icon: 'cloud', tempC: -17 },
      { time_mn: '03:00', time_en: '03:00', icon: 'moon', tempC: -19 },
      { time_mn: '06:00', time_en: '06:00', icon: 'cloud', tempC: -18 },
      { time_mn: '09:00', time_en: '09:00', icon: 'sun', tempC: -10 },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', icon: 'partly', lowC: -19, highC: -7, barPct: 72, accent: 'primary' },
      { day_mn: 'Ням', day_en: 'Sun', icon: 'sun', lowC: -20, highC: -8, barPct: 68, accent: 'primary' },
      { day_mn: 'Даваа', day_en: 'Mon', icon: 'snow', lowC: -21, highC: -10, barPct: 54, accent: 'precip' },
    ],
  },
  erdenet: {
    key: 'erdenet',
    name_mn: 'Эрдэнэт',
    name_en: 'Erdenet',
    coords: '49.03°N, 104.08°E • 1,280 м',
    time: '18:45',
    tempC: -13,
    feelsC: -18,
    highC: -8,
    lowC: -20,
    cond_mn: 'Салхитай',
    cond_en: 'Windy',
    windSpeed: 6.2,
    windDir_mn: 'Баруун (W)',
    windDir_en: 'West (W)',
    windGust: 11,
    pressure: 1019,
    pressureTrend_mn: 'Тогтвортой • +0.4 гПа / 3 цаг',
    pressureTrend_en: 'Steady • +0.4 hPa / 3 hr',
    humidity: 54,
    dewPointC: -20,
    aqi: 68,
    aqiLevel_mn: 'Хэвийн',
    aqiLevel_en: 'Fair',
    pm25: 19.6,
    pm10: 39.2,
    so2: 11,
    no2: 19,
    co: 0.7,
    hourly: [
      { time_mn: 'Одоо', time_en: 'Now', icon: 'cloud', tempC: -13 },
      { time_mn: '21:00', time_en: '21:00', icon: 'moon', tempC: -16 },
      { time_mn: '00:00', time_en: '00:00', icon: 'moon', tempC: -18 },
      { time_mn: '03:00', time_en: '03:00', icon: 'cloud', tempC: -20 },
      { time_mn: '06:00', time_en: '06:00', icon: 'snow', tempC: -19 },
      { time_mn: '09:00', time_en: '09:00', icon: 'sun', tempC: -11 },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', icon: 'partly', lowC: -20, highC: -8, barPct: 70, accent: 'primary' },
      { day_mn: 'Ням', day_en: 'Sun', icon: 'snow', lowC: -21, highC: -9, barPct: 60, accent: 'precip' },
      { day_mn: 'Даваа', day_en: 'Mon', icon: 'sun', lowC: -19, highC: -7, barPct: 78, accent: 'primary' },
    ],
  },
};

export interface DistrictStation {
  name_mn: string;
  name_en: string;
  aqi: number;
  pm25: number;
  badge_mn: string;
  badge_en: string;
  tone: 'error' | 'tertiary' | 'secondary';
}

export const DISTRICT_STATIONS: DistrictStation[] = [
  { name_mn: 'Баянхошуу', name_en: 'Bayankhoshuu', aqi: 186, pm25: 94.0, badge_mn: 'Муу', badge_en: 'Poor', tone: 'error' },
  { name_mn: 'Баруун 4 зам', name_en: 'Baruun 4 Zam', aqi: 138, pm25: 51.2, badge_mn: 'Дунд', badge_en: 'Moderate', tone: 'tertiary' },
  { name_mn: 'Амгалан', name_en: 'Amgalan', aqi: 124, pm25: 44.8, badge_mn: 'Дунд', badge_en: 'Moderate', tone: 'tertiary' },
  { name_mn: 'Зайсан', name_en: 'Zaisan', aqi: 48, pm25: 11.4, badge_mn: 'Сайн', badge_en: 'Good', tone: 'secondary' },
];

export interface AtmosphericStation {
  key: 'bayanzurkh' | 'sukhbaatar' | 'songinokhairkhan' | 'khanuul' | 'zaisan';
  name_mn: string;
  name_en: string;
  time: string;
  aqi: number;
  status_mn: string;
  status_en: string;
  pm25: number;
  tempC: number;
  windMs: number;
  dotLeft: string;
  advice_mn: string;
  advice_en: string;
  adviceSub_mn: string;
  adviceSub_en: string;
  bgLight: string;
}

export const ATMOSPHERIC_STATIONS: AtmosphericStation[] = [
  {
    key: 'bayanzurkh',
    name_mn: 'Баянзүрх',
    name_en: 'Bayanzurkh',
    time: '08:00',
    aqi: 182,
    status_mn: 'Муу',
    status_en: 'Unhealthy',
    pm25: 115,
    tempC: -24,
    windMs: 1,
    dotLeft: '58%',
    advice_mn: 'Гадуур удаан бүү бай. Маск зүү.',
    advice_en: 'Avoid prolonged outdoor time. Wear a mask.',
    adviceSub_mn: 'Үгүй бол: ханиалга, харшил.',
    adviceSub_en: 'Otherwise: coughing, irritation.',
    bgLight: 'linear-gradient(155deg, #efe7da 0%, #d4bfa5 55%, #a78d70 100%)',
  },
  {
    key: 'sukhbaatar',
    name_mn: 'Сүхбаатар',
    name_en: 'Sukhbaatar',
    time: '08:00',
    aqi: 241,
    status_mn: 'Маш муу',
    status_en: 'Very Unhealthy',
    pm25: 162,
    tempC: -23,
    windMs: 1,
    dotLeft: '78%',
    advice_mn: 'Гадаа гарахгүй байхыг зөвлөж байна.',
    advice_en: 'Stay indoors and limit all outdoor exertion.',
    adviceSub_mn: 'Үгүй бол: амьсгал давчдах эрсдэлтэй.',
    adviceSub_en: 'Otherwise: respiratory distress risk.',
    bgLight: 'linear-gradient(155deg, #eadcd2 0%, #c8a894 55%, #9b7360 100%)',
  },
  {
    key: 'songinokhairkhan',
    name_mn: 'Сонгинохайрхан',
    name_en: 'Songinokhairkhan',
    time: '08:00',
    aqi: 312,
    status_mn: 'Аюултай',
    status_en: 'Hazardous',
    pm25: 210,
    tempC: -25,
    windMs: 0.5,
    dotLeft: '92%',
    advice_mn: 'Яаралтай агаар шүүгч ажиллуулж цонхоо битүүмжил.',
    advice_en: 'Run HEPA purifier immediately and seal windows.',
    adviceSub_mn: 'Үгүй бол: эрүүл мэндэд ноцтой эрсдэлтэй.',
    adviceSub_en: 'Otherwise: serious health impact.',
    bgLight: 'linear-gradient(155deg, #e5d5cf 0%, #be988c 55%, #8c5e54 100%)',
  },
  {
    key: 'khanuul',
    name_mn: 'Хан-Уул',
    name_en: 'Khan-Uul',
    time: '08:00',
    aqi: 74,
    status_mn: 'Дунд',
    status_en: 'Moderate',
    pm25: 22,
    tempC: -18,
    windMs: 2,
    dotLeft: '25%',
    advice_mn: 'Эмзэг бүлгийн хүмүүс анхаарах.',
    advice_en: 'Sensitive groups should take moderate precautions.',
    adviceSub_mn: 'Өглөө эрт гадаа дасгал хийхээс зайлсхий.',
    adviceSub_en: 'Avoid strenuous early morning outdoor workouts.',
    bgLight: 'linear-gradient(155deg, #e6eef4 0%, #c6d6e6 55%, #9cb5ce 100%)',
  },
  {
    key: 'zaisan',
    name_mn: 'Зайсан',
    name_en: 'Zaisan',
    time: '14:00',
    aqi: 41,
    status_mn: 'Сайн',
    status_en: 'Good',
    pm25: 8,
    tempC: -12,
    windMs: 3,
    dotLeft: '14%',
    advice_mn: 'Салхилахад тохиромжтой. Цонхоо 15 минут нээ.',
    advice_en: 'Great air for a walk. Air out rooms for 15 mins.',
    adviceSub_mn: 'Агаар цэвэр, үзэгдэх орчин сайн байна.',
    adviceSub_en: 'Air is crisp and visibility is clear.',
    bgLight: 'linear-gradient(155deg, #cbe7fb 0%, #a5d4f7 50%, #c1c8f2 100%)',
  },
];

export const RECOMMENDED_PALETTES = [
  { id: 'sand', name_mn: 'Утаатай элс', name_en: 'Smoky Sand', colors: ['#EFE7DA', '#D4BFA5', '#A78D70'] },
  { id: 'sky', name_mn: 'Цэлмэг тэнгэр', name_en: 'Clear Sky', colors: ['#CBE7FB', '#A5D4F7', '#C1C8F2'] },
  { id: 'sunset', name_mn: 'Нар жаргалт', name_en: 'Sunset Glow', colors: ['#F97316', '#DC2626', '#7C3AED'] },
  { id: 'aurora', name_mn: 'Шөнийн туяа', name_en: 'Night Aurora', colors: ['#0F172A', '#1E3A8A', '#0284C7', '#10B981'] },
  { id: 'peach', name_mn: 'Дулаан тоор', name_en: 'Warm Peach', colors: ['#FFEDD5', '#FDBA74', '#FB7185'] },
];

export const DEFAULT_LIGHT_BG = 'linear-gradient(155deg, #efe7da 0%, #d4bfa5 55%, #a78d70 100%)';
export const DEFAULT_DARK_BG = 'linear-gradient(155deg, #0d1526 0%, #162238 55%, #1e2d47 100%)';

export interface AirStationReading {
  id: string;
  name: string;
  name_en: string;
  aqi: number;
  pm25: number;
  level: string;
  level_en: string;
  tone: 'error' | 'tertiary' | 'secondary';
}

export interface CityAirMetrics {
  aqi: number;
  level: string;
  level_en: string;
  pm25: number;
  pm10: number;
  so2: number;
  no2: number;
  co: number;
}

export interface AirApiResponse {
  avgAqi: number;
  level: string;
  level_en: string;
  cached: boolean;
  isLive: boolean;
  updatedAt: string;
  updatedAtIso: string;
  nextRefreshAtIso: string;
  source: string;
  stationCount: number;
  pollutants: {
    pm25: number;
    pm10: number;
    so2: number;
    no2: number;
    co: number;
  };
  stations: AirStationReading[];
  cities: Record<CityKey, CityAirMetrics>;
  cleanest3: { name: string; name_en: string; aqi: number }[];
  polluted3: { name: string; name_en: string; aqi: number }[];
  history: { at: string; avgAqi: number }[];
}
