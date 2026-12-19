import type { Metadata, Viewport } from 'next';
import './globals.css';
import { TengerProvider } from '@/components/TengerProvider';
import { FirebaseErrorBoundary } from '@/components/FirebaseErrorBoundary';
import { PwaRegister } from '@/components/PwaRegister';

export const viewport: Viewport = {
  themeColor: '#00355F',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Тэнгэр — Цаг агаар ба Агаарын чанар',
  description:
    'Монгол Улсын цаг агаар, шууд радар болон агаарын бохирдлын бодит цагийн хяналтын нэгдсэн платформ.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Агаар',
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icon-512.png',
  },
  openGraph: {
    title: 'Тэнгэр — Цаг агаар ба Агаарын чанар',
    description:
      'Монгол Улсын цаг агаар, шууд радар болон агаарын бохирдлын бодит цагийн хяналтын нэгдсэн платформ.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Тэнгэр — Цаг агаар ба Агаарын чанар',
    description:
      'Монгол Улсын цаг агаар, шууд радар болон агаарын бохирдлын бодит цагийн хяналтын нэгдсэн платформ.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" className="dark" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/icon-512.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-body antialiased min-h-screen bg-[#0B0F17] text-slate-100" suppressHydrationWarning>
        <PwaRegister />
        <FirebaseErrorBoundary>
          <TengerProvider>{children}</TengerProvider>
        </FirebaseErrorBoundary>
      </body>
    </html>
  );
}
