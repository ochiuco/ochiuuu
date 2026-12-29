// app/api/checkout/airwallex/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  createAirwallexPaymentIntent,
  confirmAirwallexAlipayHK,
} from '@/lib/airwallex';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  console.log("🚀 Airwallex checkout API hit");

  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: '缺少訂單 ID' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: '訂單不存在' }, { status: 404 });
    }

    if (order.status !== 'pending_payment') {
      return NextResponse.json({ error: '該訂單已支付或已取消' }, { status: 400 });
    }

    if (order.paymentMethod !== 'alipay_hk') {
      return NextResponse.json(
        { error: '此付款方式不適用 Airwallex' },
        { status: 400 }
      );
    }

    const returnUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?order_id=${order.id}&provider=airwallex`;

    // 判斷裝置：手機走 mobile_web 直接喚起 AlipayHK App；電腦走 webqr 直接開掃碼頁
    const userAgent = request.headers.get('user-agent') || '';
    const isMobile = /iPhone|iPad|iPod|Android/i.test(userAgent);
    const osType: 'ios' | 'android' = /Android/i.test(userAgent) ? 'android' : 'ios';
    const flow = isMobile ? 'mobile_web' : 'qrcode';

    // 1. 建立 PaymentIntent
    const intent = await createAirwallexPaymentIntent({
      amountCents: order.totalAmount,
      currency: 'HKD',
      merchantOrderId: order.orderNumber,
      returnUrl,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
    });

    // 2. 直接指定 AlipayHK 確認付款，跳過 Airwallex 選單頁
    const confirmed = await confirmAirwallexAlipayHK({
      intentId: intent.id,
      flow,
      osType: isMobile ? osType : undefined,
      returnUrl,
    });

    console.log("🚀 AlipayHK confirmed:", { intentId: intent.id, flow });

    const redirectUrl =
      confirmed.next_action?.url || confirmed.next_action?.fallback_url || '';

    if (!redirectUrl) {
      throw new Error(
        `Airwallex 未回傳 AlipayHK 跳轉網址，next_action：${JSON.stringify(confirmed.next_action)}`
      );
    }

    // 記錄 Airwallex PaymentIntent ID，方便對賬與 webhook 對應
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentId: intent.id },
    });

    // 回傳所有常見網址欄位別名，確保前端讀得到
    return NextResponse.json({
      success: true,
      id: intent.id,
      url: redirectUrl,
      checkoutUrl: redirectUrl,
      paymentUrl: redirectUrl,
      redirectUrl,
    });
  } catch (error) {
    console.error('Airwallex Checkout 失敗：', error);
    const message = error instanceof Error ? error.message : '創建支付失敗';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}