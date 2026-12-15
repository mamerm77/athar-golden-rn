// Phase 3 services: Tools / Khatmah / Athkar.
//
// Licence posture (labelled in-app + PARITY.md):
// - Hisn al-Muslim via the official hisnmuslim.com developer API. The book is
//   distributed free by its publisher; there is no formal open licence, so
//   text/audio are displayed/streamed in-app with credit, cached on device
//   for at most 6 days, and never bundled into the binary. The API supplies
//   Arabic, transliteration, translation, repeat counts and audio, but no
//   per-entry hadith grading — the UI says so honestly.
// - Aladhan (Islamic Network) free API: prayer calendar, Hijri conversion,
//   Asma al-Husna. Credited in-app.
// - Nearby mosques: OpenStreetMap data (ODbL, attribution required) via the
//   public Overpass instance. Fair-use guideline is ~10k queries/day and
//   regular apps should divide by 100 — a production-scale app must
//   self-host Overpass or use a paid places provider.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CACHE_MS = 6 * 24 * 3600 * 1000; // 6 days

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const { at, data } = JSON.parse(raw);
      if (Date.now() - at < CACHE_MS) return data as T;
    }
  } catch {}
  const data = await load();
  AsyncStorage.setItem(key, JSON.stringify({ at: Date.now(), data })).catch(() => {});
  return data;
}
async function getJson(url: string): Promise<any> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
}
const https = (u?: string) => (u ? u.replace(/^http:\/\//, 'https://') : u);

// ---- Hisn al-Muslim (official hisnmuslim.com API) ----
export type HisnChapter = { id: number; title: string; audioUrl?: string };
export type HisnItem = {
  id: number; ar: string; translit: string; en: string; repeat: number; audio?: string;
};

export function fetchHisnIndex(): Promise<HisnChapter[]> {
  return cached('athar-hisn-index-v1', async () => {
    const j = await getJson('https://www.hisnmuslim.com/api/en/husn_en.json');
    const arr: any[] = Array.isArray(j) ? j : Object.values(j).find(Array.isArray) || [];
    return arr
      .map(c => ({ id: Number(c.ID), title: String(c.TITLE || ''), audioUrl: https(c.AUDIO_URL) }))
      .filter(c => c.id > 0 && c.title)
      .sort((a, b) => a.id - b.id);
  });
}

export function fetchHisnChapter(id: number): Promise<{ title: string; items: HisnItem[] }> {
  return cached(`athar-hisn-chapter-${id}-v1`, async () => {
    const j = await getJson(`https://www.hisnmuslim.com/api/en/${id}.json`);
    const title = Object.keys(j)[0] || `Chapter ${id}`;
    const arr: any[] = Array.isArray(j[title]) ? j[title] : [];
    return {
      title,
      items: arr.map(x => ({
        id: Number(x.ID),
        ar: String(x.ARABIC_TEXT || ''),
        translit: String(x.LANGUAGE_ARABIC_TRANSLATED_TEXT || ''),
        en: String(x.TRANSLATED_TEXT || ''),
        repeat: Math.max(1, Number(x.REPEAT) || 1),
        audio: https(x.AUDIO),
      })),
    };
  });
}

// ---- Aladhan: timetable, Hijri, Asma al-Husna ----
export type TimetableDay = { gregorian: string; hijri: string; timings: Record<string, string> };
const cleanTime = (t: string) => String(t || '').slice(0, 5);

export async function fetchMonthTimetable(
  city: string, country: string, method: number, year: number, month: number,
): Promise<TimetableDay[]> {
  const j = await getJson(
    `https://api.aladhan.com/v1/calendarByCity/${year}/${month}` +
      `?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`,
  );
  return (j.data || []).map((d: any) => ({
    gregorian: d.date.gregorian.date, // dd-mm-yyyy
    hijri: `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year} AH`,
    timings: Object.fromEntries(
      Object.entries(d.timings || {}).map(([k, v]) => [k, cleanTime(v as string)]),
    ),
  }));
}

export type AsmaName = { n: number; ar: string; translit: string; meaning: string };
export function fetchAsma(): Promise<AsmaName[]> {
  return cached('athar-asma-v1', async () => {
    const j = await getJson('https://api.aladhan.com/v1/asmaAlHusna');
    return (j.data || []).map((x: any) => ({
      n: Number(x.number),
      ar: String(x.name || ''),
      translit: String(x.transliteration || ''),
      meaning: String(x.en?.meaning || ''),
    }));
  });
}

export async function fetchHijriMonth(month: number, year: number) {
  const j = await getJson(`https://api.aladhan.com/v1/gToHCalendar/${month}/${year}`);
  return (j.data || []).map((d: any) => ({
    gregorian: d.gregorian.date as string,
    hijriDay: String(d.hijri.day),
    hijri: `${d.hijri.day} ${d.hijri.month.en} ${d.hijri.year} AH`,
    holidays: (d.hijri.holidays || []) as string[],
  }));
}

export async function convertGtoH(ddMmYyyy: string): Promise<string> {
  const j = await getJson(`https://api.aladhan.com/v1/gToH/${ddMmYyyy}`);
  const h = j.data.hijri;
  return `${h.day} ${h.month.en} ${h.year} AH (${h.weekday.en})`;
}
export async function convertHtoG(ddMmYyyy: string): Promise<string> {
  const j = await getJson(`https://api.aladhan.com/v1/hToG/${ddMmYyyy}`);
  const g = j.data.gregorian;
  return `${g.day} ${g.month.en} ${g.year} (${g.weekday.en})`;
}

// ---- Nearby mosques (OpenStreetMap / Overpass, ODbL) ----
export type Mosque = { name: string; lat: number; lon: number; distanceM: number; address?: string; openingHours?: string; phone?: string; website?: string; wheelchair?: string };

export function haversineM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export async function fetchMosques(lat: number, lon: number, radiusM = 3000): Promise<Mosque[]> {
  const q =
    `[out:json][timeout:25];(` +
    `node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});` +
    `way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});` +
    `relation["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});` +
    `);out center tags 80;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'ATHAR/1.0 (Quran and Dhikr app)',
    },
    body: `data=${encodeURIComponent(q)}`,
  });
  if (!r.ok) {
    throw new Error(
      r.status === 429 || r.status === 504
        ? 'OpenStreetMap Overpass is busy right now — try again in a minute.'
        : `Mosque search failed (${r.status})`,
    );
  }
  const j = await r.json();
  const out: Mosque[] = [];
  for (const el of j.elements || []) {
    const elLat = el.lat ?? el.center?.lat;
    const elLon = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLon !== 'number') continue;
    const tags = el.tags || {};
    const address = [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') || undefined;
    out.push({
      name: tags.name || tags['name:en'] || 'Mosque (unnamed in OpenStreetMap)',
      lat: elLat,
      lon: elLon,
      distanceM: haversineM(lat, lon, elLat, elLon),
      address,
      openingHours: tags.opening_hours || undefined,
      phone: tags.phone || tags['contact:phone'] || undefined,
      website: tags.website || tags['contact:website'] || undefined,
      wheelchair: tags.wheelchair || undefined,
    });
  }
  return out.sort((a, b) => a.distanceM - b.distanceM).slice(0, 50);
}

// ---- Khatmah maths (604-page Madinah mushaf, 30 juz) ----
export const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282,
  302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];
export function pageToJuz(page: number): number {
  let juz = 1;
  JUZ_START_PAGES.forEach((start, i) => { if (page >= start) juz = i + 1; });
  return juz;
}
/**
 * Daily wird for a plan of `days` covering all 604 pages from `startPage`
 * (wrapping past 604 back to 1 for resume plans). Pages are distributed as
 * evenly as possible; earlier days take the remainder. When the wird wraps,
 * `to` < `from` and the UI shows both ranges.
 */
export function khatmahWird(days: number, dayIndex: number, startPage = 1) {
  const total = 604;
  const d = Math.max(1, Math.min(365, Math.round(days)));
  const i = Math.max(0, Math.min(d - 1, Math.round(dayIndex)));
  const base = Math.floor(total / d);
  const rem = total % d;
  const pages = base + (i < rem ? 1 : 0);
  const offset = i * base + Math.min(i, rem);
  const start = ((Math.max(1, Math.min(604, startPage)) - 1 + offset) % total) + 1;
  const end = ((start - 1 + pages - 1) % total) + 1;
  return { from: start, to: end, pages, juzFrom: pageToJuz(start), juzTo: pageToJuz(end) };
}

// ---- Statistics helpers ----
export function streakDays(
  activity: Record<string, Record<string, number>>, today = new Date(),
): number {
  const key = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const active = (d: Date) => {
    const a = activity[key(d)];
    return !!a && Object.values(a).some(v => v > 0);
  };
  const cursor = new Date(today);
  if (!active(cursor)) cursor.setDate(cursor.getDate() - 1); // streak survives until end of today
  let streak = 0;
  while (active(cursor)) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// ---- Local notifications (expo-notifications) ----
// Honest limits: scheduling is local-only; the sound is the system default
// (no licensed adhan recording is bundled); Expo Go on Android SDK 53+
// restricts notifications — a dev build is needed for full behaviour there.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function ensureNotifPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

export async function cancelAtharNotifications(prefix = 'athar-'): Promise<void> {
  if (Platform.OS === 'web') return;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all.filter(n => n.identifier.startsWith(prefix)).map(n =>
      Notifications.cancelScheduledNotificationAsync(n.identifier),
    ),
  );
}

export async function scheduleKhatmahReminder(hour: number, minute: number): Promise<string> {
  if (Platform.OS === 'web') return 'Reminders need the iOS/Android app — not available on web.';
  if (!(await ensureNotifPermission())) return 'Notification permission was not granted.';
  await cancelAtharNotifications('athar-khatmah');
  await Notifications.scheduleNotificationAsync({
    identifier: 'athar-khatmah',
    content: { title: 'Khatmah wird', body: 'Your daily wird is waiting — a few pages, with presence.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  return `Daily khatmah reminder set for ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}.`;
}

export async function schedulePrayerNotifications(
  days: { dateISO: string; timings: Record<string, string> }[], city: string,
): Promise<string> {
  if (Platform.OS === 'web') return 'Prayer notifications need the iOS/Android app — not available on web.';
  if (!(await ensureNotifPermission())) return 'Notification permission was not granted.';
  await cancelAtharNotifications('athar-prayer-');
  const names = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const now = Date.now();
  let count = 0;
  for (const day of days.slice(0, 7)) {
    for (const name of names) {
      const t = (day.timings[name] || '').slice(0, 5);
      if (!/^\d{2}:\d{2}$/.test(t)) continue;
      const when = new Date(`${day.dateISO}T${t}:00`);
      if (when.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `athar-prayer-${day.dateISO}-${name}`,
        content: { title: 'Prayer time', body: `${name} ${t} — ${city}` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
      });
      count += 1;
    }
  }
  return count
    ? `Scheduled ${count} prayer notifications (system default sound — no licensed adhan recording bundled yet). Re-open Timetable weekly to extend.`
    : 'No upcoming prayer times to schedule in this range.';
}

// ---- Halal places (OpenStreetMap / Overpass, ODbL) ----
// Claim honesty (plan §13/§14): OSM diet:halal tags are community/owner
// claims, NOT certification. UI must show claim level + provenance.
export type HalalPlace = { name: string; kind: string; claim: string; halalValue: string; distanceM: number; address?: string; lat: number; lon: number; cuisine?: string; openingHours?: string; phone?: string; website?: string };
export async function fetchHalal(lat: number, lon: number, radiusM = 5000): Promise<HalalPlace[]> {
  const q =
    `[out:json][timeout:25];(` +
    `node["diet:halal"](around:${radiusM},${lat},${lon});` +
    `way["diet:halal"](around:${radiusM},${lat},${lon});` +
    `);out center tags 80;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'QuranTayiba/1.0 (Quran and Dhikr app)' },
    body: `data=${encodeURIComponent(q)}`,
  });
  if (!r.ok) throw new Error(r.status === 429 || r.status === 504 ? 'OpenStreetMap Overpass is busy right now — try again in a minute.' : `Halal search failed (${r.status})`);
  const j = await r.json();
  const out: HalalPlace[] = [];
  for (const el of j.elements || []) {
    const elLat = el.lat ?? el.center?.lat;
    const elLon = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLon !== 'number') continue;
    const tags = el.tags || {};
    out.push({
      name: tags.name || tags['name:en'] || 'Unnamed place (OpenStreetMap)',
      kind: tags.amenity || tags.shop || 'place',
      claim: tags['diet:halal'] === 'only' ? 'OSM tag: halal only (community claim, unverified)' : `OSM tag: diet:halal=${tags['diet:halal']} (community claim, unverified)`,
      halalValue: String(tags['diet:halal'] || ''),
      distanceM: haversineM(lat, lon, elLat, elLon),
      address: [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') || undefined,
      lat: elLat, lon: elLon,
      cuisine: tags.cuisine || undefined,
      openingHours: tags.opening_hours || undefined,
      phone: tags.phone || tags['contact:phone'] || undefined,
      website: tags.website || tags['contact:website'] || undefined,
    });
  }
  return out.sort((a, b) => a.distanceM - b.distanceM).slice(0, 50);
}

// ---- Phase 11: weekly Friday + one-off event reminders (local only) ----
export async function scheduleFridayReminder(on: boolean, hour: number): Promise<string> {
  if (Platform.OS === 'web') return on
    ? 'Friday reminder preference saved. Scheduling needs the iOS/Android app — not available on web.'
    : 'Friday reminder off.';
  await cancelAtharNotifications('athar-friday');
  if (!on) return 'Friday reminder off.';
  if (!(await ensureNotifPermission())) return 'Notification permission was not granted.';
  // expo weekday: 1=Sunday .. 6=Friday, 5=Thursday (Jumu'ah eve)
  await Notifications.scheduleNotificationAsync({
    identifier: 'athar-friday-kahf',
    content: { title: "Friday — Al-Kahf", body: "Jumu'ah today. Read Surah Al-Kahf (18) when you are able." },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 6, hour, minute: 0 },
  });
  await Notifications.scheduleNotificationAsync({
    identifier: 'athar-friday-eve',
    content: { title: "Jumu'ah eve", body: 'Tomorrow is Friday — prepare gently, and read Al-Mulk (67) tonight.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 5, hour: 19, minute: 0 },
  });
  return `Friday reminders set: Thu 19:00 (eve) and Fri ${String(hour).padStart(2, '0')}:00 (Al-Kahf).`;
}
export async function scheduleEventReminder(name: string, dateLabel: string): Promise<string> {
  // dateLabel from convertHtoG: "18 February 2027 (Thursday)" — estimate only.
  const when = new Date(dateLabel.replace(/\s*\(.*\)\s*$/, ''));
  if (isNaN(when.getTime())) return 'Could not parse the estimated date — reminder not scheduled.';
  when.setHours(9, 0, 0, 0);
  if (when.getTime() <= Date.now()) return 'That estimated date has passed — reminder not scheduled.';
  if (Platform.OS === 'web') return `Reminder preference saved for ${name}. Scheduling needs the iOS/Android app.`;
  if (!(await ensureNotifPermission())) return 'Notification permission was not granted.';
  const id = 'athar-event-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  await cancelAtharNotifications(id);
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: name, body: `Estimated today (${dateLabel}). Moon-sighting/local announcement governs.` },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
  });
  return `Reminder scheduled for ${name} on the estimated date (moon-sighting may shift it).`;
}

// ---- Phase 12: Fajr reminder (local notification, system sound) ----
export async function scheduleFajrReminder(on: boolean, fajrTime: string, city: string): Promise<string> {
  if (Platform.OS === 'web') return on
    ? 'Fajr reminder preference saved. Scheduling needs the iOS/Android app — not available on web.'
    : 'Fajr reminder off.';
  await cancelAtharNotifications('athar-fajr');
  if (!on) return 'Fajr reminder off.';
  if (!(await ensureNotifPermission())) return 'Notification permission was not granted.';
  const m = /^(\d{2}):(\d{2})/.exec(fajrTime || '');
  if (!m) return 'Fajr time unavailable — reminder not scheduled.';
  const when = new Date(); when.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (when.getTime() <= Date.now()) when.setDate(when.getDate() + 1);
  await Notifications.scheduleNotificationAsync({
    identifier: 'athar-fajr',
    content: { title: 'Fajr', body: `Fajr ${fajrTime.slice(0, 5)} — ${city}. Open Quran Tayiba for your wake challenge.` },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
  });
  return `Fajr reminder scheduled for ${when.toLocaleDateString()} ${fajrTime.slice(0, 5)} (system sound; a reminder, not a system alarm). Re-open to top up.`;
}
