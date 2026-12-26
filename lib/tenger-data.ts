export type Language = 'mn' | 'en';
export type CityKey = 'ulaanbaatar' | 'darkhan' | 'erdenet';
export type RadarLayer = 'precip' | 'aqi' | 'wind' | 'temp';

export interface HourlySlot {
  time_mn: string;
  time_en: string;
  icon: 'moon' | 'cloud' | 'snow' | 'sun';
  tempC: number;
  feelsC?: number;
  windSpeed?: number;
  windDirShort_mn?: string;
  windDirShort_en?: string;
  humidity?: number;
  precipProb?: number;
  cond_mn?: string;
  cond_en?: string;
}

export interface DailySlot {
  day_mn: string;
  day_en: string;
  dateStr?: string;
  icon: 'sun' | 'snow' | 'partly';
  cond_mn?: string;
  cond_en?: string;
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
    time: '10:39',
    tempC: -24,
    feelsC: -29,
    highC: -17,
    lowC: -29,
    cond_mn: 'Багавтар үүлтэй',
    cond_en: 'Partly Cloudy',
    windSpeed: 1.1,
    windDir_mn: 'Зүүн (E)',
    windDir_en: 'East (E)',
    windGust: 2.5,
    pressure: 1024,
    pressureTrend_mn: 'Тогтвортой • +1.8 гПа / 3 цаг',
    pressureTrend_en: 'Steady • +1.8 hPa / 3 hr',
    humidity: 62,
    dewPointC: -28,
    aqi: 84,
    aqiLevel_mn: 'Дунд зэрэг',
    aqiLevel_en: 'Moderate',
    pm25: 51.2,
    pm10: 88.4,
    so2: 24,
    no2: 38,
    co: 1.4,
    hourly: [
      { time_mn: '10:00', time_en: '10:00', icon: 'cloud', tempC: -26, feelsC: -31, windSpeed: 1.1, windDirShort_mn: 'З', windDirShort_en: 'E', humidity: 62, precipProb: 0, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '11:00', time_en: '11:00', icon: 'cloud', tempC: -23, feelsC: -28, windSpeed: 1.1, windDirShort_mn: 'З', windDirShort_en: 'E', humidity: 58, precipProb: 0, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '12:00', time_en: '12:00', icon: 'sun', tempC: -20, feelsC: -25, windSpeed: 1.1, windDirShort_mn: 'З', windDirShort_en: 'E', humidity: 54, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '13:00', time_en: '13:00', icon: 'sun', tempC: -19, feelsC: -23, windSpeed: 1.1, windDirShort_mn: 'ЗӨ', windDirShort_en: 'SE', humidity: 50, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '14:00', time_en: '14:00', icon: 'sun', tempC: -18, feelsC: -22, windSpeed: 0.8, windDirShort_mn: 'ЗӨ', windDirShort_en: 'SE', humidity: 48, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '15:00', time_en: '15:00', icon: 'sun', tempC: -18, feelsC: -22, windSpeed: 0.8, windDirShort_mn: 'Ө', windDirShort_en: 'S', humidity: 49, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '16:00', time_en: '16:00', icon: 'sun', tempC: -19, feelsC: -24, windSpeed: 1.4, windDirShort_mn: 'БӨ', windDirShort_en: 'SW', humidity: 53, precipProb: 5, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '17:00', time_en: '17:00', icon: 'cloud', tempC: -21, feelsC: -26, windSpeed: 1.6, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 58, precipProb: 5, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '18:00', time_en: '18:00', icon: 'moon', tempC: -23, feelsC: -28, windSpeed: 1.3, windDirShort_mn: 'БХ', windDirShort_en: 'NW', humidity: 64, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '19:00', time_en: '19:00', icon: 'moon', tempC: -25, feelsC: -30, windSpeed: 1.0, windDirShort_mn: 'БХ', windDirShort_en: 'NW', humidity: 68, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '20:00', time_en: '20:00', icon: 'moon', tempC: -26, feelsC: -31, windSpeed: 0.9, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 70, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '21:00', time_en: '21:00', icon: 'moon', tempC: -27, feelsC: -32, windSpeed: 0.9, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 72, precipProb: 0, cond_mn: 'Манантай', cond_en: 'Misty' },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', dateStr: '12/13', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -29, highC: -17, barPct: 75, accent: 'primary' },
      { day_mn: 'Даваа', day_en: 'Mon', dateStr: '12/14', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -26, highC: -14, barPct: 85, accent: 'primary' },
      { day_mn: 'Мягмар', day_en: 'Tue', dateStr: '12/15', icon: 'partly', cond_mn: 'Үүлэрхэг', cond_en: 'Cloudy', lowC: -24, highC: -13, barPct: 90, accent: 'primary' },
      { day_mn: 'Лхагва', day_en: 'Wed', dateStr: '12/16', icon: 'snow', cond_mn: 'Цас орно', cond_en: 'Snow', lowC: -24, highC: -17, barPct: 68, accent: 'precip' },
      { day_mn: 'Пүрэв', day_en: 'Thu', dateStr: '12/17', icon: 'partly', cond_mn: 'Жиндүү манан', cond_en: 'Freezing Mist', lowC: -26, highC: -18, barPct: 60, accent: 'primary' },
      { day_mn: 'Баасан', day_en: 'Fri', dateStr: '12/18', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -27, highC: -18, barPct: 62, accent: 'primary' },
      { day_mn: 'Бямба', day_en: 'Sat', dateStr: '12/19', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -25, highC: -14, barPct: 82, accent: 'primary' },
    ],
  },
  darkhan: {
    key: 'darkhan',
    name_mn: 'Дархан',
    name_en: 'Darkhan',
    coords: '49.49°N, 105.92°E • 705 м',
    time: '10:39',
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
      { time_mn: '10:00', time_en: '10:00', icon: 'cloud', tempC: -14, feelsC: -18, windSpeed: 3.4, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 60, precipProb: 0, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '11:00', time_en: '11:00', icon: 'cloud', tempC: -12, feelsC: -16, windSpeed: 3.8, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 58, precipProb: 0, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '12:00', time_en: '12:00', icon: 'sun', tempC: -10, feelsC: -14, windSpeed: 3.5, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 54, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '13:00', time_en: '13:00', icon: 'sun', tempC: -8, feelsC: -12, windSpeed: 3.1, windDirShort_mn: 'ЗХ', windDirShort_en: 'NE', humidity: 50, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '14:00', time_en: '14:00', icon: 'sun', tempC: -7, feelsC: -11, windSpeed: 2.9, windDirShort_mn: 'ЗХ', windDirShort_en: 'NE', humidity: 48, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '15:00', time_en: '15:00', icon: 'cloud', tempC: -8, feelsC: -12, windSpeed: 2.7, windDirShort_mn: 'З', windDirShort_en: 'E', humidity: 52, precipProb: 5, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '16:00', time_en: '16:00', icon: 'cloud', tempC: -10, feelsC: -14, windSpeed: 2.4, windDirShort_mn: 'З', windDirShort_en: 'E', humidity: 55, precipProb: 5, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '17:00', time_en: '17:00', icon: 'moon', tempC: -12, feelsC: -16, windSpeed: 2.2, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 60, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', dateStr: '12/13', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -19, highC: -7, barPct: 72, accent: 'primary' },
      { day_mn: 'Даваа', day_en: 'Mon', dateStr: '12/14', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -20, highC: -8, barPct: 68, accent: 'primary' },
      { day_mn: 'Мягмар', day_en: 'Tue', dateStr: '12/15', icon: 'snow', cond_mn: 'Цас орно', cond_en: 'Snow', lowC: -21, highC: -10, barPct: 54, accent: 'precip' },
      { day_mn: 'Лхагва', day_en: 'Wed', dateStr: '12/16', icon: 'partly', cond_mn: 'Үүлэрхэг', cond_en: 'Cloudy', lowC: -18, highC: -9, barPct: 62, accent: 'primary' },
      { day_mn: 'Пүрэв', day_en: 'Thu', dateStr: '12/17', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -19, highC: -8, barPct: 68, accent: 'primary' },
      { day_mn: 'Баасан', day_en: 'Fri', dateStr: '12/18', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -17, highC: -7, barPct: 75, accent: 'primary' },
      { day_mn: 'Бямба', day_en: 'Sat', dateStr: '12/19', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -16, highC: -6, barPct: 80, accent: 'primary' },
    ],
  },
  erdenet: {
    key: 'erdenet',
    name_mn: 'Эрдэнэт',
    name_en: 'Erdenet',
    coords: '49.03°N, 104.08°E • 1,280 м',
    time: '10:39',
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
      { time_mn: '10:00', time_en: '10:00', icon: 'cloud', tempC: -15, feelsC: -21, windSpeed: 5.8, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 56, precipProb: 5, cond_mn: 'Салхитай', cond_en: 'Windy' },
      { time_mn: '11:00', time_en: '11:00', icon: 'cloud', tempC: -13, feelsC: -18, windSpeed: 6.2, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 54, precipProb: 5, cond_mn: 'Салхитай', cond_en: 'Windy' },
      { time_mn: '12:00', time_en: '12:00', icon: 'sun', tempC: -11, feelsC: -16, windSpeed: 5.4, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 50, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '13:00', time_en: '13:00', icon: 'sun', tempC: -9, feelsC: -14, windSpeed: 4.9, windDirShort_mn: 'БХ', windDirShort_en: 'NW', humidity: 48, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '14:00', time_en: '14:00', icon: 'sun', tempC: -8, feelsC: -13, windSpeed: 4.6, windDirShort_mn: 'БХ', windDirShort_en: 'NW', humidity: 46, precipProb: 0, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
      { time_mn: '15:00', time_en: '15:00', icon: 'cloud', tempC: -9, feelsC: -14, windSpeed: 4.2, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 50, precipProb: 10, cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy' },
      { time_mn: '16:00', time_en: '16:00', icon: 'snow', tempC: -11, feelsC: -16, windSpeed: 3.9, windDirShort_mn: 'Б', windDirShort_en: 'W', humidity: 55, precipProb: 20, cond_mn: 'Цас орно', cond_en: 'Snow' },
      { time_mn: '17:00', time_en: '17:00', icon: 'moon', tempC: -14, feelsC: -19, windSpeed: 3.4, windDirShort_mn: 'Х', windDirShort_en: 'N', humidity: 58, precipProb: 5, cond_mn: 'Цэлмэг', cond_en: 'Clear' },
    ],
    weekly: [
      { day_mn: 'Өнөөдөр', day_en: 'Today', dateStr: '12/13', icon: 'partly', cond_mn: 'Салхитай', cond_en: 'Windy', lowC: -20, highC: -8, barPct: 70, accent: 'primary' },
      { day_mn: 'Даваа', day_en: 'Mon', dateStr: '12/14', icon: 'snow', cond_mn: 'Цас орно', cond_en: 'Snow', lowC: -21, highC: -9, barPct: 60, accent: 'precip' },
      { day_mn: 'Мягмар', day_en: 'Tue', dateStr: '12/15', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -19, highC: -7, barPct: 78, accent: 'primary' },
      { day_mn: 'Лхагва', day_en: 'Wed', dateStr: '12/16', icon: 'partly', cond_mn: 'Багавтар үүлтэй', cond_en: 'Partly Cloudy', lowC: -18, highC: -7, barPct: 76, accent: 'primary' },
      { day_mn: 'Пүрэв', day_en: 'Thu', dateStr: '12/17', icon: 'partly', cond_mn: 'Үүлэрхэг', cond_en: 'Cloudy', lowC: -20, highC: -10, barPct: 65, accent: 'primary' },
      { day_mn: 'Баасан', day_en: 'Fri', dateStr: '12/18', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -18, highC: -8, barPct: 72, accent: 'primary' },
      { day_mn: 'Бямба', day_en: 'Sat', dateStr: '12/19', icon: 'sun', cond_mn: 'Цэлмэг', cond_en: 'Clear', lowC: -17, highC: -6, barPct: 80, accent: 'primary' },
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
  pm25: number | null;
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

export const DEFAULT_LIGHT_BG = 'radial-gradient(ellipse 80% 55% at 15% 10%, rgba(125, 211, 252, 0.42) 0%, transparent 65%), radial-gradient(ellipse 70% 50% at 85% 90%, rgba(251, 191, 36, 0.22) 0%, transparent 65%), linear-gradient(155deg, #eef5fc 0%, #dce8f6 55%, #cfdfef 100%)';
export const DEFAULT_DARK_BG = 'radial-gradient(ellipse 75% 55% at 18% 8%, rgba(56, 189, 248, 0.16) 0%, transparent 62%), radial-gradient(ellipse 65% 50% at 85% 88%, rgba(245, 158, 11, 0.10) 0%, transparent 65%), linear-gradient(160deg, #070b14 0%, #0d1628 55%, #121d33 100%)';

export interface AirStationReading {
  id: string;
  uid?: string;
  name: string;
  name_en: string;
  aqi: number;
  pm25: number | null;
  level: string;
  level_en: string;
  tone: 'error' | 'tertiary' | 'secondary';
  lat?: number;
  lon?: number;
  source?: 'WAQI' | 'Open-Meteo' | 'Cache';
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

export type LiveCityWeather = Omit<
  CityWeather,
  'aqi' | 'aqiLevel_mn' | 'aqiLevel_en' | 'pm25' | 'pm10' | 'so2' | 'no2' | 'co'
>;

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
  aimags?: Record<string, CityAirMetrics>;
  cleanest3: { name: string; name_en: string; aqi: number }[];
  polluted3: { name: string; name_en: string; aqi: number }[];
  history: { at: string; avgAqi: number }[];
}

export interface LocationDetailResponse {
  locationId: string;
  aimagId: string;
  name_mn: string;
  name_en: string;
  aimagName_mn: string;
  aimagName_en: string;
  weather: LiveCityWeather;
  air: CityAirMetrics;
  history: { at: string; avgAqi: number }[];
  updatedAt: string;
  cached: boolean;
  lat?: number;
  lon?: number;
  isGps?: boolean;
}

export interface ClothingAdviceInput {
  tempC: number;
  feelsC: number;
  windSpeed?: number;
  condText?: string;
  aqi?: number;
  unit?: 'C' | 'F';
}

export interface ClothingAdviceItem {
  label_mn: string;
  label_en: string;
  category: 'outer' | 'mid' | 'accessory' | 'footwear';
}

export interface ClothingAdviceResult {
  tier: 'extreme' | 'severe' | 'cold' | 'chilly' | 'cool' | 'mild' | 'warm';
  tone: 'error' | 'tertiary' | 'secondary' | 'primary';
  badge_mn: string;
  badge_en: string;
  headline_mn: string;
  headline_en: string;
  summary_mn: string;
  summary_en: string;
  items: ClothingAdviceItem[];
  extras_mn: string[];
  extras_en: string[];
}

function fmtAdviceTemp(c: number, unit: 'C' | 'F'): string {
  const val = unit === 'C' ? Math.round(c) : Math.round((c * 9) / 5 + 32);
  return `${val}°${unit}`;
}

export function getClothingAdvice({
  tempC,
  feelsC,
  windSpeed = 0,
  condText = '',
  aqi = 0,
  unit = 'C',
}: ClothingAdviceInput): ClothingAdviceResult {
  const effectiveTemp = Math.min(tempC, feelsC);
  const tStr = fmtAdviceTemp(tempC, unit);
  const fStr = fmtAdviceTemp(feelsC, unit);
  const feelsNoteMn = Math.abs(tempC - feelsC) >= 3 ? ` (мэдрэгдэх нь ${fStr})` : '';
  const feelsNoteEn = Math.abs(tempC - feelsC) >= 3 ? ` (feels like ${fStr})` : '';

  const extras_mn: string[] = [];
  const extras_en: string[] = [];

  if (windSpeed >= 6) {
    extras_mn.push(`Салхи ${windSpeed} м/с тул салхи нэвтэрдэггүй гадуур хувцас сонгоорой.`);
    extras_en.push(`Wind is ${windSpeed} m/s — choose a windproof outer shell.`);
  }
  const lowerCond = condText.toLowerCase();
  if (lowerCond.includes('snow') || lowerCond.includes('цас') || lowerCond.includes('rain') || lowerCond.includes('precipitation') || lowerCond.includes('хур')) {
    extras_mn.push('Хур тунадастай тул ус нэвтэрдэггүй гутал болон юүдэн/шүхэр бэлдээрэй.');
    extras_en.push('Precipitation expected — wear waterproof boots and carry a hood or umbrella.');
  }
  if (aqi > 100) {
    extras_mn.push(`Агаар ${aqi} AQI тул гадаа гарахдаа KN95/N95 маск зүүгээрэй.`);
    extras_en.push(`AQI is ${aqi} — wear a KN95/N95 mask outdoors.`);
  }

  if (effectiveTemp <= -30) {
    return {
      tier: 'extreme',
      tone: 'error',
      badge_mn: 'Тэсгим хүйтэн',
      badge_en: 'Extreme Freeze',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — маш хүйтэн байна`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — extreme cold`,
      summary_mn: 'Зузаан нэхий эсвэл өдөн куртик, дотортой дулаан өмд, үстэй малгай, зузаан бээлий, ноосон оймс өмсөж нүүр хүзүүгээ заавал халхлаарай.',
      summary_en: 'Wear a heavy down or shearling parka, insulated pants, fur hat, thick mittens, and wool socks. Cover your face and neck.',
      items: [
        { label_mn: 'Зузаан өдөн / нэхий куртик', label_en: 'Heavy down / shearling parka', category: 'outer' },
        { label_mn: 'Термо дотуур + дотортой өмд', label_en: 'Thermal base + insulated pants', category: 'mid' },
        { label_mn: 'Үстэй малгай, ороолт, зузаан бээлий', label_en: 'Fur hat, scarf & thick mittens', category: 'accessory' },
        { label_mn: 'Ноосон оймс + хальтирдаггүй дулаан гутал', label_en: 'Wool socks & winter snow boots', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  if (effectiveTemp <= -20) {
    return {
      tier: 'severe',
      tone: 'error',
      badge_mn: 'Өвлийн хүйтэн',
      badge_en: 'Severe Cold',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — дулаан хувцаслаарай`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — bundle up warmly`,
      summary_mn: 'Зузаан өдөн куртик, ноосон цамц, доогуур нь термо өмд давхарлаж, малгай, ороолт, дулаан бээлий заавал өмсөөрэй.',
      summary_en: 'Wear a thick down jacket over a wool sweater, thermal leggings, winter hat, scarf, and warm gloves.',
      items: [
        { label_mn: 'Зузаан өдөн куртик', label_en: 'Thick down jacket', category: 'outer' },
        { label_mn: 'Ноосон цамц + дулаан өмд', label_en: 'Wool sweater + thermal pants', category: 'mid' },
        { label_mn: 'Дулаан малгай, ороолт, бээлий', label_en: 'Winter beanie, scarf & gloves', category: 'accessory' },
        { label_mn: 'Дулаан дотортой өвлийн гутал', label_en: 'Insulated winter boots', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  if (effectiveTemp <= -10) {
    return {
      tier: 'cold',
      tone: 'tertiary',
      badge_mn: 'Жиндүү хүйтэн',
      badge_en: 'Cold',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — өвлийн куртик өмсөөрэй`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — wear a winter coat`,
      summary_mn: 'Өвлийн куртик, дулаан цамц, бээлий болон малгай өмсөхөд тохиромжтой. Алхах бол ороолт зүүгээрэй.',
      summary_en: 'A winter coat, warm knit sweater, gloves, and beanie are recommended. Add a scarf if walking outside.',
      items: [
        { label_mn: 'Өвлийн куртик / пальто', label_en: 'Winter jacket / coat', category: 'outer' },
        { label_mn: 'Дулаан цамц + жийнс/өмд', label_en: 'Warm sweater + trousers', category: 'mid' },
        { label_mn: 'Малгай & бээлий', label_en: 'Beanie & gloves', category: 'accessory' },
        { label_mn: 'Түрийтэй дулаан гутал', label_en: 'Warm lined boots', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  if (effectiveTemp <= 0) {
    return {
      tier: 'chilly',
      tone: 'tertiary',
      badge_mn: 'Сэрүүхэн',
      badge_en: 'Chilly',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — давхарлаж хувцаслаарай`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — dress in layers`,
      summary_mn: 'Дунд зэргийн дулаан куртик эсвэл ноосон пальто доогуур нь цамц давхарлаж өмсвөл таарна. Өглөө оройдоо нимгэн бээлий хэрэгтэй.',
      summary_en: 'Layer a knit sweater under a mid-weight coat or wool jacket. Light gloves help in the early morning and evening.',
      items: [
        { label_mn: 'Дулаан пальто / куртик', label_en: 'Mid-weight coat / jacket', category: 'outer' },
        { label_mn: 'Ноосон эсвэл хөвөн цамц', label_en: 'Knit or fleece layer', category: 'mid' },
        { label_mn: 'Нимгэн ороолт & бээлий', label_en: 'Light scarf & gloves', category: 'accessory' },
        { label_mn: 'Битүү арьсан гутал', label_en: 'Closed-toe boots / shoes', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  if (effectiveTemp <= 10) {
    return {
      tier: 'cool',
      tone: 'primary',
      badge_mn: 'Сэрүүн',
      badge_en: 'Cool',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — хөнгөн гадуур хүрэм өмсөөрэй`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — wear a light jacket`,
      summary_mn: 'Салхи нэвтэрдэггүй хөнгөн хүрэм эсвэл тренч, урт ханцуйтай цамц болон жийнс өмсөхөд хамгийн тохиромжтой.',
      summary_en: 'A windbreaker, trench, or light jacket over a long-sleeve shirt and jeans will keep you comfortable.',
      items: [
        { label_mn: 'Хөнгөн хүрэм / тренч', label_en: 'Light jacket / trench', category: 'outer' },
        { label_mn: 'Урт ханцуйтай цамц + жийнс', label_en: 'Long-sleeve top + jeans', category: 'mid' },
        { label_mn: 'Хүзүү хамгаалах нимгэн алчуур', label_en: 'Optional light neckwear', category: 'accessory' },
        { label_mn: 'Пүүз / арьсан гутал', label_en: 'Sneakers / leather shoes', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  if (effectiveTemp <= 20) {
    return {
      tier: 'mild',
      tone: 'secondary',
      badge_mn: 'Тогтуун дулаан',
      badge_en: 'Mild',
      headline_mn: `Гадаа ${tStr}${feelsNoteMn} — хөнгөн давхар хувцас тохирно`,
      headline_en: `It's ${tStr}${feelsNoteEn} outside — light layers are ideal`,
      summary_mn: 'Футволк эсвэл сорочка дээр нимгэн кардиган, цамц давхарлаж өмсөөрэй. Нартай ч сүүдэртээ бага зэрэг сэрүүн байж мэднэ.',
      summary_en: 'A t-shirt or shirt paired with a light cardigan or overshirt works great—easy to remove if it warms up.',
      items: [
        { label_mn: 'Нимгэн кардиган / цамц', label_en: 'Light cardigan / overshirt', category: 'outer' },
        { label_mn: 'Футволк + хөнгөн өмд', label_en: 'T-shirt + chinos or jeans', category: 'mid' },
        { label_mn: 'Нарны шил', label_en: 'Sunglasses', category: 'accessory' },
        { label_mn: 'Пүүз / хөнгөн гутал', label_en: 'Sneakers / loafers', category: 'footwear' },
      ],
      extras_mn,
      extras_en,
    };
  }

  return {
    tier: 'warm',
    tone: 'secondary',
    badge_mn: 'Дулаан / Халуун',
    badge_en: 'Warm & Sunny',
    headline_mn: `Гадаа ${tStr}${feelsNoteMn} — хөнгөн, сэрүүхэн хувцаслаарай`,
    headline_en: `It's ${tStr}${feelsNoteEn} outside — wear light, breathable clothes`,
    summary_mn: 'Амьсгалдаг хөвөн даавуун цамц, хөнгөн өмд эсвэл шорт, нарны шил болон малгай өмсөж, ус сайн уугаарай.',
    summary_en: 'Choose breathable cotton or linen tops, light pants or shorts, sunglasses, and a sun hat. Stay hydrated.',
    items: [
      { label_mn: 'Нимгэн задгай цамц (заавал биш)', label_en: 'Optional light linen layer', category: 'outer' },
      { label_mn: 'Хөвөн богино цамц + шорт/өмд', label_en: 'Breathable tee + light bottoms', category: 'mid' },
      { label_mn: 'Нарны шил & саравчтай малгай', label_en: 'Sunglasses & sun cap', category: 'accessory' },
      { label_mn: 'Хөнгөн пүүз / шаахай', label_en: 'Breathable sneakers / sandals', category: 'footwear' },
    ],
    extras_mn,
    extras_en,
  };
}
