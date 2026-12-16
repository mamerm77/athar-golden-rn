// QUL catalogue downloads (2026-12-16).
//
// Honest provenance — read before changing labels:
// - Catalogue metadata (titles/languages/formats/counts) is public on
//   qul.tarteel.ai resource pages. A bundled seed snapshot (first public
//   page per category, checked 2026-12-16) ships so the browser works
//   offline; "Refresh from QUL" re-reads the public category pages and
//   merges every resource link it can parse (native fetch; on web the
//   browser may block cross-origin reads — then the seed stays, labelled).
// - QUL file downloads themselves are sign-in gated (checked 2026-12-16:
//   /resources/.../download/<id> redirects to QUL sign-in). We do NOT
//   bypass that. A pack download therefore fetches the same title from a
//   public API the app already credits (AlQuran Cloud / Quran Foundation)
//   when a title match is verified at runtime against that API's live
//   edition list; the pack is stored on-device only, never bundled or
//   redistributed by Tayiba. Titles with no verified public match stay
//   "Add" doors to their QUL page until Amer's QUL account / qul-bundle
//   files or a per-title licence confirmation lands.
// - Per-title licence ledger: QUL's FAQ allows commercial use but each
//   resource's terms apply, and most licence tabs read "not yet
//   confirmed". Every entry therefore carries licenceStatus
//   'Not yet confirmed on QUL' until a confirmation is recorded in
//   QUL-CREDITS.md. Rights remain the translator/author/reciter's.
// - Amer's packaging design is unchanged: Arabic Mushafs bundled by
//   default; translations/tafsir/recitation packs download only when the
//   user taps Add -> Download, with size shown after download, progress,
//   cancel, persisted state, storage total and remove.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { Edition, fetchEditions, fetchQFTranslations, fetchQFTafsirs, stripHtml } from './catalog';

export type QulKind = 'translation' | 'tafsir' | 'audio';
export type QulEntry = {
  slug: string; // QUL slug when known from live refresh, else seed slug
  kind: QulKind;
  title: string;
  language: string;
  granularity: string; // 'Ayah by ayah' | 'Word by word' | 'Surah by surah' | 'Ayah / group'
  formats: string; // e.g. 'JSON · SQLite'
  qulUrl: string;
  licenceStatus: string;
  rightsHolder: string;
  attribution: string;
  seed?: boolean;
};
export type QulPackMeta = {
  kind: QulKind; title: string; language: string; sizeMB: number; at: number;
  uri: string; // native file uri, or 'asyncstorage' on web
  source: string; // human label of the public API the pack came from
  edition: string; // matched edition identifier / QF id
  ayat: number; // ayah entries stored (0 for recitation manifest)
};
export type QulPack = {
  slug: string; kind: QulKind; title: string; language: string;
  source: string; edition: string; downloadedAt: number;
  ayat?: Record<string, string>; // 'surah:ayah' -> text (translation/tafsir)
  audio?: { ayahUrlTemplate: string; surahUrlTemplate: string; note: string };
};

export const QUL_COUNTS: Record<QulKind, number> = { translation: 214, tafsir: 114, audio: 133 };
export const QUL_CATALOGUE_CREDIT =
  'Catalogue via Quranic Universal Library (QUL, qul.tarteel.ai) by Tarteel. ' +
  'QUL file downloads need a QUL account; packs here download the same title from a credited public API to this device only.';
const LICENCE = 'Not yet confirmed on QUL — per-title terms apply';
const catUrl = (k: QulKind) => `https://qul.tarteel.ai/resources?category=${k}`;
const slugify = (t: string) =>
  t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const seed = (kind: QulKind, rows: [string, string, string][]): QulEntry[] =>
  rows.map(([title, language, granularity]) => ({
    slug: slugify(title), kind, title, language, granularity,
    formats: 'JSON · SQLite', qulUrl: catUrl(kind),
    licenceStatus: LICENCE, rightsHolder: title,
    attribution: `${title} — via QUL (qul.tarteel.ai); rights remain the author's/publisher's.`,
    seed: true,
  }));

// Seed = first public page per category on qul.tarteel.ai, 2026-12-16
// (24 of 214 / 24 of 114 / 24 of 133). Refresh merges the full public list.
export const QUL_SEED: QulEntry[] = [
  ...seed('translation', [
    ['Saheeh International', 'English', 'Ayah by ayah'],
    ['English Word by Word Translation', 'English', 'Word by word'],
    ['Abdul Haleem', 'English', 'Ayah by ayah'],
    ['Indonesian Islamic affairs ministry', 'Indonesian', 'Ayah by ayah'],
    ['Maulana Muhammad Junagarhi', 'Urdu', 'Ayah by ayah'],
    ['Muhammad Taqi-ud-Din al-Hilali & Muhammad Muhsin Khan', 'English', 'Ayah by ayah'],
    ['Montada Islamic Foundation (French)', 'French', 'Ayah by ayah'],
    ["Fadel Soliman, Bridges' translation", 'English', 'Ayah by ayah'],
    ["Tafheem e Qur'an - Syed Abu Ali Maududi", 'Urdu', 'Ayah by ayah'],
    ['King Fahad Quran Complex', 'Indonesian', 'Ayah by ayah'],
    ['Muhammad Hamidullah', 'French', 'Ayah by ayah'],
    ['Maulana Wahiduddin Khan (English)', 'English', 'Ayah by ayah'],
    ['Tafheem-ul-Quran - Abul Ala Maududi', 'English', 'Ayah by ayah'],
    ['Sheikh Isa Garcia', 'Spanish', 'Ayah by ayah'],
    ['Muhammad Sodiq Muhammad Yusuf (Latin)', 'Uzbek', 'Ayah by ayah'],
    ['Shaykh al-Hind Mahmud al-Hasan(with Tafsir E Usmani)', 'Urdu', 'Ayah by ayah'],
    ['Maulana Azizul Haque al-Umari', 'Hindi', 'Ayah by ayah'],
    ['Rashid Maash', 'French', 'Ayah by ayah'],
    ['The Sabiq company', 'Indonesian', 'Ayah by ayah'],
    ['English wbw transliteration', 'English', 'Word by word'],
    ['Kannada Translation', 'Kannada', 'Ayah by ayah'],
    ['Noor International Center', 'Spanish', 'Ayah by ayah'],
    ['Abdullah Hassan Yacoub', 'Somali', 'Ayah by ayah'],
    ['Hasan Efendi Nahi', 'Albanian', 'Ayah by ayah'],
  ]),
  ...seed('tafsir', [
    ['Tafsir Ibn Kathir (English)', 'English', 'Ayah / group'],
    ['Surah Info - English', 'English', 'Surah introductions'],
    ['Tafsir Ibn Kathir (Arabic)', 'Arabic', 'Ayah / group'],
    ['English Al-Mukhtasar', 'English', 'Ayah / group'],
    ['Tafsir Muyassar', 'Arabic', 'Ayah / group'],
    ['Tafsir al-Tabari', 'Arabic', 'Ayah / group'],
    ['Tafseer Al Qurtubi', 'Arabic', 'Ayah / group'],
    ['Arabic Al-Mukhtasar in interpreting the Noble Quran', 'Arabic', 'Ayah / group'],
    ['Tafsir As-Saadi (Arabic)', 'Arabic', 'Ayah / group'],
    ['Maarif-ul-Quran', 'English', 'Ayah / group'],
    ['Tafseer Al Saadi - Arabic', 'Arabic', 'Ayah / group'],
    ['Tafsir Ibn Kathir (Urdu)', 'Urdu', 'Ayah / group'],
    ['Tafsir As-Saadi - Urdu', 'Urdu', 'Ayah / group'],
    ['Tafseer Al-Baghawi', 'Arabic', 'Ayah / group'],
    ['Surah Info - Urdu', 'Urdu', 'Surah introductions'],
    ['Tafsir Ibne Kathir (Russian)', 'Russian', 'Ayah / group'],
    ['Tafsir As-Saadi (Albanian)', 'Albanian', 'Ayah / group'],
    ['Tafsir Jalalayn (Arabic)', 'Arabic', 'Ayah / group'],
    ['Tafsir al-Tahrir wa al-Tanwir', 'Arabic', 'Ayah / group'],
    ['Asseraj fi Bayan Gharib AlQuran', 'Arabic', 'Ayah / group'],
    ['French Abridged Explanation of the Quran', 'French', 'Ayah / group'],
    ['Tazkirul Quran(Maulana Wahiduddin Khan) (English)', 'English', 'Ayah / group'],
    ['Iraab Al-Muyassar', 'Arabic', 'Ayah / group'],
    ['Tafsir Ibne Kathir (Turkish)', 'Turkish', 'Ayah / group'],
  ]),
  ...seed('audio', [
    ["Mishari Rashid al-`Afasy (Ayah by Ayah)", 'Arabic', 'Ayah by ayah'],
    ['Abdur-Rahman as-Sudais Recitation', 'Arabic', 'Ayah by ayah'],
    ['Mahmoud Khalil Al-Husary (Murattal)', 'Arabic', 'Ayah by ayah'],
    ['Yasser Al-Dosari', 'Arabic', 'Ayah by ayah'],
    ['Ali Abdur-Rahman al-Huthaify', 'Arabic', 'Surah by surah'],
    ["Mishari Rashid al-`Afasy (Surah by Surah)", 'Arabic', 'Surah by surah'],
    ['Muhammad Siddiq Al-Minshawi (Murattal, Ayah by Ayah)', 'Arabic', 'Ayah by ayah'],
    ['Saad al Ghamdi', 'Arabic', 'Ayah by ayah'],
    ['Saud Al-Shuraim', 'Arabic', 'Ayah by ayah'],
    ['Yasser ad-Dussary (Murattal)', 'Arabic', 'Surah by surah'],
    ["Maher Al-Mu'aiqly", 'Arabic', 'Ayah by ayah'],
    ['Ahmad Alnufais Recitation', 'Arabic', 'Surah by surah'],
    ['Mahmoud Khalil Al-Husary (Muallim)', 'Arabic', 'Ayah by ayah'],
    ['Abdul Basit Abdul Samad (Murattal, Surah by Surah)', 'Arabic', 'Surah by surah'],
    ['Abdul Basit Abdul Samad (Murattal, Ayah by Ayah)', 'Arabic', 'Ayah by ayah'],
    ["Mishari Rashid al-`Afasy Streaming", 'Arabic', 'Surah by surah'],
    ['Abdul Rahman Al-Sudais', 'Arabic', 'Ayah by ayah'],
    ['Muhammad Siddiq al-Minshawi(with kids)', 'Arabic', 'Surah by surah'],
    ['Abdul Basit Abdul Samad (Mujawwad, Ayah by Ayah)', 'Arabic', 'Ayah by ayah'],
    ['Abu Bakr al-Shatri (Ayah by Ayah)', 'Arabic', 'Ayah by ayah'],
    ['Mahmoud Khalil Al-Husary (Mujawwad)', 'Arabic', 'Ayah by ayah'],
    ['Abdul Basit Abdul Samad (Mujawwad, Surah by Surah)', 'Arabic', 'Surah by surah'],
    ['Khalifa Al Tunaiji', 'Arabic', 'Ayah by ayah'],
    ['Hani ar-Rifai Recitation', 'Arabic', 'Ayah by ayah'],
  ]),
];

// ---------- live public metadata refresh ----------
const META_KEY = 'qul-catalogue-meta-v1';
const META_MS = 6 * 24 * 3600 * 1000;

export async function cachedCatalogue(): Promise<QulEntry[] | null> {
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    if (!raw) return null;
    const hit = JSON.parse(raw);
    if (Date.now() - hit.at < META_MS && Array.isArray(hit.entries) && hit.entries.length) return hit.entries;
  } catch {}
  return null;
}

const stripTags = (h: string) =>
  h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** Parse public QUL category HTML for resource links. Best-effort by design. */
export function parseQulCategoryHtml(html: string, kind: QulKind): QulEntry[] {
  const out: QulEntry[] = [];
  const seen = new Set<string>();
  const re = new RegExp(`href="(/resources/${kind}/([a-z0-9][a-z0-9-]*))"[^>]*>([\\s\\S]{0,400}?)</a>`, 'gi');
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const [, path, slug, inner] = m;
    if (seen.has(slug)) continue;
    const title = stripTags(inner);
    if (!title || title.length < 3 || title.length > 140) continue;
    seen.add(slug);
    out.push({
      slug, kind, title, language: '', granularity: kind === 'tafsir' ? 'Ayah / group' : '',
      formats: 'JSON · SQLite', qulUrl: `https://qul.tarteel.ai${path}`,
      licenceStatus: LICENCE, rightsHolder: title,
      attribution: `${title} — via QUL (qul.tarteel.ai); rights remain the author's/publisher's.`,
    });
  }
  return out;
}

/**
 * Re-read the public QUL category pages (paginated) and merge with the seed
 * (seed language/granularity wins where slugs/titles match). Throws when no
 * page could be read (e.g. web CORS) so the UI can label the seed honestly.
 */
export async function refreshCatalogue(onProgress?: (msg: string) => void): Promise<QulEntry[]> {
  const kinds: QulKind[] = ['translation', 'tafsir', 'audio'];
  const found = new Map<string, QulEntry>();
  let pagesRead = 0;
  for (const kind of kinds) {
    for (let page = 1; page <= 12; page++) {
      onProgress?.(`Reading QUL ${kind} page ${page}…`);
      let html = '';
      try {
        const r = await fetch(`${catUrl(kind)}&page=${page}`, { headers: { Accept: 'text/html' } });
        if (!r.ok) break;
        html = await r.text();
      } catch { break; }
      pagesRead++;
      const entries = parseQulCategoryHtml(html, kind);
      let added = 0;
      for (const e of entries) {
        const key = `${kind}:${e.slug}`;
        if (!found.has(key)) { found.set(key, e); added++; }
      }
      if (added === 0) break;
    }
  }
  if (!pagesRead || found.size === 0) throw new Error('QUL public pages could not be read from this device/browser.');
  const seedBySlug = new Map(QUL_SEED.map(e => [`${e.kind}:${e.slug}`, e]));
  const merged = [...found.values()].map(e => {
    const s = seedBySlug.get(`${e.kind}:${e.slug}`) ||
      QUL_SEED.find(x => x.kind === e.kind && slugify(x.title) === e.slug);
    return s ? { ...e, language: s.language, granularity: s.granularity } : e;
  });
  // Keep any seed titles the parser missed, clearly still seed-labelled.
  for (const s of QUL_SEED) {
    if (!merged.some(e => e.kind === s.kind && (e.slug === s.slug || slugify(e.title) === s.slug))) merged.push(s);
  }
  AsyncStorage.setItem(META_KEY, JSON.stringify({ at: Date.now(), entries: merged })).catch(() => {});
  return merged;
}

// ---------- title matching against credited public APIs ----------
const VARIANTS: Record<string, string> = {
  mishari: 'mishary', afasy: 'alafasy', husary: 'husary', dosari: 'dossari',
  dussary: 'dossari', shuraim: 'shuraim', shuraym: 'shuraim', muaiqly: 'muaiqly',
  ghamdi: 'ghamdi', sudais: 'sudais', haleem: 'haleem', kathir: 'kathir',
  ibne: 'ibn', saadi: 'saadi', sadi: 'saadi', jalalayn: 'jalalayn', mahalli: 'jalalayn',
};
const norm = (t: string) =>
  t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\b(tafsir|tafseer|translation|recitation|english|arabic|urdu|ayah by ayah|surah by surah|streaming|the|al|bin|sheikh|shaykh|maulana)\b/g, ' ')
    .replace(/\s+/g, ' ').trim();
const tokens = (t: string) =>
  new Set(norm(t).split(' ').filter(w => w.length > 2).map(w => VARIANTS[w] || w));
const LANG_CODE: Record<string, string[]> = {
  english: ['en', 'english'], urdu: ['ur', 'urdu'], french: ['fr', 'french'],
  indonesian: ['id', 'indonesian'], spanish: ['es', 'spanish'], hindi: ['hi', 'hindi'],
  uzbek: ['uz', 'uzbek'], kannada: ['kn', 'kannada'], somali: ['so', 'somali'],
  albanian: ['sq', 'albanian'], arabic: ['ar', 'arabic'], russian: ['ru', 'russian'],
  turkish: ['tr', 'turkish'],
};
const langOk = (entryLang: string, candidateLang: string) => {
  if (!entryLang || !candidateLang) return true;
  const want = LANG_CODE[entryLang.toLowerCase()];
  if (!want) return true;
  return want.some(w => candidateLang.toLowerCase() === w || candidateLang.toLowerCase().startsWith(w));
};
const styleOk = (title: string, candidate: string) => {
  const t = title.toLowerCase(); const c = candidate.toLowerCase();
  for (const style of ['murattal', 'mujawwad', 'muallim']) {
    if (t.includes(style) && !c.includes(style)) return false;
  }
  return true;
};

export type Match = { source: string; edition: string; label: string; downloadable: boolean; note: string };

/** Find a verified same-title source in the live AlQuran/QF lists. */
export async function matchEntry(entry: QulEntry): Promise<Match | null> {
  const want = tokens(entry.title);
  if (!want.size) return null;
  const score = (name: string) => {
    const have = tokens(name);
    let hit = 0;
    want.forEach(w => { if (have.has(w)) hit++; });
    return hit / Math.max(want.size, 1);
  };
  const candidates: (Match & { score: number })[] = [];
  try {
    const editions = await fetchEditions();
    const pool = editions.filter(e =>
      entry.kind === 'audio' ? e.format === 'audio'
        : entry.kind === 'tafsir' ? e.type === 'tafsir'
        : e.format === 'text' && e.type === 'translation');
    for (const e of pool) {
      if (!langOk(entry.language, e.language)) continue;
      if (!styleOk(entry.title, `${e.englishName} ${e.identifier}`)) continue;
      if (entry.kind === 'audio' && entry.granularity === 'Ayah by ayah' && e.type !== 'versebyverse') continue;
      if (entry.kind === 'audio' && entry.granularity === 'Surah by surah' && e.type === 'versebyverse') continue;
      const sc = Math.max(score(e.englishName), score(e.name));
      if (sc >= 0.6) candidates.push({
        score: sc, source: 'AlQuran Cloud', edition: e.identifier, label: e.englishName, downloadable: true,
        note: `Matched live edition ${e.identifier} (${Math.round(sc * 100)}% title match, language/style checked). Pack downloads to this device only; credit ${e.englishName}.`,
      });
    }
  } catch {}
  if (entry.kind !== 'audio') {
    try {
      const list = entry.kind === 'tafsir' ? await fetchQFTafsirs() : await fetchQFTranslations();
      for (const r of list) {
        if (!langOk(entry.language, r.language)) continue;
        const sc = score(r.name);
        if (sc >= 0.6) candidates.push({
          score: sc, source: 'Quran Foundation', edition: `qf:${r.id}`, label: r.name,
          downloadable: entry.kind === 'translation',
          note: entry.kind === 'translation'
            ? `Matched Quran Foundation translation ${r.id} (${Math.round(sc * 100)}% title match). Pack downloads to this device only (QF terms: display in-app, no redistribution).`
            : `Matched Quran Foundation tafsir ${r.id} (${Math.round(sc * 100)}% title match) — selectable/streamed in Ayah details; no full-pack endpoint, so no offline pack yet.`,
        });
      }
    } catch {}
  }
  candidates.sort((a, b) => (b.score - a.score) || (Number(b.downloadable) - Number(a.downloadable)));
  const best = candidates[0];
  if (!best) return null;
  const { score: _score, ...match } = best;
  return match;
}

// ---------- pack download / storage ----------
const packKey = (slug: string) => `qul-pack:${slug}`;
const packDir = () => `${FileSystem.documentDirectory}qul-packs/`;

async function fetchWithProgress(
  url: string, signal: AbortSignal, onProgress: (pct: number | null, mb: number) => void,
): Promise<any> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const total = Number(res.headers.get('content-length') || 0);
  const reader: any = (res as any).body?.getReader?.();
  if (!reader) { onProgress(null, 0); return res.json(); }
  const chunks: Uint8Array[] = []; let got = 0;
  for (;;) {
    if (signal.aborted) { try { await reader.cancel(); } catch {} throw new Error('cancelled'); }
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    onProgress(total ? Math.round((got / total) * 100) : null, got / 1048576);
  }
  const text = new TextDecoder().decode(
    chunks.reduce((acc, c) => { const n = new Uint8Array(acc.length + c.length); n.set(acc); n.set(c, acc.length); return n; }, new Uint8Array()),
  );
  return JSON.parse(text);
}

export async function downloadPack(
  entry: QulEntry, match: Match, signal: AbortSignal,
  onProgress: (pct: number | null, mb: number) => void,
): Promise<{ meta: QulPackMeta }> {
  const pack: QulPack = {
    slug: entry.slug, kind: entry.kind, title: entry.title, language: entry.language,
    source: match.source, edition: match.edition, downloadedAt: Date.now(),
  };
  if (entry.kind === 'audio') {
    // Recitation pack = on-device manifest wired to the matched edition.
    // QUL word-timing segment files are sign-in gated and are NOT included;
    // audio itself streams, or downloads per-surah in Audio (existing flow).
    pack.audio = {
      ayahUrlTemplate: `https://cdn.islamic.network/quran/audio/128/${match.edition}/{globalAyah}.mp3`,
      surahUrlTemplate: `https://cdn.islamic.network/quran/audio-surah/128/${match.edition}/{surah}.mp3`,
      note: 'Manifest only — QUL timing segments are sign-in gated; recordings stream/download per surah, credited to the reciter.',
    };
    onProgress(100, 0);
  } else if (match.source === 'AlQuran Cloud') {
    const j = await fetchWithProgress(`https://api.alquran.cloud/v1/quran/${match.edition}`, signal, onProgress);
    const ayat: Record<string, string> = {};
    for (const surah of j.data?.surahs || []) {
      for (const a of surah.ayahs || []) ayat[`${surah.number}:${a.numberInSurah}`] = a.text;
    }
    if (Object.keys(ayat).length < 6000) throw new Error('Pack looked incomplete — not saved.');
    pack.ayat = ayat;
  } else {
    // Quran Foundation translation: full-text endpoint, ayah order = mushaf order.
    const id = match.edition.replace('qf:', '');
    const j = await fetchWithProgress(`https://api.quran.com/api/v4/quran/translations/${id}`, signal, onProgress);
    const rows: any[] = j.translations || [];
    if (rows.length < 6000) throw new Error('Pack looked incomplete — not saved.');
    const ayat: Record<string, string> = {};
    rows.forEach((r, i) => { ayat[`#${i + 1}`] = stripHtml(r.text || ''); });
    pack.ayat = ayat; // keyed by global ayah number; resolved in packAyahText
  }
  if (signal.aborted) throw new Error('cancelled');
  const json = JSON.stringify(pack);
  const sizeMB = Math.round((json.length / 1048576) * 100) / 100;
  let uri = 'asyncstorage';
  if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
    await FileSystem.makeDirectoryAsync(packDir(), { intermediates: true }).catch(() => {});
    uri = `${packDir()}${entry.kind}-${entry.slug}.json`;
    await FileSystem.writeAsStringAsync(uri, json);
  } else {
    await AsyncStorage.setItem(packKey(entry.slug), json);
  }
  return {
    meta: {
      kind: entry.kind, title: entry.title, language: entry.language, sizeMB,
      at: pack.downloadedAt, uri, source: match.source, edition: match.edition,
      ayat: pack.ayat ? Object.keys(pack.ayat).length : 0,
    },
  };
}

const packCache = new Map<string, QulPack | null>();
export async function loadPack(slug: string, meta?: QulPackMeta): Promise<QulPack | null> {
  if (packCache.has(slug)) return packCache.get(slug)!;
  let pack: QulPack | null = null;
  try {
    const raw = meta && meta.uri !== 'asyncstorage' && Platform.OS !== 'web'
      ? await FileSystem.readAsStringAsync(meta.uri)
      : await AsyncStorage.getItem(packKey(slug));
    if (raw) pack = JSON.parse(raw);
  } catch {}
  packCache.set(slug, pack);
  return pack;
}

export async function removePack(slug: string, meta?: QulPackMeta): Promise<void> {
  packCache.delete(slug);
  try {
    if (meta && meta.uri !== 'asyncstorage' && Platform.OS !== 'web') {
      await FileSystem.deleteAsync(meta.uri, { idempotent: true });
    }
    await AsyncStorage.removeItem(packKey(slug));
  } catch {}
}

const AYAH_COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
export const globalAyahNumber = (surah: number, ayah: number) =>
  AYAH_COUNTS.slice(0, surah - 1).reduce((a, b) => a + b, 0) + ayah;

/** Offline ayah text from a downloaded pack, or null. */
export async function packAyahText(
  slug: string, meta: QulPackMeta | undefined, surah: number, ayah: number,
): Promise<string | null> {
  if (!slug) return null;
  const pack = await loadPack(slug, meta);
  if (!pack?.ayat) return null;
  return pack.ayat[`${surah}:${ayah}`] || pack.ayat[`#${globalAyahNumber(surah, ayah)}`] || null;
}

export const ledgerLine = (e: QulEntry, match?: Match | null, downloaded?: boolean) =>
  `${e.title} (${e.kind}, ${e.language || 'language on QUL page'}) — QUL: ${e.qulUrl} — ` +
  `licence: ${e.licenceStatus}; rights: ${e.rightsHolder}; ` +
  (downloaded ? 'pack on this device only. ' : match?.downloadable
    ? `download-on-request via ${match.source} (${match.edition}). `
    : 'no verified public pack source yet; QUL file is sign-in gated. ') +
  `Attribution: ${e.attribution}`;
