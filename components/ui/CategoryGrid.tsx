"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import FadeIn from '@/components/ui/FadeIn';

interface CategoryDef {
  name: string;
  nameEn: string;
  image: string;
  slug: string;
  href: string;
  displayMode?: 'full' | 'en-and-count' | 'count-only';
}

const categoryDefs: CategoryDef[] = [
  { name: "上衣", nameEn: "TOPS", image: "/images/ui/Categories_T.JPG", slug: "tops", href: "/products?category=tops", displayMode: 'full' },
  { name: "下裝", nameEn: "BOTTOMS", image: "/images/ui/Categories_B.JPG", slug: "bottoms", href: "/products?category=bottoms", displayMode: 'full' },
  { name: "外套", nameEn: "OUTERWEAR", image: "/images/ui/Categories_New_O.JPG", slug: "outerwear", href: "/products?category=outerwear", displayMode: 'full' },
  { name: "配飾", nameEn: "ACCESSORIES", image: "/images/ui/Categories_A.jpeg", slug: "accessories", href: "/products?category=accessories", displayMode: 'full' },
  { name: "BELITHE設計", nameEn: "DESIGNER SERIES", image: "/images/ui/Categories_Belithe.jpg", slug: "belithe", href: "/products?category=belithe", displayMode: 'en-and-count' },
  { name: "SALE", nameEn: "SPECIAL OFFER", image: "/images/ui/Categories_Sale.jpg", slug: "sale", href: "/products?category=sale", displayMode: 'count-only' },
];

export default function CategoryGrid() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchCounts() {
      try {
        const res = await fetch('/api/categories/counts');
        if (res.ok) {
          const data = await res.json();
          setCounts(data.counts || {});
        }
      } catch (err) {
        console.error('Failed to fetch category counts:', err);
      }
    }
    fetchCounts();
  }, []);

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
        <FadeIn>
          <div className="text-center mb-12 md:mb-16">
            <p
              className="text-xs tracking-[0.4em] text-gray-400 mb-4"
              style={{ fontFamily: '"Montserrat", sans-serif' }}
            >
              CATEGORIES
            </p>
            <h2 className="text-2xl md:text-3xl font-medium">
              選購分類
            </h2>
          </div>
        </FadeIn>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {categoryDefs.map((cat, index) => {
            const count = counts[cat.slug] ?? 0;
            const mode = cat.displayMode || 'full';

            return (
              <FadeIn key={cat.slug} delay={index * 80}>
                <Link
                  href={cat.href}
                  aria-label={cat.name}
                  className="group relative block aspect-[3/4] overflow-hidden bg-gray-100"
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {mode === 'full' && (
                    <>
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors duration-500" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-3 text-center">
                        <p
                          className="text-[10px] tracking-[0.35em] text-white/70 mb-2"
                          style={{ fontFamily: '"Montserrat", sans-serif' }}
                        >
                          {cat.nameEn}
                        </p>
                        <h3 className="text-base sm:text-lg md:text-xl tracking-wider font-medium leading-snug">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-white/70 mt-2">{count} 件商品</p>
                      </div>
                    </>
                  )}

                  {mode === 'en-and-count' && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent group-hover:from-black/55 transition-colors duration-500" />
                      <div className="absolute inset-x-0 bottom-0 pb-5 md:pb-7 px-3 flex flex-col items-center text-center text-white">
                        <p
                          className="text-[10px] tracking-[0.35em] text-white/85"
                          style={{ fontFamily: '"Montserrat", sans-serif' }}
                        >
                          {cat.nameEn}
                        </p>
                        <p className="text-xs text-white/80 mt-1.5">{count} 件商品</p>
                      </div>
                    </>
                  )}

                  {mode === 'count-only' && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent group-hover:from-black/45 transition-colors duration-500" />
                      <div className="absolute inset-x-0 bottom-0 pb-5 md:pb-7 px-3 flex flex-col items-center text-center text-white">
                        <p className="text-xs tracking-wider text-white/90">{count} 件商品</p>
                      </div>
                    </>
                  )}
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}