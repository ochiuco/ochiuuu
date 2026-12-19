// prisma/restoreDescriptions.ts
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

interface SeedProduct {
  name: string;
  description?: string;
  images?: string[];
  details?: string[];
  care?: string[];
}

function extractProductNo(images?: string[]): string | null {
  if (!images || images.length === 0) return null;
  for (const img of images) {
    const match = img.match(/\/(OC\d+)\//i);
    if (match) return match[1].toUpperCase();
  }
  return null;
}

async function main() {
  const jsonPath = path.join(__dirname, "realProducts.json");
  const products: SeedProduct[] = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

  let restored = 0;
  let skipped = 0;
  let notFound = 0;

  for (const item of products) {
    const productNo = extractProductNo(item.images);

    // 優先用商品編號比對，其次用商品名稱比對
    const existing = await prisma.product.findFirst({
      where: {
        OR: [
          ...(productNo ? [{ productNo }] : []),
          { name: item.name },
        ],
      },
      select: {
        id: true,
        name: true,
        productNo: true,
        description: true,
        details: true,
        care: true,
      },
    });

    if (!existing) {
      console.log(`⚠️  資料庫找不到：${productNo ?? "無編號"} ${item.name}`);
      notFound++;
      continue;
    }

    const updateData: Record<string, unknown> = {};

    // 只在目前為空時才補回，絕不覆蓋你已經重新寫好的內容
    if ((!existing.description || existing.description.trim() === "") && item.description) {
      updateData.description = item.description;
    }
    if ((!existing.details || existing.details.length === 0) && item.details?.length) {
      updateData.details = item.details;
    }
    if ((!existing.care || existing.care.length === 0) && item.care?.length) {
      updateData.care = item.care;
    }

    if (Object.keys(updateData).length === 0) {
      console.log(`⏭️  已有內容，跳過：${existing.name}`);
      skipped++;
      continue;
    }

    await prisma.product.update({
      where: { id: existing.id },
      data: updateData,
    });

    console.log(`✅ 已還原：${existing.name}（補回欄位：${Object.keys(updateData).join(", ")}）`);
    restored++;
  }

  console.log(`\n完成：成功還原 ${restored} 件｜已有內容跳過 ${skipped} 件｜未比對到 ${notFound} 件`);
}

main()
  .catch((e) => {
    console.error("❌ 執行失敗：", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });