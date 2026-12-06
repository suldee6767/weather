import type { Metadata } from 'next';
import { Archivo, Commissioner, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { TengerProvider } from '@/components/TengerProvider';
import { FirebaseErrorBoundary } from '@/components/FirebaseErrorBoundary';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-archivo',
});

const commissioner = Commissioner({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-commissioner',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin', 'cyrillic'],
  weight: ['500'],
  variable: '--font-source-code-pro',
});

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
    <html
      lang="mn"
      className={`${archivo.variable} ${commissioner.variable} ${sourceCodePro.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased min-h-screen" suppressHydrationWarning>
        <FirebaseErrorBoundary>
          <TengerProvider>{children}</TengerProvider>
        </FirebaseErrorBoundary>
      </body>
    </html>
  );
}
