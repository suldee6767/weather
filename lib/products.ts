import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';

export type ProductCategory = 'mask' | 'purifier' | 'humidifier' | 'filter' | 'other';

export const DEFAULT_KN95_IMAGE = '/assets/aistudio/image_bb15a0c0.png';

export const PRODUCT_LIMITS = {
  nameMax: 80,
  nameEnMax: 80,
  priceMax: 40,
  descriptionMax: 240,
  urlMax: 500,
  minAqiMin: 0,
  minAqiMax: 500,
} as const;

export const PRODUCT_CATEGORIES: {
  id: ProductCategory;
  labelMn: string;
  labelEn: string;
}[] = [
  { id: 'mask', labelMn: 'Амны хаалт', labelEn: 'Mask' },
  { id: 'purifier', labelMn: 'Агаар цэвэршүүлэгч', labelEn: 'Air Purifier' },
  { id: 'humidifier', labelMn: 'Чийгшүүлэгч', labelEn: 'Humidifier' },
  { id: 'filter', labelMn: 'Шүүлтүүр', labelEn: 'Filter' },
  { id: 'other', labelMn: 'Бусад', labelEn: 'Other' },
];

export interface RecommendedProduct {
  id: string;
  name: string;
  nameEn: string;
  price: string;
  category: ProductCategory;
  description: string;
  imageUrl: string;
  buyUrl: string;
  minAqi: number;
  active: boolean;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductDraft {
  name: string;
  nameEn: string;
  price: string;
  category: ProductCategory;
  description: string;
  imageUrl: string;
  buyUrl: string;
  minAqi: number;
  active: boolean;
}

export const STARTER_PRODUCTS: RecommendedProduct[] = [
  {
    id: 'starter-kn95',
    name: 'KN95 амны хаалт',
    nameEn: 'KN95 Mask',
    price: '12,000₮ · 5 ширхэг',
    category: 'mask',
    description: 'PM2.5 нарийн тоосонцроос 95% хүртэл шүүх хамгаалалттай.',
    imageUrl: DEFAULT_KN95_IMAGE,
    buyUrl: '',
    minAqi: 100,
    active: true,
    createdBy: 'starter',
  },
  {
    id: 'starter-hepa',
    name: 'HEPA шүүлтүүртэй цэвэршүүлэгч',
    nameEn: 'HEPA Air Purifier',
    price: '89,000₮ · 1 ширхэг',
    category: 'purifier',
    description: 'Гэр болон оффисын дотоод агаарыг нарийн тоосонцроос цэвэрлэнэ.',
    imageUrl: '',
    buyUrl: '',
    minAqi: 120,
    active: true,
    createdBy: 'starter',
  },
  {
    id: 'starter-humidifier',
    name: 'Өрөөний чийгшүүлэгч',
    nameEn: 'Room Humidifier',
    price: '65,000₮ · Өрөөнд',
    category: 'humidifier',
    description: 'Өвлийн хуурай агаарыг тэнцвэржүүлж, амьсгалын замыг хамгаална.',
    imageUrl: '',
    buyUrl: '',
    minAqi: 0,
    active: true,
    createdBy: 'starter',
  },
];

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > PRODUCT_LIMITS.urlMax) return false;
  if (/^https?:\/\/.+/i.test(trimmed)) return true;
  if (/^\/[a-zA-Z0-9_./\-]+$/.test(trimmed)) return true;
  return false;
}

export function isSafeBuyUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > PRODUCT_LIMITS.urlMax) return false;
  return /^https?:\/\/.+/i.test(trimmed);
}

export function sanitizeProductDraft(draft: ProductDraft): ProductDraft {
  const minAqiNum = Number.isFinite(draft.minAqi)
    ? Math.max(PRODUCT_LIMITS.minAqiMin, Math.min(PRODUCT_LIMITS.minAqiMax, Math.round(draft.minAqi)))
    : 100;
  const img = draft.imageUrl.trim().slice(0, PRODUCT_LIMITS.urlMax);
  const buy = draft.buyUrl.trim().slice(0, PRODUCT_LIMITS.urlMax);

  return {
    name: draft.name.trim().slice(0, PRODUCT_LIMITS.nameMax),
    nameEn: draft.nameEn.trim().slice(0, PRODUCT_LIMITS.nameEnMax),
    price: draft.price.trim().slice(0, PRODUCT_LIMITS.priceMax),
    category: PRODUCT_CATEGORIES.some((c) => c.id === draft.category) ? draft.category : 'other',
    description: draft.description.trim().slice(0, PRODUCT_LIMITS.descriptionMax),
    imageUrl: isSafeImageUrl(img) ? img : '',
    buyUrl: isSafeBuyUrl(buy) ? buy : '',
    minAqi: minAqiNum,
    active: Boolean(draft.active),
  };
}

function formatTs(val: unknown): string | undefined {
  if (val instanceof Timestamp) {
    try {
      return val.toDate().toISOString();
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function mapDoc(id: string, raw: Record<string, unknown>): RecommendedProduct {
  const cat = String(raw.category ?? 'other');
  const category: ProductCategory = PRODUCT_CATEGORIES.some((c) => c.id === cat)
    ? (cat as ProductCategory)
    : 'other';
  const img = typeof raw.imageUrl === 'string' && isSafeImageUrl(raw.imageUrl) ? raw.imageUrl : '';
  const buy = typeof raw.buyUrl === 'string' && isSafeBuyUrl(raw.buyUrl) ? raw.buyUrl : '';

  return {
    id,
    name: typeof raw.name === 'string' ? raw.name : '',
    nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : '',
    price: typeof raw.price === 'string' ? raw.price : '',
    category,
    description: typeof raw.description === 'string' ? raw.description : '',
    imageUrl: img,
    buyUrl: buy,
    minAqi: typeof raw.minAqi === 'number' && Number.isFinite(raw.minAqi) ? raw.minAqi : 0,
    active: Boolean(raw.active),
    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : '',
    createdAt: formatTs(raw.createdAt),
    updatedAt: formatTs(raw.updatedAt),
  };
}

export function notifyProductsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('tenger-products-updated'));
  }
}

export async function fetchActiveProducts(): Promise<RecommendedProduct[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProducts(): Promise<RecommendedProduct[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(draft: ProductDraft, adminUid: string): Promise<string> {
  const clean = sanitizeProductDraft(draft);
  const newId = `prod_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `products/${newId}`;
  try {
    await setDoc(doc(db, 'products', newId), {
      ...clean,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    notifyProductsUpdated();
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(productId: string, draft: ProductDraft): Promise<void> {
  const clean = sanitizeProductDraft(draft);
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    notifyProductsUpdated();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductActive(productId: string, active: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      active: Boolean(active),
      updatedAt: serverTimestamp(),
    });
    notifyProductsUpdated();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
    notifyProductsUpdated();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
