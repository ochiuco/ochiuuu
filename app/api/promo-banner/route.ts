import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'ochiu-admin-secret-key';
const SETTING_KEY = 'promo_banner';

const DEFAULT_CONFIG = {
  text: '聖誕優惠 滿$500減$40 滿$800減$80 滿$1000減$120 輸入優惠碼「OCHIULOVER」',
  enabled: true,
};

function verifyAdmin(request: NextRequest): boolean {
  const auth = request.headers.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return false;
  try {
    jwt.verify(auth.substring(7), ADMIN_JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    if (!row) {
      return NextResponse.json(DEFAULT_CONFIG);
    }

    const parsed = JSON.parse(row.value);
    return NextResponse.json({
      text: typeof parsed.text === 'string' ? parsed.text : DEFAULT_CONFIG.text,
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
    });
  } catch {
    return NextResponse.json(DEFAULT_CONFIG);
  }
}

export async function PUT(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: '未授權' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const enabled = typeof body.enabled === 'boolean' ? body.enabled : true;

    const payload = JSON.stringify({ text, enabled });

    await prisma.siteSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: payload },
      create: { key: SETTING_KEY, value: payload },
    });

    return NextResponse.json({ success: true, text, enabled });
  } catch (error) {
    console.error('更新促銷橫幅失敗：', error);
    return NextResponse.json({ error: '儲存失敗' }, { status: 500 });
  }
}