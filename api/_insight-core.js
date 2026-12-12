import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { db, doc, getDoc, setDoc, serverTimestamp } from './_firebase.js';

export const ADVICE_RULES = [
  {
    min: 0,
    max: 50,
    level: 'Сайн',
    mask: 'Хэрэггүй',
    warn: '—',
  },
  {
    min: 51,
    max: 100,
    level: 'Дунд',
    mask: 'Мэдрэмтгий хүн энгийн маск',
    warn: 'Амьсгалын өвчтэй хүн',
  },
  {
    min: 101,
    max: 150,
    level: 'Мэдрэмтгий бүлэгт муу',
    mask: 'KN95',
    warn: 'Хүүхэд, өндөр настан, жирэмсэн эх',
  },
  {
    min: 151,
    max: 200,
    level: 'Муу',
    mask: 'Заавал KN95 / N95',
    warn: 'Бүгд — гадаа удаан бүү бай',
  },
  {
    min: 201,
    max: 300,
    level: 'Маш муу',
    mask: 'Заавал N95, гадаа гарахаа цөөл',
    warn: 'Бүгд — цонх хаа, агаар цэвэршүүлэгч',
  },
  {
    min: 301,
    max: Infinity,
    level: 'Аюултай',
    mask: 'Заавал N95, гэртээ бай',
    warn: 'Бүгд — гадуур хөдөлгөөн хийхгүй',
  },
];

export function getInsightRule(aqi) {
  const val = Math.max(0, Math.round(Number(aqi) || 0));
  return (
    ADVICE_RULES.find((rule) => val >= rule.min && val <= rule.max) ||
    ADVICE_RULES[ADVICE_RULES.length - 1]
  );
}

function getUlaanbaatarDateHour() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const map = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    hour,
  };
}

function findStationInCache(cacheData, stationParam) {
  if (!cacheData) return null;
  const target = String(stationParam).trim();
  const targetLower = target.toLowerCase();
  const stations = cacheData.stations;

  let matched = null;
  let resolvedUid = target;

  if (Array.isArray(stations)) {
    matched = stations.find((item) => {
      if (!item || typeof item !== 'object') return false;
      const uidStr = item.uid !== undefined && item.uid !== null ? String(item.uid).trim() : '';
      const idStr = item.id !== undefined && item.id !== null ? String(item.id).trim() : '';
      return (
        uidStr === target ||
        idStr === target ||
        idStr === `waqi-${target}` ||
        uidStr.toLowerCase() === targetLower ||
        idStr.toLowerCase() === targetLower
      );
    });
    if (matched) {
      resolvedUid = String(matched.uid ?? matched.id ?? target).trim();
    }
  } else if (stations && typeof stations === 'object') {
    if (stations[target]) {
      matched = stations[target];
      resolvedUid = String(matched.uid ?? matched.id ?? target).trim();
    } else {
      for (const [k, item] of Object.entries(stations)) {
        if (!item || typeof item !== 'object') continue;
        const uidStr = item.uid !== undefined && item.uid !== null ? String(item.uid).trim() : k;
        const idStr = item.id !== undefined && item.id !== null ? String(item.id).trim() : k;
        if (
          k === target ||
          uidStr === target ||
          idStr === target ||
          idStr === `waqi-${target}`
        ) {
          matched = item;
          resolvedUid = String(matched.uid ?? matched.id ?? k).trim();
          break;
        }
      }
    }
  }

  if (!matched) return null;

  const aqi = Number(matched.aqi);
  if (!Number.isFinite(aqi) || aqi < 0) return null;

  const stationName = String(
    matched.name || matched.station?.name || matched.name_mn || matched.name_en || resolvedUid
  ).trim();
  const avgAqiRaw = Number(cacheData.avgAqi ?? cacheData.cityAvgAqi ?? aqi);
  const avgAqi = Number.isFinite(avgAqiRaw) && avgAqiRaw >= 0 ? Math.round(avgAqiRaw) : Math.round(aqi);

  return {
    uid: resolvedUid,
    name: stationName,
    aqi: Math.round(aqi),
    avgAqi,
  };
}

export async function generateStationInsight(stationParam) {
  const cleanParam = typeof stationParam === 'string' ? stationParam.trim() : '';
  if (!cleanParam) {
    return {
      status: 400,
      body: { error: 'station параметр шаардлагатай (/api/insight?station=<uid>).' },
    };
  }

  // 1. Read cache/latest from Firestore
  const cacheSnap = await getDoc(doc(db, 'cache', 'latest'));
  if (!cacheSnap.exists()) {
    return {
      status: 400,
      body: { error: 'cache/latest өгөгдөл олдсонгүй.' },
    };
  }

  const stationInfo = findStationInCache(cacheSnap.data(), cleanParam);
  if (!stationInfo) {
    return {
      status: 400,
      body: { error: `Станц олдсонгүй: ${cleanParam}` },
    };
  }

  const rule = getInsightRule(stationInfo.aqi);
  const { date, hour } = getUlaanbaatarDateHour();
  const safeStationId = stationInfo.uid.replace(/[/]/g, '_').slice(0, 80);
  const insightKey = `${date}-${hour}-${safeStationId}-${rule.level}`;

  // 2. Check Firestore insights/{key} cache — do NOT call Gemini if already present
  const insightRef = doc(db, 'insights', insightKey);
  const cachedInsightSnap = await getDoc(insightRef);
  if (cachedInsightSnap.exists()) {
    const existing = cachedInsightSnap.data();
    return {
      status: 200,
      body: {
        key: insightKey,
        station: safeStationId,
        stationName: stationInfo.name,
        aqi: stationInfo.aqi,
        avgAqi: stationInfo.avgAqi,
        level: existing.level || rule.level,
        mask: rule.mask,
        warn: rule.warn,
        text: String(existing.text || ''),
        cached: true,
      },
    };
  }

  // 3. Call Gemini Flash-Lite once if not cached
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 500,
      body: { error: 'GEMINI_API_KEY тохируулагдаагүй байна.' },
    };
  }

  const diff = stationInfo.aqi - stationInfo.avgAqi;
  const comparison =
    diff > 5
      ? `хотын дунджаас ${diff} нэгжээр их`
      : diff < -5
      ? `хотын дунджаас ${Math.abs(diff)} нэгжээр бага`
      : 'хотын дундажтай ойролцоо';

  const prompt = [
    `Станц: ${stationInfo.name}`,
    `AQI: ${stationInfo.aqi}`,
    `Түвшин: ${rule.level}`,
    `Хотын дундаж AQI: ${stationInfo.avgAqi} (${comparison})`,
    `Зөвлөгөөний дүрэм — Маск: ${rule.mask} | Хэнд анхааруулах: ${rule.warn}`,
    '',
    'Дээрх өгөгдөлд тулгуурлан хэрэглэгч рүү "та" гэж хандсан яг 3 өгүүлбэр монгол хэлээр бич:',
    `1) Одоо ямар байна — "${stationInfo.name} орчимд AQI ${stationInfo.aqi} (${rule.level}), хотын дундаж ${stationInfo.avgAqi}-аас их/бага/ойролцоо".`,
    '2) Юу хийх — гарахдаа дүрмийн дагуу ямар маск зүүх, хүүхэд, өндөр настан, амьсгалын өвчтэй хүн юу анхаарах.',
    '3) Хэзээ — өнөөдөр гадуур гарах, цонх онгойлгоход аль цаг дээр болох.',
    'Хэлбэр: шууд зөвлөгөө ("заавал KN95 маск зүүгээрэй"), айлгах биш, урт тайлбаргүй.',
  ].join('\n');

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      maxOutputTokens: 200,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
      systemInstruction:
        'Та агаарын чанарын зөвлөгч. Өгөгдсөн AQI тоо, түвшин, маскийн төрлийг огт өөрчлөхгүй, шинээр зохиохгүй. Зөвхөн 3 товч, эелдэг, шууд зөвлөгөө өгүүлбэр бич.',
    },
  });

  const generatedText = (response.text || '').trim();
  if (!generatedText) {
    return {
      status: 502,
      body: { error: 'Gemini загвараас хоосон хариу ирлээ.' },
    };
  }

  // 4. Save to insights/{key} and return
  await setDoc(insightRef, {
    text: generatedText.slice(0, 2000),
    level: rule.level,
    station: safeStationId,
    createdAt: serverTimestamp(),
  });

  return {
    status: 200,
    body: {
      key: insightKey,
      station: safeStationId,
      stationName: stationInfo.name,
      aqi: stationInfo.aqi,
      avgAqi: stationInfo.avgAqi,
      level: rule.level,
      mask: rule.mask,
      warn: rule.warn,
      text: generatedText,
      cached: false,
    },
  };
}
