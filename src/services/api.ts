// Live public APIs (no keys). Licensed catalogues must replace placeholders before release.
// Content note: AlQuran Cloud editions (Uthmani text, Saheeh International, Alafasy audio)
// are used for development; verify redistribution terms / obtain licences before store release.
export type PrayerData = { timings: Record<string, string>; date: any };
export async function fetchPrayer(city = 'Dubai', country = 'United Arab Emirates', method = 8): Promise<PrayerData> {
  const r = await fetch(
    `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`,
  );
  if (!r.ok) throw new Error(`Prayer times request failed (${r.status})`);
  const j = await r.json();
  return j.data as PrayerData;
}
export const PRAYER_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
/** Next prayer from "HH:MM" timings; rolls to tomorrow's Fajr after Isha. */
export function nextPrayer(timings: Record<string, string>, now = new Date()) {
  const mins = (t: string) => {
    const [h, m] = t.slice(0, 5).split(':').map(Number);
    return h * 60 + m;
  };
  const cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  for (const name of PRAYER_ORDER) {
    if (timings[name] && mins(timings[name]) > cur) {
      return { name, time: timings[name].slice(0, 5), inMinutes: Math.ceil(mins(timings[name]) - cur), tomorrow: false };
    }
  }
  const fajr = timings.Fajr ? mins(timings.Fajr) : 330;
  return { name: 'Fajr', time: (timings.Fajr || '05:30').slice(0, 5), inMinutes: Math.ceil(1440 - cur + fajr), tomorrow: true };
}
export function formatCountdown(inMinutes: number) {
  const h = Math.floor(inMinutes / 60);
  const m = inMinutes % 60;
  return h > 0 ? `in ${h}h ${m}m` : `in ${m}m`;
}
export type Ayah = { n: number; global: number; ar: string; en: string; audio: string };
export async function fetchSurah(n: number, translationEdition = 'en.sahih', reciterEdition = 'ar.alafasy'): Promise<Ayah[]> {
  const [ar, en] = await Promise.all([
    fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`).then(r => r.json()),
    fetch(`https://api.alquran.cloud/v1/surah/${n}/${translationEdition}`).then(r => r.json()),
  ]);
  if (!ar?.data?.ayahs) throw new Error('Surah request failed');
  return ar.data.ayahs.map((a: any, i: number) => ({
    n: a.numberInSurah,
    global: a.number,
    ar: a.text,
    en: en.data.ayahs[i]?.text ?? '',
    audio: `https://cdn.islamic.network/quran/audio/128/${reciterEdition}/${a.number}.mp3`,
  }));
}
export async function fetchDailyAyah() {
  const day = (Math.floor(Date.now() / 86400000) % 6236) + 1;
  const [ar, en] = await Promise.all([
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/quran-uthmani`).then(r => r.json()),
    fetch(`https://api.alquran.cloud/v1/ayah/${day}/en.sahih`).then(r => r.json()),
  ]);
  return {
    ar: ar.data.text,
    en: en.data.text,
    ref: `${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`,
    surah: ar.data.surah.number as number,
  };
}
export const QIBLA_DUBAI = { bearing: 258.2, distanceKm: 1631 };
export function qiblaBearing(lat: number, lon: number) {
  const k = { lat: (21.4225 * Math.PI) / 180, lon: (39.8262 * Math.PI) / 180 };
  const p = (lat * Math.PI) / 180;
  const d = k.lon - (lon * Math.PI) / 180;
  const y = Math.sin(d);
  const x = Math.cos(p) * Math.tan(k.lat) - Math.sin(p) * Math.cos(d);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
export function distanceToKaabaKm(lat: number, lon: number) {
  const R = 6371;
  const dLat = ((21.4225 - lat) * Math.PI) / 180;
  const dLon = ((39.8262 - lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat * Math.PI) / 180) * Math.cos((21.4225 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
