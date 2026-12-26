import { NextResponse } from 'next/server';
import { getAirData } from '@/api/_air-core';

export async function GET() {
  const data = await getAirData();
  if (!data) {
    return NextResponse.json(
      { error: 'Unable to fetch live air quality readings at this time.' },
      { status: 503 }
    );
  }
  return NextResponse.json(data);
}
