'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, LogIn, LogOut, BookmarkPlus, Trash2, CloudRain, ShieldCheck, UserPlus } from 'lucide-react';
import { useTenger } from '@/components/TengerProvider';
import { ADMIN_UID_REGEX, PRIMARY_ADMIN_UID } from '@/lib/admin';
import { RECOMMENDED_PALETTES } from '@/lib/tenger-data';
import {
  getConditionLabel,
  getPhaseLabel,
  WEATHER_SCENE_PRESETS,
} from '@/lib/weather-scene';
import { getAimagById, getSoumById } from '@/lib/mongolia-locations';
import { AdminProductsManager } from '@/components/AdminProductsManager';

export function SettingsView() {
  const {
    theme,
    setTheme,
    lang,
    setLang,
    bgGradient,
    setBgGradient,
    liveWeatherBg,
    setLiveWeatherBg,
    weatherBgPreview,
    setWeatherBgPreview,
    weatherScene,
    refreshAirData,
    activeAimagId,
    activeLocationId,
    locationDetail,
    airData,
    user,
    authReady,
    firebaseConnected,
    signInWithGoogle,
    signOutUser,
    syncPreferencesToFirestore,
    savedSnapshots,
    saveAirSnapshot,
    deleteAirSnapshot,
    isAdmin,
    adminRecords,
    addAdminUid,
    removeAdminUid,
    gpsActive,
  } = useTenger();

  const [stopCount, setStopCount] = useState<number>(2);
  const [c1, setC1] = useState<string>('#F97316');
  const [c2, setC2] = useState<string>('#DC2626');
  const [c3, setC3] = useState<string>('#7C3AED');
  const [c4, setC4] = useState<string>('#0284C7');

  const [fbBadge, setFbBadge] = useState<string>(
    lang === 'mn' ? 'Холбогдоход бэлэн' : 'Ready to connect'
  );
  const [fbCacheInfo, setFbCacheInfo] = useState<string>('/api/air • 10 мин авто шинэчлэл');
  const [fbHistoryInfo, setFbHistoryInfo] = useState<string>('24ц түүх (/api/air)');
  const [fbSyncMsg, setFbSyncMsg] = useState<string>(
    lang === 'mn'
      ? 'Google бүртгэлээр нэвтэрч Firebase Firestore-д тохиргоо болон AQI хэмжилтүүдээ хадгалаарай.'
      : 'Sign in with Google to sync your preferences and AQI snapshots to Firebase Firestore.'
  );
  const [busy, setBusy] = useState<boolean>(false);
  const [newAdminUid, setNewAdminUid] = useState<string>('');
  const [newAdminLabel, setNewAdminLabel] = useState<string>('');
  const [adminStatusMsg, setAdminStatusMsg] = useState<string | null>(null);

  const buildGrad = (n: number, a: string, b: string, c: string, d: string) => {
    const stops = [a, b];
    if (n >= 3) stops.push(c);
    if (n >= 4) stops.push(d);
    return `linear-gradient(90deg, ${stops.join(', ')})`;
  };

  const previewGrad = buildGrad(stopCount, c1, c2, c3, c4);

  const handleApplyPalette = (colors: string[]) => {
    setStopCount(colors.length);
    if (colors[0]) setC1(colors[0]);
    if (colors[1]) setC2(colors[1]);
    if (colors[2]) setC3(colors[2]);
    if (colors[3]) setC4(colors[3]);
    const grad = `linear-gradient(90deg, ${colors.join(', ')})`;
    setBgGradient(grad);
  };

  const handleSignIn = async () => {
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        setFbBadge(lang === 'mn' ? 'Холбогдлоо' : 'Connected');
        setFbSyncMsg(
          lang === 'mn'
            ? `${signedIn.email} бүртгэлээр Firebase-д амжилттай нэвтэрлээ.`
            : `Signed in to Firebase as ${signedIn.email}.`
        );
      }
    } catch {
      setFbBadge(lang === 'mn' ? 'Нэвтрэлт цуцлагдлаа' : 'Sign-in cancelled');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutUser();
      setFbBadge(lang === 'mn' ? 'Гарсан' : 'Signed out');
      setFbSyncMsg(
        lang === 'mn'
          ? 'Firebase бүртгэлээс гарлаа.'
          : 'Signed out of Firebase.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCheckData = async () => {
    setBusy(true);
    setFbSyncMsg(lang === 'mn' ? 'Бодит цагийн AQI болон Firebase шалгаж байна...' : 'Checking live AQI feed & Firebase...');
    const data = await refreshAirData();
    setBusy(false);
    if (data) {
      setFbBadge(
        firebaseConnected
          ? lang === 'mn'
            ? 'Firestore + Live AQI'
            : 'Firestore + Live AQI'
          : lang === 'mn'
          ? 'Live AQI идэвхтэй'
          : 'Live AQI active'
      );
      setFbCacheInfo(`AQI ${data.avgAqi} • ${data.cached ? '10 мин кэш' : 'шинэ таталт'}`);
      setFbHistoryInfo(`${data.history.length} цагийн бичлэг (24ц)`);
      setFbSyncMsg(
        lang === 'mn'
          ? `Шинэчилсэн: ${data.updatedAt} (${data.source})`
          : `Last updated: ${data.updatedAt} (${data.source})`
      );
    } else {
      setFbBadge(lang === 'mn' ? 'Алдаа гарлаа' : 'Error');
      setFbSyncMsg(lang === 'mn' ? 'Агаарын чанарын сервертэй холбогдож чадсангүй.' : 'Could not reach live air quality feed.');
    }
  };

  const handleSaveCloud = async () => {
    setBusy(true);
    setFbSyncMsg(lang === 'mn' ? 'Firebase-д хадгалж байна...' : 'Saving to Firebase...');
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          lang,
          bgGradient: bgGradient ?? '',
        }),
      });

      if (user) {
        await syncPreferencesToFirestore();
        setFbBadge(lang === 'mn' ? 'Firebase-д хадгалагдлаа' : 'Saved to Firebase');
        setFbSyncMsg(
          lang === 'mn'
            ? `Таны тохиргоо Firebase users/${user.uid} баримтад амжилттай хадгалагдлаа.`
            : `Your preferences synced to Firestore users/${user.uid}.`
        );
      } else {
        setFbBadge(lang === 'mn' ? 'Нэвтэрнэ үү' : 'Sign in required');
        setFbSyncMsg(
          lang === 'mn'
            ? 'Хөтөч болон API-д хадгалагдлаа. Firebase-д хадгалахын тулд Google-ээр нэвтэрнэ үү.'
            : 'Saved locally & to API. Sign in with Google to sync to Firestore.'
        );
      }
    } catch {
      setFbBadge(lang === 'mn' ? 'Алдаа' : 'Error');
      setFbSyncMsg(lang === 'mn' ? 'Хадгалах үед алдаа гарлаа.' : 'Failed to save preferences.');
    } finally {
      setBusy(false);
    }
  };

  const handlePinSnapshot = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const aimag = getAimagById(activeAimagId);
      const soum = getSoumById(activeLocationId);
      const matched =
        locationDetail &&
        ((gpsActive && locationDetail.isGps) || locationDetail.locationId === activeLocationId)
          ? locationDetail
          : null;
      const air = matched?.air ?? airData?.aimags?.[activeAimagId];
      const placeName =
        soum && soum.id !== 'ub-sukhbaatar'
          ? lang === 'mn'
            ? `${soum.name_mn} · ${aimag.name_mn}`
            : `${soum.name_en} · ${aimag.name_en}`
          : lang === 'mn'
          ? aimag.name_mn
          : aimag.name_en;
      const aqi = air?.aqi ?? airData?.avgAqi ?? 0;
      const pm25 = air?.pm25 ?? airData?.pollutants.pm25 ?? 0;
      const lvl = air
        ? lang === 'mn'
          ? air.level
          : air.level_en
        : lang === 'mn'
        ? (airData?.level ?? 'Дунд зэрэг')
        : (airData?.level_en ?? 'Moderate');
      await saveAirSnapshot(placeName, aqi, pm25, lvl);
      setFbSyncMsg(
        lang === 'mn'
          ? 'Одоогийн AQI хэмжилт Firebase-д хадгалагдлаа.'
          : 'Current AQI snapshot saved to Firestore.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = newAdminUid.trim();
    if (!ADMIN_UID_REGEX.test(cleanUid)) {
      setAdminStatusMsg(
        lang === 'mn'
          ? 'Хүчинтэй Firebase UID оруулна уу (үсэг, тоо, _, -).'
          : 'Enter a valid Firebase UID (alphanumeric, _, -).'
      );
      return;
    }
    setBusy(true);
    setAdminStatusMsg(null);
    try {
      await addAdminUid(cleanUid, newAdminLabel);
      setNewAdminUid('');
      setNewAdminLabel('');
      setAdminStatusMsg(
        lang === 'mn'
          ? `Админ эрх олгогдлоо: ${cleanUid}`
          : `Admin access granted for ${cleanUid}.`
      );
    } catch {
      setAdminStatusMsg(
        lang === 'mn' ? 'Админ нэмэхэд алдаа гарлаа.' : 'Failed to add admin.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ==================== DESKTOP VIEW (md and up) ==================== */}
      <div className="hidden md:flex flex-col flex-1">
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1 max-w-4xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-lg"
        >
          <header>
            <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'mn' ? 'Системийн тохиргоо' : 'System Settings'}
            </h1>
            <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'mn'
                ? 'Энд хийсэн өөрчлөлт бусад бүх дэлгэц дээр шууд хадгалагдана.'
                : 'Changes made here apply immediately across every screen.'}
            </p>
          </header>

          {/* Language & Mode */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-[16px] font-semibold">
              {lang === 'mn' ? 'Хэл болон харагдац' : 'Language & Appearance'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex items-center justify-between p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08]">
                <span className="font-body text-[14px]">Хэл / Language</span>
                <div className="flex gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setLang('mn')}
                    className={
                      lang === 'mn'
                        ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                        : 'px-gutter-md py-gutter-xs rounded-full bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium cursor-pointer'
                    }
                  >
                    Монгол
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={
                      lang === 'en'
                        ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                        : 'px-gutter-md py-gutter-xs rounded-full bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium cursor-pointer'
                    }
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08]">
                <span className="font-body text-[14px]">
                  {lang === 'mn' ? 'Гэрэл / Харанхуй' : 'Light / Dark'}
                </span>
                <div className="inline-flex items-center p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={
                      theme === 'light'
                        ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-[12px] font-medium cursor-pointer'
                        : 'px-gutter-md py-gutter-xs rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-[12px] font-medium cursor-pointer'
                    }
                  >
                    {lang === 'mn' ? 'Гэрэлтэй' : 'Light'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={
                      theme === 'dark'
                        ? 'px-gutter-md py-gutter-xs rounded-full bg-dark-primary text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                        : 'px-gutter-md py-gutter-xs rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-[12px] font-medium cursor-pointer'
                    }
                  >
                    {lang === 'mn' ? 'Харанхуй' : 'Dark'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Live Weather & Time-of-Day Animated Background Mode */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  <h2 className="font-headline text-[16px] font-semibold">
                    {lang === 'mn'
                      ? 'Амьд цаг агаарын дэвсгэр (Өдөр/Шөнө & Анимац)'
                      : 'Live Weather & Time-of-Day Background'}
                  </h2>
                </div>
                <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn'
                    ? 'Идэвхжүүлэхэд тухайн цаг (өглөө, өдөр, орой, шөнө) болон цаг агаарын нөхцөлд (бороо, цас, үүл, цэлмэг) тохирсон амьд анимац дэвсгэр дээр ажиллана.'
                    : 'Renders an animated sky matching the live local hour (dawn, day, dusk, night) and weather (rain, snow, clouds, clear).'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLiveWeatherBg(!liveWeatherBg)}
                aria-pressed={liveWeatherBg}
                className={`px-gutter-md py-gutter-xs rounded-xl font-body text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  liveWeatherBg
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {liveWeatherBg
                  ? lang === 'mn'
                    ? 'Асаалттай · Унтраах'
                    : 'Enabled · Turn Off'
                  : lang === 'mn'
                  ? 'Амьд горим асаах'
                  : 'Enable Live Mode'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08]">
              <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'mn' ? 'Одоогийн төрх:' : 'Active scene:'}
              </span>
              <span className="font-mono text-[13px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {weatherScene.timeLabel} · {getPhaseLabel(weatherScene.phase, lang)} ·{' '}
                {getConditionLabel(weatherScene.condition, lang)}
                {weatherScene.isPreview
                  ? lang === 'mn'
                    ? ' (Туршилт)'
                    : ' (Preview)'
                  : ''}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn'
                  ? 'Цаг ба цаг агаарын жишээгээр шууд шалгах'
                  : 'Test Scene Presets'}
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLiveWeatherBg(true);
                    setWeatherBgPreview(null);
                  }}
                  className={`px-gutter-sm py-gutter-xs rounded-xl font-body text-[12px] font-medium cursor-pointer border transition-colors duration-150 ${
                    liveWeatherBg && !weatherBgPreview
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                      : 'bg-white/20 dark:bg-white/[0.05] border-white/30 dark:border-white/[0.1] text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {lang === 'mn' ? 'Бодит цаг (Шууд)' : 'Live Time & Weather'}
                </button>
                {WEATHER_SCENE_PRESETS.map((preset) => {
                  const activePreset = liveWeatherBg && weatherBgPreview?.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setLiveWeatherBg(true);
                        setWeatherBgPreview(preset);
                      }}
                      className={`px-gutter-sm py-gutter-xs rounded-xl font-body text-[12px] font-medium cursor-pointer border transition-colors duration-150 ${
                        activePreset
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                          : 'bg-white/20 dark:bg-white/[0.05] border-white/30 dark:border-white/[0.1] text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {lang === 'mn' ? preset.label_mn : preset.label_en}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Custom 2-4 Color Background Gradient */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-[16px] font-semibold">
                {lang === 'mn'
                  ? 'Захиалгат дэвсгэр өнгө (2–4 өнгө холих)'
                  : 'Custom Background Gradient (Mix 2–4 Colors)'}
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'mn'
                  ? '2-оос 4 өнгө сонгон зүүнээс баруун тийш ууссан дэвсгэр үүсгэж бүх дэлгэц дээр хэрэглэнэ үү.'
                  : 'Pick 2 to 4 colors to blend a left-to-right gradient across every screen.'}
              </p>
            </div>

            <div
              className="h-10 w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant"
              style={{ background: previewGrad }}
            />

            {/* Recommended Palettes */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                {lang === 'mn' ? 'Санал болгох өнгөнүүд' : 'Recommended Palettes'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
                {RECOMMENDED_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPalette(p.colors)}
                    className="p-gutter-xs rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.1] flex flex-col gap-gutter-xs text-left hover:border-light-primary transition-colors duration-150 cursor-pointer"
                  >
                    <span
                      className="h-5 w-full rounded-sm block"
                      style={{ background: `linear-gradient(90deg, ${p.colors.join(', ')})` }}
                    />
                    <span className="font-body text-[12px] text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? p.name_mn : p.name_en}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <label htmlFor="s-stop-count" className="font-body text-[14px] font-medium">
                {lang === 'mn' ? 'Өнгөний тоо:' : 'Color stops:'}
              </label>
              <select
                id="s-stop-count"
                value={stopCount}
                onChange={(e) => setStopCount(Number(e.target.value))}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-[14px] py-gutter-xs px-gutter-sm"
              >
                <option value={2}>{lang === 'mn' ? '2 өнгө' : '2 colors'}</option>
                <option value={3}>{lang === 'mn' ? '3 өнгө' : '3 colors'}</option>
                <option value={4}>{lang === 'mn' ? '4 өнгө' : '4 colors'}</option>
              </select>

              <input
                type="color"
                value={c1}
                onChange={(e) => setC1(e.target.value)}
                aria-label={lang === 'mn' ? 'Өнгө 1' : 'Color 1'}
                className="w-10 h-10 rounded-xl border border-light-outline-variant cursor-pointer"
              />
              <input
                type="color"
                value={c2}
                onChange={(e) => setC2(e.target.value)}
                aria-label={lang === 'mn' ? 'Өнгө 2' : 'Color 2'}
                className="w-10 h-10 rounded-xl border border-light-outline-variant cursor-pointer"
              />
              {stopCount >= 3 && (
                <input
                  type="color"
                  value={c3}
                  onChange={(e) => setC3(e.target.value)}
                  aria-label={lang === 'mn' ? 'Өнгө 3' : 'Color 3'}
                  className="w-10 h-10 rounded-xl border border-light-outline-variant cursor-pointer"
                />
              )}
              {stopCount >= 4 && (
                <input
                  type="color"
                  value={c4}
                  onChange={(e) => setC4(e.target.value)}
                  aria-label={lang === 'mn' ? 'Өнгө 4' : 'Color 4'}
                  className="w-10 h-10 rounded-xl border border-light-outline-variant cursor-pointer"
                />
              )}

              <button
                type="button"
                onClick={() => setBgGradient(previewGrad)}
                className="px-gutter-lg py-gutter-sm rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[14px] font-medium cursor-pointer"
              >
                {lang === 'mn' ? 'Хадгалах' : 'Apply'}
              </button>
              <button
                type="button"
                onClick={() => setBgGradient(null)}
                className="px-gutter-lg py-gutter-sm rounded-xl bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[14px] font-medium cursor-pointer"
              >
                {lang === 'mn' ? 'Анхны төлөв' : 'Reset'}
              </button>
            </div>
          </section>

          {/* Firebase Firestore Database & Cloud Sync */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-center justify-center">
                  <Database className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-headline text-[16px] font-semibold">
                    {lang === 'mn' ? 'Firebase Firestore өгөгдлийн сан' : 'Firebase Firestore Database'}
                  </h2>
                  <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {user
                      ? `${user.displayName || user.email} • Firestore синк идэвхтэй`
                      : lang === 'mn'
                      ? 'Агаарын чанарын кэш, хувийн AQI түүх болон тохиргоо хадгалалт.'
                      : 'Air quality cache, personal AQI snapshots, and preference sync.'}
                  </p>
                </div>
              </div>
              <span className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-mono text-[12px]">
                {fbBadge}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <div className="p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08] flex flex-col gap-gutter-xs">
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn' ? 'API & Кэш' : 'API & Cache'}
                </span>
                <span className="font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {fbCacheInfo}
                </span>
              </div>
              <div className="p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08] flex flex-col gap-gutter-xs">
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn' ? 'Түүхийн бичлэг' : 'History Records'}
                </span>
                <span className="font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {fbHistoryInfo}
                </span>
              </div>
              <div className="p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08] flex flex-col gap-gutter-xs">
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'mn' ? 'Хэрэглэгчийн зам' : 'Firestore Path'}
                </span>
                <span className="font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface truncate">
                  {user ? `users/${user.uid.slice(0, 8)}...` : 'users/{uid}'}
                </span>
              </div>
            </div>

            {/* Saved AQI Snapshots when Signed In */}
            {user && (
              <div className="p-gutter-md rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/25 dark:border-white/[0.08] flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-[13px] font-semibold">
                    {lang === 'mn' ? 'Хадгалсан AQI хэмжилтүүд' : 'Saved AQI Snapshots'}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePinSnapshot}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] font-medium cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'mn' ? 'Одоогийн AQI хадгалах' : 'Save Current AQI'}</span>
                  </button>
                </div>

                {savedSnapshots.length === 0 ? (
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'mn'
                      ? 'Одоогоор хадгалсан бичлэг алга байна.'
                      : 'No saved snapshots yet.'}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-gutter-xs">
                    {savedSnapshots.map((snap) => (
                      <li
                        key={snap.id}
                        className="flex items-center justify-between text-[13px] py-1 border-b border-light-outline-variant/40 last:border-none"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{snap.stationName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{snap.avgAqi} AQI</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            PM2.5 {snap.pm25}
                          </span>
                          {snap.createdAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {snap.createdAt}
                              </span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteAirSnapshot(snap.id)}
                          aria-label={lang === 'mn' ? 'Устгах' : 'Delete'}
                          className="p-1 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {fbSyncMsg}
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {authReady &&
                  (user ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-xl bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'mn' ? 'Гарах' : 'Sign out'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSignIn}
                      className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] font-medium cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'mn' ? 'Google-ээр нэвтрэх' : 'Sign in with Google'}</span>
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCheckData}
                  className="px-gutter-md py-gutter-xs rounded-xl bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium cursor-pointer disabled:opacity-50"
                >
                  {lang === 'mn' ? 'Өгөгдөл шалгах' : 'Check Data'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveCloud}
                  className="px-gutter-md py-gutter-xs rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer disabled:opacity-50"
                >
                  {lang === 'mn' ? 'Firebase-д хадгалах' : 'Save to Firebase'}
                </button>
              </div>
            </div>

            {isAdmin && (
              <div className="mt-gutter-xs p-gutter-md rounded-xl bg-light-primary/5 dark:bg-dark-primary/10 border border-light-primary/25 dark:border-dark-primary/30 flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <span className="font-headline text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {lang === 'mn' ? 'Админ удирдлага' : 'Admin Access'}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-[11px] font-semibold">
                    ADMIN
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 text-[12px]">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/80">
                    <div className="min-w-0">
                      <span className="font-mono text-light-on-surface dark:text-dark-on-surface block truncate">
                        {PRIMARY_ADMIN_UID}
                      </span>
                      <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {lang === 'mn' ? 'Үндсэн админ (Firestore Rules)' : 'Primary Admin (Firestore Rules)'}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-success shrink-0">
                      {lang === 'mn' ? 'Идэвхтэй' : 'Active'}
                    </span>
                  </div>

                  {adminRecords
                    .filter((rec) => rec.uid !== PRIMARY_ADMIN_UID)
                    .map((rec) => (
                      <div
                        key={rec.uid}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/80"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-light-on-surface dark:text-dark-on-surface block truncate">
                            {rec.uid}
                          </span>
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {rec.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeAdminUid(rec.uid)}
                          aria-label={lang === 'mn' ? 'Админ хасах' : 'Remove admin'}
                          className="p-1 text-light-on-surface-variant hover:text-light-error cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                </div>

                <form onSubmit={handleAddAdmin} className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder={lang === 'mn' ? 'Шинэ админ UID...' : 'New admin UID...'}
                    aria-label={lang === 'mn' ? 'Шинэ админ UID' : 'New admin UID'}
                    className="flex-1 min-w-44 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-2.5 py-1.5 font-mono text-[12px]"
                  />
                  <input
                    type="text"
                    value={newAdminLabel}
                    onChange={(e) => setNewAdminLabel(e.target.value)}
                    placeholder={lang === 'mn' ? 'Тэмдэглэл' : 'Label'}
                    aria-label={lang === 'mn' ? 'Админ тэмдэглэл' : 'Admin label'}
                    className="w-36 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-2.5 py-1.5 font-body text-[12px]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !newAdminUid.trim()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'mn' ? 'Админ нэмэх' : 'Add Admin'}</span>
                  </button>
                </form>

                {adminStatusMsg && (
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {adminStatusMsg}
                  </p>
                )}

                {user && (
                  <div className="pt-3 border-t border-white/25 dark:border-white/[0.08]">
                    <AdminProductsManager lang={lang} adminUid={user.uid} />
                  </div>
                )}
              </div>
            )}
          </section>
        </motion.main>
      </div>

      {/* ==================== MOBILE VIEW (< md) ==================== */}
      <div className="flex md:hidden flex-col flex-1 w-full">
        <main className="flex-1 py-2 sm:py-gutter-md flex flex-col gap-3 sm:gap-gutter-md">
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5">
            <span className="font-body text-[14px]">
              {lang === 'mn' ? 'Гэрэл / Харанхуй' : 'Light / Dark'}
            </span>
            <div className="inline-flex items-center p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={
                  theme === 'light'
                    ? 'px-3 py-1.5 min-h-[36px] rounded-full bg-light-primary text-light-on-primary font-body text-[12px] font-medium cursor-pointer'
                    : 'px-3 py-1.5 min-h-[36px] rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-[12px] cursor-pointer'
                }
              >
                {lang === 'mn' ? 'Гэрэл' : 'Light'}
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={
                  theme === 'dark'
                    ? 'px-3 py-1.5 min-h-[36px] rounded-full bg-dark-primary text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                    : 'px-3 py-1.5 min-h-[36px] rounded-full bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-[12px] cursor-pointer'
                }
              >
                {lang === 'mn' ? 'Харанхуй' : 'Dark'}
              </button>
            </div>
          </section>

          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5">
            <span className="font-body text-[14px]">Хэл / Language</span>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLang('mn')}
                className={
                  lang === 'mn'
                    ? 'px-3.5 py-1.5 min-h-[36px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                    : 'px-3.5 py-1.5 min-h-[36px] rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] cursor-pointer'
                }
              >
                MN
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={
                  lang === 'en'
                    ? 'px-3.5 py-1.5 min-h-[36px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer'
                    : 'px-3.5 py-1.5 min-h-[36px] rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] cursor-pointer'
                }
              >
                EN
              </button>
            </div>
          </section>

          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <CloudRain className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-[14px] font-medium truncate">
                  {lang === 'mn' ? 'Амьд цаг агаар' : 'Live Weather Bg'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLiveWeatherBg(!liveWeatherBg)}
                aria-pressed={liveWeatherBg}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl font-body text-[12px] font-medium shrink-0 cursor-pointer ${
                  liveWeatherBg
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {liveWeatherBg
                  ? lang === 'mn'
                    ? 'Асаалттай'
                    : 'On'
                  : lang === 'mn'
                  ? 'Асаах'
                  : 'Off'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setLiveWeatherBg(true);
                  setWeatherBgPreview(null);
                }}
                className={`px-2.5 py-1.5 min-h-[36px] rounded-lg font-body text-[11px] border cursor-pointer ${
                  liveWeatherBg && !weatherBgPreview
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {lang === 'mn' ? 'Бодит (Шууд)' : 'Live'}
              </button>
              {WEATHER_SCENE_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setLiveWeatherBg(true);
                    setWeatherBgPreview(preset);
                  }}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg font-body text-[11px] border cursor-pointer ${
                    liveWeatherBg && weatherBgPreview?.id === preset.id
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                      : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  {lang === 'mn' ? preset.label_mn : preset.label_en}
                </button>
              ))}
            </div>
          </section>

          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-[16px] font-semibold">
              {lang === 'mn' ? 'Дэвсгэр өнгө холих (2–4 өнгө)' : 'Mix Background Gradient (2–4)'}
            </h2>
            <div
              className="h-8 w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant"
              style={{ background: previewGrad }}
            />

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'mn' ? 'Санал болгох өнгөнүүд' : 'Recommended Palettes'}
              </span>
              <div className="grid grid-cols-2 gap-gutter-xs">
                {RECOMMENDED_PALETTES.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPalette(p.colors)}
                    className="p-gutter-xs rounded-xl bg-white/18 dark:bg-white/[0.05] border border-white/30 dark:border-white/[0.1] flex items-center gap-gutter-xs"
                  >
                    <span
                      className="w-6 h-4 rounded-sm shrink-0"
                      style={{ background: `linear-gradient(90deg, ${p.colors.join(', ')})` }}
                    />
                    <span className="font-body text-[12px] truncate">
                      {lang === 'mn' ? p.name_mn : p.name_en}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm">
              <label htmlFor="ms-count" className="font-body text-[12px]">
                {lang === 'mn' ? 'Өнгөний тоо:' : 'Colors:'}
              </label>
              <select
                id="ms-count"
                value={stopCount}
                onChange={(e) => setStopCount(Number(e.target.value))}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-[12px] py-gutter-xs px-gutter-sm"
              >
                <option value={2}>{lang === 'mn' ? '2 өнгө' : '2 colors'}</option>
                <option value={3}>{lang === 'mn' ? '3 өнгө' : '3 colors'}</option>
                <option value={4}>{lang === 'mn' ? '4 өнгө' : '4 colors'}</option>
              </select>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <input
                type="color"
                value={c1}
                onChange={(e) => setC1(e.target.value)}
                aria-label="Color 1"
                className="w-9 h-9 rounded border border-light-outline-variant cursor-pointer"
              />
              <input
                type="color"
                value={c2}
                onChange={(e) => setC2(e.target.value)}
                aria-label="Color 2"
                className="w-9 h-9 rounded border border-light-outline-variant cursor-pointer"
              />
              {stopCount >= 3 && (
                <input
                  type="color"
                  value={c3}
                  onChange={(e) => setC3(e.target.value)}
                  aria-label="Color 3"
                  className="w-9 h-9 rounded border border-light-outline-variant cursor-pointer"
                />
              )}
              {stopCount >= 4 && (
                <input
                  type="color"
                  value={c4}
                  onChange={(e) => setC4(e.target.value)}
                  aria-label="Color 4"
                  className="w-9 h-9 rounded border border-light-outline-variant cursor-pointer"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-gutter-xs">
              <button
                type="button"
                onClick={() => setBgGradient(previewGrad)}
                className="flex-1 min-w-[110px] min-h-[42px] py-2 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] font-medium cursor-pointer"
              >
                {lang === 'mn' ? 'Хадгалах' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setBgGradient(null)}
                className="flex-1 min-w-[110px] min-h-[42px] py-2 rounded-xl bg-transparent border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] font-medium cursor-pointer"
              >
                {lang === 'mn' ? 'Буцаах' : 'Reset'}
              </button>
            </div>
          </section>

          {/* Mobile Firebase Auth & Sync */}
          <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-headline text-[14px] font-semibold">Firebase Firestore</span>
                {isAdmin && (
                  <span className="px-1.5 py-0.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-[10px] font-semibold shrink-0">
                    ADMIN
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">{fbBadge}</span>
            </div>
            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
              {user ? user.email || user.uid : fbSyncMsg}
            </p>
            {isAdmin && (
              <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {lang === 'mn' ? 'Үндсэн админ: ' : 'Primary admin: '}
                {PRIMARY_ADMIN_UID}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {authReady &&
                (user ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSignOut}
                    className="flex-1 min-w-[120px] min-h-[42px] py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-body text-[12px] cursor-pointer"
                  >
                    {lang === 'mn' ? 'Гарах' : 'Sign out'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSignIn}
                    className="flex-1 min-w-[120px] min-h-[42px] py-2 rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-[12px] cursor-pointer"
                  >
                    {lang === 'mn' ? 'Google нэвтрэх' : 'Google Sign In'}
                  </button>
                ))}
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveCloud}
                className="flex-1 min-w-[120px] min-h-[42px] py-2 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-[12px] cursor-pointer"
              >
                {lang === 'mn' ? 'Синк хийх' : 'Sync'}
              </button>
            </div>
          </section>

          {isAdmin && user && (
            <section className="bg-white/28 dark:bg-[#0D1524]/30 backdrop-blur-md border border-white/40 dark:border-white/[0.12] rounded-2xl p-4 flex flex-col gap-3">
              <AdminProductsManager lang={lang} adminUid={user.uid} />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
