'use client';

import React, { useEffect, useState } from 'react';
import {
  AirVent,
  Droplets,
  ExternalLink,
  Filter,
  ShieldAlert,
  ShoppingBag,
} from 'lucide-react';
import {
  fetchActiveProducts,
  ProductCategory,
  RecommendedProduct,
  STARTER_PRODUCTS,
} from '@/lib/products';

function CategoryIcon({
  category,
  className,
}: {
  category: ProductCategory;
  className?: string;
}) {
  if (category === 'purifier') {
    return <AirVent className={className} aria-hidden="true" />;
  }
  if (category === 'humidifier') {
    return <Droplets className={className} aria-hidden="true" />;
  }
  if (category === 'filter') {
    return <Filter className={className} aria-hidden="true" />;
  }
  if (category === 'other') {
    return <ShoppingBag className={className} aria-hidden="true" />;
  }
  return <ShieldAlert className={className} aria-hidden="true" />;
}

function ProductThumbnail({
  product,
  sizeClass,
}: {
  product: RecommendedProduct;
  sizeClass: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-white overflow-hidden border border-slate-200/80 dark:border-white/[0.12] flex items-center justify-center shrink-0 p-1`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl}
          alt={product.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl bg-sky-500/12 dark:bg-[#38BDF8]/12 border border-sky-500/20 dark:border-[#38BDF8]/25 text-light-primary dark:text-[#38BDF8] flex items-center justify-center shrink-0`}
    >
      <CategoryIcon category={product.category} className="w-5 h-5" />
    </div>
  );
}

export function RecommendedProductsList({
  lang,
  currentAqi = 0,
  variant = 'full',
}: {
  lang: 'mn' | 'en';
  currentAqi?: number;
  variant?: 'compact' | 'full';
}) {
  const [products, setProducts] = useState<RecommendedProduct[]>(STARTER_PRODUCTS);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const list = await fetchActiveProducts();
        if (active && list.length > 0) {
          setProducts(list);
        } else if (active) {
          setProducts(STARTER_PRODUCTS);
        }
      } catch {
        if (active) {
          setProducts(STARTER_PRODUCTS);
        }
      }
    };
    load();
    const onUpdated = () => {
      load();
    };
    window.addEventListener('tenger-products-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('tenger-products-updated', onUpdated);
    };
  }, []);

  if (variant === 'compact') {
    const shown = products.slice(0, 3);
    return (
      <div className="grid grid-cols-3 gap-gutter-xs">
        {shown.map((product) => {
          const label = lang === 'en' && product.nameEn ? product.nameEn : product.name;
          const cardBody = (
            <>
              <ProductThumbnail product={product} sizeClass="w-11 h-11" />
              <span className="font-body text-[11px] font-medium leading-tight line-clamp-2 w-full">
                {label}
              </span>
              <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-slate-400 truncate w-full">
                {product.price.split('·')[0].trim()}
              </span>
            </>
          );

          if (product.buyUrl) {
            return (
              <a
                key={product.id}
                href={product.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] hover:border-[#38BDF8]/50 rounded-xl p-2 text-center flex flex-col items-center gap-1.5 transition-colors"
              >
                {cardBody}
              </a>
            );
          }

          return (
            <div
              key={product.id}
              className="bg-white/20 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.08] rounded-xl p-2 text-center flex flex-col items-center gap-1.5"
            >
              {cardBody}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {products.map((product) => {
        const label = lang === 'en' && product.nameEn ? product.nameEn : product.name;
        const recommendedNow = product.minAqi > 0 && currentAqi >= product.minAqi;
        return (
          <article
            key={product.id}
            className="bg-white/24 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/35 dark:border-white/[0.12] rounded-2xl p-3.5 flex items-center gap-3.5"
          >
            <ProductThumbnail product={product} sizeClass="w-16 h-16" />

            <div className="min-w-0 flex-1 flex flex-col gap-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="font-body text-[15px] font-semibold text-light-on-surface dark:text-slate-100 leading-snug">
                  {label}
                </h3>
                {recommendedNow && (
                  <span className="font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    {lang === 'mn' ? `· AQI ${product.minAqi}+` : `· AQI ${product.minAqi}+`}
                  </span>
                )}
              </div>

              <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-[#38BDF8] tabular-nums">
                {product.price}
              </span>

              {product.description && (
                <p className="font-body text-[12px] leading-snug text-light-on-surface-variant dark:text-slate-300 line-clamp-2">
                  {product.description}
                </p>
              )}

              {product.buyUrl && (
                <a
                  href={product.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-body text-[12px] font-semibold text-light-primary dark:text-[#38BDF8] hover:underline w-fit min-h-[32px]"
                >
                  <span>{lang === 'mn' ? 'Дэлгэрэнгүй / Авах' : 'View / Buy'}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
