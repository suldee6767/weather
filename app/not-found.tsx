import Link from 'next/link';
import { CloudOff, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-[20px] bg-[#0D1524]/35 backdrop-blur-md border border-white/[0.12] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
          <CloudOff className="w-7 h-7" />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400 mb-2">
          404 · Хуудас олдсонгүй
        </p>
        <h1 className="font-headline text-2xl font-bold text-white mb-2">
          Зам хазайсан байна
        </h1>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Таны хайсан хуудас байхгүй эсвэл шилжсэн байна. Үндсэн цаг агаарын самбар руу буцна уу.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 px-4 py-2.5 text-sm font-medium text-sky-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Үндсэн самбар руу буцах
        </Link>
      </div>
    </main>
  );
}
