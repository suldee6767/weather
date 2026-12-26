'use client';

import React, { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isIosNotStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const isStandalone =
    nav.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches === true;
  return !isStandalone;
}

async function getSwRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration('/sw.js');
  if (existing) return existing;
  return navigator.serviceWorker.ready;
}

export function PushAlertButton() {
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (
      typeof window === 'undefined' ||
      !('serviceWorker' in navigator) ||
      !('PushManager' in window)
    ) {
      return;
    }

    getSwRegistration()
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        if (active) setSubscribed(Boolean(sub));
      })
      .catch(() => {
        // Ignore registration check errors on mount
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggle = async () => {
    setMessage(null);

    if (subscribed) {
      setBusy(true);
      try {
        const reg = await getSwRegistration();
        const currentSub = await reg.pushManager.getSubscription();
        if (currentSub) {
          await currentSub.unsubscribe();
        }
        setSubscribed(false);
      } catch {
        setMessage('Мэдэгдлийг унтрааж чадсангүй. Дахин оролдоно уу.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (isIosNotStandalone()) {
      setMessage('Эхлээд апп-аа нүүрэндээ нэмээрэй');
      return;
    }

    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator) ||
      !('PushManager' in window)
    ) {
      setMessage('Энэ хөтөч мэдэгдлийг дэмжихгүй байна.');
      return;
    }

    setBusy(true);
    try {
      const keyRes = await fetch('/api/push-key', { cache: 'no-store' });
      if (!keyRes.ok) {
        setMessage('Мэдэгдлийн үйлчилгээ одоогоор тохируулаагүй байна.');
        return;
      }
      const keyJson = (await keyRes.json()) as { publicKey?: string };
      const publicKey = keyJson.publicKey?.trim();
      if (!publicKey) {
        setMessage('Мэдэгдлийн түлхүүр олдсонгүй.');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setMessage('Мэдэгдлийн зөвшөөрөл олгогдоогүй байна.');
        return;
      }

      const reg = await getSwRegistration();
      const existingSub = await reg.pushManager.getSubscription();
      const subscription =
        existingSub ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        }));

      const json = subscription.toJSON();
      const endpoint = json.endpoint?.trim() ?? '';
      const p256dh = json.keys?.p256dh?.trim() ?? '';
      const auth = json.keys?.auth?.trim() ?? '';

      if (!endpoint || !p256dh || !auth) {
        setMessage('Бүртгэлийн мэдээлэл дутуу байна.');
        return;
      }

      const docId = await sha256Hex(endpoint);
      const docPath = `pushSubs/${docId}`;
      const subRef = doc(db, 'pushSubs', docId);

      try {
        const existingDoc = await getDoc(subRef);
        if (!existingDoc.exists()) {
          await setDoc(subRef, {
            endpoint,
            p256dh,
            auth,
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }

      setSubscribed(true);
    } catch {
      setMessage('Мэдэгдэл асаахад алдаа гарлаа. Дахин оролдоно уу.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex flex-col items-end shrink-0">
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl backdrop-blur-md border font-body text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
          subscribed
            ? 'bg-emerald-500/20 dark:bg-emerald-500/20 border-emerald-500/50 text-emerald-900 dark:text-emerald-200'
            : 'bg-white/25 dark:bg-[#0D1524]/30 border-white/40 dark:border-white/[0.12] text-light-on-surface dark:text-slate-100 hover:border-[#38BDF8]/50'
        }`}
      >
        <span>{subscribed ? 'Мэдэгдэл асаалттай ✓' : '🔔 Мэдэгдэл авах'}</span>
      </button>
      {message && (
        <p
          role="status"
          className="absolute right-0 top-full mt-1.5 z-40 w-56 rounded-xl bg-white/95 dark:bg-[#0D1524]/95 backdrop-blur-md border border-amber-500/40 px-3 py-2 shadow-lg font-body text-[11px] text-amber-800 dark:text-amber-300 text-left leading-snug"
        >
          {message}
        </p>
      )}
    </div>
  );
}
