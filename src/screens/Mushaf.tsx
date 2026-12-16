import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, Modal,
  ActivityIndicator, PanResponder, useWindowDimensions,
} from 'react-native';
import { useApp } from '../store/AppContext';
import { SURAHS } from '../data/surahs';
import {
  fetchPage, prefetchPage, getCachedPageSync, pageForSurah, juzForPage,
  tajweedColor, JUZ_START_PAGES, MUSHAF_PAGES, MUSHAF_SOURCE_LABEL,
  MushafPage, MushafVerse,
} from '../services/mushaf';

// Real 604-page Mushaf reader (Hafs, Madani 15-line layout). Pages are
// typeset line-by-line from Quran Foundation word/line data in bundled Noto
// Naskh Arabic inside a gold frame — no page images (King Fahd licence not
// held). Page turning is RTL (next page to the left, swipe right / use Next);
// the scrubber strip runs LTR by page number for quick jumping.
// Warsh / Qaloon / Indo-Pak are honest placeholders: Hafs text is never
// shown under another riwayah's name.

type BgId = 'cream' | 'white' | 'sepia' | 'night';
const BG_ORDER: BgId[] = ['cream', 'white', 'sepia', 'night'];
const PALETTES: Record<BgId, { bg: string; text: string; muted: string; frame: string; band: string; highlight: string }> = {
  cream: { bg: '#FBF3DC', text: '#1E2A24', muted: '#7A6A45', frame: '#C9A227', band: '#F3E5BC', highlight: 'rgba(201,162,39,0.35)' },
  white: { bg: '#FFFFFF', text: '#1E2A24', muted: '#6B7A70', frame: '#C9A227', band: '#F6EFDA', highlight: 'rgba(201,162,39,0.30)' },
  sepia: { bg: '#EFDCB8', text: '#43301C', muted: '#8A6F4D', frame: '#B08A2E', band: '#E4CCA0', highlight: 'rgba(176,138,46,0.35)' },
  night: { bg: '#101613', text: '#EDE6D0', muted: '#9AA79D', frame: '#C9A227', band: '#1B2A22', highlight: 'rgba(201,162,39,0.35)' },
};
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const EDITIONS = [
  { id: 'hafs', label: 'Hafs Madani' },
  { id: 'warsh', label: 'Warsh' },
  { id: 'qaloon', label: 'Qaloon' },
  { id: 'indopak', label: 'Indo-Pak' },
] as const;
type EditionId = (typeof EDITIONS)[number]['id'];

const clampPage = (p: number) => Math.min(MUSHAF_PAGES, Math.max(1, Math.round(p) || 1));

function usePageData(page: number) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{ page: number; data?: MushafPage; error?: string }>({ page });
  useEffect(() => {
    let alive = true;
    fetchPage(page)
      .then(data => { if (alive) setState({ page, data }); })
      .catch(e => { if (alive) setState({ page, error: e?.message || 'Could not load this page.' }); });
    return () => { alive = false; };
  }, [page, retry]);
  const current = state.page === page ? state : { page };
  return { data: current.data, error: current.error, retry: () => setRetry(r => r + 1) };
}

type PageViewProps = {
  page: number;
  width: number;
  fontSize: number;
  palette: (typeof PALETTES)[BgId];
  night: boolean;
  tajweed: boolean;
  selectedKey: string | null;
  bookmarks: string[];
  onSelectVerse: (verse: MushafVerse, page: number) => void;
};

const PageView = React.memo(function PageView(props: PageViewProps) {
  const { page, width, fontSize, palette, night, tajweed, selectedKey, bookmarks, onSelectVerse } = props;
  const { data, error, retry } = usePageData(page);
  const lineHeight = fontSize * 1.95;
  const surahNames = data
    ? [...new Set(data.verses.map(v => v.surah))].map(n => SURAHS[n - 1]?.name).filter(Boolean).join(' · ')
    : '';
  const hasBookmark = !!data && data.verses.some(v => bookmarks.includes(v.key));

  return (
    <View
      accessibilityLabel={`Mushaf page ${page}`}
      style={{
        width, backgroundColor: palette.bg, borderColor: palette.frame, borderWidth: 1,
        borderRadius: 18, padding: 4,
      }}>
      <View style={{ borderColor: palette.frame, borderWidth: 2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, minHeight: 15 * lineHeight + 92 }}>
        {/* Page header strip: juz / surah(s) / hizb + rub' */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '700' }}>
            {data ? `Juz ${data.juz}` : `Juz ${juzForPage(page)}`}
          </Text>
          <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 11, fontWeight: '700', flex: 1, textAlign: 'center', paddingHorizontal: 6 }}>
            {surahNames}
          </Text>
          <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '700' }}>
            {data ? `Hizb ${data.hizb} · Rub' ${data.rub}` : ''}
          </Text>
        </View>

        {!data && !error && (
          <View style={{ alignItems: 'center', paddingVertical: 24 }}>
            <ActivityIndicator color={palette.frame} />
            <Text style={{ color: palette.muted, marginTop: 10 }}>Loading page {page}…</Text>
            {Array.from({ length: 12 }, (_, i) => (
              <View key={i} style={{ height: 10, borderRadius: 5, backgroundColor: palette.band, width: `${92 - (i % 4) * 7}%`, marginTop: lineHeight - 10 }} />
            ))}
          </View>
        )}
        {!!error && (
          <View style={{ alignItems: 'center', paddingVertical: 32 }}>
            <Text style={{ color: palette.text, fontWeight: '800', fontSize: 16 }}>Page {page} could not load</Text>
            <Text style={{ color: palette.muted, textAlign: 'center', marginVertical: 8, lineHeight: 19 }}>
              {error}{'\n'}Check your connection — pages you have read recently stay cached for up to 6 days.
            </Text>
            <TouchableOpacity
              onPress={retry} accessibilityRole="button" accessibilityLabel={`Retry loading page ${page}`}
              style={{ borderColor: palette.frame, borderWidth: 1, borderRadius: 999, paddingHorizontal: 18, minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ color: palette.text, fontWeight: '700' }}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {data && (
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            {data.lines.map(({ line, words }) => {
              const starts = data.surahStarts.filter(st => st.line === line);
              const markers = data.markers.filter(mk => mk.line === line);
              const verseByKey = new Map(data.verses.map(v => [v.key, v]));
              return (
                <View key={line}>
                  {markers.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', marginVertical: 2 }}>
                      {markers.map((mk, i) => (
                        <View key={i} style={{ borderColor: palette.frame, borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 6, backgroundColor: palette.band }}>
                          <Text style={{ color: palette.text, fontSize: 10.5, fontWeight: '800' }}>
                            {mk.kind === 'juz' ? `Juz ${mk.value} begins`
                              : mk.kind === 'hizb' ? `Hizb ${mk.value} begins`
                              : mk.kind === 'rub' ? `Rub' ${mk.value} begins`
                              : `Sajdah · ${mk.verseKey}`}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {starts.map(st => (
                    <View key={st.surah}>
                      <View style={{
                        backgroundColor: palette.band, borderColor: palette.frame, borderWidth: 1.5,
                        borderRadius: 10, paddingVertical: 5, paddingHorizontal: 10, marginVertical: 3, alignItems: 'center',
                      }}>
                        <Text style={{ color: palette.text, fontWeight: '800', fontSize: 14 }}>
                          Surah {SURAHS[st.surah - 1]?.name} · {st.surah}
                        </Text>
                        <Text style={{ color: palette.muted, fontSize: 10.5 }}>
                          {SURAHS[st.surah - 1]?.ayahs} ayahs
                        </Text>
                      </View>
                      {st.bismillah && (
                        <Text style={{
                          color: palette.text, fontFamily: 'NotoNaskhArabic_400Regular',
                          fontSize: fontSize * 0.95, lineHeight, textAlign: 'center', writingDirection: 'rtl',
                        }}>
                          {BASMALA}
                        </Text>
                      )}
                    </View>
                  ))}
                  <Text
                    numberOfLines={tajweed ? undefined : 1}
                    adjustsFontSizeToFit={!tajweed}
                    minimumFontScale={0.7}
                    style={{
                      color: palette.text, fontFamily: 'NotoNaskhArabic_400Regular',
                      fontSize, lineHeight, textAlign: 'center', writingDirection: 'rtl',
                    }}>
                    {words.flatMap((w, wi) => {
                      const verse = verseByKey.get(w.verseKey);
                      const selected = selectedKey === w.verseKey;
                      const bg = selected ? palette.highlight : undefined;
                      const onPress = verse ? () => onSelectVerse(verse, page) : undefined;
                      let node: React.ReactNode;
                      if (w.isEnd) {
                        const label = /^[0-9٠-٩]+$/.test(w.text.trim()) ? `﴿${w.text.trim()}﴾` : w.text;
                        node = (
                          <Text key={`${w.verseKey}-${w.position}`} onPress={onPress}
                            style={{ color: palette.frame, fontSize: fontSize * 0.82, backgroundColor: bg }}>
                            {label}
                          </Text>
                        );
                      } else if (tajweed && w.tajweed.length) {
                        node = (
                          <Text key={`${w.verseKey}-${w.position}`} onPress={onPress} style={{ backgroundColor: bg }}>
                            {w.tajweed.map((seg, si) => (
                              <Text key={si} style={{ color: tajweedColor(seg.rule, night) ?? palette.text }}>{seg.text}</Text>
                            ))}
                          </Text>
                        );
                      } else {
                        node = (
                          <Text key={`${w.verseKey}-${w.position}`} onPress={onPress} style={{ backgroundColor: bg }}>
                            {w.text}
                          </Text>
                        );
                      }
                      return wi === 0 ? [node] : [' ', node];
                    })}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Page footer */}
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <View style={{
            width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: palette.frame,
            alignItems: 'center', justifyContent: 'center', backgroundColor: palette.band,
          }}>
            <Text style={{ color: palette.text, fontWeight: '800', fontSize: 13 }}>{page}</Text>
          </View>
          {hasBookmark && (
            <Text style={{ color: palette.muted, fontSize: 10.5, marginTop: 3 }}>Bookmarked ayah on this page</Text>
          )}
        </View>
      </View>
    </View>
  );
});

function Chip({ label, active, onPress, theme }: { label: string; active?: boolean; onPress: () => void; theme: any }) {
  return (
    <TouchableOpacity
      onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={{
        backgroundColor: active ? theme.primary : 'transparent', borderColor: theme.primary, borderWidth: 1,
        borderRadius: 999, paddingHorizontal: 13, minHeight: 40, justifyContent: 'center', margin: 3,
      }}>
      <Text style={{ color: active ? theme.onPrimary : theme.primary, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Mushaf({ params }: any) {
  const { s, update, theme, go } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const [listWidth, setListWidth] = useState(windowWidth);
  const spread = windowWidth >= 700 && s.mushafMode === 'page';
  const step = spread ? 2 : 1;
  const align = useCallback((p: number) => {
    const c = clampPage(p);
    // In a spread the right-hand page is the odd page (1|2, 3|4, …).
    return spread && c % 2 === 0 ? c - 1 : c;
  }, [spread]);

  const [current, setCurrent] = useState<number>(() => {
    const p = clampPage(params?.page ?? (s.mushafPage || s.mushafPositions.hafs || 1));
    return spread && p % 2 === 0 ? p - 1 : p;
  });
  const [edition, setEdition] = useState<EditionId>('hafs');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [surahQuery, setSurahQuery] = useState('');
  const [pageInput, setPageInput] = useState('');
  const [selected, setSelected] = useState<{ surah: number; ayah: number; key: string; text: string; page: number } | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [scrubTarget, setScrubTarget] = useState<number | null>(null);
  const [range, setRange] = useState(() => {
    const start = Math.max(1, current - 2);
    return { start, end: Math.min(MUSHAF_PAGES, current + 4) };
  });

  // Rotating into a two-page spread: snap to the odd (right-hand) page.
  useEffect(() => {
    if (spread && current % 2 === 0) setCurrent(current - 1);
  }, [spread, current]);

  const sRef = useRef(s);
  sRef.current = s;
  const listRef = useRef<FlatList<any>>(null);
  const stripRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sliderWidthRef = useRef(1);

  const palette = PALETTES[s.mushafBg] ?? PALETTES.cream;
  const pageWidth = spread
    ? Math.floor((listWidth - 36) / 2)
    : Math.min(listWidth - 24, s.mushafMode === 'scroll' ? 640 : 600);
  const fontSize = Math.min(28, Math.max(16, pageWidth / 20)) * (s.mushafTajweed ? 1.25 : 1);

  const persist = useCallback((page: number, verse?: MushafVerse) => {
    const cur = sRef.current;
    update({
      mushafPage: page,
      mushafPositions: { ...cur.mushafPositions, hafs: page },
      readingSync: {
        updatedAt: Date.now(),
        surah: verse?.surah ?? cur.readingSync?.surah ?? 1,
        ayah: verse?.ayah ?? cur.readingSync?.ayah ?? 1,
        page,
      },
    });
  }, [update]);

  // Keep readingSync's surah/ayah honest for the current page and warm the
  // next page(s) so turning feels instant.
  useEffect(() => {
    let alive = true;
    prefetchPage(current + step);
    if (spread) prefetchPage(current + 1);
    fetchPage(current)
      .then(data => {
        if (!alive) return;
        const v = data.verses[0];
        const sync = sRef.current.readingSync;
        if (v && (!sync || sync.page !== current || sync.surah !== v.surah || sync.ayah !== v.ayah)) {
          persist(current, v);
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [current, step, spread, persist]);

  const indexForPage = useCallback(
    (p: number) => (spread ? Math.floor((align(p) - 1) / 2) : clampPage(p) - 1),
    [spread, align],
  );

  const goToPage = useCallback((p: number, scroll = true) => {
    const target = align(p);
    setCurrent(target);
    persist(target);
    if (!scroll) return;
    if (sRef.current.mushafMode === 'scroll') {
      setRange({ start: target, end: Math.min(MUSHAF_PAGES, target + 5) });
      requestAnimationFrame(() => listRef.current?.scrollToOffset({ offset: 0, animated: false }));
    } else {
      listRef.current?.scrollToIndex({ index: indexForPage(target), animated: true });
    }
  }, [align, persist, indexForPage]);

  const goToRef = useRef(goToPage);
  goToRef.current = goToPage;

  const onSelectVerse = useCallback((verse: MushafVerse, page: number) => {
    setSelected(prev =>
      prev?.key === verse.key
        ? null
        : { surah: verse.surah, ayah: verse.ayah, key: verse.key, text: verse.text, page });
  }, []);

  const pageItems = useMemo(
    () => (spread
      ? Array.from({ length: MUSHAF_PAGES / 2 }, (_, i) => i * 2 + 1)
      : Array.from({ length: MUSHAF_PAGES }, (_, i) => i + 1)),
    [spread],
  );
  const scrollItems = useMemo(
    () => Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i),
    [range],
  );

  const currentRef = useRef(current);
  currentRef.current = current;
  const viewability = useRef({
    config: { itemVisiblePercentThreshold: 40 },
    onChanged: ({ viewableItems }: any) => {
      const first = viewableItems?.[0]?.item as number | undefined;
      if (first && first !== currentRef.current) {
        setCurrent(first);
        persist(first);
      }
    },
  });

  const sliderPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: e => setScrubTarget(scrubPage(e.nativeEvent.locationX)),
      onPanResponderMove: e => setScrubTarget(scrubPage(e.nativeEvent.locationX)),
      onPanResponderRelease: e => {
        goToRef.current(scrubPage(e.nativeEvent.locationX));
        setScrubTarget(null);
      },
      onPanResponderTerminate: () => setScrubTarget(null),
    }),
  ).current;
  function scrubPage(x: number) {
    const ratio = Math.min(1, Math.max(0, x / sliderWidthRef.current));
    return clampPage(1 + ratio * (MUSHAF_PAGES - 1));
  }

  // Keep the current thumbnail centred in the strip.
  const stripStart = Math.max(1, Math.min(current - 12, MUSHAF_PAGES - 24));
  const stripPages = Array.from({ length: 25 }, (_, i) => stripStart + i).filter(p => p <= MUSHAF_PAGES);
  useEffect(() => {
    const idx = current - stripStart;
    stripRef.current?.scrollTo({ x: Math.max(0, idx * 50 - listWidth / 2 + 25), animated: true });
  }, [current, stripStart, listWidth]);

  const cycleBg = () => {
    const next = BG_ORDER[(BG_ORDER.indexOf(s.mushafBg) + 1) % BG_ORDER.length];
    update({ mushafBg: next, mushafNight: next === 'night' });
  };
  const toggleNight = () =>
    update(s.mushafNight ? { mushafBg: 'cream', mushafNight: false } : { mushafBg: 'night', mushafNight: true });
  const setMode = (mode: 'page' | 'scroll') => {
    if (mode === s.mushafMode) return;
    if (mode === 'scroll') {
      setRange({ start: Math.max(1, current - 1), end: Math.min(MUSHAF_PAGES, current + 5) });
    }
    update({ mushafMode: mode });
  };

  const jumpSurahs = SURAHS.filter(surah =>
    surah.name.toLowerCase().includes(surahQuery.trim().toLowerCase()) ||
    String(surah.n) === surahQuery.trim());

  const renderPage = (p: number, w: number) => (
    <PageView
      page={p} width={w} fontSize={fontSize} palette={palette}
      night={s.mushafNight} tajweed={s.mushafTajweed}
      selectedKey={selected?.key ?? null} bookmarks={s.bookmarks}
      onSelectVerse={onSelectVerse}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 96 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={() => go('Quran')} accessibilityRole="button" accessibilityLabel="Back to Quran"
          style={{ minHeight: 44, justifyContent: 'center', paddingRight: 12 }}>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>‹ Quran</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: '800', color: theme.deep }}>Mushaf</Text>
        <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12.5 }}>
          Page {current}{spread && current < MUSHAF_PAGES ? `–${current + 1}` : ''} / {MUSHAF_PAGES} · Juz {juzForPage(current)}
        </Text>
      </View>

      {/* Editions — only Hafs Madani is real; others never borrow its text */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
        {EDITIONS.map(ed => (
          <Chip key={ed.id} theme={theme} label={ed.label} active={edition === ed.id} onPress={() => setEdition(ed.id)} />
        ))}
      </View>

      {edition !== 'hafs' ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.deep, textAlign: 'center' }}>
            {EDITIONS.find(e => e.id === edition)?.label} edition not available yet
          </Text>
          <Text style={{ color: theme.muted, textAlign: 'center', lineHeight: 20, marginVertical: 10 }}>
            We do not hold a licensed {EDITIONS.find(e => e.id === edition)?.label} text or page-image
            pack, so this edition stays an honest placeholder — Hafs text is never shown under another
            riwayah's name. Your saved position for this edition is kept for when it lands.
          </Text>
          <Chip theme={theme} label="Read Hafs Madani" active onPress={() => setEdition('hafs')} />
        </View>
      ) : (
        <>
          {/* Controls */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip theme={theme} label="‹ Next page" onPress={() => goToPage(current + step)} />
            <Chip theme={theme} label="Prev page ›" onPress={() => goToPage(current - step)} />
            <Chip theme={theme} label="Go to…" active={jumpOpen} onPress={() => setJumpOpen(o => !o)} />
            <Chip theme={theme} label={s.mushafTajweed ? 'Tajweed on' : 'Tajweed'} active={s.mushafTajweed}
              onPress={() => update({ mushafTajweed: !s.mushafTajweed })} />
            <Chip theme={theme} label={s.mushafMode === 'page' ? 'Scroll mode' : 'Page mode'}
              onPress={() => setMode(s.mushafMode === 'page' ? 'scroll' : 'page')} />
            <Chip theme={theme} label={`Background: ${s.mushafBg}`} onPress={cycleBg} />
            <Chip theme={theme} label={s.mushafNight ? 'Night on' : 'Night'} active={s.mushafNight} onPress={toggleNight} />
          </View>
          {s.readingSync && s.readingSync.page !== current && (
            <Text style={{ color: theme.muted, fontSize: 12, marginLeft: 4 }}>
              Continue reading: page {s.readingSync.page} · {s.readingSync.surah}:{s.readingSync.ayah}
            </Text>
          )}

          {/* Jump panel: surah / juz / page */}
          {jumpOpen && (
            <View style={{
              backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 16,
              padding: 12, marginVertical: 6, maxHeight: 340,
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  value={pageInput} onChangeText={setPageInput} keyboardType="number-pad"
                  placeholder="Page 1–604" accessibilityLabel="Go to page number"
                  style={{
                    flex: 1, backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1,
                    borderRadius: 12, padding: 10, color: theme.text, minHeight: 44, marginRight: 8,
                  }}
                />
                <Chip theme={theme} label="Go to page" active onPress={() => {
                  const p = parseInt(pageInput, 10);
                  if (p >= 1 && p <= MUSHAF_PAGES) { goToPage(p); setJumpOpen(false); }
                }} />
              </View>
              <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12, marginTop: 10, marginBottom: 4 }}>JUZ</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {JUZ_START_PAGES.map((start, i) => (
                  <TouchableOpacity key={i} accessibilityRole="button" accessibilityLabel={`Go to juz ${i + 1}, page ${start}`}
                    onPress={() => { goToPage(start); setJumpOpen(false); }}
                    style={{
                      width: 42, minHeight: 40, borderRadius: 10, borderWidth: 1, margin: 2,
                      borderColor: juzForPage(current) === i + 1 ? theme.gold : theme.border,
                      backgroundColor: juzForPage(current) === i + 1 ? theme.surface : 'transparent',
                      alignItems: 'center', justifyContent: 'center',
                    }}>
                    <Text style={{ color: theme.text, fontWeight: '700' }}>{i + 1}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                value={surahQuery} onChangeText={setSurahQuery}
                placeholder="Search surah by name or number…" accessibilityLabel="Search surah"
                style={{
                  backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 12,
                  padding: 10, color: theme.text, minHeight: 44, marginTop: 10,
                }}
              />
              <ScrollView style={{ maxHeight: 130, marginTop: 6 }} nestedScrollEnabled>
                {jumpSurahs.map(surah => (
                  <TouchableOpacity key={surah.n} accessibilityRole="button"
                    accessibilityLabel={`Go to surah ${surah.name}, page ${pageForSurah(surah.n)}`}
                    onPress={() => { goToPage(pageForSurah(surah.n)); setJumpOpen(false); }}
                    style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, paddingHorizontal: 4, minHeight: 44 }}>
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{surah.n}. {surah.name}</Text>
                    <Text style={{ color: theme.muted }}>page {pageForSurah(surah.n)}</Text>
                  </TouchableOpacity>
                ))}
                {jumpSurahs.length === 0 && <Text style={{ color: theme.muted, padding: 8 }}>No surahs match.</Text>}
              </ScrollView>
            </View>
          )}

          {/* Reader */}
          <View style={{ flex: 1 }} onLayout={e => setListWidth(e.nativeEvent.layout.width)}>
            {s.mushafMode === 'page' ? (
              <FlatList
                key={`page-${spread ? 'spread' : 'single'}-${Math.round(listWidth)}`}
                ref={listRef}
                data={pageItems}
                inverted
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                initialScrollIndex={indexForPage(current)}
                getItemLayout={(_, i) => ({ length: listWidth, offset: listWidth * i, index: i })}
                onScrollToIndexFailed={info =>
                  listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true })}
                onMomentumScrollEnd={e => {
                  const idx = Math.round(e.nativeEvent.contentOffset.x / listWidth);
                  const p = spread ? idx * 2 + 1 : idx + 1;
                  if (p >= 1 && p <= MUSHAF_PAGES && p !== currentRef.current) {
                    setCurrent(p);
                    persist(p);
                  }
                }}
                windowSize={3}
                initialNumToRender={1}
                maxToRenderPerBatch={2}
                keyExtractor={p => String(p)}
                renderItem={({ item: p }) => (
                  <View style={{ width: listWidth, flex: 1 }}>
                    <ScrollView contentContainerStyle={{ alignItems: 'center', paddingVertical: 8 }} nestedScrollEnabled>
                      {spread ? (
                        <View style={{ flexDirection: 'row-reverse' }}>
                          {renderPage(p, pageWidth)}
                          <View style={{ width: 12 }} />
                          {p + 1 <= MUSHAF_PAGES ? renderPage(p + 1, pageWidth) : <View style={{ width: pageWidth }} />}
                        </View>
                      ) : renderPage(p, pageWidth)}
                    </ScrollView>
                  </View>
                )}
              />
            ) : (
              <FlatList
                key="scroll"
                ref={listRef}
                data={scrollItems}
                showsVerticalScrollIndicator={false}
                maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
                onViewableItemsChanged={viewability.current.onChanged}
                viewabilityConfig={viewability.current.config}
                onEndReachedThreshold={0.6}
                onEndReached={() =>
                  setRange(r => (r.end >= MUSHAF_PAGES ? r : { ...r, end: Math.min(MUSHAF_PAGES, r.end + 6) }))}
                windowSize={5}
                initialNumToRender={3}
                maxToRenderPerBatch={3}
                keyExtractor={p => String(p)}
                ListHeaderComponent={range.start > 1 ? (
                  <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                    <Chip theme={theme} label={`Load earlier pages (from ${Math.max(1, range.start - 6)})`}
                      onPress={() => setRange(r => ({ ...r, start: Math.max(1, r.start - 6) }))} />
                  </View>
                
                ) : undefined}
                ListFooterComponent={range.end < MUSHAF_PAGES ? (
                  <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                    <Chip theme={theme} label="Load more pages"
                      onPress={() => setRange(r => ({ ...r, end: Math.min(MUSHAF_PAGES, r.end + 6) }))} />
                  </View>
                ) : (
                  <Text style={{ color: theme.muted, textAlign: 'center', paddingVertical: 12 }}>
                    End of the mushaf — page {MUSHAF_PAGES}.
                  </Text>
                )}
                renderItem={({ item: p }) => (
                  <View style={{ alignItems: 'center', paddingVertical: 8 }}>{renderPage(p, pageWidth)}</View>
                )}
              />
            )}
          </View>

          {/* Selected ayah action bar */}
          {selected && (
            <View style={{
              flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
              backgroundColor: theme.card, borderColor: theme.gold, borderWidth: 1,
              borderRadius: 16, padding: 8, marginTop: 6,
            }}>
              <Text style={{ color: theme.deep, fontWeight: '800', marginHorizontal: 6 }}>
                {SURAHS[selected.surah - 1]?.name} {selected.key}
              </Text>
              <Chip theme={theme}
                label={s.bookmarks.includes(selected.key) ? 'Bookmarked' : 'Bookmark'}
                active={s.bookmarks.includes(selected.key)}
                onPress={() => update({
                  bookmarks: s.bookmarks.includes(selected.key)
                    ? s.bookmarks.filter(b => b !== selected.key)
                    : [...s.bookmarks, selected.key],
                })} />
              <Chip theme={theme} label={s.notes[selected.key] ? 'Edit note' : 'Add note'}
                onPress={() => { setNoteDraft(s.notes[selected.key] || ''); setNoteOpen(true); }} />
              <Chip theme={theme} label="Details"
                onPress={() => go('AyahDetail', { surah: selected.surah, ayah: selected.ayah, ar: selected.text })} />
              <Chip theme={theme} label="Close" onPress={() => setSelected(null)} />
              {!!s.notes[selected.key] && (
                <Text style={{ color: theme.muted, fontSize: 12.5, width: '100%', marginHorizontal: 6, marginTop: 2 }}>
                  Note: {s.notes[selected.key]}
                </Text>
              )}
            </View>
          )}

          {/* Scrubber: drag slider with page tooltip + thumbnail strip */}
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: theme.muted, fontSize: 11.5, fontWeight: '700', textAlign: 'center' }}>
              {scrubTarget ? `Page ${scrubTarget} · Juz ${juzForPage(scrubTarget)}` : `Page ${current} of ${MUSHAF_PAGES} — drag or tap a thumbnail to jump`}
            </Text>
            <View
              {...sliderPan.panHandlers}
              accessibilityRole="adjustable" accessibilityLabel="Scrub to page"
              onLayout={e => { sliderWidthRef.current = e.nativeEvent.layout.width; }}
              style={{ height: 30, justifyContent: 'center', marginHorizontal: 4 }}>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.border }}>
                <View style={{
                  height: 6, borderRadius: 3, backgroundColor: theme.gold,
                  width: `${(((scrubTarget ?? current) - 1) / (MUSHAF_PAGES - 1)) * 100}%`,
                }} />
              </View>
            </View>
            <ScrollView ref={stripRef} horizontal showsHorizontalScrollIndicator={false}>
              {stripPages.map(p => {
                const cached = getCachedPageSync(p);
                const bars = cached
                  ? cached.lines.slice(0, 15).map(l => Math.min(100, 30 + l.words.length * 8))
                  : Array.from({ length: 15 }, (_, i) => 62 + ((p * 7 + i * 13) % 34));
                return (
                  <TouchableOpacity key={p} onPress={() => goToPage(p)}
                    accessibilityRole="button" accessibilityLabel={`Go to page ${p}`}
                    style={{ width: 50, alignItems: 'center', paddingVertical: 2 }}>
                    <View style={{
                      width: 40, height: 56, borderRadius: 5, padding: 4, justifyContent: 'space-between',
                      backgroundColor: palette.bg, borderWidth: p === current ? 2 : 1,
                      borderColor: p === current ? theme.gold : theme.border,
                    }}>
                      {bars.map((w, i) => (
                        <View key={i} style={{ height: 2, borderRadius: 1, width: `${w}%`, backgroundColor: palette.muted, alignSelf: 'flex-end' }} />
                      ))}
                    </View>
                    <Text style={{ color: p === current ? theme.deep : theme.muted, fontSize: 10.5, fontWeight: p === current ? '800' : '600', marginTop: 2 }}>
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <Text style={{ color: theme.muted, fontSize: 10.5, lineHeight: 14, marginTop: 4 }}>
            {MUSHAF_SOURCE_LABEL} Tap a word to select its ayah.
          </Text>
        </>
      )}

      {/* Note editor */}
      <Modal visible={noteOpen} transparent animationType="slide" onRequestClose={() => setNoteOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' }}>
          <View style={{ backgroundColor: theme.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 32 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: theme.deep }}>
              Note · {selected ? `${SURAHS[selected.surah - 1]?.name} ${selected.key}` : ''}
            </Text>
            <TextInput
              value={noteDraft} onChangeText={setNoteDraft} multiline autoFocus
              placeholder="Write a note on this ayah…" accessibilityLabel="Ayah note"
              style={{
                backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 14,
                padding: 12, color: theme.text, minHeight: 110, textAlignVertical: 'top', marginVertical: 12,
              }}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <Chip theme={theme} label="Save note" active onPress={() => {
                if (!selected) return;
                const notes = { ...s.notes };
                if (noteDraft.trim()) notes[selected.key] = noteDraft.trim();
                else delete notes[selected.key];
                update({ notes });
                setNoteOpen(false);
              }} />
              <Chip theme={theme} label="Cancel" onPress={() => setNoteOpen(false)} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
