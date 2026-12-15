// Phase 2 catalogues — live, verified 2026-12-15.
//
// Sources & licence status (see PARITY.md for detail):
// 1. AlQuran Cloud / Islamic Network (api.alquran.cloud, cdn.islamic.network)
//    Terms (alquran.cloud/terms-and-conditions): API + audio CDN free, no key.
//    Quran text may be used/stored/shown freely, unmodified, credit source.
//    Translations/recitations remain copyright of translators/reciters; credit
//    by name; stream/embed/download for personal/educational use; in a
//    commercial product reciters may ask for removal. => stream in-app with
//    credit; do NOT bundle recordings into the store binary without rights.
//    Live counts 2026-12-15: 331 editions (124 translation, 6 tafsir,
//    14 quran text, 190 audio = 32 verse-by-verse + 152 surah-by-surah + 6
//    translated audio).
// 2. Quran Foundation / Quran.com API v4 (api.quran.com/api/v4)
//    Developer Terms: free API; content may be displayed in-app (Quran text
//    unmodified), not sold/sublicensed/redistributed as data; cache <= 1 week.
//    => we cache resource lists for 6 days max and fetch ayah content live.
//    Live counts 2026-12-15: 126 translations, 20 tafsirs, 12 recitations,
//    word-by-word with transliteration verified for 1:1.
// No Golden Quran data/assets are used anywhere.
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Edition = {
  identifier: string; language: string; name: string; englishName: string;
  format: 'text' | 'audio'; type: string; direction?: string;
};
export type QFResource = { id: number; name: string; language: string; author?: string };

const CACHE_KEY = 'athar-catalog-v1';
const CACHE_MS = 6 * 24 * 3600 * 1000; // under Quran Foundation 1-week limit

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const store = raw ? JSON.parse(raw) : {};
    const hit = store[key];
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.data as T;
    const data = await load();
    store[key] = { at: Date.now(), data };
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(store)).catch(() => {});
    return data;
  } catch {
    return load();
  }
}
const getJson = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
};

export const fetchEditions = (): Promise<Edition[]> =>
  cached('editions', async () => (await getJson('https://api.alquran.cloud/v1/edition')).data as Edition[]);

export const fetchQFTranslations = (): Promise<QFResource[]> =>
  cached('qf-translations', async () =>
    ((await getJson('https://api.quran.com/api/v4/resources/translations')).translations as any[]).map(t => ({
      id: t.id, name: t.name, language: t.language_name, author: t.author_name,
    })));

export const fetchQFTafsirs = (): Promise<QFResource[]> =>
  cached('qf-tafsirs', async () =>
    ((await getJson('https://api.quran.com/api/v4/resources/tafsirs')).tafsirs as any[]).map(t => ({
      id: t.id, name: t.name, language: t.language_name, author: t.author_name,
    })));

export type Word = { ar: string; translit: string; meaning: string };
export async function fetchWords(surah: number, ayah: number): Promise<Word[]> {
  const j = await getJson(
    `https://api.quran.com/api/v4/verses/by_key/${surah}:${ayah}?words=true&word_fields=text_uthmani`,
  );
  return (j.verse.words as any[])
    .filter(w => w.char_type_name === 'word')
    .map(w => ({
      ar: w.text_uthmani,
      translit: w.transliteration?.text ?? '',
      meaning: w.translation?.text ?? '',
    }));
}

export const stripHtml = (html: string) =>
  html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();

/** Tafsir for one ayah. source: 'alquran:<identifier>' | 'qf:<id>' */
export async function fetchTafsir(source: string, surah: number, ayah: number): Promise<string> {
  if (source.startsWith('qf:')) {
    const id = source.slice(3);
    const j = await getJson(`https://api.quran.com/api/v4/tafsirs/${id}/by_ayah/${surah}:${ayah}`);
    return stripHtml(j.tafsir.text as string);
  }
  const id = source.replace('alquran:', '');
  const j = await getJson(`https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/${id}`);
  return j.data.text as string;
}

export async function fetchAyahEdition(edition: string, surah: number, ayah: number): Promise<string> {
  const j = await getJson(`https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/${edition}`);
  return j.data.text as string;
}

/** Per-ayah audio URL (verse-by-verse editions). */
export const ayahAudioUrl = (edition: string, globalAyah: number, bitrate = 128) =>
  `https://cdn.islamic.network/quran/audio/${bitrate}/${edition}/${globalAyah}.mp3`;
/** Full-surah audio URL (surah-by-surah editions; also works for many verse editions). */
export const surahAudioUrl = (edition: string, surah: number, bitrate = 128) =>
  `https://cdn.islamic.network/quran/audio-surah/${bitrate}/${edition}/${surah}.mp3`;

/** Golden-style reciter category, derived only from verified edition metadata. */
export function reciterCategory(e: Edition): string {
  const id = e.identifier.toLowerCase();
  const name = e.englishName.toLowerCase();
  if (e.language !== 'ar') return 'Translated audio';
  if (id.includes('mujawwad') || name.includes('mujawwad')) return 'Mujawwad';
  if (id.includes('murattal') || name.includes('murattal')) return 'Murattal';
  if (id.includes('muallim') || name.includes('muallim') || name.includes('teacher')) return 'Learning';
  return e.type === 'versebyverse' ? 'Murattal (verse by verse)' : 'Full surah';
}
export const RECITER_CATEGORIES = [
  'All', 'Murattal (verse by verse)', 'Murattal', 'Mujawwad', 'Full surah', 'Learning', 'Translated audio',
] as const;
