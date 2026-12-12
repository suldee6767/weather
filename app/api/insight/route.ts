import { NextRequest, NextResponse } from 'next/server';
import { db, doc, getDoc } from '@/api/_firebase';
import { generateStationInsight } from '@/api/_insight-core';
import { GET as getAirFeed } from '@/app/api/air/route';

export async function GET(req: NextRequest) {
  const station = req.nextUrl.searchParams.get('station')?.trim() ?? '';
  if (!station) {
    return NextResponse.json(
      { error: 'station параметр шаардлагатай (/api/insight?station=<uid>).' },
      { status: 400 }
    );
  }

  try {
    // Ensure cache/latest exists in Firestore on cold start
    const cacheSnap = await getDoc(doc(db, 'cache', 'latest'));
    if (!cacheSnap.exists()) {
      await getAirFeed();
    }

    const result = await generateStationInsight(station);
    return NextResponse.json(result.body, { status: result.status });
  } catch (err) {
    console.error('Next.js /api/insight error:', err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Зөвлөгөө үүсгэхэд алдаа гарлаа.',
      },
      { status: 500 }
    );
  }
}
