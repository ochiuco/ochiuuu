"use client";

import React from 'react';
import { usePathname } from 'next/navigation';

const PROMO_TEXT = '聖誕優惠 滿$500減$40 滿$800減$80 滿$1000減$120 輸入優惠碼「OCHIULOVER」';

export default function PromoBanner() {
  const pathname = usePathname();

  // 後台管理頁不顯示前台促銷橫幅
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="促銷公告"
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#F8C8D6]/55 via-[#FCE2EA]/65 to-[#F8C8D6]/55 backdrop-blur-md border-b border-white/70 shadow-[0_2px_10px_rgba(244,182,198,0.22),inset_0_1px_1px_rgba(255,255,255,0.75)] text-[#7A3547]"
    >
      <div className="ochiu-marquee-track flex w-max items-center py-2.5 text-[11px] sm:text-xs font-medium tracking-[0.14em] whitespace-nowrap">
        {[0, 1].map((groupIdx) => (
          <div key={groupIdx} className="flex shrink-0 items-center" aria-hidden={groupIdx === 1}>
            {[0, 1, 2].map((itemIdx) => (
              <span key={itemIdx} className="inline-flex items-center">
                <span className="px-6 sm:px-10">{PROMO_TEXT}</span>
                <span className="text-[#C88496] text-[9px]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}