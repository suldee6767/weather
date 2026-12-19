'use client';

import { useEffect } from 'react';

export function PwaRegister() {
  useEffect(() => {
    // Register service worker ONLY in production builds (never in dev / AI Studio preview)
    if (process.env.NODE_ENV !== 'production') {
      return;
    }
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const register = () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Silent fail so registration issues never break app rendering
      });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  return null;
}
