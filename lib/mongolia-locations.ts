export type AimagId =
  | 'ulaanbaatar'
  | 'arkhangai'
  | 'bayan-olgii'
  | 'bayankhongor'
  | 'bulgan'
  | 'govi-altai'
  | 'govisumber'
  | 'darkhan-uul'
  | 'dornogovi'
  | 'dornod'
  | 'dundgovi'
  | 'zavkhan'
  | 'orkhon'
  | 'ovorkhangai'
  | 'omnogovi'
  | 'sukhbaatar'
  | 'selenge'
  | 'tov'
  | 'uvs'
  | 'khovd'
  | 'khovsgol'
  | 'khentii';

export interface AimagSpec {
  id: AimagId;
  name_mn: string;
  name_en: string;
  centerName_mn: string;
  centerName_en: string;
  lat: number;
  lon: number;
  elev: number;
}

export interface SoumLocation {
  id: string;
  aimagId: AimagId;
  name_mn: string;
  name_en: string;
  lat: number;
  lon: number;
  elev?: number;
  isCenter?: boolean;
}

export const AIMAGS: AimagSpec[] = [
  { id: 'ulaanbaatar', name_mn: 'Улаанбаатар', name_en: 'Ulaanbaatar', centerName_mn: 'Улаанбаатар', centerName_en: 'Ulaanbaatar', lat: 47.92, lon: 106.91, elev: 1350 },
  { id: 'arkhangai', name_mn: 'Архангай', name_en: 'Arkhangai', centerName_mn: 'Цэцэрлэг', centerName_en: 'Tsetserleg', lat: 47.475, lon: 101.454, elev: 1691 },
  { id: 'bayan-olgii', name_mn: 'Баян-Өлгий', name_en: 'Bayan-Olgii', centerName_mn: 'Өлгий', centerName_en: 'Olgii', lat: 48.968, lon: 89.962, elev: 1710 },
  { id: 'bayankhongor', name_mn: 'Баянхонгор', name_en: 'Bayankhongor', centerName_mn: 'Баянхонгор', centerName_en: 'Bayankhongor', lat: 46.194, lon: 100.718, elev: 1859 },
  { id: 'bulgan', name_mn: 'Булган', name_en: 'Bulgan', centerName_mn: 'Булган', centerName_en: 'Bulgan', lat: 48.812, lon: 103.535, elev: 1208 },
  { id: 'govi-altai', name_mn: 'Говь-Алтай', name_en: 'Govi-Altai', centerName_mn: 'Алтай (Есөнбулаг)', centerName_en: 'Altai', lat: 46.372, lon: 96.258, elev: 2181 },
  { id: 'govisumber', name_mn: 'Говьсүмбэр', name_en: 'Govisumber', centerName_mn: 'Чойр (Сүмбэр)', centerName_en: 'Choir', lat: 46.361, lon: 108.361, elev: 1280 },
  { id: 'darkhan-uul', name_mn: 'Дархан-Уул', name_en: 'Darkhan-Uul', centerName_mn: 'Дархан', centerName_en: 'Darkhan', lat: 49.487, lon: 105.923, elev: 705 },
  { id: 'dornogovi', name_mn: 'Дорноговь', name_en: 'Dornogovi', centerName_mn: 'Сайншанд', centerName_en: 'Sainshand', lat: 44.892, lon: 110.139, elev: 938 },
  { id: 'dornod', name_mn: 'Дорнод', name_en: 'Dornod', centerName_mn: 'Чойбалсан', centerName_en: 'Choibalsan', lat: 48.073, lon: 114.533, elev: 747 },
  { id: 'dundgovi', name_mn: 'Дундговь', name_en: 'Dundgovi', centerName_mn: 'Мандалговь', centerName_en: 'Mandalgovi', lat: 45.762, lon: 106.271, elev: 1393 },
  { id: 'zavkhan', name_mn: 'Завхан', name_en: 'Zavkhan', centerName_mn: 'Улиастай', centerName_en: 'Uliastai', lat: 47.742, lon: 96.844, elev: 1753 },
  { id: 'orkhon', name_mn: 'Орхон', name_en: 'Orkhon', centerName_mn: 'Эрдэнэт', centerName_en: 'Erdenet', lat: 49.028, lon: 104.045, elev: 1280 },
  { id: 'ovorkhangai', name_mn: 'Өвөрхангай', name_en: 'Ovorkhangai', centerName_mn: 'Арвайхээр', centerName_en: 'Arvaikheer', lat: 46.264, lon: 102.775, elev: 1813 },
  { id: 'omnogovi', name_mn: 'Өмнөговь', name_en: 'Omnogovi', centerName_mn: 'Даланзадгад', centerName_en: 'Dalanzadgad', lat: 43.571, lon: 104.425, elev: 1470 },
  { id: 'sukhbaatar', name_mn: 'Сүхбаатар', name_en: 'Sukhbaatar', centerName_mn: 'Баруун-Урт', centerName_en: 'Baruun-Urt', lat: 46.681, lon: 113.279, elev: 981 },
  { id: 'selenge', name_mn: 'Сэлэнгэ', name_en: 'Selenge', centerName_mn: 'Сүхбаатар', centerName_en: 'Sukhbaatar', lat: 50.231, lon: 106.208, elev: 626 },
  { id: 'tov', name_mn: 'Төв', name_en: 'Tov', centerName_mn: 'Зуунмод', centerName_en: 'Zuunmod', lat: 47.707, lon: 106.953, elev: 1530 },
  { id: 'uvs', name_mn: 'Увс', name_en: 'Uvs', centerName_mn: 'Улаангом', centerName_en: 'Ulaangom', lat: 49.981, lon: 92.067, elev: 936 },
  { id: 'khovd', name_mn: 'Ховд', name_en: 'Khovd', centerName_mn: 'Ховд (Жаргалант)', centerName_en: 'Khovd', lat: 48.006, lon: 91.642, elev: 1405 },
  { id: 'khovsgol', name_mn: 'Хөвсгөл', name_en: 'Khovsgol', centerName_mn: 'Мөрөн', centerName_en: 'Moron', lat: 49.634, lon: 100.163, elev: 1283 },
  { id: 'khentii', name_mn: 'Хэнтий', name_en: 'Khentii', centerName_mn: 'Чингис (Өндөрхаан)', centerName_en: 'Chinggis', lat: 47.319, lon: 110.656, elev: 1028 },
];

type RawSoumTuple = [id: string, aimagId: AimagId, mn: string, en: string, lat: number, lon: number, isCenter?: 1];

const RAW_SOUMS: RawSoumTuple[] = [
  // 1. Улаанбаатар (9 дүүрэг)
  ['ub-sukhbaatar', 'ulaanbaatar', 'Сүхбаатар дүүрэг', 'Sukhbaatar District', 47.919, 106.917, 1],
  ['ub-bayangol', 'ulaanbaatar', 'Баянгол дүүрэг', 'Bayangol District', 47.915, 106.872],
  ['ub-bayanzurkh', 'ulaanbaatar', 'Баянзүрх дүүрэг', 'Bayanzurkh District', 47.917, 106.976],
  ['ub-songinokhairkhan', 'ulaanbaatar', 'Сонгинохайрхан дүүрэг', 'Songinokhairkhan District', 47.926, 106.814],
  ['ub-khanuul', 'ulaanbaatar', 'Хан-Уул дүүрэг', 'Khan-Uul District', 47.893, 106.895],
  ['ub-chingeltei', 'ulaanbaatar', 'Чингэлтэй дүүрэг', 'Chingeltei District', 47.935, 106.905],
  ['ub-nalaikh', 'ulaanbaatar', 'Налайх дүүрэг', 'Nalaikh District', 47.774, 107.266],
  ['ub-baganuur', 'ulaanbaatar', 'Багануур дүүрэг', 'Baganuur District', 47.786, 108.361],
  ['ub-bagakhangai', 'ulaanbaatar', 'Багахангай дүүрэг', 'Bagakhangai District', 47.341, 107.479],

  // 2. Архангай (19 сум)
  ['ark-erdenebulgan', 'arkhangai', 'Эрдэнэбулган (Цэцэрлэг)', 'Erdenebulgan (Tsetserleg)', 47.475, 101.454, 1],
  ['ark-battsengel', 'arkhangai', 'Батцэнгэл', 'Battsengel', 47.784, 101.969],
  ['ark-bulgan', 'arkhangai', 'Булган', 'Bulgan', 47.209, 101.148],
  ['ark-jargalant', 'arkhangai', 'Жаргалант', 'Jargalant', 48.724, 100.758],
  ['ark-ikhtamir', 'arkhangai', 'Ихтамир', 'Ikhtamir', 47.596, 101.201],
  ['ark-ogiinuur', 'arkhangai', 'Өгийнуур', 'Ogiinuur', 47.768, 102.774],
  ['ark-olziit', 'arkhangai', 'Өлзийт', 'Olziit', 48.106, 102.567],
  ['ark-ondor-ulaan', 'arkhangai', 'Өндөр-Улаан', 'Ondor-Ulaan', 48.037, 100.471],
  ['ark-tariat', 'arkhangai', 'Тариат', 'Tariat', 48.155, 99.882],
  ['ark-tovshruulekh', 'arkhangai', 'Төвшрүүлэх', 'Tovshruulekh', 47.372, 101.911],
  ['ark-khairkhan', 'arkhangai', 'Хайрхан', 'Khairkhan', 48.609, 101.919],
  ['ark-khangai', 'arkhangai', 'Хангай', 'Khangai', 47.852, 99.439],
  ['ark-khashaat', 'arkhangai', 'Хашаат', 'Khashaat', 47.419, 102.987],
  ['ark-khotont', 'arkhangai', 'Хотонт', 'Khotont', 47.345, 102.456],
  ['ark-tsakhir', 'arkhangai', 'Цахир', 'Tsakhir', 48.133, 99.019],
  ['ark-tsenkher', 'arkhangai', 'Цэнхэр', 'Tsenkher', 47.434, 101.766],
  ['ark-tsetserleg', 'arkhangai', 'Цэцэрлэг (сум)', 'Tsetserleg (soum)', 48.876, 101.239],
  ['ark-chuluut', 'arkhangai', 'Чулуут', 'Chuluut', 47.542, 100.223],
  ['ark-erdenemandal', 'arkhangai', 'Эрдэнэмандал', 'Erdenemandal', 48.532, 101.368],

  // 3. Баян-Өлгий (14 сум)
  ['bol-olgii', 'bayan-olgii', 'Өлгий', 'Olgii', 48.968, 89.962, 1],
  ['bol-altai', 'bayan-olgii', 'Алтай', 'Altai', 48.299, 89.514],
  ['bol-altantsogts', 'bayan-olgii', 'Алтанцөгц', 'Altantsogts', 49.055, 90.453],
  ['bol-bayannuur', 'bayan-olgii', 'Баяннуур', 'Bayannuur', 48.983, 91.219],
  ['bol-bugat', 'bayan-olgii', 'Бугат', 'Bugat', 48.952, 89.797],
  ['bol-bulgan', 'bayan-olgii', 'Булган', 'Bulgan', 46.923, 91.084],
  ['bol-buyant', 'bayan-olgii', 'Буянт', 'Buyant', 48.567, 89.589],
  ['bol-deluun', 'bayan-olgii', 'Дэлүүн', 'Deluun', 47.878, 90.692],
  ['bol-nogoonnuur', 'bayan-olgii', 'Ногооннуур', 'Nogoonnuur', 49.615, 90.244],
  ['bol-sagsai', 'bayan-olgii', 'Сагсай', 'Sagsai', 48.873, 89.622],
  ['bol-tolbo', 'bayan-olgii', 'Толбо', 'Tolbo', 48.414, 90.303],
  ['bol-ulaankhus', 'bayan-olgii', 'Улаанхус', 'Ulaankhus', 49.035, 89.431],
  ['bol-tsengel', 'bayan-olgii', 'Цэнгэл', 'Tsengel', 48.943, 89.144],
  ['bol-tsagaannuur', 'bayan-olgii', 'Цагааннуур', 'Tsagaannuur', 49.505, 89.733],

  // 4. Баянхонгор (20 сум)
  ['bkh-bayankhongor', 'bayankhongor', 'Баянхонгор', 'Bayankhongor', 46.194, 100.718, 1],
  ['bkh-baatsagaan', 'bayankhongor', 'Баацагаан', 'Baatsagaan', 45.556, 99.439],
  ['bkh-bayanbulag', 'bayankhongor', 'Баянбулаг', 'Bayanbulag', 46.819, 98.088],
  ['bkh-bayangovi', 'bayankhongor', 'Баянговь', 'Bayangovi', 44.739, 100.415],
  ['bkh-bayanlig', 'bayankhongor', 'Баянлиг', 'Bayanlig', 44.544, 100.838],
  ['bkh-bayan-ovoo', 'bayankhongor', 'Баян-Овоо', 'Bayan-Ovoo', 46.278, 100.489],
  ['bkh-bayan-ondor', 'bayankhongor', 'Баян-Өндөр', 'Bayan-Ondor', 44.777, 98.654],
  ['bkh-bayantsagaan', 'bayankhongor', 'Баянцагаан', 'Bayantsagaan', 45.107, 98.969],
  ['bkh-bogd', 'bayankhongor', 'Богд', 'Bogd', 45.197, 100.768],
  ['bkh-bombogor', 'bayankhongor', 'Бөмбөгөр', 'Bombogor', 46.224, 99.609],
  ['bkh-buutsagaan', 'bayankhongor', 'Бууцагаан', 'Buutsagaan', 46.166, 98.802],
  ['bkh-galuut', 'bayankhongor', 'Галуут', 'Galuut', 46.697, 100.137],
  ['bkh-gurvanbulag', 'bayankhongor', 'Гурванбулаг', 'Gurvanbulag', 47.007, 98.545],
  ['bkh-jargalant', 'bayankhongor', 'Жаргалант', 'Jargalant', 47.152, 99.655],
  ['bkh-jinst', 'bayankhongor', 'Жинст', 'Jinst', 45.405, 100.569],
  ['bkh-zag', 'bayankhongor', 'Заг', 'Zag', 46.941, 99.167],
  ['bkh-olziit', 'bayankhongor', 'Өлзийт', 'Olziit', 46.063, 100.831],
  ['bkh-khureemaral', 'bayankhongor', 'Хүрээмарал', 'Khureemaral', 46.469, 98.419],
  ['bkh-shinejinst', 'bayankhongor', 'Шинэжинст', 'Shinejinst', 44.544, 99.266],
  ['bkh-erdenetsogt', 'bayankhongor', 'Эрдэнэцогт', 'Erdenetsogt', 46.416, 100.835],

  // 5. Булган (16 сум)
  ['bul-bulgan', 'bulgan', 'Булган', 'Bulgan', 48.812, 103.535, 1],
  ['bul-bayan-agt', 'bulgan', 'Баян-Агт', 'Bayan-Agt', 48.947, 102.111],
  ['bul-bayannuur', 'bulgan', 'Баяннуур', 'Bayannuur', 47.822, 104.442],
  ['bul-bugat', 'bulgan', 'Бугат', 'Bugat', 49.064, 103.658],
  ['bul-buregkhangai', 'bulgan', 'Бүрэгхангай', 'Buregkhangai', 48.268, 103.851],
  ['bul-gurvanbulag', 'bulgan', 'Гурванбулаг', 'Gurvanbulag', 47.721, 103.495],
  ['bul-dashinchilen', 'bulgan', 'Дашинчилэн', 'Dashinchilen', 47.849, 104.051],
  ['bul-mogod', 'bulgan', 'Могод', 'Mogod', 48.273, 103.005],
  ['bul-orkhon', 'bulgan', 'Орхон', 'Orkhon', 48.622, 103.529],
  ['bul-rashaant', 'bulgan', 'Рашаант', 'Rashaant', 47.412, 103.951],
  ['bul-saikhan', 'bulgan', 'Сайхан', 'Saikhan', 48.678, 102.617],
  ['bul-selenge', 'bulgan', 'Сэлэнгэ', 'Selenge', 49.459, 103.957],
  ['bul-teshig', 'bulgan', 'Тэшиг', 'Teshig', 49.956, 102.656],
  ['bul-khangal', 'bulgan', 'Хангал', 'Khangal', 49.318, 104.382],
  ['bul-khishig-ondor', 'bulgan', 'Хишиг-Өндөр', 'Khishig-Ondor', 48.303, 103.428],
  ['bul-khutag-ondor', 'bulgan', 'Хутаг-Өндөр', 'Khutag-Ondor', 49.392, 102.707],

  // 6. Говь-Алтай (18 сум)
  ['gal-yesonbulag', 'govi-altai', 'Есөнбулаг (Алтай)', 'Yesonbulag (Altai)', 46.372, 96.258, 1],
  ['gal-altai', 'govi-altai', 'Алтай (сум)', 'Altai (soum)', 44.618, 94.922],
  ['gal-bayan-uul', 'govi-altai', 'Баян-Уул', 'Bayan-Uul', 47.129, 95.087],
  ['gal-biger', 'govi-altai', 'Бигэр', 'Biger', 45.702, 97.177],
  ['gal-bugat', 'govi-altai', 'Бугат', 'Bugat', 45.546, 94.365],
  ['gal-darvi', 'govi-altai', 'Дарви', 'Darvi', 46.462, 94.119],
  ['gal-delger', 'govi-altai', 'Дэлгэр', 'Delger', 46.342, 97.434],
  ['gal-jargalan', 'govi-altai', 'Жаргалан', 'Jargalan', 46.942, 95.887],
  ['gal-taishir', 'govi-altai', 'Тайшир', 'Taishir', 46.697, 96.716],
  ['gal-tonkhil', 'govi-altai', 'Тонхил', 'Tonkhil', 46.292, 93.896],
  ['gal-togrog', 'govi-altai', 'Төгрөг', 'Togrog', 45.792, 94.812],
  ['gal-khaliun', 'govi-altai', 'Халиун', 'Khaliun', 45.955, 96.167],
  ['gal-khokhmort', 'govi-altai', 'Хөхморьт', 'Khokhmort', 47.419, 94.492],
  ['gal-tsogt', 'govi-altai', 'Цогт', 'Tsogt', 45.324, 96.651],
  ['gal-tseel', 'govi-altai', 'Цээл', 'Tseel', 45.533, 95.855],
  ['gal-chandmani', 'govi-altai', 'Чандмань', 'Chandmani', 45.349, 97.968],
  ['gal-sharga', 'govi-altai', 'Шарга', 'Sharga', 46.271, 95.265],
  ['gal-erdene', 'govi-altai', 'Эрдэнэ', 'Erdene', 45.143, 97.707],

  // 7. Говьсүмбэр (3 сум)
  ['gsu-sumber', 'govisumber', 'Сүмбэр (Чойр)', 'Sumber (Choir)', 46.361, 108.361, 1],
  ['gsu-bayantal', 'govisumber', 'Баянтал', 'Bayantal', 46.625, 108.359],
  ['gsu-shiveegovi', 'govisumber', 'Шивээговь', 'Shiveegovi', 46.086, 108.598],

  // 8. Дархан-Уул (4 сум)
  ['dar-darkhan', 'darkhan-uul', 'Дархан', 'Darkhan', 49.487, 105.923, 1],
  ['dar-orkhon', 'darkhan-uul', 'Орхон', 'Orkhon', 49.622, 105.689],
  ['dar-khongor', 'darkhan-uul', 'Хонгор', 'Khongor', 49.305, 105.915],
  ['dar-sharyngol', 'darkhan-uul', 'Шарынгол', 'Sharyngol', 49.248, 106.425],

  // 9. Дорноговь (14 сум)
  ['dor-sainshand', 'dornogovi', 'Сайншанд', 'Sainshand', 44.892, 110.139, 1],
  ['dor-airag', 'dornogovi', 'Айраг', 'Airag', 45.774, 109.298],
  ['dor-altanshiree', 'dornogovi', 'Алтанширээ', 'Altanshiree', 45.425, 110.579],
  ['dor-dalanjargalan', 'dornogovi', 'Даланжаргалан', 'Dalanjargalan', 46.046, 109.164],
  ['dor-delgerekh', 'dornogovi', 'Дэлгэрэх', 'Delgerekh', 45.774, 111.219],
  ['dor-zamyn-uud', 'dornogovi', 'Замын-Үүд', 'Zamyn-Uud', 43.717, 111.905],
  ['dor-ikhkhet', 'dornogovi', 'Иххэт', 'Ikhkhet', 46.342, 110.228],
  ['dor-mandakh', 'dornogovi', 'Мандах', 'Mandakh', 44.415, 108.248],
  ['dor-orgon', 'dornogovi', 'Өргөн', 'Orgon', 44.739, 110.806],
  ['dor-saikhandulaan', 'dornogovi', 'Сайхандулаан', 'Saikhandulaan', 44.696, 109.026],
  ['dor-ulaanbadrakh', 'dornogovi', 'Улаанбадрах', 'Ulaanbadrakh', 43.952, 110.619],
  ['dor-khatanbulag', 'dornogovi', 'Хатанбулаг', 'Khatanbulag', 43.133, 109.167],
  ['dor-khovsgol', 'dornogovi', 'Хөвсгөл', 'Khovsgol', 43.606, 109.634],
  ['dor-erdene', 'dornogovi', 'Эрдэнэ', 'Erdene', 44.442, 111.097],

  // 10. Дорнод (14 сум)
  ['dno-kherlen', 'dornod', 'Хэрлэн (Чойбалсан)', 'Kherlen (Choibalsan)', 48.073, 114.533, 1],
  ['dno-bayandun', 'dornod', 'Баяндун', 'Bayandun', 49.405, 113.389],
  ['dno-bayan-uul', 'dornod', 'Баян-Уул', 'Bayan-Uul', 49.105, 112.712],
  ['dno-bayantumen', 'dornod', 'Баянтүмэн', 'Bayantumen', 48.005, 114.379],
  ['dno-bulgan', 'dornod', 'Булган', 'Bulgan', 47.997, 113.941],
  ['dno-gurvanzagal', 'dornod', 'Гурванзагал', 'Gurvanzagal', 49.055, 114.959],
  ['dno-dashbalbar', 'dornod', 'Дашбалбар', 'Dashbalbar', 49.555, 114.405],
  ['dno-matad', 'dornod', 'Матад', 'Matad', 47.145, 115.638],
  ['dno-sergelen', 'dornod', 'Сэргэлэн', 'Sergelen', 48.553, 114.129],
  ['dno-khalkhgol', 'dornod', 'Халхгол', 'Khalkhgol', 47.624, 118.618],
  ['dno-kholonbuir', 'dornod', 'Хөлөнбуйр', 'Kholonbuir', 47.931, 112.849],
  ['dno-tsagaan-ovoo', 'dornod', 'Цагаан-Овоо', 'Tsagaan-Ovoo', 48.464, 113.314],
  ['dno-chuluunkhoroot', 'dornod', 'Чулуунхороот', 'Chuluunkhoroot', 49.883, 115.545],
  ['dno-choibalsan', 'dornod', 'Чойбалсан (сум)', 'Choibalsan (soum)', 48.628, 115.274],

  // 11. Дундговь (15 сум)
  ['dun-saintsagaan', 'dundgovi', 'Сайнцагаан (Мандалговь)', 'Saintsagaan (Mandalgovi)', 45.762, 106.271, 1],
  ['dun-adaatsag', 'dundgovi', 'Адаацаг', 'Adaatsag', 46.238, 105.756],
  ['dun-bayanjargalan', 'dundgovi', 'Баянжаргалан', 'Bayanjargalan', 45.845, 108.055],
  ['dun-govi-ugtaal', 'dundgovi', 'Говь-Угтаал', 'Govi-Ugtaal', 46.068, 107.462],
  ['dun-gurvansaikhan', 'dundgovi', 'Гурвансайхан', 'Gurvansaikhan', 45.573, 107.172],
  ['dun-delgerkhangai', 'dundgovi', 'Дэлгэрхангай', 'Delgerkhangai', 45.222, 104.805],
  ['dun-delgertsogt', 'dundgovi', 'Дэлгэрцогт', 'Delgertsogt', 46.126, 106.351],
  ['dun-deren', 'dundgovi', 'Дэрэн', 'Deren', 46.292, 106.718],
  ['dun-luus', 'dundgovi', 'Луус', 'Luus', 45.494, 105.854],
  ['dun-olziit', 'dundgovi', 'Өлзийт', 'Olziit', 44.802, 106.565],
  ['dun-ondorshil', 'dundgovi', 'Өндөршил', 'Ondorshil', 45.286, 108.234],
  ['dun-saikhan-ovoo', 'dundgovi', 'Сайхан-Овоо', 'Saikhan-Ovoo', 45.469, 103.896],
  ['dun-khuld', 'dundgovi', 'Хулд', 'Khuld', 45.161, 105.512],
  ['dun-tsagaandelger', 'dundgovi', 'Цагаандэлгэр', 'Tsagaandelger', 46.462, 107.694],
  ['dun-erdenedalai', 'dundgovi', 'Эрдэнэдалай', 'Erdenedalai', 46.009, 104.938],

  // 12. Завхан (24 сум)
  ['zav-uliastai', 'zavkhan', 'Улиастай', 'Uliastai', 47.742, 96.844, 1],
  ['zav-aldarkhaan', 'zavkhan', 'Алдархаан', 'Aldarkhaan', 47.624, 96.512],
  ['zav-asgat', 'zavkhan', 'Асгат', 'Asgat', 49.403, 96.609],
  ['zav-bayantes', 'zavkhan', 'Баянтэс', 'Bayantes', 49.698, 96.322],
  ['zav-bayankhairkhan', 'zavkhan', 'Баянхайрхан', 'Bayankhairkhan', 49.332, 95.887],
  ['zav-dorvoljin', 'zavkhan', 'Дөрвөлжин', 'Dorvoljin', 47.826, 94.349],
  ['zav-zavkhanmandal', 'zavkhan', 'Завханмандал', 'Zavkhanmandal', 48.329, 95.093],
  ['zav-ider', 'zavkhan', 'Идэр', 'Ider', 48.219, 97.372],
  ['zav-ikh-uul', 'zavkhan', 'Их-Уул', 'Ikh-Uul', 48.729, 98.818],
  ['zav-nomrog', 'zavkhan', 'Нөмрөг', 'Nomrog', 48.876, 96.979],
  ['zav-otgon', 'zavkhan', 'Отгон', 'Otgon', 47.206, 97.606],
  ['zav-santmargaz', 'zavkhan', 'Сантмаргаз', 'Santmargaz', 48.596, 95.414],
  ['zav-songino', 'zavkhan', 'Сонгино', 'Songino', 49.108, 95.554],
  ['zav-tosontsengel', 'zavkhan', 'Тосонцэнгэл', 'Tosontsengel', 48.758, 98.273],
  ['zav-tudevtei', 'zavkhan', 'Түдэвтэй', 'Tudevtei', 48.784, 96.514],
  ['zav-telmen', 'zavkhan', 'Тэлмэн', 'Telmen', 48.641, 97.608],
  ['zav-tes', 'zavkhan', 'Тэс', 'Tes', 49.654, 95.772],
  ['zav-urgamal', 'zavkhan', 'Ургамал', 'Urgamal', 48.516, 94.287],
  ['zav-tsagaankhairkhan', 'zavkhan', 'Цагаанхайрхан', 'Tsagaankhairkhan', 47.372, 96.814],
  ['zav-tsagaanchuluut', 'zavkhan', 'Цагаанчулуут', 'Tsagaanchuluut', 47.026, 96.329],
  ['zav-tsetsen-uul', 'zavkhan', 'Цэцэн-Уул', 'Tsetsen-Uul', 48.665, 96.026],
  ['zav-shiluustei', 'zavkhan', 'Шилүүстэй', 'Shiluustei', 46.844, 97.143],
  ['zav-erdenekhairkhan', 'zavkhan', 'Эрдэнэхайрхан', 'Erdenekhairkhan', 48.103, 95.714],
  ['zav-yaruu', 'zavkhan', 'Яруу', 'Yaruu', 48.122, 96.762],

  // 13. Орхон (2 сум)
  ['ork-bayan-ondor', 'orkhon', 'Баян-Өндөр (Эрдэнэт)', 'Bayan-Ondor (Erdenet)', 49.028, 104.045, 1],
  ['ork-jargalant', 'orkhon', 'Жаргалант', 'Jargalant', 49.062, 104.398],

  // 14. Өвөрхангай (19 сум)
  ['ovo-arvaikheer', 'ovorkhangai', 'Арвайхээр', 'Arvaikheer', 46.264, 102.775, 1],
  ['ovo-baruunbayan-ulaan', 'ovorkhangai', 'Баруунбаян-Улаан', 'Baruunbayan-Ulaan', 45.182, 101.404],
  ['ovo-bat-olzii', 'ovorkhangai', 'Бат-Өлзий', 'Bat-Olzii', 46.815, 102.248],
  ['ovo-bayangol', 'ovorkhangai', 'Баянгол', 'Bayangol', 45.973, 103.307],
  ['ovo-bayan-ondor', 'ovorkhangai', 'Баян-Өндөр', 'Bayan-Ondor', 46.494, 104.119],
  ['ovo-bogd', 'ovorkhangai', 'Богд', 'Bogd', 44.675, 102.182],
  ['ovo-burd', 'ovorkhangai', 'Бүрд', 'Burd', 46.989, 103.758],
  ['ovo-guchin-us', 'ovorkhangai', 'Гучин-Ус', 'Guchin-Us', 45.469, 102.419],
  ['ovo-yesonzuil', 'ovorkhangai', 'Есөнзүйл', 'Yesonzuil', 46.705, 103.504],
  ['ovo-zuunbayan-ulaan', 'ovorkhangai', 'Зүүнбаян-Улаан', 'Zuunbayan-Ulaan', 46.519, 102.607],
  ['ovo-nariinteel', 'ovorkhangai', 'Нарийнтээл', 'Nariinteel', 45.961, 101.454],
  ['ovo-olziit', 'ovorkhangai', 'Өлзийт', 'Olziit', 46.632, 103.226],
  ['ovo-sant', 'ovorkhangai', 'Сант', 'Sant', 46.087, 103.851],
  ['ovo-taragt', 'ovorkhangai', 'Тарагт', 'Taragt', 46.306, 102.456],
  ['ovo-togrog', 'ovorkhangai', 'Төгрөг', 'Togrog', 45.552, 102.861],
  ['ovo-uyanga', 'ovorkhangai', 'Уянга', 'Uyanga', 46.462, 102.275],
  ['ovo-khairkhandulaan', 'ovorkhangai', 'Хайрхандулаан', 'Khairkhandulaan', 45.932, 101.988],
  ['ovo-kharkhorin', 'ovorkhangai', 'Хархорин', 'Kharkhorin', 47.197, 102.824],
  ['ovo-khujirt', 'ovorkhangai', 'Хужирт', 'Khujirt', 46.898, 102.771],

  // 15. Өмнөговь (15 сум)
  ['omn-dalanzadgad', 'omnogovi', 'Даланзадгад', 'Dalanzadgad', 43.571, 104.425, 1],
  ['omn-bayandalai', 'omnogovi', 'Баяндалай', 'Bayandalai', 43.462, 103.495],
  ['omn-bayan-ovoo', 'omnogovi', 'Баян-Овоо', 'Bayan-Ovoo', 42.761, 106.105],
  ['omn-bulgan', 'omnogovi', 'Булган', 'Bulgan', 44.092, 103.542],
  ['omn-gurvantes', 'omnogovi', 'Гурвантэс', 'Gurvantes', 43.225, 101.055],
  ['omn-mandal-ovoo', 'omnogovi', 'Мандал-Овоо', 'Mandal-Ovoo', 44.655, 104.072],
  ['omn-manlai', 'omnogovi', 'Манлай', 'Manlai', 44.071, 106.862],
  ['omn-noyon', 'omnogovi', 'Ноён', 'Noyon', 43.133, 102.126],
  ['omn-nomgon', 'omnogovi', 'Номгон', 'Nomgon', 42.865, 105.055],
  ['omn-sevrei', 'omnogovi', 'Сэврэй', 'Sevrei', 43.577, 102.182],
  ['omn-khanbogd', 'omnogovi', 'Ханбогд', 'Khanbogd', 43.197, 107.194],
  ['omn-khankhongor', 'omnogovi', 'Ханхонгор', 'Khankhongor', 43.777, 104.489],
  ['omn-khurmen', 'omnogovi', 'Хүрмэн', 'Khurmen', 43.297, 104.061],
  ['omn-tsogt-ovoo', 'omnogovi', 'Цогт-Овоо', 'Tsogt-Ovoo', 44.422, 105.318],
  ['omn-tsogttsetsii', 'omnogovi', 'Цогтцэций', 'Tsogttsetsii', 43.719, 105.495],

  // 16. Сүхбаатар (13 сум)
  ['suk-baruun-urt', 'sukhbaatar', 'Баруун-Урт', 'Baruun-Urt', 46.681, 113.279, 1],
  ['suk-asgat', 'sukhbaatar', 'Асгат', 'Asgat', 46.396, 113.562],
  ['suk-bayandelger', 'sukhbaatar', 'Баяндэлгэр', 'Bayandelger', 45.734, 112.361],
  ['suk-dariganga', 'sukhbaatar', 'Дарьганга', 'Dariganga', 45.308, 113.841],
  ['suk-monkhkhaan', 'sukhbaatar', 'Мөнххаан', 'Monkhkhaan', 47.008, 112.025],
  ['suk-naran', 'sukhbaatar', 'Наран', 'Naran', 45.107, 113.485],
  ['suk-ongon', 'sukhbaatar', 'Онгон', 'Ongon', 45.349, 113.109],
  ['suk-sukhbaatar', 'sukhbaatar', 'Сүхбаатар', 'Sukhbaatar', 46.876, 113.439],
  ['suk-tuvshinshiree', 'sukhbaatar', 'Түвшинширээ', 'Tuvshinshiree', 46.462, 111.797],
  ['suk-tumentsogt', 'sukhbaatar', 'Түмэнцогт', 'Tumentsogt', 47.648, 112.482],
  ['suk-uulbayan', 'sukhbaatar', 'Уулбаян', 'Uulbayan', 46.489, 112.361],
  ['suk-khalzan', 'sukhbaatar', 'Халзан', 'Khalzan', 46.178, 112.712],
  ['suk-erdenetsagaan', 'sukhbaatar', 'Эрдэнэцагаан', 'Erdenetsagaan', 45.903, 115.365],

  // 17. Сэлэнгэ (17 сум)
  ['sel-sukhbaatar', 'selenge', 'Сүхбаатар', 'Sukhbaatar', 50.231, 106.208, 1],
  ['sel-altanbulag', 'selenge', 'Алтанбулаг', 'Altanbulag', 50.311, 106.502],
  ['sel-baruunburen', 'selenge', 'Баруунбүрэн', 'Baruunburen', 49.261, 104.882],
  ['sel-bayangol', 'selenge', 'Баянгол', 'Bayangol', 48.905, 106.091],
  ['sel-yoroo', 'selenge', 'Ерөө', 'Yoroo', 49.754, 106.718],
  ['sel-javkhlant', 'selenge', 'Жавхлант', 'Javkhlant', 49.844, 106.512],
  ['sel-zuunburen', 'selenge', 'Зүүнбүрэн', 'Zuunburen', 50.092, 105.774],
  ['sel-mandal', 'selenge', 'Мандал', 'Mandal', 48.857, 106.462],
  ['sel-orkhon', 'selenge', 'Орхон', 'Orkhon', 49.146, 105.389],
  ['sel-orkhontuul', 'selenge', 'Орхонтуул', 'Orkhontuul', 48.876, 104.825],
  ['sel-saikhan', 'selenge', 'Сайхан', 'Saikhan', 49.211, 105.619],
  ['sel-sant', 'selenge', 'Сант', 'Sant', 49.268, 105.351],
  ['sel-tushig', 'selenge', 'Түшиг', 'Tushig', 50.318, 105.055],
  ['sel-khuder', 'selenge', 'Хүдэр', 'Khuder', 49.771, 107.495],
  ['sel-khushaat', 'selenge', 'Хушаат', 'Khushaat', 49.555, 105.876],
  ['sel-tsagaannuur', 'selenge', 'Цагааннуур', 'Tsagaannuur', 50.097, 105.419],
  ['sel-shaamar', 'selenge', 'Шаамар', 'Shaamar', 50.089, 106.178],

  // 18. Төв (27 сум)
  ['tov-zuunmod', 'tov', 'Зуунмод', 'Zuunmod', 47.707, 106.953, 1],
  ['tov-altanbulag', 'tov', 'Алтанбулаг', 'Altanbulag', 47.694, 106.405],
  ['tov-argalant', 'tov', 'Аргалант', 'Argalant', 47.829, 106.208],
  ['tov-arkhust', 'tov', 'Архуст', 'Arkhust', 47.555, 107.606],
  ['tov-batsumber', 'tov', 'Батсүмбэр', 'Batsumber', 48.359, 106.742],
  ['tov-bayan', 'tov', 'Баян', 'Bayan', 47.209, 107.674],
  ['tov-bayandelger', 'tov', 'Баяндэлгэр', 'Bayandelger', 47.721, 108.133],
  ['tov-bayanjargalan', 'tov', 'Баянжаргалан', 'Bayanjargalan', 47.246, 108.133],
  ['tov-bayan-onjuul', 'tov', 'Баян-Өнжүүл', 'Bayan-Onjuul', 46.844, 105.923],
  ['tov-bayankhangai', 'tov', 'Баянхангай', 'Bayankhangai', 47.774, 105.448],
  ['tov-bayantsagaan', 'tov', 'Баянцагаан', 'Bayantsagaan', 46.784, 107.126],
  ['tov-bayantsogt', 'tov', 'Баянцогт', 'Bayantsogt', 48.037, 106.133],
  ['tov-bayanchandmani', 'tov', 'Баянчандмань', 'Bayanchandmani', 48.234, 106.286],
  ['tov-bornuur', 'tov', 'Борнуур', 'Bornuur', 48.464, 106.224],
  ['tov-buren', 'tov', 'Бүрэн', 'Buren', 46.905, 105.055],
  ['tov-delgerkhaan', 'tov', 'Дэлгэрхаан', 'Delgerkhaan', 46.784, 104.589],
  ['tov-jargalant', 'tov', 'Жаргалант', 'Jargalant', 48.516, 105.905],
  ['tov-zaamar', 'tov', 'Заамар', 'Zaamar', 48.188, 104.555],
  ['tov-lun', 'tov', 'Лүн', 'Lun', 47.871, 105.249],
  ['tov-mongonmorit', 'tov', 'Мөнгөнморьт', 'Mongonmorit', 48.209, 108.479],
  ['tov-ondorshireet', 'tov', 'Өндөрширээт', 'Ondorshireet', 47.246, 104.938],
  ['tov-sergelen', 'tov', 'Сэргэлэн', 'Sergelen', 47.613, 107.097],
  ['tov-sumber', 'tov', 'Сүмбэр', 'Sumber', 48.724, 105.844],
  ['tov-ugtaaltsaidam', 'tov', 'Угтаалцайдам', 'Ugtaaltsaidam', 48.268, 105.382],
  ['tov-tseel', 'tov', 'Цээл', 'Tseel', 48.292, 105.689],
  ['tov-erdene', 'tov', 'Эрдэнэ', 'Erdene', 47.768, 107.724],
  ['tov-erdenesant', 'tov', 'Эрдэнэсант', 'Erdenesant', 47.341, 104.489],

  // 19. Увс (19 сум)
  ['uvs-ulaangom', 'uvs', 'Улаангом', 'Ulaangom', 49.981, 92.067, 1],
  ['uvs-baruunturuun', 'uvs', 'Баруунтуруун', 'Baruunturuun', 49.654, 94.405],
  ['uvs-bokhmoron', 'uvs', 'Бөхмөрөн', 'Bokhmoron', 49.707, 90.303],
  ['uvs-davst', 'uvs', 'Давст', 'Davst', 50.654, 92.375],
  ['uvs-zavkhan', 'uvs', 'Завхан', 'Zavkhan', 48.831, 93.109],
  ['uvs-zuungovi', 'uvs', 'Зүүнговь', 'Zuungovi', 49.905, 93.758],
  ['uvs-zuunkhangai', 'uvs', 'Зүүнхангай', 'Zuunkhangai', 49.308, 95.361],
  ['uvs-malchin', 'uvs', 'Малчин', 'Malchin', 49.754, 93.279],
  ['uvs-naranbulag', 'uvs', 'Наранбулаг', 'Naranbulag', 49.392, 92.589],
  ['uvs-olgii', 'uvs', 'Өлгий', 'Olgii', 49.042, 92.119],
  ['uvs-omnogovi', 'uvs', 'Өмнөговь', 'Omnogovi', 49.105, 91.742],
  ['uvs-ondorkhangai', 'uvs', 'Өндөрхангай', 'Ondorkhangai', 49.286, 94.844],
  ['uvs-sagil', 'uvs', 'Сагил', 'Sagil', 50.329, 91.642],
  ['uvs-tarialan', 'uvs', 'Тариалан', 'Tarialan', 49.797, 91.854],
  ['uvs-turgen', 'uvs', 'Түргэн', 'Turgen', 50.097, 91.674],
  ['uvs-tes', 'uvs', 'Тэс', 'Tes', 50.483, 93.589],
  ['uvs-khovd', 'uvs', 'Ховд', 'Khovd', 49.297, 91.026],
  ['uvs-khyargas', 'uvs', 'Хяргас', 'Khyargas', 49.681, 93.812],
  ['uvs-tsagaankhairkhan', 'uvs', 'Цагаанхайрхан', 'Tsagaankhairkhan', 49.419, 94.234],

  // 20. Ховд (17 сум)
  ['kho-jargalant', 'khovd', 'Жаргалант (Ховд)', 'Jargalant (Khovd)', 48.006, 91.642, 1],
  ['kho-altai', 'khovd', 'Алтай', 'Altai', 45.802, 92.286],
  ['kho-bulgan', 'khovd', 'Булган', 'Bulgan', 46.097, 91.535],
  ['kho-buyant', 'khovd', 'Буянт', 'Buyant', 48.105, 91.689],
  ['kho-darvi', 'khovd', 'Дарви', 'Darvi', 46.941, 93.634],
  ['kho-dorgon', 'khovd', 'Дөргөн', 'Dorgon', 48.359, 92.758],
  ['kho-duut', 'khovd', 'Дуут', 'Duut', 47.542, 91.589],
  ['kho-zereg', 'khovd', 'Зэрэг', 'Zereg', 47.129, 92.812],
  ['kho-mankhan', 'khovd', 'Манхан', 'Mankhan', 47.419, 92.261],
  ['kho-monkhkhairkhan', 'khovd', 'Мөнххайрхан', 'Monkhkhairkhan', 47.068, 91.854],
  ['kho-most', 'khovd', 'Мөст', 'Most', 46.665, 92.758],
  ['kho-myangad', 'khovd', 'Мянгад', 'Myangad', 48.234, 91.905],
  ['kho-uyenchi', 'khovd', 'Үенч', 'Uyenchi', 46.055, 92.045],
  ['kho-khovd', 'khovd', 'Ховд (сум)', 'Khovd (soum)', 48.188, 91.351],
  ['kho-tsetseg', 'khovd', 'Цэцэг', 'Tsetseg', 46.605, 93.249],
  ['kho-chandmani', 'khovd', 'Чандмань', 'Chandmani', 47.555, 92.861],
  ['kho-erdeneburen', 'khovd', 'Эрдэнэбүрэн', 'Erdeneburen', 48.464, 91.286],

  // 21. Хөвсгөл (24 сум)
  ['khv-moron', 'khovsgol', 'Мөрөн', 'Moron', 49.634, 100.163, 1],
  ['khv-alag-erdene', 'khovsgol', 'Алаг-Эрдэнэ', 'Alag-Erdene', 50.105, 100.045],
  ['khv-arbulag', 'khovsgol', 'Арбулаг', 'Arbulag', 49.932, 99.459],
  ['khv-bayanzurkh', 'khovsgol', 'Баянзүрх', 'Bayanzurkh', 50.182, 98.969],
  ['khv-burentogtokh', 'khovsgol', 'Бүрэнтогтох', 'Burentogtokh', 49.615, 99.609],
  ['khv-galt', 'khovsgol', 'Галт', 'Galt', 48.812, 99.854],
  ['khv-jargalant', 'khovsgol', 'Жаргалант', 'Jargalant', 48.553, 99.382],
  ['khv-ikh-uul', 'khovsgol', 'Их-Уул', 'Ikh-Uul', 49.442, 101.479],
  ['khv-rashaant', 'khovsgol', 'Рашаант', 'Rashaant', 49.129, 101.442],
  ['khv-renchinlkhumbe', 'khovsgol', 'Рэнчинлхүмбэ', 'Renchinlkhumbe', 51.105, 99.674],
  ['khv-tarialan', 'khovsgol', 'Тариалан', 'Tarialan', 49.615, 101.988],
  ['khv-tosontsengel', 'khovsgol', 'Тосонцэнгэл', 'Tosontsengel', 49.469, 100.882],
  ['khv-tomorbulag', 'khovsgol', 'Төмөрбулаг', 'Tomorbulag', 49.305, 100.286],
  ['khv-tunel', 'khovsgol', 'Түнэл', 'Tunel', 49.905, 100.606],
  ['khv-ulaan-uul', 'khovsgol', 'Улаан-Уул', 'Ulaan-Uul', 50.681, 99.234],
  ['khv-khankh', 'khovsgol', 'Ханх', 'Khankh', 51.503, 100.665],
  ['khv-khatgal', 'khovsgol', 'Хатгал', 'Khatgal', 50.436, 100.163],
  ['khv-tsagaannuur', 'khovsgol', 'Цагааннуур', 'Tsagaannuur', 51.341, 99.368],
  ['khv-tsagaan-uul', 'khovsgol', 'Цагаан-Уул', 'Tsagaan-Uul', 49.596, 98.774],
  ['khv-tsagaan-uur', 'khovsgol', 'Цагаан-Үүр', 'Tsagaan-Uur', 50.533, 101.512],
  ['khv-tsetserleg', 'khovsgol', 'Цэцэрлэг', 'Tsetserleg', 49.533, 97.768],
  ['khv-chandmani-ondor', 'khovsgol', 'Чандмань-Өндөр', 'Chandmani-Ondor', 50.469, 100.905],
  ['khv-shine-ider', 'khovsgol', 'Шинэ-Идэр', 'Shine-Ider', 48.952, 99.589],
  ['khv-erdenebulgan', 'khovsgol', 'Эрдэнэбулган', 'Erdenebulgan', 50.092, 101.606],

  // 22. Хэнтий (18 сум)
  ['khe-kherlen', 'khentii', 'Хэрлэн (Чингис)', 'Kherlen (Chinggis)', 47.319, 110.656, 1],
  ['khe-batnorov', 'khentii', 'Батноров', 'Batnorov', 47.955, 111.535],
  ['khe-batshireet', 'khentii', 'Батширээт', 'Batshireet', 48.665, 110.208],
  ['khe-bayan-adarga', 'khentii', 'Баян-Адарга', 'Bayan-Adarga', 48.544, 111.061],
  ['khe-bayanmonkh', 'khentii', 'Баянмөнх', 'Bayanmonkh', 46.784, 110.163],
  ['khe-bayan-ovoo', 'khentii', 'Баян-Овоо', 'Bayan-Ovoo', 47.768, 112.119],
  ['khe-bayankhutag', 'khentii', 'Баянхутаг', 'Bayankhutag', 47.188, 110.812],
  ['khe-binder', 'khentii', 'Биндэр', 'Binder', 48.615, 110.606],
  ['khe-bor-ondor', 'khentii', 'Бор-Өндөр', 'Bor-Ondor', 46.259, 109.423],
  ['khe-galshar', 'khentii', 'Галшар', 'Galshar', 46.292, 110.835],
  ['khe-dadal', 'khentii', 'Дадал', 'Dadal', 49.026, 111.634],
  ['khe-darkhan', 'khentii', 'Дархан', 'Darkhan', 46.632, 109.405],
  ['khe-delgerkhaan', 'khentii', 'Дэлгэрхаан', 'Delgerkhaan', 47.175, 109.182],
  ['khe-jargaltkhaan', 'khentii', 'Жаргалтхаан', 'Jargaltkhaan', 47.494, 109.454],
  ['khe-moron', 'khentii', 'Мөрөн', 'Moron', 47.372, 110.318],
  ['khe-norovlin', 'khentii', 'Норовлин', 'Norovlin', 48.724, 111.988],
  ['khe-omnodelger', 'khentii', 'Өмнөдэлгэр', 'Omnodelger', 47.871, 109.854],
  ['khe-tsenkhermandal', 'khentii', 'Цэнхэрмандал', 'Tsenkhermandal', 47.721, 109.067],
];

export const SOUM_LOCATIONS: SoumLocation[] = RAW_SOUMS.map(
  ([id, aimagId, name_mn, name_en, lat, lon, isCenter]) => ({
    id,
    aimagId,
    name_mn,
    name_en,
    lat,
    lon,
    isCenter: isCenter === 1,
  })
);

export const DEFAULT_LOCATION_ID = 'ub-sukhbaatar';

export function getAimagById(aimagId: AimagId): AimagSpec {
  return AIMAGS.find((a) => a.id === aimagId) ?? AIMAGS[0];
}

export function getSoumById(id: string): SoumLocation | undefined {
  return SOUM_LOCATIONS.find((s) => s.id === id);
}

export function getSoumsByAimag(aimagId: AimagId): SoumLocation[] {
  return SOUM_LOCATIONS.filter((s) => s.aimagId === aimagId);
}

export function getDefaultSoumForAimag(aimagId: AimagId): SoumLocation {
  const list = getSoumsByAimag(aimagId);
  return list.find((s) => s.isCenter) ?? list[0] ?? SOUM_LOCATIONS[0];
}

const FILLER_TOKENS = new Set([
  'аймаг',
  'аймгийн',
  'сум',
  'сумын',
  'дүүрэг',
  'дүүргийн',
  'хот',
  'хотын',
  'aimag',
  'soum',
  'sum',
  'district',
  'city',
  'province',
]);

const CYR_TO_LAT: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'j',
  з: 'z',
  и: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  ө: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ү: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sh',
  ъ: '',
  ы: 'i',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

function normalizeRaw(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/ө/g, 'о')
    .replace(/ү/g, 'у')
    .replace(/[().,/\\·•|–—-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toPhonetic(input: string): string {
  let out = '';
  for (const ch of input.toLowerCase()) {
    out += CYR_TO_LAT[ch] ?? ch;
  }
  return out
    .replace(/[öø]/g, 'o')
    .replace(/[ü]/g, 'u')
    .replace(/kh/g, 'h')
    .replace(/zh/g, 'j')
    .replace(/ye/g, 'e')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v')
    .replace(/q/g, 'k')
    .replace(/aa+/g, 'a')
    .replace(/ee+/g, 'e')
    .replace(/ii+/g, 'i')
    .replace(/oo+/g, 'o')
    .replace(/uu+/g, 'u')
    .replace(/[^a-z0-9]/g, '');
}

// Looser vowel folding so Mongolian ö/ü typed as u/o (e.g. khuvsgul vs khovsgol, murun vs moron) still matches
function toLoosePhonetic(phonetic: string): string {
  return phonetic.replace(/u/g, 'o');
}

function tokenizeQuery(queryText: string): string[] {
  const tokens = normalizeRaw(queryText).split(' ').filter(Boolean);
  const meaningful = tokens.filter((t) => !FILLER_TOKENS.has(t));
  return meaningful.length > 0 ? meaningful : tokens;
}

export function searchMongoliaLocations(queryText: string, limit = 14): {
  soum: SoumLocation;
  aimag: AimagSpec;
}[] {
  const rawQ = normalizeRaw(queryText);
  if (!rawQ) return [];
  const tokens = tokenizeQuery(queryText);
  if (tokens.length === 0) return [];
  const tokenInfos = tokens.map((t) => {
    const p = toPhonetic(t);
    return { raw: t, p, lp: toLoosePhonetic(p) };
  });
  const fullPhon = toPhonetic(rawQ);

  const matches: { soum: SoumLocation; aimag: AimagSpec; score: number }[] = [];

  for (const soum of SOUM_LOCATIONS) {
    const aimag = getAimagById(soum.aimagId);
    const soumMn = normalizeRaw(soum.name_mn);
    const soumEn = normalizeRaw(soum.name_en);
    const aimagMn = normalizeRaw(aimag.name_mn);
    const aimagEn = normalizeRaw(aimag.name_en);
    const centerMn = normalizeRaw(aimag.centerName_mn);
    const centerEn = normalizeRaw(aimag.centerName_en);

    const soumWords = [
      ...soumMn.split(' '),
      ...soumEn.split(' '),
    ].filter(Boolean);
    const aimagWords = [
      ...aimagMn.split(' '),
      ...aimagEn.split(' '),
    ].filter(Boolean);
    const centerWords = [
      ...centerMn.split(' '),
      ...centerEn.split(' '),
    ].filter(Boolean);

    const soumWordMeta = soumWords.map((w) => {
      const p = toPhonetic(w);
      return { raw: w, p, lp: toLoosePhonetic(p) };
    });
    const aimagWordMeta = aimagWords.map((w) => {
      const p = toPhonetic(w);
      return { raw: w, p, lp: toLoosePhonetic(p) };
    });
    const centerWordMeta = centerWords.map((w) => {
      const p = toPhonetic(w);
      return { raw: w, p, lp: toLoosePhonetic(p) };
    });

    const soumJoinedP = toPhonetic(soumMn);
    const soumJoinedEnP = toPhonetic(soumEn);
    const aimagJoinedP = toPhonetic(aimagMn);
    const aimagJoinedEnP = toPhonetic(aimagEn);

    // Every token must match at least one of soum, aimag, or aimag center
    let allMatched = true;
    let totalScore = 0;
    let matchedSoumToken = false;
    let matchedAimagToken = false;

    for (const tk of tokenInfos) {
      let bestTokenScore = 0;
      let hitSoum = false;
      let hitAimag = false;

      // Exact / prefix / substring against soum words
      for (const w of soumWordMeta) {
        if (w.raw === tk.raw || (tk.p && w.p === tk.p)) {
          if (100 > bestTokenScore) {
            bestTokenScore = 100;
            hitSoum = true;
          }
        } else if (tk.lp && w.lp === tk.lp) {
          if (86 > bestTokenScore) {
            bestTokenScore = 86;
            hitSoum = true;
          }
        } else if (
          w.raw.startsWith(tk.raw) ||
          (tk.p.length >= 2 && w.p.startsWith(tk.p))
        ) {
          if (78 > bestTokenScore) {
            bestTokenScore = 78;
            hitSoum = true;
          }
        } else if (tk.lp.length >= 2 && w.lp.startsWith(tk.lp)) {
          if (68 > bestTokenScore) {
            bestTokenScore = 68;
            hitSoum = true;
          }
        } else if (
          w.raw.includes(tk.raw) ||
          (tk.p.length >= 3 && w.p.includes(tk.p))
        ) {
          if (52 > bestTokenScore) {
            bestTokenScore = 52;
            hitSoum = true;
          }
        } else if (tk.lp.length >= 3 && w.lp.includes(tk.lp)) {
          if (44 > bestTokenScore) {
            bestTokenScore = 44;
            hitSoum = true;
          }
        }
      }

      // Also check joined soum name (e.g. "bayanondor" matching "Баян-Өндөр")
      if (
        bestTokenScore < 95 &&
        tk.p.length >= 3 &&
        (soumJoinedP === tk.p || soumJoinedEnP === tk.p)
      ) {
        bestTokenScore = 95;
        hitSoum = true;
      } else if (
        bestTokenScore < 72 &&
        tk.p.length >= 3 &&
        (soumJoinedP.startsWith(tk.p) || soumJoinedEnP.startsWith(tk.p))
      ) {
        bestTokenScore = 72;
        hitSoum = true;
      } else if (
        bestTokenScore < 64 &&
        tk.lp.length >= 3 &&
        (toLoosePhonetic(soumJoinedP).includes(tk.lp) ||
          toLoosePhonetic(soumJoinedEnP).includes(tk.lp))
      ) {
        bestTokenScore = 64;
        hitSoum = true;
      }

      // Match against aimag name
      for (const w of aimagWordMeta) {
        let s = 0;
        if (w.raw === tk.raw || (tk.p && w.p === tk.p)) s = 74;
        else if (tk.lp && w.lp === tk.lp) s = 64;
        else if (
          w.raw.startsWith(tk.raw) ||
          (tk.p.length >= 2 && w.p.startsWith(tk.p))
        )
          s = 58;
        else if (tk.lp.length >= 2 && w.lp.startsWith(tk.lp)) s = 48;
        else if (
          w.raw.includes(tk.raw) ||
          (tk.p.length >= 3 && w.p.includes(tk.p))
        )
          s = 36;
        else if (tk.lp.length >= 3 && w.lp.includes(tk.lp)) s = 28;

        if (s > 0) {
          hitAimag = true;
          if (s > bestTokenScore) bestTokenScore = s;
        }
      }

      if (
        tk.p.length >= 3 &&
        (aimagJoinedP === tk.p || aimagJoinedEnP === tk.p)
      ) {
        hitAimag = true;
        if (72 > bestTokenScore) bestTokenScore = 72;
      } else if (
        tk.lp.length >= 3 &&
        (toLoosePhonetic(aimagJoinedP).startsWith(tk.lp) ||
          toLoosePhonetic(aimagJoinedEnP).startsWith(tk.lp))
      ) {
        hitAimag = true;
        if (56 > bestTokenScore) bestTokenScore = 56;
      }

      // Match against aimag center name (so "хэнтий өндөрхаан" / "хэрлэн чингис" finds aimag center)
      if (soum.isCenter) {
        for (const w of centerWordMeta) {
          let s = 0;
          if (w.raw === tk.raw || (tk.p && w.p === tk.p)) s = 90;
          else if (tk.lp && w.lp === tk.lp) s = 80;
          else if (
            w.raw.startsWith(tk.raw) ||
            (tk.p.length >= 2 && w.p.startsWith(tk.p))
          )
            s = 70;
          else if (tk.lp.length >= 2 && w.lp.startsWith(tk.lp)) s = 60;
          if (s > bestTokenScore) {
            bestTokenScore = s;
            hitSoum = true;
          }
        }
      }

      if (bestTokenScore === 0) {
        allMatched = false;
        break;
      }
      if (hitSoum) matchedSoumToken = true;
      if (hitAimag) matchedAimagToken = true;
      totalScore += bestTokenScore;
    }

    if (!allMatched) continue;

    let score = totalScore / tokenInfos.length;
    if (matchedSoumToken && matchedAimagToken) score += 35;
    if (
      soumMn === rawQ ||
      soumEn === rawQ ||
      (fullPhon && (soumJoinedP === fullPhon || soumJoinedEnP === fullPhon))
    ) {
      score += 40;
    }
    if (soum.isCenter) score += matchedSoumToken ? 5 : 22;

    matches.push({ soum, aimag, score });
  }

  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, limit).map(({ soum, aimag }) => ({ soum, aimag }));
}

