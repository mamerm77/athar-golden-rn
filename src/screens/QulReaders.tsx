import React, { useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import { useApp } from '../store/AppContext';
import { SURAHS } from '../data/surahs';
import {
  BUNDLED_MUSHAFS, RIWAYAHS, BundledMushafId, RiwayahId,
  loadBundledPages, surahStartPages, riwayahSurah, riwayahAyahCount, searchRiwayah,
} from '../services/qul';

// Bundled QUL/DigitalKhatt readers (see src/services/qul.ts + QUL-CREDITS.md):
// - BundledMushaf: page-accurate Madani DK V1 (604pp) / Indo-Pak 15 (610pp),
//   line-by-line in the matching DigitalKhatt OFL font, fully offline.
// - RiwayahReader: real Warsh / Qaloon Unicode ayah text (Madani counting),
//   surah browse + ayah jump + Arabic search. Text only — QUL has no
//   Warsh/Qaloon page layout, and Hafs text is never shown in their place.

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

const inputStyle = (theme: any) => ({
  flex: 1, backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1,
  borderRadius: 12, padding: 10, color: theme.text, minHeight: 44, marginRight: 8,
});

export function BundledMushaf({ id }: { id: BundledMushafId }) {
  const { s, update, theme } = useApp();
  const meta = BUNDLED_MUSHAFS[id];
  const pages = useMemo(() => loadBundledPages(id), [id]);
  const starts = useMemo(() => surahStartPages(id), [id]);
  const clamp = (p: number) => Math.min(meta.pages, Math.max(1, Math.round(p) || 1));
  const [page, setPage] = useState(() => clamp(s.mushafPositions[id] || 1));
  const [jumpOpen, setJumpOpen] = useState(false);
  const [pageInput, setPageInput] = useState('');
  const [surahQuery, setSurahQuery] = useState('');

  const goTo = (p: number) => {
    const target = clamp(p);
    setPage(target);
    update({ mushafPositions: { ...s.mushafPositions, [id]: target } });
  };
  const lines = pages[page - 1] ?? [];
  const jumpSurahs = SURAHS.filter(surah =>
    surah.name.toLowerCase().includes(surahQuery.trim().toLowerCase()) ||
    String(surah.n) === surahQuery.trim());

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
        <Chip theme={theme} label="‹ Next page" onPress={() => goTo(page + 1)} />
        <Chip theme={theme} label="Prev page ›" onPress={() => goTo(page - 1)} />
        <Chip theme={theme} label="Go to…" active={jumpOpen} onPress={() => setJumpOpen(o => !o)} />
        <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12.5, marginLeft: 6 }}>
          {meta.label} · Page {page} / {meta.pages} · bundled offline
        </Text>
      </View>

      {jumpOpen && (
        <View style={{
          backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 16,
          padding: 12, marginVertical: 6, maxHeight: 320,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={pageInput} onChangeText={setPageInput} keyboardType="number-pad"
              placeholder={`Page 1–${meta.pages}`} accessibilityLabel="Go to page number"
              style={inputStyle(theme)}
            />
            <Chip theme={theme} label="Go to page" active onPress={() => {
              const p = parseInt(pageInput, 10);
              if (p >= 1 && p <= meta.pages) { goTo(p); setJumpOpen(false); }
            }} />
          </View>
          <TextInput
            value={surahQuery} onChangeText={setSurahQuery}
            placeholder="Search surah by name or number…" accessibilityLabel="Search surah"
            style={{ ...inputStyle(theme), flex: undefined, marginRight: 0, marginTop: 10 }}
          />
          <ScrollView style={{ maxHeight: 150, marginTop: 6 }} nestedScrollEnabled>
            {jumpSurahs.map(surah => (
              <TouchableOpacity key={surah.n} accessibilityRole="button"
                accessibilityLabel={`Go to surah ${surah.name}, page ${starts[surah.n - 1]}`}
                onPress={() => { goTo(starts[surah.n - 1] || 1); setJumpOpen(false); }}
                style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, paddingHorizontal: 4, minHeight: 44 }}>
                <Text style={{ color: theme.text, fontWeight: '600' }}>{surah.n}. {surah.name}</Text>
                <Text style={{ color: theme.muted }}>page {starts[surah.n - 1]}</Text>
              </TouchableOpacity>
            ))}
            {jumpSurahs.length === 0 && <Text style={{ color: theme.muted, padding: 8 }}>No surahs match.</Text>}
          </ScrollView>
        </View>
      )}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', paddingVertical: 8 }}>
        <View
          accessibilityLabel={`${meta.label} mushaf page ${page}`}
          style={{
            width: '100%', maxWidth: 600, backgroundColor: '#FBF3DC', borderColor: '#C9A227', borderWidth: 1,
            borderRadius: 18, padding: 4,
          }}>
          <View style={{ borderColor: '#C9A227', borderWidth: 2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 }}>
            {lines.map((line, i) => {
              const isHeader = line.startsWith('سُورَةُ');
              return isHeader ? (
                <View key={i} style={{
                  backgroundColor: '#F3E5BC', borderColor: '#C9A227', borderWidth: 1.5,
                  borderRadius: 10, paddingVertical: 5, paddingHorizontal: 10, marginVertical: 3, alignItems: 'center',
                }}>
                  <Text style={{
                    color: '#1E2A24', fontFamily: meta.fontFamily, fontSize: 19,
                    textAlign: 'center', writingDirection: 'rtl',
                  }}>{line}</Text>
                </View>
              ) : (
                <Text key={i}
                  numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}
                  style={{
                    color: '#1E2A24', fontFamily: meta.fontFamily, fontSize: 23, lineHeight: 42,
                    textAlign: 'center', writingDirection: 'rtl',
                  }}>{line}</Text>
              );
            })}
            <View style={{ alignItems: 'center', marginTop: 8 }}>
              <View style={{
                width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: '#C9A227',
                alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3E5BC',
              }}>
                <Text style={{ color: '#1E2A24', fontWeight: '800', fontSize: 13 }}>{page}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      <Text style={{ color: theme.muted, fontSize: 10.5, lineHeight: 14, marginTop: 4 }}>{meta.sourceLabel}</Text>
    </View>
  );
}

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export function RiwayahReader({ id }: { id: RiwayahId }) {
  const { s, update, theme } = useApp();
  const meta = RIWAYAHS[id];
  // mushafPositions[warsh|qaloon] stores the last-read surah for text readers.
  const [surah, setSurah] = useState(() =>
    Math.min(114, Math.max(1, s.mushafPositions[id] || 1)));
  const [highlight, setHighlight] = useState<number | null>(null);
  const [panel, setPanel] = useState<'none' | 'surah' | 'search'>('none');
  const [surahQuery, setSurahQuery] = useState('');
  const [jumpInput, setJumpInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const listRef = useRef<FlatList<any>>(null);

  const ayat = useMemo(() => riwayahSurah(id, surah), [id, surah]);
  const results = useMemo(
    () => (panel === 'search' ? searchRiwayah(id, searchQuery) : []),
    [id, panel, searchQuery]);
  const jumpSurahs = SURAHS.filter(x =>
    x.name.toLowerCase().includes(surahQuery.trim().toLowerCase()) ||
    String(x.n) === surahQuery.trim());

  const openSurah = (n: number, ayah?: number) => {
    const target = Math.min(114, Math.max(1, n));
    setSurah(target);
    setHighlight(ayah ?? null);
    setPanel('none');
    update({ mushafPositions: { ...s.mushafPositions, [id]: target } });
    if (ayah) {
      const idx = riwayahSurah(id, target).findIndex(a => a.ayah === ayah);
      if (idx >= 0) {
        setTimeout(() => listRef.current?.scrollToIndex({ index: idx, animated: false }), 60);
      }
    } else {
      setTimeout(() => listRef.current?.scrollToOffset({ offset: 0, animated: false }), 60);
    }
  };

  const jump = () => {
    const m = jumpInput.trim().match(/^(\d{1,3})\s*[:：]\s*(\d{1,3})$/);
    if (m) { openSurah(Number(m[1]), Number(m[2])); return; }
    const ayah = parseInt(jumpInput, 10);
    if (ayah >= 1 && ayah <= riwayahAyahCount(id, surah)) openSurah(surah, ayah);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
        <Chip theme={theme} label="Surahs" active={panel === 'surah'}
          onPress={() => setPanel(p => (p === 'surah' ? 'none' : 'surah'))} />
        <Chip theme={theme} label="Search text" active={panel === 'search'}
          onPress={() => setPanel(p => (p === 'search' ? 'none' : 'search'))} />
        <Chip theme={theme} label="‹ Next surah" onPress={() => openSurah(surah + 1)} />
        <Chip theme={theme} label="Prev surah ›" onPress={() => openSurah(surah - 1)} />
        <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12.5, marginLeft: 6 }}>
          {meta.label} text · {ayat.length} ayat (Madani counting)
        </Text>
      </View>

      {panel === 'surah' && (
        <View style={{
          backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 16,
          padding: 12, marginVertical: 6, maxHeight: 340,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={jumpInput} onChangeText={setJumpInput}
              placeholder="Jump: ayah, or surah:ayah (e.g. 2:255)" accessibilityLabel="Jump to ayah"
              style={inputStyle(theme)}
            />
            <Chip theme={theme} label="Go" active onPress={jump} />
          </View>
          <TextInput
            value={surahQuery} onChangeText={setSurahQuery}
            placeholder="Search surah by name or number…" accessibilityLabel="Search surah"
            style={{ ...inputStyle(theme), flex: undefined, marginRight: 0, marginTop: 10 }}
          />
          <ScrollView style={{ maxHeight: 170, marginTop: 6 }} nestedScrollEnabled>
            {jumpSurahs.map(x => (
              <TouchableOpacity key={x.n} accessibilityRole="button"
                accessibilityLabel={`Open surah ${x.name}`}
                onPress={() => openSurah(x.n)}
                style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, paddingHorizontal: 4, minHeight: 44 }}>
                <Text style={{ color: theme.text, fontWeight: x.n === surah ? '800' : '600' }}>{x.n}. {x.name}</Text>
                <Text style={{ color: theme.muted }}>{riwayahAyahCount(id, x.n)} ayat</Text>
              </TouchableOpacity>
            ))}
            {jumpSurahs.length === 0 && <Text style={{ color: theme.muted, padding: 8 }}>No surahs match.</Text>}
          </ScrollView>
        </View>
      )}

      {panel === 'search' && (
        <View style={{
          backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 16,
          padding: 12, marginVertical: 6, maxHeight: 340,
        }}>
          <TextInput
            value={searchQuery} onChangeText={setSearchQuery}
            placeholder="ابحث في نص الرواية…" accessibilityLabel={`Search ${meta.label} text`}
            style={{ ...inputStyle(theme), flex: undefined, marginRight: 0, textAlign: 'right' }}
          />
          <ScrollView style={{ maxHeight: 220, marginTop: 6 }} nestedScrollEnabled>
            {results.map(a => (
              <TouchableOpacity key={`${a.surah}:${a.ayah}`} accessibilityRole="button"
                accessibilityLabel={`Open ${SURAHS[a.surah - 1]?.name} ayah ${a.ayah}`}
                onPress={() => openSurah(a.surah, a.ayah)}
                style={{ paddingVertical: 8, paddingHorizontal: 4, minHeight: 44 }}>
                <Text style={{ color: theme.muted, fontSize: 11.5, fontWeight: '700' }}>
                  {SURAHS[a.surah - 1]?.name} {a.surah}:{a.ayah}
                </Text>
                <Text numberOfLines={2} style={{
                  color: theme.text, fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 17,
                  lineHeight: 30, textAlign: 'right', writingDirection: 'rtl',
                }}>{a.text}</Text>
              </TouchableOpacity>
            ))}
            {searchQuery.trim().length >= 2 && results.length === 0 && (
              <Text style={{ color: theme.muted, padding: 8 }}>No ayat match in {meta.label} text.</Text>
            )}
          </ScrollView>
        </View>
      )}

      <View style={{
        backgroundColor: theme.card, borderColor: theme.gold, borderWidth: 1, borderRadius: 16,
        padding: 12, marginVertical: 6, alignItems: 'center',
      }}>
        <Text style={{ color: theme.deep, fontWeight: '800', fontSize: 17 }}>
          {surah}. {SURAHS[surah - 1]?.name}
        </Text>
        {surah !== 9 && (
          <Text style={{
            color: theme.text, fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 21,
            lineHeight: 38, textAlign: 'center', writingDirection: 'rtl',
          }}>{BASMALA}</Text>
        )}
        <Text style={{ color: theme.muted, fontSize: 11.5 }}>
          {meta.label} · Madani ayah counting (basmala unnumbered)
        </Text>
      </View>

      <FlatList
        ref={listRef}
        data={ayat}
        keyExtractor={a => `${a.surah}:${a.ayah}`}
        onScrollToIndexFailed={info =>
          listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false })}
        renderItem={({ item: a }) => (
          <TouchableOpacity
            accessibilityRole="button" accessibilityLabel={`${meta.label} ${a.surah}:${a.ayah}`}
            onPress={() => setHighlight(h => (h === a.ayah ? null : a.ayah))}
            style={{
              paddingVertical: 10, paddingHorizontal: 10, borderRadius: 14, marginVertical: 2,
              backgroundColor: highlight === a.ayah ? theme.surface : 'transparent',
              borderColor: highlight === a.ayah ? theme.gold : 'transparent', borderWidth: 1,
            }}>
            <Text style={{
              color: theme.text, fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 24,
              lineHeight: 46, textAlign: 'right', writingDirection: 'rtl',
            }}>
              {a.text} <Text style={{ color: theme.gold, fontSize: 18 }}>{`﴿${a.ayah}﴾`}</Text>
            </Text>
            <Text style={{ color: theme.muted, fontSize: 11 }}>{a.surah}:{a.ayah} · mushaf page {a.page}</Text>
          </TouchableOpacity>
        )}
      />
      <Text style={{ color: theme.muted, fontSize: 10.5, lineHeight: 14, marginTop: 4 }}>{meta.sourceLabel}</Text>
    </View>
  );
}
