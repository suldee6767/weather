import { NextRequest, NextResponse } from 'next/server';

interface PreferencesPayload {
  theme: 'light' | 'dark';
  lang: 'mn' | 'en';
  bgGradient: string;
  updatedAt: string;
}

let savedPreferences: PreferencesPayload = {
  theme: 'light',
  lang: 'mn',
  bgGradient: '',
  updatedAt: new Date().toISOString(),
};

export async function GET() {
  return NextResponse.json({
    ok: true,
    preferences: savedPreferences,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const theme = body?.theme === 'dark' ? 'dark' : 'light';
    const lang = body?.lang === 'en' ? 'en' : 'mn';
    const bgGradient = typeof body?.bgGradient === 'string' ? body.bgGradient.slice(0, 200) : '';

    savedPreferences = {
      theme,
      lang,
      bgGradient,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      ok: true,
      preferences: savedPreferences,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid settings payload' }, { status: 400 });
  }
}
