// Hisn (OpenDua CC BY 4.0) + Hadith translator-rights ledger.
//
// Verified live 2026-12-16 at https://opendua.hdfund.org/developers/ :
// OpenDua's independently authored English, transliteration, editorial
// metadata and dataset structure are licensed CC BY 4.0; the recitation
// recordings are licensed under the same terms (credit the reciter);
// OpenDua makes no ownership claim over the underlying religious texts.
// Dataset v0.0.5: 267 entries, 132 chapters, reciter Muhammad Jumah.
// The full catalogue is one JSON file (746 KB) — downloaded only when the
// user taps Add -> Download (Amer's design), stored on-device, removable.
// NOTE: v0.0.5 supplies a Hisn source number per entry but its references
// arrays are empty and it carries NO per-entry authenticity grading.
// Grading is therefore never shown or inferred from a source reference;
// a scholarly reviewer must approve a grading source (Decision Brief).
// Until the pack is downloaded, chapters stream from the official
// hisnmuslim.com API (no published licence; credited, cache <=6 days,
// never bundled) and the UI labels that fallback explicitly.
//
// Hadith: fawazahmed0/hadith-api (Unlicense project) compiles sunnah.com
// editions. The Unlicense covers the dataset compilation, NOT the modern
// English translations, which remain their translators'/publishers' work.
// Audit 2026-12-16 (see HADITH_RIGHTS): no collection's English has a
// verified open licence, and no complete openly-licensed English
// alternative was found, so English is RESTRICTED in-app: Arabic +
// reference + named grades by default; English only behind an explicit
// rights-notice toggle (streamed, never bundled/cached as a pack), and
// excluded from shares unless the user has shown it. Store release needs
// written terms (Decision Brief A6) or a licensed/commissioned translation.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { fetchHisnIndex, fetchHisnChapter, HisnChapter, HisnItem } from './tools';

export const OPENDUA_ATTRIBUTION =
  'OpenDua dataset v0.0.5 (https://opendua.org), by Ihsan Labs at the Human Development Fund. ' +
  "Based on Hisn al-Muslim by Sa'id ibn Ali ibn Wahf al-Qahtani. OpenDua editorial text, dataset " +
  'structure and the recitation by Muhammad Jumah are licensed CC BY 4.0. OpenDua makes no ' +
  'ownership claim over the underlying religious texts.';
export const OPENDUA_CATALOGUE_URL = 'https://opendua.org/v0.0.5/catalogue.json';
export const OPENDUA_PACK_MB = 0.75;

export type HisnSource = 'opendua' | 'official';
export type HisnPackItem = HisnItem & {
  sourceRef: string; // Hisn al-Muslim entry number in the book
  entryType: string; // invocation | instruction | narration
  references: string[]; // structured citations if the dataset supplies any
  grading: string | null; // always null in v0.0.5 — never inferred
};
export type HisnPack = {
  version: string; downloadedAt: number; bytes: number;
  chapters: HisnChapter[];
  itemsByChapter: Record<string, HisnPackItem[]>;
};
export type HisnPackMeta = { version: string; downloadedAt: number; bytes: number; chapters: number; entries: number };

const META_KEY = 'athar-hisn-opendua-meta-v1';
const PACK_KEY = 'athar-hisn-opendua-pack-v1';
const packUri = () => `${FileSystem.documentDirectory}hisn-opendua-v005.json`;
let packCache: HisnPack | null = null;

const refText = (r: any): string => {
  if (!r) return '';
  if (typeof r === 'string') return r;
  return [r.work, r.title, r.book, r.number, r.reference, r.citation, r.text]
    .filter(Boolean).join(' ');
};

/** Parse + validate the OpenDua catalogue. Fails loudly on format change. */
export function parseOpenDuaCatalogue(j: any): Omit<HisnPack, 'downloadedAt' | 'bytes'> {
  const chaptersRaw: any[] = j?.chapters ?? [];
  const entriesRaw: any[] = j?.entries ?? [];
  if (chaptersRaw.length !== 132 || entriesRaw.length !== 267) {
    throw new Error(
      `OpenDua catalogue shape changed (${chaptersRaw.length} chapters, ${entriesRaw.length} entries; expected 132/267) — pack not saved.`);
  }
  const chapters: HisnChapter[] = chaptersRaw
    .map(c => ({ id: Number(c.number), title: String(c.title || '') }))
    .filter(c => c.id > 0 && c.title)
    .sort((a, b) => a.id - b.id);
  const chapterNo = new Map<string, number>(chaptersRaw.map(c => [c.id, Number(c.number)]));
  const itemsByChapter: Record<string, HisnPackItem[]> = {};
  for (const e of entriesRaw) {
    const ch = chapterNo.get(e.chapterId);
    if (!ch) continue;
    const steps: any[] = e.variations?.[0]?.steps ?? e.steps ?? [];
    const ar: string[] = [], translit: string[] = [], en: string[] = [];
    let repeat = 1, audio: string | undefined;
    const references: string[] = (e.references ?? []).map(refText).filter(Boolean);
    for (const step of steps) {
      for (const rec of step.recordings ?? []) if (!audio && rec.url) audio = String(rec.url);
      for (const it of step.items ?? []) {
        const d = it.dua ?? it;
        if (d.arabic) ar.push(String(d.arabic));
        if (d.transliteration) translit.push(String(d.transliteration));
        if (d.translation) en.push(String(d.translation));
        if (Number(it.times) > repeat) repeat = Number(it.times);
        for (const r of d.references ?? []) { const t = refText(r); if (t) references.push(t); }
      }
      // instruction / narration steps carry arabic + text directly
      if (!step.items && step.arabic) ar.push(String(step.arabic));
      if (!step.items && step.text) en.push(String(step.text));
    }
    const item: HisnPackItem = {
      id: Number(e.sourceReference) || 0,
      ar: ar.join('\n'), translit: translit.join('\n'), en: en.join('\n'),
      repeat, audio,
      sourceRef: String(e.sourceReference ?? ''),
      entryType: String(e.type ?? 'invocation'),
      references, grading: null,
    };
    (itemsByChapter[String(ch)] ??= []).push(item);
  }
  const entries = Object.values(itemsByChapter).reduce((n, a) => n + a.length, 0);
  if (entries !== 267) throw new Error(`OpenDua pack mapped ${entries}/267 entries — pack not saved.`);
  return { version: String(j.dataVersion ?? '0.0.5'), chapters, itemsByChapter };
}

export async function hisnPackMeta(): Promise<HisnPackMeta | null> {
  try { const raw = await AsyncStorage.getItem(META_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}

export async function loadHisnPack(): Promise<HisnPack | null> {
  if (packCache) return packCache;
  const meta = await hisnPackMeta();
  if (!meta) return null;
  try {
    const raw = Platform.OS !== 'web' && FileSystem.documentDirectory
      ? await FileSystem.readAsStringAsync(packUri())
      : await AsyncStorage.getItem(PACK_KEY);
    if (!raw) return null;
    packCache = JSON.parse(raw) as HisnPack;
    return packCache;
  } catch { return null; }
}

/** Add -> Download: fetch the CC BY catalogue once, validate, store on-device. */
export async function downloadHisnPack(
  onProgress?: (pct: number) => void, signal?: AbortSignal,
): Promise<HisnPackMeta> {
  onProgress?.(5);
  const r = await fetch(OPENDUA_CATALOGUE_URL, { signal });
  if (!r.ok) throw new Error(`OpenDua download failed (${r.status})`);
  const text = await r.text();
  onProgress?.(70);
  const parsed = parseOpenDuaCatalogue(JSON.parse(text));
  const pack: HisnPack = { ...parsed, downloadedAt: Date.now(), bytes: text.length };
  const json = JSON.stringify(pack);
  if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
    await FileSystem.writeAsStringAsync(packUri(), json);
  } else {
    await AsyncStorage.setItem(PACK_KEY, json);
  }
  const meta: HisnPackMeta = {
    version: pack.version, downloadedAt: pack.downloadedAt, bytes: pack.bytes,
    chapters: pack.chapters.length, entries: 267,
  };
  await AsyncStorage.setItem(META_KEY, JSON.stringify(meta));
  packCache = pack;
  onProgress?.(100);
  return meta;
}

export async function removeHisnPack(): Promise<void> {
  packCache = null;
  if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
    await FileSystem.deleteAsync(packUri(), { idempotent: true }).catch(() => {});
  }
  await AsyncStorage.multiRemove([META_KEY, PACK_KEY]).catch(() => {});
}

/** Licensed pack first; official hisnmuslim.com stream as labelled fallback. */
export async function fetchHisnIndexLicensed(): Promise<{ chapters: HisnChapter[]; source: HisnSource }> {
  const pack = await loadHisnPack();
  if (pack) return { chapters: pack.chapters, source: 'opendua' };
  return { chapters: await fetchHisnIndex(), source: 'official' };
}

export async function fetchHisnChapterLicensed(
  id: number,
): Promise<{ title: string; items: HisnPackItem[]; source: HisnSource }> {
  const pack = await loadHisnPack();
  if (pack) {
    const title = pack.chapters.find(c => c.id === id)?.title ?? `Chapter ${id}`;
    return { title, items: pack.itemsByChapter[String(id)] ?? [], source: 'opendua' };
  }
  const { title, items } = await fetchHisnChapter(id);
  return {
    title, source: 'official',
    items: items.map(it => ({ ...it, sourceRef: String(it.id), entryType: 'invocation', references: [], grading: null })),
  };
}

// ---------- Hadith translator-rights ledger (audit 2026-12-16) ----------
export type HadithRights = {
  collection: string; name: string;
  translator: string; publisher: string;
  status: 'unconfirmed'; // no collection has a verified open English licence
  evidence: string; action: string;
};
export const HADITH_RIGHTS: HadithRights[] = [
  { collection: 'bukhari', name: 'Sahih al-Bukhari', translator: 'Dr Muhammad Muhsin Khan', publisher: 'Darussalam (Maktaba Dar-us-Salam)', status: 'unconfirmed', evidence: 'sunnah.com English identified as Muhsin Khan translation via hadith-api; no open licence found', action: 'Written terms from Darussalam / rights holder, or licensed replacement' },
  { collection: 'muslim', name: 'Sahih Muslim', translator: 'Abdul Hamid Siddiqui', publisher: 'sunnah.com edition (publisher to confirm)', status: 'unconfirmed', evidence: 'sunnah.com English identified as Siddiqui translation via hadith-api; no open licence found', action: 'Confirm publisher + written terms, or licensed replacement' },
  { collection: 'abudawud', name: 'Sunan Abu Dawud', translator: 'Yaser Qadhi / Nasiruddin al-Khattab (by volume)', publisher: 'Darussalam, 2008', status: 'unconfirmed', evidence: 'Darussalam edition title pages; grading edited by Zubair Ali Za‘i', action: 'Written terms from Darussalam, or licensed replacement' },
  { collection: 'tirmidhi', name: "Jami' at-Tirmidhi", translator: 'Darussalam edition — translator to confirm', publisher: 'Darussalam', status: 'unconfirmed', evidence: 'sunnah.com/hadith-api English matches Darussalam Four Sunan set; translator not verified in this audit', action: 'Confirm translator, then written terms or licensed replacement' },
  { collection: 'nasai', name: "Sunan an-Nasa'i", translator: 'Nasiruddin al-Khattab', publisher: 'Darussalam, 2007', status: 'unconfirmed', evidence: 'Darussalam edition title page; grading edited by Zubair Ali Za‘i', action: 'Written terms from Darussalam, or licensed replacement' },
  { collection: 'ibnmajah', name: 'Sunan Ibn Majah', translator: 'Nasiruddin al-Khattab', publisher: 'Darussalam (Maktaba Dar-us-Salam), 2007', status: 'unconfirmed', evidence: 'Darussalam edition title page; grading edited by Zubair Ali Za‘i', action: 'Written terms from Darussalam, or licensed replacement' },
  { collection: 'malik', name: 'Muwatta Malik', translator: 'Unnamed in dataset', publisher: 'sunnah.com edition via hadith-api', status: 'unconfirmed', evidence: 'No translator named in hadith-api metadata', action: 'Identify translator/publisher, then written terms or replacement' },
  { collection: 'nawawi', name: 'Forty Hadith of an-Nawawi', translator: 'Unnamed in dataset', publisher: 'sunnah.com edition via hadith-api', status: 'unconfirmed', evidence: 'No translator named in hadith-api metadata', action: 'Identify translator/publisher, then written terms or replacement' },
  { collection: 'qudsi', name: 'Forty Hadith Qudsi', translator: 'Unnamed in dataset', publisher: 'sunnah.com edition via hadith-api', status: 'unconfirmed', evidence: 'No translator named in hadith-api metadata', action: 'Identify translator/publisher, then written terms or replacement' },
  { collection: 'dehlawi', name: 'Forty Hadith of Shah Waliullah Dehlawi', translator: 'Unnamed in dataset', publisher: 'sunnah.com edition via hadith-api', status: 'unconfirmed', evidence: 'No translator named in hadith-api metadata', action: 'Identify translator/publisher, then written terms or replacement' },
];
export const hadithRightsFor = (collection: string) =>
  HADITH_RIGHTS.find(r => r.collection === collection);
export const HADITH_ENGLISH_NOTICE =
  'English translations are modern works and remain their translators’/publishers’ property. ' +
  'No open licence has been verified for any collection (see rights ledger), so English is ' +
  'hidden by default, streamed only when you show it, never bundled, and must be licensed or ' +
  'replaced before store release. Arabic text, references and named-scholar grades are shown.';
