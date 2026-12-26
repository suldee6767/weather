import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { sendNotification } from 'web-push';
import { getAirData } from '@/api/_air-core';
import { collection, db, getDocs, limit, query } from '@/api/_firebase';

export const dynamic = 'force-dynamic';

const ALLOWED_PUSH_ENDPOINT_RE =
  /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-zA-Z0-9-]+\.notify\.windows\.com)\/.+/;

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function resolveSiteUrl(req: NextRequest): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && /^https:\/\/[^/\s]+/i.test(appUrl)) {
    return appUrl.replace(/\/+$/, '');
  }
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    return `https://${prodHost.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }
  const fwdHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = fwdHost || req.headers.get('host')?.trim();
  if (host) {
    return `https://${host.replace(/\/+$/, '')}`;
  }
  return 'https://localhost';
}

function buildAlertCopy(avgAqi: number, level: string, isTest: boolean) {
  const title = `${isTest ? 'Туршилт · ' : ''}УБ-ын агаар ${avgAqi} · ${level}`;
  let body: string;
  if (avgAqi > 300) {
    body =
      '«Зүгээр» гэж бүү бодоорой: амьсгал боогдож, зүрхний өвчин сэдэрч болзошгүй. Гадаа бүү гар, цонхоо хаа.';
  } else if (avgAqi > 200) {
    body =
      'Нарийн тоос цусанд нэвтэрч, зүрх, уушгинд хортой. Хүүхдээ гадаа бүү гарга. Гарах бол N95 маск заавал.';
  } else if (avgAqi > 150) {
    body =
      'Утаа уушгинд гүн орж, ханиалгуулж, толгой өвтгөнө. N95 маск зүүж, цонхоо хаагаарай.';
  } else {
    body = 'Агаар аюултай түвшинд хүрээгүй байна. Муудвал танд шууд мэдэгдэнэ.';
  }
  return { title, body };
}

export async function GET(req: NextRequest) {
  const noStoreHeaders = { 'Cache-Control': 'no-store' };

  const expectedSecret = process.env.ALERT_SECRET?.trim() ?? '';
  const providedKey = req.nextUrl.searchParams.get('key') ?? '';
  if (!expectedSecret || !providedKey || !secretsMatch(providedKey, expectedSecret)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: noStoreHeaders }
    );
  }

  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() ?? '';
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() ?? '';
  if (!publicKey || !privateKey) {
    return NextResponse.json(
      { error: 'VAPID keys are not configured' },
      { status: 503, headers: noStoreHeaders }
    );
  }

  const airData = await getAirData({ bypassCache: true });
  if (!airData) {
    return NextResponse.json(
      { error: 'Unable to fetch air quality data' },
      { status: 503, headers: noStoreHeaders }
    );
  }

  const avgAqi = airData.avgAqi;
  const level = airData.level;
  const isTest = req.nextUrl.searchParams.get('test') === '1';

  if (!isTest && avgAqi < 151) {
    return NextResponse.json(
      { sent: 0, failed: 0, skipped: 'AQI бага' },
      { status: 200, headers: noStoreHeaders }
    );
  }

  const siteUrl = resolveSiteUrl(req);
  const { title, body } = buildAlertCopy(avgAqi, level, isTest);
  const payload = JSON.stringify({ title, body, url: siteUrl });

  const subsSnap = await getDocs(query(collection(db, 'pushSubs'), limit(500)));
  const validSubs: { endpoint: string; keys: { p256dh: string; auth: string } }[] = [];

  for (const docSnap of subsSnap.docs) {
    const d = docSnap.data() as Record<string, unknown>;
    const endpoint = typeof d.endpoint === 'string' ? d.endpoint.trim() : '';
    const p256dh = typeof d.p256dh === 'string' ? d.p256dh.trim() : '';
    const auth = typeof d.auth === 'string' ? d.auth.trim() : '';
    if (!endpoint || !p256dh || !auth) continue;
    if (!ALLOWED_PUSH_ENDPOINT_RE.test(endpoint)) continue;
    validSubs.push({ endpoint, keys: { p256dh, auth } });
  }

  const results = await Promise.allSettled(
    validSubs.map((sub) =>
      sendNotification(sub, payload, {
        vapidDetails: {
          subject: siteUrl,
          publicKey,
          privateKey,
        },
      })
    )
  );

  let sent = 0;
  let failed = 0;
  for (const res of results) {
    if (res.status === 'fulfilled') sent += 1;
    else failed += 1;
  }

  return NextResponse.json(
    { sent, failed, skipped: null },
    { status: 200, headers: noStoreHeaders }
  );
}
