// Morphology + linguistics (2026-12-16) — QuranMorph pack, download on request.
//
// Licence verified live 2026-12-16:
// - SinaLab resources page (sina.birzeit.edu/resources/index.html) lists
//   "Quran Morphology tagging of the Quran, each word is linked with a lemma
//   in Qabas lexicon. (CC-BY-4.0)".
// - Paper: Akra, Hammouda & Jarrar (2025), arXiv:2506.18148 — 77,429 tokens,
//   manually lemmatized + POS-tagged (SAMA/Qabas tagset) by three linguists.
// - The authors' own download is form-gated at sina.birzeit.edu/quran, so the
//   pack fetches the verbatim CC BY distribution mirrored in the public
//   taziksh/quran-frequencies repository (pinned commit below; its README
//   records the file as the authors' distribution obtained 2026-06-11 with
//   their licence/readme). Attribution is shown wherever the data is used.
// - QuranMorph annotates lemma + POS only: NO roots and NO i'rab/syntax.
//   Root matching here is therefore computed on-device from lemmas and
//   labelled heuristic; i'rab stays honestly Partial (see Morphology screen).
// - Pack is large (31.8 MB CSV), so per Amer's design nothing is bundled:
//   Add -> Download -> parsed compact index stored on this device only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

export const MORPH_CREDIT =
  'Morphology: QuranMorph — Diyam Akra, Tymaa Hammouda & Mustafa Jarrar (2025), ' +
  'SinaLab, Birzeit University (sina.birzeit.edu/quran), CC BY 4.0. ' +
  'Lemma + part-of-speech for 77,429 words; no roots/i‘rab in the dataset.';
export const MORPH_PACK_URL =
  'https://raw.githubusercontent.com/taziksh/quran-frequencies/079cdc74cd494ec1b35011363288d80cae047c51/data/quranmorph/quran-dataset.csv';
export const MORPH_PACK_MB = 31.8;

// Arabic POS -> English tag, from the authors' tagset_translation.csv
// (same CC BY distribution), checked 2026-12-16.
export const POS_EN: Record<string, string> = {
  'اسم': 'NOUN', 'اسم علم': 'NOUN_PROP', 'صفة': 'ADJ', 'صفة مقارنة': 'ADJ_COMP',
  'صفة عدد': 'ADJ_NUM', 'اسم عدد': 'NOUN_NUM', 'اسم كم': 'NOUN_QUANT', 'عدد': 'DIGIT',
  'اسم صوت': 'NOUN_VOICE', 'حرف-اختصار': 'ABBREV', 'فعل ماضي': 'PV', 'فعل مضارع': 'IV',
  'فعل أمر': 'CV', 'فعل ماضي مجهول': 'PV_PASS', 'فعل مضارع مجهول': 'IV_PASS',
  'ضمير': 'PRON', 'ضمير اشارة': 'DEM_PRON', 'اسم موصول': 'REL_PRON',
  'ظرف موصول': 'REL_ADV', 'ظرف': 'ADV', 'أداة استفهام': 'INTERROG_PART',
  'ظرف استفهام': 'INTERROG_ADV', 'ضمير استفهام': 'INTERROG_PRON',
  'أداة إستثناء': 'RESTRIC_PART', 'أداة تفصيل': 'FOCUS_PART', 'أداة نداء': 'VOC_PART',
  'أداة تعريف': 'DET', 'أداة': 'PART', 'أداة ربط': 'SUB_CONJ', 'حرف جر': 'PREP',
  'حرف جر + أداة تعريف': 'PREP + DET', 'حرف جر + أداة ربط': 'PREP + SUB_CONJ',
  'حرف جر + أداة نفي': 'PREP + NEG_PART', 'حرف جر + اسم موصول': 'PREP + REL_PRON',
  'حرف جر + ضمير استفهام': 'PREP + INTERROG_PRON', 'حرف جر + ضمير اشارة': 'PREP + DEM_PRON',
  'أداة ربط + أداة نفي': 'SUB_CONJ + NEG_PART', 'عطف': 'CONJ', 'أداة استقبال': 'FUT_PART',
  'أداة مضارعة': 'PROG_PART', 'أداة نفي': 'NEG_PART', 'أداة نفي + اسم': 'NEG_PART + NOUN',
  'فعل ماضي + أداة ربط': 'PV + SUB_CONJ', 'شبه فعل + اسم موصول': 'PSEUDO_VERB + REL_PRON',
  'تعجب': 'INTERJ', 'ضمير تعجب': 'EXCLAM_PRON', 'جواب شرط + أداة نفي': 'RC_PART + NEG_PART',
  'اسم فعل/جامد': 'VERB', 'أداة فعل': 'VERB_PART', 'شبه فعل': 'PSEUDO_VERB',
  'علامة ترقيم': 'PUNC', 'إيموجي': 'EMOJI', 'جواب': '-',
};
export const POS_LABEL: Record<string, string> = {
  NOUN: 'noun', NOUN_PROP: 'proper noun', ADJ: 'adjective', ADJ_COMP: 'comparative',
  ADJ_NUM: 'numeral adjective', NOUN_NUM: 'number noun', NOUN_QUANT: 'quantifier',
  DIGIT: 'digit', NOUN_VOICE: 'sound noun', ABBREV: 'abbreviation', PV: 'past verb',
  IV: 'imperfect verb', CV: 'imperative', PV_PASS: 'passive past', IV_PASS: 'passive imperfect',
  PRON: 'pronoun', DEM_PRON: 'demonstrative', REL_PRON: 'relative pronoun', REL_ADV: 'relative adverb',
  ADV: 'adverb', INTERROG_PART: 'question particle', INTERROG_ADV: 'question adverb',
  INTERROG_PRON: 'question pronoun', RESTRIC_PART: 'exception particle', FOCUS_PART: 'detail particle',
  VOC_PART: 'vocative particle', DET: 'definite article', PART: 'particle', SUB_CONJ: 'subordinator',
  PREP: 'preposition', CONJ: 'conjunction', FUT_PART: 'future particle', PROG_PART: 'progressive particle',
  NEG_PART: 'negation particle', INTERJ: 'interjection', EXCLAM_PRON: 'exclamation pronoun',
  VERB: 'verbal noun / frozen verb', VERB_PART: 'verb particle', PSEUDO_VERB: 'pseudo-verb',
};
export const posLabel = (en: string) =>
  POS_LABEL[en] || en.split(' + ').map(p => POS_LABEL[p] || p.toLowerCase()).join(' + ');

// [word, lemma, posEn, posAr]
export type MorphWord = [string, string, string, string];
export type MorphIndex = {
  v: 1; downloadedAt: number; rows: number; ayat: number; lemmas: number;
  byAyah: Record<string, MorphWord[]>;
};
export type MorphMeta = { at: number; sizeMB: number; rows: number; ayat: number; lemmas: number; uri: string };

const META_KEY = 'morph-pack-meta-v1';
const PACK_KEY = 'morph-pack-v1';
const packUri = () => `${FileSystem.documentDirectory}morphology-quranmorph.json`;

/** Minimal RFC-4180 CSV parser (quoted fields, embedded commas/newlines). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quoted = false; }
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); cur = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

/**
 * Build the compact index from the QuranMorph CSV. Column names are matched
 * by pattern (surah_number / verse_number / word_position / POS /
 * qabas_lemma in the authors' distribution) so a header rename fails loudly
 * instead of silently misaligning words.
 */
export function buildIndex(csv: string): MorphIndex {
  const rows = parseCsv(csv);
  if (rows.length < 70000) throw new Error(`Pack looked incomplete (${rows.length} rows) — not saved.`);
  const head = rows[0].map(h => h.trim().toLowerCase());
  const col = (re: RegExp, label: string) => {
    const i = head.findIndex(h => re.test(h));
    if (i < 0) throw new Error(`Pack format changed: no ${label} column (${head.join(', ')}) — not saved.`);
    return i;
  };
  const cSurah = col(/surah|chapter/, 'surah');
  const cAyah = col(/verse|ayah/, 'ayah');
  const cPos = col(/^pos$|part.of.speech/, 'POS');
  // Prefer the vocalized lemma itself over qabas_lemma_id.
  const cLemma = (() => {
    const exact = head.findIndex(h => /^(qabas_)?lemma$/.test(h));
    return exact >= 0 ? exact : col(/lemma(?!.*id)/, 'lemma');
  })();
  const cWord = head.findIndex(h => /^(word|token|form|text)$/.test(h));
  const byAyah: Record<string, MorphWord[]> = {};
  const lemmaSet = new Set<string>();
  let n = 0;
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const s = Number(row[cSurah]); const a = Number(row[cAyah]);
    if (!s || !a) continue;
    const lemma = (row[cLemma] || '').trim();
    const posAr = (row[cPos] || '').trim();
    const word = cWord >= 0 ? (row[cWord] || '').trim() : '';
    const key = `${s}:${a}`;
    (byAyah[key] = byAyah[key] || []).push([word, lemma, POS_EN[posAr] || posAr, posAr]);
    if (lemma) lemmaSet.add(lemma);
    n++;
  }
  const ayat = Object.keys(byAyah).length;
  if (n < 70000 || ayat < 6000) throw new Error(`Pack looked incomplete (${n} words, ${ayat} ayat) — not saved.`);
  return { v: 1, downloadedAt: Date.now(), rows: n, ayat, lemmas: lemmaSet.size, byAyah };
}

export async function morphMeta(): Promise<MorphMeta | null> {
  try { const raw = await AsyncStorage.getItem(META_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}

let cache: MorphIndex | null = null;
export async function loadMorph(): Promise<MorphIndex | null> {
  if (cache) return cache;
  try {
    const meta = await morphMeta();
    if (!meta) return null;
    const raw = meta.uri !== 'asyncstorage' && Platform.OS !== 'web'
      ? await FileSystem.readAsStringAsync(meta.uri)
      : await AsyncStorage.getItem(PACK_KEY);
    if (!raw) return null;
    cache = JSON.parse(raw) as MorphIndex;
    return cache;
  } catch { return null; }
}

export async function downloadMorph(
  signal: AbortSignal, onProgress: (pct: number | null, mb: number) => void,
): Promise<MorphMeta> {
  const res = await fetch(MORPH_PACK_URL, { signal });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const total = Number(res.headers.get('content-length') || 0);
  const reader: any = (res as any).body?.getReader?.();
  let text: string;
  if (!reader) { onProgress(null, 0); text = await res.text(); }
  else {
    const chunks: Uint8Array[] = []; let got = 0;
    for (;;) {
      if (signal.aborted) { try { await reader.cancel(); } catch {} throw new Error('cancelled'); }
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      onProgress(total ? Math.round((got / total) * 100) : null, got / 1048576);
    }
    const all = new Uint8Array(got); let off = 0;
    for (const c of chunks) { all.set(c, off); off += c.length; }
    text = new TextDecoder().decode(all);
  }
  if (signal.aborted) throw new Error('cancelled');
  onProgress(100, text.length / 1048576);
  const index = buildIndex(text);
  const json = JSON.stringify(index);
  let uri = 'asyncstorage';
  if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
    uri = packUri();
    await FileSystem.writeAsStringAsync(uri, json);
  } else {
    await AsyncStorage.setItem(PACK_KEY, json);
  }
  const meta: MorphMeta = {
    at: index.downloadedAt, sizeMB: Math.round((json.length / 1048576) * 100) / 100,
    rows: index.rows, ayat: index.ayat, lemmas: index.lemmas, uri,
  };
  await AsyncStorage.setItem(META_KEY, JSON.stringify(meta));
  cache = index;
  return meta;
}

export async function removeMorph(): Promise<void> {
  const meta = await morphMeta().catch(() => null);
  if (meta && meta.uri !== 'asyncstorage' && Platform.OS !== 'web') {
    await FileSystem.deleteAsync(meta.uri, { idempotent: true }).catch(() => {});
  }
  await AsyncStorage.multiRemove([META_KEY, PACK_KEY]).catch(() => {});
  cache = null;
}

export const morphForAyah = (idx: MorphIndex, surah: number, ayah: number): MorphWord[] =>
  idx.byAyah[`${surah}:${ayah}`] || [];

// Strip vowel marks/tatweel and unify letter forms for searching.
export const bareArabic = (t: string) =>
  t.replace(/[ً-ٰٟۖ-ۭـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();

export type Occurrence = { surah: number; ayah: number; word: number; form: string; lemma: string; pos: string };

/** All occurrences of an exact lemma (bare-form match), mushaf order. */
export function lemmaOccurrences(idx: MorphIndex, lemma: string, limit = 200): { total: number; rows: Occurrence[] } {
  const want = bareArabic(lemma);
  const rows: Occurrence[] = []; let total = 0;
  for (const key of Object.keys(idx.byAyah)) {
    const [s, a] = key.split(':').map(Number);
    idx.byAyah[key].forEach((w, i) => {
      if (bareArabic(w[1]) === want) {
        total++;
        if (rows.length < limit) rows.push({ surah: s, ayah: a, word: i + 1, form: w[0], lemma: w[1], pos: w[2] });
      }
    });
  }
  rows.sort((x, y) => x.surah - y.surah || x.ayah - y.ayah || x.word - y.word);
  return { total, rows };
}

/** Distinct lemmas matching a search string (bare-form substring). */
export function searchLemmas(idx: MorphIndex, q: string, limit = 40): { lemma: string; count: number }[] {
  const want = bareArabic(q);
  if (!want) return [];
  const counts = new Map<string, number>();
  for (const key of Object.keys(idx.byAyah)) {
    for (const w of idx.byAyah[key]) {
      if (w[1] && bareArabic(w[1]).includes(want)) counts.set(w[1], (counts.get(w[1]) || 0) + 1);
    }
  }
  return [...counts.entries()].map(([lemma, count]) => ({ lemma, count }))
    .sort((a, b) => b.count - a.count).slice(0, limit);
}

/**
 * Computed root match — QuranMorph has no roots, so this is a heuristic:
 * a lemma matches when the root's consonants appear in order in its bare
 * form. Labelled computed wherever shown; scholarly review pending.
 */
export function rootLemmas(idx: MorphIndex, root: string, limit = 40): { lemma: string; count: number }[] {
  const letters = bareArabic(root).replace(/\s+/g, '').split('');
  if (letters.length < 2) return [];
  const counts = new Map<string, number>();
  for (const key of Object.keys(idx.byAyah)) {
    for (const w of idx.byAyah[key]) {
      if (!w[1]) continue;
      const bare = bareArabic(w[1]);
      let i = 0;
      for (const ch of bare) { if (ch === letters[i]) i++; if (i === letters.length) break; }
      if (i === letters.length) counts.set(w[1], (counts.get(w[1]) || 0) + 1);
    }
  }
  return [...counts.entries()].map(([lemma, count]) => ({ lemma, count }))
    .sort((a, b) => b.count - a.count).slice(0, limit);
}
