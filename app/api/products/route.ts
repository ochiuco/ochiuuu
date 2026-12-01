// app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

const NEW_ARRIVAL_KEYWORDS = ['新品', '最新', '新款', '新到', 'new', 'new arrival'];
const COLLECTION_TAGS = ['belithe', 'sale'];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const tag = searchParams.get('tag');
  const search = searchParams.get('search');
  const sort = searchParams.get('sort') || 'newest';
  const featured = searchParams.get('featured');
  const isNew = searchParams.get('isNew');

  const andConditions: Prisma.ProductWhereInput[] = [{ isActive: true }];

  // 分類篩選：若是 belithe 或 sale 專區，從 tags 陣列匹配；否則匹配主分類 category
  if (category && category !== 'all') {
    if (COLLECTION_TAGS.includes(category)) {
      andConditions.push({ tags: { has: category } });
    } else {
      andConditions.push({ category });
    }
  }

  // 「新品上市」= tag='NEW' 或 isNew=true
  if (tag === 'new') {
    andConditions.push({ OR: [{ tag: 'NEW' }, { isNew: true }] });
  } else if (tag === 'limited') {
    andConditions.push({ tag: 'LIMITED' });
  }

  // 特色商品：isBestSeller=true 或 isNew=true 均出現在 POPULAR ITEMS
  if (featured === 'true') {
    andConditions.push({ OR: [{ isBestSeller: true }, { isNew: true }] });
  }

  // 最新商品：isNew=true
  if (isNew === 'true') {
    andConditions.push({ isNew: true });
  }

  // 搜索邏輯
  if (search) {
    const searchTrimmed = search.trim().toLowerCase();
    const isNewArrivalKeyword = NEW_ARRIVAL_KEYWORDS.some(
      (keyword) => searchTrimmed.includes(keyword)
    );

    if (isNewArrivalKeyword) {
      andConditions.push({ OR: [{ tag: 'NEW' }, { isNew: true }] });
    } else {
      andConditions.push({
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { tag: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
          { tags: { has: searchTrimmed } },
          { material: { contains: search, mode: 'insensitive' } },
        ],
      });
    }
  }

  // 排序
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
  switch (sort) {
    case 'price-asc':
      orderBy = { price: 'asc' };
      break;
    case 'price-desc':
      orderBy = { price: 'desc' };
      break;
    case 'popular':
      orderBy = { soldCount: 'desc' };
      break;
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' };
      break;
  }

  const products = await prisma.product.findMany({
    where: { AND: andConditions },
    orderBy,
    select: {
      id: true,
      name: true,
      price: true,
      originalPrice: true,
      category: true,
      tag: true,
      tags: true,
      images: true,
      hoverImage: true,
      colors: true,
      sizes: true,
      stock: true,
      isBestSeller: true,
      isNew: true,
      createdAt: true,
    },
  });

  const formatted = products.map((p) => ({
    ...p,
    priceDisplay: `HK$ ${(p.price / 100).toFixed(0)}`,
    originalPriceDisplay: p.originalPrice ? `HK$ ${(p.originalPrice / 100).toFixed(0)}` : null,
  }));

  return NextResponse.json({ products: formatted });
}