import type { Metadata } from 'next';
import './globals.css';
import { TengerProvider } from '@/components/TengerProvider';
import { FirebaseErrorBoundary } from '@/components/FirebaseErrorBoundary';

export const metadata: Metadata = {
  title: 'Тэнгэр — Цаг агаар ба Агаарын чанар',
  description:
    'Монгол Улсын цаг агаар, шууд радар болон агаарын бохирдлын бодит цагийн хяналтын нэгдсэн платформ.',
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-body antialiased min-h-screen bg-[#0B0F17] text-slate-100" suppressHydrationWarning>
        <FirebaseErrorBoundary>
          <TengerProvider>{children}</TengerProvider>
        </FirebaseErrorBoundary>
      </body>
    </html>
  );
}
