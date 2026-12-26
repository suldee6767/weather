'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  createProduct,
  DEFAULT_KN95_IMAGE,
  deleteProduct,
  fetchAllProducts,
  isSafeBuyUrl,
  isSafeImageUrl,
  PRODUCT_CATEGORIES,
  PRODUCT_LIMITS,
  ProductCategory,
  ProductDraft,
  RecommendedProduct,
  toggleProductActive,
  updateProduct,
} from '@/lib/products';

const EMPTY_DRAFT: ProductDraft = {
  name: '',
  nameEn: '',
  price: '',
  category: 'mask',
  description: '',
  imageUrl: '',
  buyUrl: '',
  minAqi: 100,
  active: true,
};

export function AdminProductsManager({
  lang,
  adminUid,
}: {
  lang: 'mn' | 'en';
  adminUid: string;
}) {
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllProducts();
      setProducts(list);
    } catch {
      setErrorMsg(
        lang === 'mn'
          ? 'Барааны жагсаалт ачаалж чадсангүй.'
          : 'Failed to load products.'
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    fetchAllProducts()
      .then((list) => {
        if (!cancelled) setProducts(list);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg(
            lang === 'mn'
              ? 'Барааны жагсаалт ачаалж чадсангүй.'
              : 'Failed to load products.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const openNewForm = () => {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setErrorMsg(null);
    setStatusMsg(null);
    setFormOpen(true);
  };

  const openEditForm = (item: RecommendedProduct) => {
    setEditingId(item.id);
    setDraft({
      name: item.name,
      nameEn: item.nameEn,
      price: item.price,
      category: item.category,
      description: item.description,
      imageUrl: item.imageUrl,
      buyUrl: item.buyUrl,
      minAqi: item.minAqi,
      active: item.active,
    });
    setErrorMsg(null);
    setStatusMsg(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (!draft.name.trim()) {
      setErrorMsg(lang === 'mn' ? 'Барааны нэрээ оруулна уу.' : 'Product name is required.');
      return;
    }
    if (!draft.price.trim()) {
      setErrorMsg(lang === 'mn' ? 'Үнэ / тоо хэмжээ оруулна уу.' : 'Price is required.');
      return;
    }
    if (!isSafeImageUrl(draft.imageUrl)) {
      setErrorMsg(
        lang === 'mn'
          ? 'Зургийн холбоос https://, http:// эсвэл /assets/... байх ёстой.'
          : 'Image URL must start with https://, http://, or /.'
      );
      return;
    }
    if (!isSafeBuyUrl(draft.buyUrl)) {
      setErrorMsg(
        lang === 'mn'
          ? 'Дэлгүүрийн линк https:// эсвэл http:// байх ёстой.'
          : 'Buy URL must start with https:// or http://.'
      );
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, draft);
        setStatusMsg(lang === 'mn' ? 'Барааны мэдээлэл шинэчлэгдлээ.' : 'Product updated.');
      } else {
        await createProduct(draft, adminUid);
        setStatusMsg(lang === 'mn' ? 'Шинэ бараа нэмэгдлээ.' : 'Product added.');
      }
      setFormOpen(false);
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
      await loadProducts();
    } catch {
      setErrorMsg(
        lang === 'mn'
          ? 'Хадгалах үед алдаа гарлаа. Админ эрхээ шалгана уу.'
          : 'Failed to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSeedKn95 = async () => {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await createProduct(
        {
          name: 'KN95 амны хаалт',
          nameEn: 'KN95 Mask',
          price: '12,000₮ · 5 ширхэг',
          category: 'mask',
          description: 'PM2.5 нарийн тоосонцроос 95% хүртэл шүүх хамгаалалттай.',
          imageUrl: DEFAULT_KN95_IMAGE,
          buyUrl: '',
          minAqi: 100,
          active: true,
        },
        adminUid
      );
      setStatusMsg(lang === 'mn' ? 'KN95 амны хаалт нэмэгдлээ.' : 'KN95 mask added.');
      await loadProducts();
    } catch {
      setErrorMsg(lang === 'mn' ? 'Нэмэхэд алдаа гарлаа.' : 'Failed to add starter item.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: RecommendedProduct) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await toggleProductActive(item.id, !item.active);
      await loadProducts();
    } catch {
      setErrorMsg(lang === 'mn' ? 'Төлөв солиход алдаа гарлаа.' : 'Failed to toggle visibility.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: RecommendedProduct) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await deleteProduct(item.id);
      setStatusMsg(lang === 'mn' ? 'Бараа устгагдлаа.' : 'Product deleted.');
      await loadProducts();
    } catch {
      setErrorMsg(lang === 'mn' ? 'Устгахад алдаа гарлаа.' : 'Failed to delete product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-gutter-xs p-4 rounded-xl bg-light-primary/5 dark:bg-dark-primary/10 border border-light-primary/25 dark:border-dark-primary/30 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ShoppingBag className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
          <span className="font-headline text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'mn' ? 'Санал болгох бараа (Агаарын хамгаалалт)' : 'Recommended Products'}
          </span>
        </div>

        <button
          type="button"
          onClick={formOpen ? () => setFormOpen(false) : openNewForm}
          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-semibold cursor-pointer"
        >
          {formOpen ? (
            <>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'mn' ? 'Хаах' : 'Close'}</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'mn' ? 'Бараа нэмэх' : 'Add Product'}</span>
            </>
          )}
        </button>
      </div>

      {statusMsg && (
        <p className="font-body text-[12px] text-emerald-700 dark:text-emerald-400">{statusMsg}</p>
      )}
      {errorMsg && (
        <p className="font-body text-[12px] text-red-600 dark:text-red-400">{errorMsg}</p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white/70 dark:bg-[#0E1626]/80 border border-light-outline-variant dark:border-white/[0.12] p-3.5 flex flex-col gap-3"
        >
          <span className="font-body text-[12px] font-semibold text-light-on-surface dark:text-slate-100">
            {editingId
              ? lang === 'mn'
                ? 'Бараа засах'
                : 'Edit Product'
              : lang === 'mn'
              ? 'Шинэ бараа оруулах'
              : 'New Product'}
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Нэр (Монгол) *' : 'Name (MN) *'}
              </span>
              <input
                type="text"
                required
                maxLength={PRODUCT_LIMITS.nameMax}
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="KN95 амны хаалт"
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-body text-[13px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Үнэ / тоо хэмжээ *' : 'Price / pack *'}
              </span>
              <input
                type="text"
                required
                maxLength={PRODUCT_LIMITS.priceMax}
                value={draft.price}
                onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                placeholder="12,000₮ · 5 ширхэг"
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-body text-[13px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Ангилал' : 'Category'}
              </span>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, category: e.target.value as ProductCategory }))
                }
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-body text-[13px]"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'mn' ? cat.labelMn : cat.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Санал болгох AQI босго' : 'Min AQI badge'}
              </span>
              <input
                type="number"
                min={PRODUCT_LIMITS.minAqiMin}
                max={PRODUCT_LIMITS.minAqiMax}
                value={draft.minAqi}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, minAqi: Number(e.target.value) || 0 }))
                }
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-mono text-[13px]"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
              {lang === 'mn' ? 'Товч тайлбар' : 'Short description'}
            </span>
            <textarea
              rows={2}
              maxLength={PRODUCT_LIMITS.descriptionMax}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder={
                lang === 'mn'
                  ? 'PM2.5 нарийн тоосонцроос 95% шүүнэ...'
                  : 'Filters 95% of PM2.5 fine particles...'
              }
              className="rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-body text-[13px]"
            />
          </label>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Зургийн URL (https:// эсвэл /assets/...)' : 'Image URL'}
              </span>
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, imageUrl: DEFAULT_KN95_IMAGE }))}
                className="inline-flex items-center gap-1 font-body text-[11px] font-medium text-light-primary dark:text-[#38BDF8] hover:underline cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'mn' ? 'KN95 зураг ашиглах' : 'Use KN95 photo'}</span>
              </button>
            </div>
            <input
              type="text"
              maxLength={PRODUCT_LIMITS.urlMax}
              value={draft.imageUrl}
              onChange={(e) => setDraft((d) => ({ ...d, imageUrl: e.target.value }))}
              placeholder={DEFAULT_KN95_IMAGE}
              className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-mono text-[12px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Захиалах / Дэлгүүрийн линк (заавал биш)' : 'Buy URL (optional)'}
              </span>
              <input
                type="url"
                maxLength={PRODUCT_LIMITS.urlMax}
                value={draft.buyUrl}
                onChange={(e) => setDraft((d) => ({ ...d, buyUrl: e.target.value }))}
                placeholder="https://..."
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-mono text-[12px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-[11px] text-light-on-surface-variant dark:text-slate-400">
                {lang === 'mn' ? 'Нэр (Англи, заавал биш)' : 'Name (EN, optional)'}
              </span>
              <input
                type="text"
                maxLength={PRODUCT_LIMITS.nameEnMax}
                value={draft.nameEn}
                onChange={(e) => setDraft((d) => ({ ...d, nameEn: e.target.value }))}
                placeholder="KN95 Mask"
                className="min-h-[42px] rounded-xl border border-light-outline-variant dark:border-white/[0.12] bg-white dark:bg-[#0B1220] px-3 py-2 font-body text-[13px]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 font-body text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft((d) => ({ ...d, active: e.target.checked }))}
                className="w-4 h-4 accent-[#0369A1]"
              />
              <span>{lang === 'mn' ? 'Нийтэд харуулах' : 'Visible to users'}</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-4 min-h-[42px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[13px] font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving
                ? lang === 'mn'
                  ? 'Хадгалж байна...'
                  : 'Saving...'
                : editingId
                ? lang === 'mn'
                  ? 'Шинэчлэх'
                  : 'Update'
                : lang === 'mn'
                ? 'Хадгалах'
                : 'Save Product'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
          {lang === 'mn' ? 'Уншиж байна...' : 'Loading products...'}
        </p>
      ) : products.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/40 dark:bg-[#0E1626]/50 border border-dashed border-light-outline-variant dark:border-white/[0.12] p-3">
          <span className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-300">
            {lang === 'mn'
              ? 'Одоогоор админаас нэмсэн бараа алга (хэрэглэгчдэд жишээ 3 бараа харагдаж байна).'
              : 'No admin products saved yet (users see 3 starter items).'}
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={handleSeedKn95}
            className="px-3 min-h-[40px] rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] font-semibold cursor-pointer disabled:opacity-50"
          >
            {lang === 'mn' ? 'KN95 жишээ нэмэх' : 'Add KN95 Starter'}
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {products.map((item) => (
            <li
              key={item.id}
              className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                item.active
                  ? 'bg-white/70 dark:bg-[#0E1626]/70 border-light-outline-variant/60 dark:border-white/[0.1]'
                  : 'bg-white/30 dark:bg-white/[0.03] border-dashed border-light-outline-variant dark:border-white/[0.08] opacity-70'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {item.imageUrl ? (
                  <div className="w-10 h-10 rounded-lg bg-white p-0.5 border border-slate-200 overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-sky-500/12 text-light-primary dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="font-body text-[13px] font-semibold block truncate">
                    {item.name}
                    {!item.active ? (lang === 'mn' ? ' · Нуусан' : ' · Hidden') : ''}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400 block truncate">
                    {item.price}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleToggle(item)}
                  aria-label={item.active ? (lang === 'mn' ? 'Нуух' : 'Hide') : lang === 'mn' ? 'Харуулах' : 'Show'}
                  className="w-9 h-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  {item.active ? (
                    <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => openEditForm(item)}
                  aria-label={lang === 'mn' ? 'Засах' : 'Edit'}
                  className="w-9 h-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <Pencil className="w-4 h-4 text-light-primary dark:text-[#38BDF8]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDelete(item)}
                  aria-label={lang === 'mn' ? 'Устгах' : 'Delete'}
                  className="w-9 h-9 rounded-lg hover:bg-red-500/10 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-red-500" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
