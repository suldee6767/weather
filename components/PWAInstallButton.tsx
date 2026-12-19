'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallButtonProps {
  variant?: 'mobile-header' | 'sidebar-rail';
}

const emptySubscribe = () => () => {};

function getStandaloneSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function getIOSSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const iosDevice = /iphone|ipad|ipod/.test(ua);
  const isSafari = iosDevice && /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
  return iosDevice && (isSafari || !('BeforeInstallPromptEvent' in window));
}

function subscribeStandalone(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(display-mode: standalone)');
  mq.addEventListener?.('change', callback);
  window.addEventListener('appinstalled', callback);
  return () => {
    mq.removeEventListener?.('change', callback);
    window.removeEventListener('appinstalled', callback);
  };
}

export function PWAInstallButton({ variant = 'mobile-header' }: PWAInstallButtonProps) {
  const { lang } = useTenger();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedOverride, setInstalledOverride] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const standaloneDetected = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const isIOS = useSyncExternalStore(emptySubscribe, getIOSSnapshot, () => false);

  const isInstalled = standaloneDetected || installedOverride;

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalledOverride(true);
      setDeferredPrompt(null);
      setShowIOSGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (!mounted || isInstalled) {
    return null;
  }

  const canPromptAndroid = deferredPrompt !== null;
  if (!canPromptAndroid && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstalledOverride(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const label = lang === 'mn' ? 'Апп суулгах' : 'Install App';
  const shortLabel = lang === 'mn' ? 'Суулгах' : 'Install';

  return (
    <>
      {variant === 'sidebar-rail' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label={label}
          title={label}
          className="w-full flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-sky-500/20 dark:bg-[#38BDF8]/18 border border-sky-500/35 dark:border-[#38BDF8]/35 text-light-primary dark:text-[#38BDF8] hover:bg-sky-500/30 dark:hover:bg-[#38BDF8]/28 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-body text-[10px] leading-3 font-semibold text-center truncate w-full">
            {shortLabel}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label={label}
          title={label}
          className="inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-xl bg-sky-500/25 dark:bg-[#38BDF8]/20 border border-sky-500/40 dark:border-[#38BDF8]/40 text-light-primary dark:text-[#38BDF8] font-body text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{shortLabel}</span>
          <span className="hidden sm:inline">{label}</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'mn' ? 'iPhone дээр апп суулгах заавар' : 'Install on iPhone'}
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white/90 dark:bg-[#0E1626]/95 backdrop-blur-xl border border-white/50 dark:border-white/[0.14] shadow-2xl p-5 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/icon-512.png"
                  alt="Агаар"
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-xl shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <h3 className="font-headline text-[16px] font-semibold text-light-on-surface dark:text-white leading-tight">
                    {lang === 'mn' ? 'Апп суулгах (iPhone)' : 'Install App (iOS)'}
                  </h3>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-slate-400">
                    {lang === 'mn' ? 'Safari дээрээс 2 алхмаар нэмнэ' : '2 quick steps in Safari'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={lang === 'mn' ? 'Хаах' : 'Close'}
                className="w-8 h-8 rounded-lg bg-light-surface-container dark:bg-white/[0.08] flex items-center justify-center text-light-on-surface-variant dark:text-slate-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3 rounded-xl bg-light-surface-container/80 dark:bg-white/[0.05] border border-light-outline-variant/40 dark:border-white/[0.08] p-3">
                <div className="w-10 h-10 rounded-xl bg-[#0369A1]/15 dark:bg-[#38BDF8]/15 text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Share className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="font-mono text-[11px] font-semibold text-[#0369A1] dark:text-[#38BDF8] block">
                    {lang === 'mn' ? 'АЛХАМ 1' : 'STEP 1'}
                  </span>
                  <span className="font-body text-[13px] font-medium text-light-on-surface dark:text-slate-100">
                    {lang === 'mn'
                      ? 'Safari доод талын Share (Хуваалцах) товч дээр дар.'
                      : 'Tap the Share button in Safari toolbar.'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-light-surface-container/80 dark:bg-white/[0.05] border border-light-outline-variant/40 dark:border-white/[0.08] p-3">
                <div className="w-10 h-10 rounded-xl bg-[#0369A1]/15 dark:bg-[#38BDF8]/15 text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                  <PlusSquare className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="font-mono text-[11px] font-semibold text-[#0369A1] dark:text-[#38BDF8] block">
                    {lang === 'mn' ? 'АЛХАМ 2' : 'STEP 2'}
                  </span>
                  <span className="font-body text-[13px] font-medium text-light-on-surface dark:text-slate-100">
                    {lang === 'mn'
                      ? 'Доош гүйлгээд "Add to Home Screen" дээр дарж нэмнэ.'
                      : 'Scroll down and tap "Add to Home Screen".'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[42px] rounded-xl bg-[#0369A1] dark:bg-[#38BDF8] text-white dark:text-[#062134] font-body text-[13px] font-semibold cursor-pointer"
            >
              {lang === 'mn' ? 'Ойлголоо' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
