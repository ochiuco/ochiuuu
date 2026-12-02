"use client";

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export const DEFAULT_PROMO_TEXT =
  '聖誕優惠 滿$500減$40 滿$800減$80 滿$1000減$120 輸入優惠碼「OCHIULOVER」';

export default function PromoBanner() {
  const pathname = usePathname();
  const [text, setText] = useState(DEFAULT_PROMO_TEXT);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;

    let cancelled = false;
    fetch('/api/promo-banner', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (typeof data.enabled === 'boolean') setEnabled(data.enabled);
        if (typeof data.text === 'string' && data.text.trim()) {
          setText(data.text.trim());
        }
      })
      .catch(() => {
        // 讀取失敗時保留預設文案
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (pathname?.startsWith('/admin') || !enabled || !text.trim()) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="促銷公告"
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#D6A296]/75 via-[#DFB2A6]/70 to-[#D6A296]/75 backdrop-blur-md border-b border-white/45 shadow-[0_2px_12px_rgba(214,162,150,0.22),inset_0_1px_1px_rgba(255,255,255,0.55)] text-white"
    >
      <div className="ochiu-marquee-track flex w-max items-center py-2.5 text-[11px] sm:text-xs font-medium tracking-[0.14em] whitespace-nowrap drop-shadow-[0_1px_2px_rgba(120,75,65,0.22)]">
        {[0, 1].map((groupIdx) => (
          <div key={groupIdx} className="flex shrink-0 items-center" aria-hidden={groupIdx === 1}>
            {[0, 1, 2].map((itemIdx) => (
              <span key={itemIdx} className="inline-flex items-center">
                <span className="px-6 sm:px-10">{text}</span>
                <span className="text-white/75 text-[9px]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}