'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '@/lib/firebase';
import {
  AirApiResponse,
  CityKey,
  CityWeather,
  DEFAULT_DARK_BG,
  DEFAULT_LIGHT_BG,
  Language,
  LocationDetailResponse,
} from '@/lib/tenger-data';
import {
  AimagId,
  DEFAULT_LOCATION_ID,
  getDefaultSoumForAimag,
  getSoumById,
} from '@/lib/mongolia-locations';
import { LeftSidebarShell } from '@/components/LeftSidebarShell';

export type LiveCityWeather = Omit<
  CityWeather,
  'aqi' | 'aqiLevel_mn' | 'aqiLevel_en' | 'pm25' | 'pm10' | 'so2' | 'no2' | 'co'
>;

export interface SavedAirSnapshot {
  id: string;
  stationName: string;
  avgAqi: number;
  pm25: number;
  level: string;
  createdAt?: string;
}

interface TengerContextValue {
  theme: 'light' | 'dark';
  setTheme: (next: 'light' | 'dark') => void;
  toggleTheme: () => void;
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  bgGradient: string | null;
  setBgGradient: (grad: string | null) => void;
  unit: 'C' | 'F';
  toggleUnit: () => void;
  formatTemp: (c: number, withUnit?: boolean) => string;
  viewMode: 'full' | 'simple';
  setViewMode: (m: 'full' | 'simple') => void;
  activeCity: CityKey;
  setActiveCity: (c: CityKey) => void;
  activeAimagId: AimagId;
  activeLocationId: string;
  selectAimag: (aimagId: AimagId) => void;
  selectLocation: (locationId: string) => void;
  locationDetail: LocationDetailResponse | null;
  locationLoading: boolean;
  aimagWeatherData: Record<AimagId, LiveCityWeather> | null;
  langPromptOpen: boolean;
  dismissLangPrompt: () => void;
  airData: AirApiResponse | null;
  airLoading: boolean;
  airError: string | null;
  refreshAirData: () => Promise<AirApiResponse | null>;
  selectedStationUid: string | null;
  selectStationUid: (uid: string) => void;
  weatherData: Record<CityKey, LiveCityWeather> | null;
  effectiveBackground: string;
  user: User | null;
  authReady: boolean;
  firebaseConnected: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  syncPreferencesToFirestore: (overrides?: {
    theme?: 'light' | 'dark';
    lang?: Language;
    unit?: 'C' | 'F';
    bgGradient?: string | null;
  }) => Promise<boolean>;
  savedSnapshots: SavedAirSnapshot[];
  saveAirSnapshot: (
    stationName: string,
    avgAqi: number,
    pm25: number,
    level: string
  ) => Promise<void>;
  deleteAirSnapshot: (snapshotId: string) => Promise<void>;
}

const TengerContext = createContext<TengerContextValue | null>(null);

export function TengerProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [lang, setLangState] = useState<Language>('mn');
  const [bgGradient, setBgGradientState] = useState<string | null>(null);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [viewMode, setViewMode] = useState<'full' | 'simple'>('full');
  const [activeCity, setActiveCityState] = useState<CityKey>('ulaanbaatar');
  const [activeAimagId, setActiveAimagId] = useState<AimagId>('ulaanbaatar');
  const [activeLocationId, setActiveLocationId] = useState<string>(DEFAULT_LOCATION_ID);
  const [locationDetail, setLocationDetail] = useState<LocationDetailResponse | null>(null);
  const [locationLoading, setLocationLoading] = useState<boolean>(false);
  const [langPromptOpen, setLangPromptOpen] = useState<boolean>(true);
  const [airData, setAirData] = useState<AirApiResponse | null>(null);
  const [airLoading, setAirLoading] = useState<boolean>(false);
  const [airError, setAirError] = useState<string | null>(null);
  const [selectedStationUid, setSelectedStationUid] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<Record<CityKey, LiveCityWeather> | null>(null);
  const [aimagWeatherData, setAimagWeatherData] = useState<Record<AimagId, LiveCityWeather> | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);
  const [savedSnapshots, setSavedSnapshots] = useState<SavedAirSnapshot[]>([]);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedTheme = localStorage.getItem('tenger_theme');
        const isDark = savedTheme === 'dark';
        setThemeState(isDark ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', isDark);

        const savedLang = localStorage.getItem('tenger_lang');
        if (savedLang === 'mn' || savedLang === 'en') {
          setLangState(savedLang);
        }

        const savedBg = localStorage.getItem('tenger_bg_gradient');
        if (savedBg) {
          setBgGradientState(savedBg);
        }

        const savedUnit = localStorage.getItem('tenger_unit');
        if (savedUnit === 'C' || savedUnit === 'F') {
          setUnit(savedUnit);
        }

        const savedLocationId = localStorage.getItem('tenger_location_id');
        if (savedLocationId) {
          const found = getSoumById(savedLocationId);
          if (found) {
            setActiveLocationId(found.id);
            setActiveAimagId(found.aimagId);
            setActiveCityState(
              found.aimagId === 'darkhan-uul'
                ? 'darkhan'
                : found.aimagId === 'orkhon'
                ? 'erdenet'
                : 'ulaanbaatar'
            );
          }
        }

        const dismissed = localStorage.getItem('tenger_lang_dismissed');
        if (dismissed === '1') {
          setLangPromptOpen(false);
        }
      } catch {
        // Ignore storage read restrictions
      }
    });

    testConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        const prefsPath = `users/${nextUser.uid}`;
        try {
          const snap = await getDoc(doc(db, 'users', nextUser.uid));
          if (snap.exists() && active) {
            const d = snap.data();
            if (d.theme === 'dark' || d.theme === 'light') {
              setThemeState(d.theme);
              document.documentElement.classList.toggle('dark', d.theme === 'dark');
              try {
                localStorage.setItem('tenger_theme', d.theme);
              } catch {
                // ignore
              }
            }
            if (d.lang === 'mn' || d.lang === 'en') {
              setLangState(d.lang);
              try {
                localStorage.setItem('tenger_lang', d.lang);
              } catch {
                // ignore
              }
            }
            if (d.unit === 'C' || d.unit === 'F') {
              setUnit(d.unit);
              try {
                localStorage.setItem('tenger_unit', d.unit);
              } catch {
                // ignore
              }
            }
            if (typeof d.bgGradient === 'string') {
              const nextBg = d.bgGradient.trim() ? d.bgGradient : null;
              setBgGradientState(nextBg);
              try {
                if (nextBg) localStorage.setItem('tenger_bg_gradient', nextBg);
                else localStorage.removeItem('tenger_bg_gradient');
              } catch {
                // ignore
              }
            }
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, prefsPath);
        }
      } else {
        setSavedSnapshots([]);
      }
    });

    const fetchLiveAir = async () => {
      try {
        const res = await fetch('/api/air', { cache: 'no-store' });
        if (!res.ok) {
          if (active) setAirError('Live air quality feed temporarily unavailable');
          return;
        }
        const data: AirApiResponse = await res.json();
        if (active) {
          setAirData(data);
          setAirError(null);
          setSelectedStationUid((prev) => {
            if (prev) return prev;
            const first = data.stations?.[0];
            return first ? String(first.uid ?? first.id) : null;
          });
        }
      } catch {
        if (active) setAirError('Network error while loading air quality feed');
      }
    };

    const fetchLiveWeather = async () => {
      try {
        const res = await fetch('/api/weather', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (active) {
          if (json?.cities) setWeatherData(json.cities);
          if (json?.aimags) setAimagWeatherData(json.aimags);
        }
      } catch {
        // Keep existing weather state on transient network errors
      }
    };

    fetchLiveAir();
    fetchLiveWeather();
    const tenMinutesMs = 10 * 60 * 1000;
    const airIntervalId = setInterval(() => {
      fetchLiveAir();
      fetchLiveWeather();
    }, tenMinutesMs);

    return () => {
      active = false;
      clearInterval(airIntervalId);
      unsubAuth();
    };
  }, []);

  // Fetch live weather + air quality whenever activeLocationId changes (and every 10 min)
  useEffect(() => {
    let active = true;

    const loadLocationDetail = async () => {
      if (active) setLocationLoading(true);
      try {
        const res = await fetch(`/api/location?id=${encodeURIComponent(activeLocationId)}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data: LocationDetailResponse = await res.json();
        if (active) {
          setLocationDetail(data);
        }
      } catch {
        // Retain prior location detail on transient error
      } finally {
        if (active) setLocationLoading(false);
      }
    };

    loadLocationDetail();
    const id = setInterval(loadLocationDetail, 10 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [activeLocationId]);

  const selectLocation = useCallback((locationId: string) => {
    const soum = getSoumById(locationId);
    if (!soum) return;
    setActiveLocationId(soum.id);
    setActiveAimagId(soum.aimagId);
    setActiveCityState(
      soum.aimagId === 'darkhan-uul'
        ? 'darkhan'
        : soum.aimagId === 'orkhon'
        ? 'erdenet'
        : 'ulaanbaatar'
    );
    try {
      localStorage.setItem('tenger_location_id', soum.id);
    } catch {
      // ignore
    }
  }, []);

  const selectAimag = useCallback(
    (aimagId: AimagId) => {
      const defSoum = getDefaultSoumForAimag(aimagId);
      selectLocation(defSoum.id);
    },
    [selectLocation]
  );

  const setActiveCity = useCallback(
    (city: CityKey) => {
      if (city === 'darkhan') selectLocation('dar-darkhan');
      else if (city === 'erdenet') selectLocation('ork-bayan-ondor');
      else selectLocation(DEFAULT_LOCATION_ID);
    },
    [selectLocation]
  );

  const selectStationUid = useCallback((uid: string) => {
    const clean = uid.trim();
    if (clean) setSelectedStationUid(clean);
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}/snapshots`;
    const q = query(
      collection(db, 'users', uid, 'snapshots'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: SavedAirSnapshot[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
          return {
            id: d.id,
            stationName: String(data.stationName ?? ''),
            avgAqi: Number(data.avgAqi ?? 0),
            pm25: Number(data.pm25 ?? 0),
            level: String(data.level ?? ''),
            createdAt: ts ? ts.toISOString().slice(0, 16).replace('T', ' ') : undefined,
          };
        });
        setSavedSnapshots(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const refreshAirData = useCallback(async () => {
    setAirLoading(true);
    try {
      const [airRes, locRes] = await Promise.all([
        fetch('/api/air', { cache: 'no-store' }),
        fetch(`/api/location?id=${encodeURIComponent(activeLocationId)}`, { cache: 'no-store' }),
      ]);
      if (locRes.ok) {
        const locJson: LocationDetailResponse = await locRes.json();
        setLocationDetail(locJson);
      }
      if (!airRes.ok) {
        setAirError('Live air quality feed temporarily unavailable');
        return null;
      }
      const data: AirApiResponse = await airRes.json();
      setAirData(data);
      setAirError(null);
      return data;
    } catch {
      setAirError('Network error while loading air quality feed');
      return null;
    } finally {
      setAirLoading(false);
    }
  }, [activeLocationId]);

  const syncPreferencesToFirestore = useCallback(
    async (overrides?: {
      theme?: 'light' | 'dark';
      lang?: Language;
      unit?: 'C' | 'F';
      bgGradient?: string | null;
    }) => {
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) return false;
      const docPath = `users/${currentUid}`;
      const docRef = doc(db, 'users', currentUid);

      const nextTheme = overrides?.theme ?? theme;
      const nextLang = overrides?.lang ?? lang;
      const nextUnit = overrides?.unit ?? unit;
      const nextBg = ((overrides?.bgGradient !== undefined ? overrides.bgGradient : bgGradient) ?? '').slice(0, 200);

      try {
        const existingSnap = await getDoc(docRef);
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            theme: nextTheme,
            lang: nextLang,
            unit: nextUnit,
            bgGradient: nextBg,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ownerId: currentUid,
            theme: nextTheme,
            lang: nextLang,
            unit: nextUnit,
            bgGradient: nextBg,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [theme, lang, unit, bgGradient]
  );

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveAirSnapshot = useCallback(
    async (stationName: string, avgAqi: number, pm25: number, level: string) => {
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) return;

      const parentRef = doc(db, 'users', currentUid);
      try {
        const parentSnap = await getDoc(parentRef);
        if (!parentSnap.exists()) {
          await setDoc(parentRef, {
            ownerId: currentUid,
            theme,
            lang,
            unit,
            bgGradient: (bgGradient ?? '').slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUid}`);
      }

      const snapId = `snap_${Date.now()}`;
      const snapPath = `users/${currentUid}/snapshots/${snapId}`;
      try {
        await setDoc(doc(db, 'users', currentUid, 'snapshots', snapId), {
          ownerId: currentUid,
          stationName: stationName.trim().slice(0, 80) || 'Улаанбаатар',
          avgAqi: Math.max(0, Math.min(999, Number(avgAqi) || 0)),
          pm25: Math.max(0, Math.min(2000, Number(pm25) || 0)),
          level: level.trim().slice(0, 40) || 'Дунд зэрэг',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, snapPath);
      }
    },
    [theme, lang, unit, bgGradient]
  );

  const deleteAirSnapshot = useCallback(async (snapshotId: string) => {
    const currentUid = auth.currentUser?.uid;
    if (!currentUid) return;
    const snapPath = `users/${currentUid}/snapshots/${snapshotId}`;
    try {
      await deleteDoc(doc(db, 'users', currentUid, 'snapshots', snapshotId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, snapPath);
    }
  }, []);

  const setTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
    const isDark = next === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('tenger_theme', next);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('tenger_lang', next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'mn' ? 'en' : 'mn');
  }, [lang, setLang]);

  const setBgGradient = useCallback((grad: string | null) => {
    setBgGradientState(grad);
    try {
      if (grad) {
        localStorage.setItem('tenger_bg_gradient', grad);
      } else {
        localStorage.removeItem('tenger_bg_gradient');
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleUnit = useCallback(() => {
    setUnit((prev) => {
      const next = prev === 'C' ? 'F' : 'C';
      try {
        localStorage.setItem('tenger_unit', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const formatTemp = useCallback(
    (c: number, withUnit = false) => {
      const val = unit === 'C' ? Math.round(c) : Math.round((c * 9) / 5 + 32);
      return withUnit ? `${val}°${unit}` : `${val}°`;
    },
    [unit]
  );

  const dismissLangPrompt = useCallback(() => {
    setLangPromptOpen(false);
    try {
      localStorage.setItem('tenger_lang_dismissed', '1');
    } catch {
      // ignore
    }
  }, []);

  const effectiveBackground =
    bgGradient || (theme === 'dark' ? DEFAULT_DARK_BG : DEFAULT_LIGHT_BG);

  return (
    <TengerContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lang,
        setLang,
        toggleLang,
        bgGradient,
        setBgGradient,
        unit,
        toggleUnit,
        formatTemp,
        viewMode,
        setViewMode,
        activeCity,
        setActiveCity,
        activeAimagId,
        activeLocationId,
        selectAimag,
        selectLocation,
        locationDetail,
        locationLoading,
        aimagWeatherData,
        langPromptOpen,
        dismissLangPrompt,
        airData,
        airLoading,
        airError,
        refreshAirData,
        selectedStationUid,
        selectStationUid,
        weatherData,
        effectiveBackground,
        user,
        authReady,
        firebaseConnected,
        signInWithGoogle,
        signOutUser,
        syncPreferencesToFirestore,
        savedSnapshots,
        saveAirSnapshot,
        deleteAirSnapshot,
      }}
    >
      <div
        className="min-h-screen text-light-on-surface dark:text-dark-on-surface transition-colors duration-150"
        style={{ background: effectiveBackground }}
      >
        <LeftSidebarShell>{children}</LeftSidebarShell>
      </div>
    </TengerContext.Provider>
  );
}

export function useTenger() {
  const ctx = useContext(TengerContext);
  if (!ctx) {
    throw new Error('useTenger must be used within TengerProvider');
  }
  return ctx;
}
