// Phase 5 — Hadith, mutashabihat (computed), topics, text search.
// Sources & licence status (verified live 2026-12-15, see PARITY.md):
// 1. Hadith: fawazahmed0/hadith-api static JSON via jsDelivr CDN
//    (github.com/fawazahmed0/hadith-api). Project released under The
//    Unlicense (public-domain dedication), no key. 10 collections live:
//    Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Muwatta Malik,
//    Nawawi 40, Qudsi 40, Dehlawi 40. Arabic classical text + English
//    translation streamed in-app, never bundled. Caveat: English
//    translations are modern works whose translators are not named in the
//    dataset — credited as "translation via hadith-api dataset", and a
//    per-translation rights check + scholarly proofread is required before
//    commercial/store release. Grades shown only where the dataset supplies
//    them (Sunan/Muwatta); Bukhari/Muslim entries carry no grade field and
//    none is invented. Sunnah.com API needs a requested key and forbids
//    copying whole books, so it is not used.
// 2. Mutashabihat: computed on-device from the Uthmani text itself
//    (AlQuran Cloud, Quran text free unmodified with credit). Normalised
//    token + bigram Jaccard/containment similarity. Labelled computed;
//    scholarly review pending. No dataset copied.
// 3. Topics: islamic.app API /v1/topics — 338 topics, annotations sourced
//    from QSAC (Quran Semantic Annotation Corpus) CC BY 4.0 per its docs.
//    LLM-assisted annotation + human review per QSAC; labelled as such.
// 4. Text search: Quran Foundation search API (display in-app, cache ≤1wk).
// Linguistics blockers (checked 2026-12-15): Quranic Arabic Corpus v0.4 =
// GPL + verbatim-only terms; MASAQ dataset licence is CC BY-NC 3.0
// (non-commercial) per Mendeley data_licence; QuranMorph is CC BY 4.0 but
// distributed via a download form with no live API; asbab dataset
// (Tafsir Center, CC BY 4.0, 201 ayahs) ships as SQLite with no query API;
// rhetoric/balaghah: no verified open dataset found. Those stay honest
// placeholders with the blocker named — never generated content.
import AsyncStorage from '@react-native-async-storage/async-storage';

const getJson = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
};

// ---------- Hadith ----------
export type HadithCollection = { id: string; name: string; note: string };
export const HADITH_COLLECTIONS: HadithCollection[] = [
  { id: 'bukhari', name: 'Sahih al-Bukhari', note: 'Grades not supplied by dataset — none invented' },
  { id: 'muslim', name: 'Sahih Muslim', note: 'Grades not supplied by dataset — none invented' },
  { id: 'abudawud', name: 'Sunan Abu Dawud', note: 'Grading by named scholars in dataset' },
  { id: 'tirmidhi', name: "Jami' at-Tirmidhi", note: 'Grading by named scholars in dataset' },
  { id: 'nasai', name: "Sunan an-Nasa'i", note: 'Grading by named scholars in dataset' },
  { id: 'ibnmajah', name: 'Sunan Ibn Majah', note: 'Grading by named scholars in dataset' },
  { id: 'malik', name: 'Muwatta Malik', note: 'Grading in dataset where supplied' },
  { id: 'nawawi', name: 'Forty Hadith of an-Nawawi', note: '42 narrations in dataset' },
  { id: 'qudsi', name: 'Forty Hadith Qudsi', note: '40 narrations in dataset' },
  { id: 'dehlawi', name: 'Forty Hadith of Shah Waliullah Dehlawi', note: '40 narrations in dataset' },
];
const HADITH_CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
export type HadithItem = {
  number: number; arabicNumber?: number; en: string; ar: string;
  grades: { name: string; grade: string }[]; book: number; inBook: number;
};
export async function fetchHadithSections(collection: string): Promise<{ n: number; name: string }[]> {
  const info = await getJson(`${HADITH_CDN}/info.json`);
  const sections = info?.[collection]?.metadata?.sections ?? {};
  return Object.entries(sections)
    .map(([n, name]) => ({ n: Number(n), name: String(name) }))
    .filter(s => s.n > 0 && s.name);
}
export async function fetchHadithSection(collection: string, section: number): Promise<HadithItem[]> {
  const [en, ar] = await Promise.all([
    getJson(`${HADITH_CDN}/editions/eng-${collection}/sections/${section}.json`),
    getJson(`${HADITH_CDN}/editions/ara-${collection}/sections/${section}.json`).catch(() => ({ hadiths: [] })),
  ]);
  const arByNumber = new Map<number, string>((ar.hadiths ?? []).map((h: any) => [h.hadithnumber, h.text]));
  return (en.hadiths ?? []).map((h: any) => ({
    number: h.hadithnumber,
    arabicNumber: h.arabicnumber,
    en: h.text ?? '',
    ar: arByNumber.get(h.hadithnumber) ?? '',
    grades: h.grades ?? [],
    book: h.reference?.book ?? section,
    inBook: h.reference?.hadith ?? 0,
  }));
}
/** Full-collection English search (fetches the edition once, in memory). */
export async function searchHadith(collection: string, query: string): Promise<HadithItem[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 3) return [];
  const j = await getJson(`${HADITH_CDN}/editions/eng-${collection}.min.json`);
  return (j.hadiths ?? [])
    .filter((h: any) => String(h.text ?? '').toLowerCase().includes(q))
    .slice(0, 40)
    .map((h: any) => ({
      number: h.hadithnumber, arabicNumber: h.arabicnumber, en: h.text ?? '', ar: '',
      grades: h.grades ?? [], book: h.reference?.book ?? 0, inBook: h.reference?.hadith ?? 0,
    }));
}

// ---------- Mutashabihat (computed from the Quran text) ----------
export type VerseText = { surah: number; ayah: number; text: string; tokens: Set<string>; bigrams: Set<string> };
let corpusCache: VerseText[] | null = null;
/** Strip harakat/tatweel/Quranic marks and normalise letter forms for matching only. */
export function normalizeArabic(t: string): string {
  return t
    .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const tokenize = (t: string) => normalizeArabic(t).split(' ').filter(Boolean);
function makeVerse(surah: number, ayah: number, text: string): VerseText {
  const toks = tokenize(text);
  const bigrams = new Set<string>();
  for (let i = 0; i + 1 < toks.length; i++) bigrams.add(`${toks[i]} ${toks[i + 1]}`);
  return { surah, ayah, text, tokens: new Set(toks), bigrams };
}
export async function loadQuranCorpus(): Promise<VerseText[]> {
  if (corpusCache) return corpusCache;
  try {
    const raw = await AsyncStorage.getItem('athar-quran-uthmani-v1');
    if (raw) {
      const rows = JSON.parse(raw) as [number, number, string][];
      corpusCache = rows.map(([s, a, t]) => makeVerse(s, a, t));
      return corpusCache;
    }
  } catch { /* fall through to network */ }
  const j = await getJson('https://api.alquran.cloud/v1/quran/quran-uthmani');
  const rows: [number, number, string][] = [];
  for (const s of j.data.surahs) for (const a of s.ayahs) rows.push([s.number, a.numberInSurah, a.text]);
  corpusCache = rows.map(([s, a, t]) => makeVerse(s, a, t));
  AsyncStorage.setItem('athar-quran-uthmani-v1', JSON.stringify(rows)).catch(() => {});
  return corpusCache;
}
const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  a.forEach(x => { if (b.has(x)) inter++; });
  return inter / (a.size + b.size - inter);
};
const containment = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  a.forEach(x => { if (b.has(x)) inter++; });
  return inter / Math.min(a.size, b.size);
};
export type SimilarVerse = { surah: number; ayah: number; text: string; score: number };
/** Similarity = mean of token Jaccard, token containment, bigram Jaccard. */
export async function similarVerses(surah: number, ayah: number, limit = 8): Promise<SimilarVerse[]> {
  const corpus = await loadQuranCorpus();
  const target = corpus.find(v => v.surah === surah && v.ayah === ayah);
  if (!target) return [];
  const scored: SimilarVerse[] = [];
  for (const v of corpus) {
    if (v.surah === surah && v.ayah === ayah) continue;
    // Cheap pre-filter: must share at least one token.
    let shares = false;
    target.tokens.forEach(t => { if (v.tokens.has(t)) shares = true; });
    if (!shares) continue;
    const score = (jaccard(target.tokens, v.tokens) + containment(target.tokens, v.tokens) + jaccard(target.bigrams, v.bigrams)) / 3;
    if (score >= 0.18) scored.push({ surah: v.surah, ayah: v.ayah, text: v.text, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

// ---------- Topics (QSAC via islamic.app) + text search (Quran Foundation) ----------
export type Topic = { slug: string; name: string; description: string; domain: string; category: string; count: number };
export async function searchTopics(q: string): Promise<Topic[]> {
  const j = await getJson(`https://api.islamic.app/v1/topics/search?q=${encodeURIComponent(q)}`);
  return (j.data.topics ?? []).map((t: any) => ({
    slug: t.slug, name: t.name, description: t.description ?? '',
    domain: t.domain ?? '', category: t.category ?? '', count: t.ayah_count ?? 0,
  }));
}
export type TopicAyah = { surah: number; ayah: number; text: string; surahName: string };
export async function fetchTopic(slug: string): Promise<{ topic: Topic; ayahs: TopicAyah[]; total: number }> {
  const j = await getJson(`https://api.islamic.app/v1/topics/${encodeURIComponent(slug)}?limit=50`);
  const d = j.data;
  return {
    topic: {
      slug: d.slug, name: d.name, description: d.description ?? '',
      domain: d.domain?.name ?? '', category: d.category?.name ?? '',
      count: d.pagination?.total_ayahs ?? (d.ayahs?.length ?? 0),
    },
    ayahs: (d.ayahs ?? []).map((a: any) => ({
      surah: a.surah_number, ayah: a.ayah_number, text: a.text, surahName: a.surah_name,
    })),
    total: d.pagination?.total_ayahs ?? 0,
  };
}
/** Stable colour per topic domain — original Athar palette assignment. */
const DOMAIN_COLOURS = ['#0E7A4A', '#9A6B00', '#7A3E1D', '#315C7A', '#5B4A8A', '#8A2F4B', '#2F6F6A', '#6A5A00'];
export const topicColour = (domain: string) => {
  let h = 0;
  for (let i = 0; i < domain.length; i++) h = (h * 31 + domain.charCodeAt(i)) >>> 0;
  return DOMAIN_COLOURS[h % DOMAIN_COLOURS.length];
};
export type TextHit = { surah: number; ayah: number; ar: string; translation: string };
export async function searchQuranText(q: string): Promise<{ total: number; hits: TextHit[] }> {
  const j = await getJson(`https://api.quran.com/api/v4/search?q=${encodeURIComponent(q)}&size=20`);
  const hits = (j.search?.results ?? []).map((r: any) => {
    const [surah, ayah] = String(r.verse_key).split(':').map(Number);
    return {
      surah, ayah, ar: r.text ?? '',
      translation: String(r.translations?.[0]?.text ?? '').replace(/<[^>]+>/g, ''),
    };
  });
  return { total: j.search?.total_results ?? hits.length, hits };
}
