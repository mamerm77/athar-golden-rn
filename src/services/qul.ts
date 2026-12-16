// QUL / DigitalKhatt bundled Mushaf + riwayah text packs.
//
// Provenance & licences (full ledger: QUL-CREDITS.md in repo root):
// - Layouts: Quranic Universal Library (QUL, qul.tarteel.ai, Tarteel) —
//   a QUL maintainer has stated all layouts are free for personal and
//   commercial use, bundling/offline included, attribution optional.
//   QUL's per-resource licence tabs still say "not yet confirmed", so
//   these editions stay Partial in the registry until Tayiba holds a
//   confirmation addressed to it. We credit QUL in-app regardless.
// - Page text/line breaks: DigitalKhatt (digitalkhatt-js, MIT) — the
//   upstream source of QUL's Digital Khatt script/layout resources.
//   QUL's own file downloads require a QUL account sign-in, so the
//   identical DigitalKhatt text was taken from its MIT repository
//   (commit 6bc2c40, 2026-12-15) instead of the QUL download button.
// - Fonts: DigitalKhatt Old Madina + DigitalKhatt IndoPak, downloaded
//   from QUL's public CDN (static-cdn.tarteel.ai/qul/fonts/dk/),
//   SIL OFL 1.1 (assets/fonts/OFL-DigitalKhatt.txt). No KFGQPC page
//   fonts (QPC V1/V2/V4 glyph fonts) are bundled anywhere.
// - Warsh/Qaloon ayah text: QPC Warsh/Qaloun Unicode scripts. QUL lists
//   Warsh (licence tab: not yet confirmed) but its Qaloon script is not
//   in the published catalogue (resource page 404, checked 2026-12-16),
//   and QUL downloads are sign-in gated; the text was therefore taken
//   from the fonts.quran.ws mirror of the same QPC scripts, whose
//   bundles name their source as quranpedia.mushaf#4 (Warsh) and
//   quranpedia.mushaf#7 (Qaloun), Madani ayah counting. Ledger note in
//   QUL-CREDITS.md; replace with QUL downloads once Amer's QUL account /
//   qul-bundle files are available and diffed.
// Arabic editions are bundled by default (Amer's design); translation
// books remain download-on-request in the Mushaf Library — unchanged.
//
// Data is lazy-required so the ~5.7 MB of JSON is only parsed when a
// bundled edition is first opened, not at app start.

export type BundledMushafId = 'madani-dk' | 'indopak';
export type RiwayahId = 'warsh' | 'qaloon';

export const QUL_CREDIT =
  'Layout/script data via Quranic Universal Library (QUL, qul.tarteel.ai) by Tarteel; ' +
  'DigitalKhatt text (MIT) and fonts (SIL OFL 1.1). No KFGQPC page fonts bundled.';

export const BUNDLED_MUSHAFS: Record<
  BundledMushafId,
  { label: string; pages: number; linesPerPage: number; fontFamily: string; sourceLabel: string }
> = {
  'madani-dk': {
    label: 'Madani DK V1',
    pages: 604,
    linesPerPage: 15,
    fontFamily: 'DigitalKhattOldMadina',
    sourceLabel:
      'Hafs · Madani 15-line page layout (1405H/V1 line breaks), bundled offline. ' +
      'DigitalKhatt Old Madina font (OFL). ' + QUL_CREDIT,
  },
  indopak: {
    label: 'Indo-Pak 15',
    pages: 610,
    linesPerPage: 15,
    fontFamily: 'DigitalKhattIndoPak',
    sourceLabel:
      'Hafs · Indo-Pak 15-line page layout (610 pages, Qudratullah-style pagination), bundled offline. ' +
      'DigitalKhatt IndoPak font (OFL). ' + QUL_CREDIT,
  },
};

export const RIWAYAHS: Record<
  RiwayahId,
  { label: string; total: number; sourceLabel: string }
> = {
  warsh: {
    label: 'Warsh',
    total: 6213,
    sourceLabel:
      'Warsh ʿan Nāfiʿ · real Unicode ayah text bundled offline (6,213 ayat, Madani counting — ' +
      'ayah numbers differ from Hafs). Text reader only: no page-accurate Warsh layout in QUL. ' +
      'QPC Warsh script via QUL (licence not yet confirmed — see QUL-CREDITS.md).',
  },
  qaloon: {
    label: 'Qaloon',
    total: 6214,
    sourceLabel:
      'Qālūn ʿan Nāfiʿ · real Unicode ayah text bundled offline (6,214 ayat, Madani counting — ' +
      'ayah numbers differ from Hafs). Text reader only: no page-accurate Qaloon layout in QUL. ' +
      'QPC Qaloun script (QUL resource unpublished at check date — see QUL-CREDITS.md).',
  },
};

/** Pages of line strings; a line starting with سُورَةُ is a surah header. */
export type BundledPages = string[][];

const pageCache: Partial<Record<BundledMushafId, BundledPages>> = {};
export function loadBundledPages(id: BundledMushafId): BundledPages {
  if (!pageCache[id]) {
    pageCache[id] =
      id === 'madani-dk'
        ? (require('../data/qul/madina-dk-v1.json') as BundledPages)
        : (require('../data/qul/indopak-dk-15.json') as BundledPages);
  }
  return pageCache[id]!;
}

/** Page (1-based) where each surah header falls, derived from the data. */
const surahPageCache: Partial<Record<BundledMushafId, number[]>> = {};
export function surahStartPages(id: BundledMushafId): number[] {
  if (!surahPageCache[id]) {
    const starts: number[] = [];
    loadBundledPages(id).forEach((lines, i) => {
      lines.forEach(line => {
        if (line.startsWith('سُورَةُ')) starts.push(i + 1);
      });
    });
    surahPageCache[id] = starts; // 114 entries, surah order
  }
  return surahPageCache[id]!;
}

export type RiwayahAyah = { surah: number; ayah: number; page: number; text: string };
type RiwayahPack = {
  riwaya: string;
  counts: string;
  source: string;
  total: number;
  ayat: [number, number, number, string][];
};

const riwayahCache: Partial<Record<RiwayahId, RiwayahAyah[]>> = {};
export function loadRiwayah(id: RiwayahId): RiwayahAyah[] {
  if (!riwayahCache[id]) {
    const pack = (id === 'warsh'
      ? require('../data/qul/warsh.json')
      : require('../data/qul/qaloon.json')) as RiwayahPack;
    riwayahCache[id] = pack.ayat.map(([surah, ayah, page, text]) => ({ surah, ayah, page, text }));
  }
  return riwayahCache[id]!;
}

export function riwayahSurah(id: RiwayahId, surah: number): RiwayahAyah[] {
  return loadRiwayah(id).filter(a => a.surah === surah);
}

export function riwayahAyahCount(id: RiwayahId, surah: number): number {
  return riwayahSurah(id, surah).length;
}

/** Strip vowel marks / tatweel / joiners so Arabic search matches plain input. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ٰٟۖ-ۭـ͏]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export function searchRiwayah(id: RiwayahId, query: string, limit = 40): RiwayahAyah[] {
  const q = normalizeArabic(query);
  if (q.length < 2) return [];
  const out: RiwayahAyah[] = [];
  for (const a of loadRiwayah(id)) {
    if (normalizeArabic(a.text).includes(q)) {
      out.push(a);
      if (out.length >= limit) break;
    }
  }
  return out;
}
