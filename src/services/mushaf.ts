// Mushaf page reader data — Hafs 'an 'Asim, Madani (Madinah) 15-line layout.
//
// Source: Quran Foundation / Quran.com API v4
//   GET https://api.quran.com/api/v4/verses/by_page/{1..604}
//       ?words=true&word_fields=text_uthmani,text_uthmani_tajweed,line_number
//       &per_page=50
// Each verse carries verse_key, juz_number, hizb_number, rub_el_hizb_number;
// each word carries line_number (its line in the printed Madani mushaf) and
// char_type_name ('word' | 'end' for the ayah-end marker). We render the
// words line-by-line in bundled Noto Naskh Arabic — no page images are used
// (King Fahd Complex page-image licence is not held).
//
// Licence posture (same as src/services/catalog.ts): Quran Foundation content
// is displayed in-app with credit, cached at most 6 days (under their 1-week
// cache limit), and never bundled into the binary or redistributed as data.
// The cache below is a rolling window of recently read pages only, evicted
// oldest-first, and expires after 6 days.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SURAHS } from '../data/surahs';

export const MUSHAF_PAGES = 604;
export const MUSHAF_SOURCE_LABEL =
  'Hafs · Madani 15-line layout · text via Quran Foundation (displayed in-app, cached ≤6 days, not bundled or redistributed). No page images — King Fahd Complex licence not held; lines are typeset in Noto Naskh Arabic.';

/** First page of each juz in the 604-page Madani mushaf (juz 1..30). */
export const JUZ_START_PAGES: readonly number[] = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];

/** Madani page where a surah begins, from the bundled SURAHS table. */
export function pageForSurah(surah: number): number {
  const s = SURAHS.find(x => x.n === surah);
  if (!s) return 1;
  return Math.min(MUSHAF_PAGES, Math.max(1, s.page));
}

/** Juz (1..30) containing a Madani page. */
export function juzForPage(page: number): number {
  let juz = 1;
  JUZ_START_PAGES.forEach((start, i) => { if (page >= start) juz = i + 1; });
  return juz;
}

export type TajweedSegment = { text: string; rule?: string };

/**
 * Standard tajweed colour mapping (the colour scheme popularised by
 * Quran.com / AlQuran Cloud tajweed markup, whose <rule class=…> names the
 * Quran Foundation API also emits):
 *   madd (elongation)      — blues, darker = longer obligatory madd
 *   qalqalah               — red
 *   ghunnah                — orange
 *   ikhfa                  — purple; ikhfa shafawi — pink
 *   idgham (assimilation)  — greens; idgham shafawi — lighter green
 *   iqlab                  — sky blue
 *   hamzat wasl / silent   — grey (letter not pronounced in connection)
 * Night variants are lightened for legibility on a dark page.
 */
export const TAJWEED_COLORS: Record<string, string> = {
  madda_normal: '#537FFF',
  madda_permissible: '#4050FF',
  madda_obligatory: '#2144C1',
  madda_necessary: '#000EBC',
  qalqalah: '#DD0008',
  ghunnah: '#E65100',
  ikhafa: '#9400A8',
  ikhafa_shafawi: '#D500B7',
  idgham_ghunnah: '#169200',
  idgham_wo_ghunnah: '#169200',
  idgham_shafawi: '#58B800',
  idgham_mutajanisayn: '#A1A1A1',
  idgham_mutaqaribayn: '#A1A1A1',
  iqlab: '#0091C8',
  ham_wasl: '#AAAAAA',
  slnt: '#AAAAAA',
  laam_shamsiyah: '#AAAAAA',
};
export const TAJWEED_COLORS_NIGHT: Record<string, string> = {
  madda_normal: '#8FA8FF',
  madda_permissible: '#7C8CFF',
  madda_obligatory: '#5B7FE8',
  madda_necessary: '#4D6BFF',
  qalqalah: '#FF5252',
  ghunnah: '#FF9800',
  ikhafa: '#CE6BD8',
  ikhafa_shafawi: '#F062C0',
  idgham_ghunnah: '#4CC24A',
  idgham_wo_ghunnah: '#4CC24A',
  idgham_shafawi: '#8BD450',
  idgham_mutajanisayn: '#BDBDBD',
  idgham_mutaqaribayn: '#BDBDBD',
  iqlab: '#4FC3F7',
  ham_wasl: '#9E9E9E',
  slnt: '#9E9E9E',
  laam_shamsiyah: '#9E9E9E',
};
export const tajweedColor = (rule: string | undefined, night: boolean): string | undefined =>
  rule ? (night ? TAJWEED_COLORS_NIGHT : TAJWEED_COLORS)[rule] : undefined;

/**
 * Parse Quran Foundation tajweed markup into coloured segments, e.g.
 *   ٱلْحَمْدُ <rule class=ghunnah>لِلَّهِ</rule>  ->  [{text:'ٱلْحَمْدُ '},
 *                                                    {text:'لِلَّهِ', rule:'ghunnah'}]
 * Any other tags (e.g. <span class=end> around ayah numbers) are stripped,
 * keeping their text. Untagged text is returned as plain segments.
 */
export function parseTajweed(markup: string): TajweedSegment[] {
  if (!markup) return [];
  const segments: TajweedSegment[] = [];
  const push = (text: string, rule?: string) => {
    const clean = text.replace(/<[^>]+>/g, '');
    if (clean) segments.push(rule ? { text: clean, rule } : { text: clean });
  };
  const re = /<rule\s+class=(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_-]+))>([\s\S]*?)<\/rule>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markup)) !== null) {
    if (m.index > last) push(markup.slice(last, m.index));
    push(m[4], m[1] || m[2] || m[3]);
    last = m.index + m[0].length;
  }
  if (last < markup.length) push(markup.slice(last));
  return segments;
}

export type MushafWord = {
  verseKey: string; // '2:255'
  surah: number;
  ayah: number;
  position: number; // word position within the ayah
  text: string; // text_uthmani
  tajweed: TajweedSegment[]; // parsed text_uthmani_tajweed (may be [])
  isEnd: boolean; // char_type_name === 'end' (ayah-end marker)
  line: number; // Madani line_number
};
export type MushafVerse = {
  key: string;
  surah: number;
  ayah: number;
  juz: number;
  hizb: number;
  rub: number; // rub' al-hizb, 1..240
  sajdah?: number;
  firstLine: number;
  text: string; // words joined (no end marker) — for detail/share
};
export type MushafLine = { line: number; words: MushafWord[] };
export type SurahStart = { surah: number; line: number; bismillah: boolean };
export type PageMarker = {
  line: number;
  kind: 'juz' | 'hizb' | 'rub' | 'sajdah';
  value: number;
  verseKey: string;
};
export type MushafPage = {
  page: number;
  verses: MushafVerse[];
  lines: MushafLine[];
  surahStarts: SurahStart[];
  markers: PageMarker[];
  juz: number; // of first verse on the page
  hizb: number;
  rub: number;
};

const CACHE_PREFIX = 'athar-mushaf-page-v1:';
const CACHE_INDEX_KEY = 'athar-mushaf-cache-index-v1';
const CACHE_MS = 6 * 24 * 3600 * 1000; // ≤6 days, under QF's 1-week limit
const CACHE_MAX_PAGES = 60; // rolling window; keeps AsyncStorage small
const memory = new Map<number, MushafPage>();
const inflight = new Map<number, Promise<MushafPage>>();

/** Synchronous peek at the in-memory cache (thumbnail strip line bars). */
export const getCachedPageSync = (page: number): MushafPage | null => memory.get(page) ?? null;

async function readCache(page: number): Promise<MushafPage | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + page);
    if (!raw) return null;
    const hit = JSON.parse(raw) as { at: number; data: MushafPage };
    if (Date.now() - hit.at >= CACHE_MS) {
      AsyncStorage.removeItem(CACHE_PREFIX + page).catch(() => {});
      return null;
    }
    return hit.data;
  } catch {
    return null;
  }
}

async function writeCache(page: number, data: MushafPage): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_PREFIX + page, JSON.stringify({ at: Date.now(), data }));
    const raw = await AsyncStorage.getItem(CACHE_INDEX_KEY);
    const index: { page: number; at: number }[] = raw ? JSON.parse(raw) : [];
    const next = [...index.filter(e => e.page !== page), { page, at: Date.now() }]
      .sort((a, b) => a.at - b.at);
    while (next.length > CACHE_MAX_PAGES) {
      const evict = next.shift();
      if (evict) AsyncStorage.removeItem(CACHE_PREFIX + evict.page).catch(() => {});
    }
    await AsyncStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(next));
  } catch {
    // Cache is best-effort; a failed write must never break reading.
  }
}

function transform(page: number, json: any): MushafPage {
  const rawVerses: any[] = Array.isArray(json?.verses) ? json.verses : [];
  if (!rawVerses.length) throw new Error(`No verses returned for page ${page}`);
  const verses: MushafVerse[] = [];
  const byLine = new Map<number, MushafWord[]>();
  const surahStarts: SurahStart[] = [];
  const markers: PageMarker[] = [];
  let prev: MushafVerse | null = null;

  for (const v of rawVerses) {
    const key: string = v.verse_key;
    const [surah, ayah] = key.split(':').map(Number);
    const words: MushafWord[] = (Array.isArray(v.words) ? v.words : []).map((w: any) => ({
      verseKey: key,
      surah,
      ayah,
      position: w.position ?? 0,
      text: w.text_uthmani ?? w.text ?? '',
      tajweed: w.text_uthmani_tajweed ? parseTajweed(w.text_uthmani_tajweed) : [],
      isEnd: w.char_type_name === 'end',
      line: w.line_number ?? 1,
    }));
    const verse: MushafVerse = {
      key,
      surah,
      ayah,
      juz: v.juz_number ?? juzForPage(page),
      hizb: v.hizb_number ?? 0,
      rub: v.rub_el_hizb_number ?? 0,
      sajdah: v.sajdah_number ?? undefined,
      firstLine: words[0]?.line ?? 1,
      text: words.filter(w => !w.isEnd).map(w => w.text).join(' '),
    };
    // Preserve API order within each line (RTL reading order); lines are
    // sorted ascending afterwards. Gaps in line numbers are where the
    // printed page puts the surah header band / basmala.
    for (const w of words) {
      const bucket = byLine.get(w.line);
      if (bucket) bucket.push(w);
      else byLine.set(w.line, [w]);
    }
    if (ayah === 1) {
      // Bismillah precedes every surah except Al-Faatiha (it is ayah 1:1
      // itself) and At-Tawba (9, which has no basmala).
      surahStarts.push({ surah, line: verse.firstLine, bismillah: surah !== 1 && surah !== 9 });
    }
    if (prev) {
      if (verse.juz !== prev.juz) markers.push({ line: verse.firstLine, kind: 'juz', value: verse.juz, verseKey: key });
      if (verse.hizb && verse.hizb !== prev.hizb) markers.push({ line: verse.firstLine, kind: 'hizb', value: verse.hizb, verseKey: key });
      if (verse.rub && verse.rub !== prev.rub) markers.push({ line: verse.firstLine, kind: 'rub', value: verse.rub, verseKey: key });
    } else if (JUZ_START_PAGES[verse.juz - 1] === page) {
      markers.push({ line: verse.firstLine, kind: 'juz', value: verse.juz, verseKey: key });
    }
    if (verse.sajdah) markers.push({ line: verse.firstLine, kind: 'sajdah', value: verse.sajdah, verseKey: key });
    verses.push(verse);
    prev = verse;
  }

  const lines = [...byLine.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([line, words]) => ({ line, words }));
  const first = verses[0];
  return {
    page,
    verses,
    lines,
    surahStarts,
    markers,
    juz: first.juz,
    hizb: first.hizb,
    rub: first.rub,
  };
}

/**
 * Fetch one Madani page (1..604), from the ≤6-day cache when fresh.
 * Throws on network/HTTP failure so the screen can show a per-page error.
 */
export async function fetchPage(page: number): Promise<MushafPage> {
  if (!Number.isInteger(page) || page < 1 || page > MUSHAF_PAGES) {
    throw new RangeError(`Mushaf page must be 1..${MUSHAF_PAGES}, got ${page}`);
  }
  const mem = memory.get(page);
  if (mem) return mem;
  const pending = inflight.get(page);
  if (pending) return pending;
  const job = (async () => {
    const cached = await readCache(page);
    if (cached) {
      memory.set(page, cached);
      return cached;
    }
    const url =
      `https://api.quran.com/api/v4/verses/by_page/${page}` +
      '?words=true&word_fields=text_uthmani,text_uthmani_tajweed,line_number&per_page=50';
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Mushaf page request failed (${r.status})`);
    const data = transform(page, await r.json());
    memory.set(page, data);
    writeCache(page, data).catch(() => {});
    return data;
  })();
  inflight.set(page, job);
  try {
    return await job;
  } finally {
    inflight.delete(page);
  }
}

/** Fire-and-forget warm-up of the next page so page turns feel instant. */
export function prefetchPage(page: number): void {
  if (page >= 1 && page <= MUSHAF_PAGES && !memory.has(page)) {
    fetchPage(page).catch(() => {});
  }
}
