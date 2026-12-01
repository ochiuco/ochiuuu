// app/api/categories/counts/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * 返回每個分類下的活躍商品數量（含 BELITHE設計師系列 與 SALE 跨區統計）
 * 用於首頁 CategoryGrid 動態展示
 */
export async function GET() {
  try {
    const [categoryCounts, belitheCount, saleCount] = await Promise.all([
      prisma.product.groupBy({
        by: ['category'],
        where: { isActive: true },
        _count: { _all: true },
      }),
      prisma.product.count({
        where: { isActive: true, tags: { has: 'belithe' } },
      }),
      prisma.product.count({
        where: { isActive: true, tags: { has: 'sale' } },
      }),
    ]);

    const counts: Record<string, number> = {};
    for (const item of categoryCounts) {
      counts[item.category] = item._count._all;
    }

    counts.belithe = belitheCount;
    counts.sale = saleCount;

    return NextResponse.json({ counts });
  } catch (error) {
    console.error('獲取分類數量失敗：', error);
    return NextResponse.json({ counts: {} });
  }
}