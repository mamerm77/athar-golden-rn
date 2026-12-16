import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Share } from 'react-native';
import { playAudioUri, SoundHandle } from '../services/audio';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row } from '../components/ui';
import { SURAHS } from '../data/surahs';
import { fetchSurah, Ayah } from '../services/api';
import { packAyahText } from '../services/qulCatalogue';
import { useApp } from '../store/AppContext';
import { t } from '../i18n';

export function Quran() {
  const { go, theme, s } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'All' | 'Bookmarked' | 'Memorised'>('All');
  const bookmarkedSurahs = new Set(s.bookmarks.map(b => Number(b.split(':')[0])));
  const memorisedSurahs = new Set(
    Object.entries(s.marks).filter(([, v]) => v === 'known').map(([k]) => Number(k.split(':')[0])),
  );
  const list = SURAHS.filter(surah => {
    const matchesQ = surah.name.toLowerCase().includes(q.toLowerCase()) || String(surah.n) === q.trim();
    const matchesF =
      filter === 'All' ||
      (filter === 'Bookmarked' && bookmarkedSurahs.has(surah.n)) ||
      (filter === 'Memorised' && memorisedSurahs.has(surah.n));
    return matchesQ && matchesF;
  });
  return (
    <Screen title={t(s.language, 'Quran')} sub="114 surahs · search by name or number">
      <Card>
        <H>{t(s.language, 'continueLabel')}</H>
        <P>{s.lastRead}</P>
        <Btn label={t(s.language, 'continueReading')} onPress={() => go('Reader', { surah: s.lastReadSurah, ayah: s.lastReadAyah })} />
        <Btn ghost
          label={`Continue Mushaf · page ${s.mushafPage || s.mushafPositions.hafs || 1} of 604`}
          onPress={() => go('Mushaf')} />
      </Card>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t(s.language, 'searchSurahPlaceholder')}
        accessibilityLabel="Search surah"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 14, padding: 14, color: theme.text, minHeight: 52 }}
      />
      <Row>
        {(['All', 'Bookmarked', 'Memorised'] as const).map(f => (
          <Btn key={f} ghost={filter !== f} label={f} onPress={() => setFilter(f)} />
        ))}
      </Row>
      <Row>
        <Btn ghost label={t(s.language, 'booksLibrary')} onPress={() => go('Books')} />
        <Btn ghost label="QUL Catalogue" onPress={() => go('QulCatalogue')} />
        <Btn ghost label={t(s.language, 'audioReciters')} onPress={() => go('Audio')} />
        <Btn ghost label={t(s.language, 'mushafEditions')} onPress={() => go('Mushaf')} />
        <Btn ghost label={t(s.language, 'ayahDeck')} onPress={() => go('Deck')} />
        <Btn ghost label={t(s.language, 'searchTopics')} onPress={() => go('Search')} />
        <Btn ghost label={t(s.language, 'hadithCollections')} onPress={() => go('Hadith')} />
      </Row>
      {list.length === 0 && <Muted>No surahs match. Bookmarks and hifz marks appear here once saved.</Muted>}
      {list.map(surah => (
        <TouchableOpacity key={surah.n} onPress={() => go('Reader', { surah: surah.n })} accessibilityRole="button" accessibilityLabel={`Open ${surah.name}`}>
          <Card>
            <Row>
              <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: theme.gold, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontWeight: '800', color: theme.deep }}>{surah.n}</Text>
              </View>
              <Text style={{ fontWeight: '800', marginLeft: 10, fontSize: 17, color: theme.text }}>{surah.name}</Text>
            </Row>
            <Muted>{surah.ayahs} ayahs · Juz {surah.juz} · Mushaf page {surah.page}</Muted>
          </Card>
        </TouchableOpacity>
      ))}
    </Screen>
  );
}

// Continuous full-Quran reading is the default (Amer, 2026-12-16): opening
// any surah, scrolling near the bottom appends the next surah — with an
// inline header band (number + name, metadata only) — through to 114, with
// no surah-by-surah stop. Ayah text comes only from fetchSurah as before
// (the API's first-ayah text already carries the basmala where it applies;
// nothing is typed here, and surah 9 gets none, exactly as the data gives).
// Single-surah view remains as the persisted "Continuous Quran" toggle
// (AppContext continuousReader, default true).
// Every loaded ayah carries its own surah number (RAyah.surah); all keys —
// bookmarks, marks/hifz, notes, playlist, details, lastRead, peek/hide,
// playing highlight — use the ayah's real surah:ayah, never the entry surah.
type RAyah = Ayah & { surah: number };

export function Reader({ params }: any) {
  const n: number = params?.surah || 1;
  const { s, update, theme, go } = useApp();
  const continuous = s.continuousReader !== false;
  const [ayahs, setAyahs] = useState<RAyah[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hide, setHide] = useState(false);
  const [peek, setPeek] = useState<string[]>([]);
  const [noteKey, setNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [playing, setPlaying] = useState<string | null>(null); // 'surah:ayah'
  const [focusIdx, setFocusIdx] = useState(0);
  const [showTools, setShowTools] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [nextError, setNextError] = useState(false);
  const soundRef = useRef<SoundHandle | null>(null);
  const ayahsRef = useRef<RAyah[]>([]);
  ayahsRef.current = ayahs;
  const loadedRef = useRef<number[]>([]); // surahs loaded, in order, deduped
  const loadingNextRef = useRef(false);
  const continuousRef = useRef(continuous);
  continuousRef.current = continuous;
  const repeatRef = useRef(s.repeatAyah);
  repeatRef.current = s.repeatAyah;
  // Bumped on entry-surah/edition change so a slow append from a previous
  // entry can never land in the new list.
  const sessionRef = useRef(0);

  // One surah, tagged with its own number; downloaded QUL translation pack
  // override applied per ayah with that surah's number (appended surahs too).
  const loadSurah = async (surah: number): Promise<RAyah[]> => {
    let a = await fetchSurah(surah, s.translationEdition, s.reciterEdition);
    if (s.qulTranslation && s.qulPacks?.[s.qulTranslation]) {
      const meta = s.qulPacks[s.qulTranslation];
      a = await Promise.all(a.map(async x => {
        const t = await packAyahText(s.qulTranslation, meta, surah, x.n).catch(() => null);
        return t ? { ...x, en: t } : x;
      }));
    }
    return a.map(x => ({ ...x, surah }));
  };

  useEffect(() => {
    let alive = true;
    const session = ++sessionRef.current;
    setState('loading');
    setAyahs([]); ayahsRef.current = [];
    loadedRef.current = [];
    setLoadingNext(false); loadingNextRef.current = false;
    setNextError(false); setPlaying(null); setFocusIdx(0); setPeek([]);
    loadSurah(n)
      .then(a => {
        if (!alive || sessionRef.current !== session) return;
        loadedRef.current = [n];
        ayahsRef.current = a;
        setAyahs(a); setState('ready');
        // Resume at the requested ayah (Continue Reading passes lastReadAyah).
        // Honoured in Focus mode; ayah-cards/flowing open at the surah top.
        const at = params?.ayah ? a.findIndex(x => x.n === params.ayah) : -1;
        if (at > 0) setFocusIdx(at);
      })
      .catch(() => { if (alive && sessionRef.current === session) setState('error'); });
    return () => {
      alive = false;
      soundRef.current?.unload().catch(() => {});
      soundRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, s.translationEdition, s.reciterEdition]);

  // Append the next surah after the last loaded one. Guarded against
  // duplicate/concurrent loads; resolves true only if the list grew.
  const appendNext = async (): Promise<boolean> => {
    if (!continuousRef.current || loadingNextRef.current) return false;
    const loaded = loadedRef.current;
    const last = loaded.length ? loaded[loaded.length - 1] : n;
    if (last >= 114 || loaded.includes(last + 1)) return false;
    const session = sessionRef.current;
    loadingNextRef.current = true;
    setLoadingNext(true); setNextError(false);
    try {
      const a = await loadSurah(last + 1);
      if (sessionRef.current !== session || !continuousRef.current) return false;
      if (loadedRef.current.includes(last + 1)) return false;
      loadedRef.current = [...loadedRef.current, last + 1];
      const next = [...ayahsRef.current, ...a];
      ayahsRef.current = next;
      setAyahs(next);
      return true;
    } catch {
      if (sessionRef.current === session) setNextError(true);
      return false;
    } finally {
      loadingNextRef.current = false;
      setLoadingNext(false);
    }
  };

  const onScroll = (e: any) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 900) appendNext();
  };

  const repeatsRef = useRef(0);
  const playFrom = async (index: number, isRepeat = false): Promise<void> => {
    const list = ayahsRef.current;
    if (index >= list.length) {
      // End of the loaded window. Loop-passage loops the surah just played
      // (its first loaded ayah) — the pre-continuous behaviour, preserved.
      // Otherwise continuous mode loads the next surah and crosses into it;
      // playback stops only at the end of 114 (or single-surah end).
      const lastAyah = list[list.length - 1];
      if (repeatRef.current === 0 && lastAyah) {
        const start = list.findIndex(x => x.surah === lastAyah.surah);
        if (start >= 0 && start < index) return playFrom(start);
      }
      if (continuousRef.current && (await appendNext())) return playFrom(index);
      setPlaying(null); return;
    }
    if (!isRepeat) repeatsRef.current = 0;
    const a = list[index];
    try {
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(a.audio, () => {
        if (repeatRef.current > 1 && repeatsRef.current < repeatRef.current - 1) {
          repeatsRef.current += 1;
          playFrom(index, true);
        } else if (
          repeatRef.current === 0 &&
          a.n >= SURAHS[a.surah - 1].ayahs // last ayah of its surah: loop that surah
        ) {
          const start = ayahsRef.current.findIndex(x => x.surah === a.surah);
          playFrom(start >= 0 ? start : index + 1);
        } else playFrom(index + 1);
      });
      setPlaying(`${a.surah}:${a.n}`);
      update({ lastRead: `${SURAHS[a.surah - 1].name} ${a.surah}:${a.n}`, lastReadSurah: a.surah, lastReadAyah: a.n });
    } catch {
      setPlaying(null);
    }
  };
  const stop = async () => {
    await soundRef.current?.stop().catch(() => {});
    setPlaying(null);
  };
  const mark = (key: string) => {
    const cur = s.marks[key];
    const next = cur === 'known' ? 'needs' : cur === 'needs' ? '' : 'known';
    update({ marks: { ...s.marks, [key]: next } });
  };
  const toggleContinuous = (on: boolean) => {
    update({ continuousReader: on });
    if (!on) {
      // Back to single-surah: drop appended surahs, keep the entry surah.
      stop();
      const kept = ayahsRef.current.filter(a => a.surah === n);
      ayahsRef.current = kept;
      loadedRef.current = kept.length ? [n] : [];
      setAyahs(kept);
      setFocusIdx(i => Math.min(i, Math.max(0, kept.length - 1)));
      setNextError(false);
    }
  };
  const focusNext = async () => {
    if (focusIdx + 1 < ayahsRef.current.length) { setFocusIdx(focusIdx + 1); return; }
    if (await appendNext()) setFocusIdx(focusIdx + 1);
  };

  const lastLoaded = loadedRef.current.length ? loadedRef.current[loadedRef.current.length - 1] : n;
  const headerBand = (surah: number) => (
    <View key={`h-${surah}`} style={{
      backgroundColor: theme.deep, borderColor: theme.gold, borderWidth: 1, borderRadius: 16,
      paddingVertical: 12, paddingHorizontal: 16, marginVertical: 10, alignItems: 'center',
    }}>
      <Text style={{ color: theme.gold, fontWeight: '800', fontSize: 17 }}>
        {surah}. {SURAHS[surah - 1].name}
      </Text>
      <Text style={{ color: theme.gold, fontSize: 12.5, marginTop: 2 }}>
        {SURAHS[surah - 1].ayahs} ayahs · Juz {SURAHS[surah - 1].juz} · Mushaf page {SURAHS[surah - 1].page}
      </Text>
    </View>
  );

  return (
    <Screen title={SURAHS[n - 1].name} onScroll={onScroll} scrollEventThrottle={200}
      sub={`Uthmani text · ${s.qulTranslation && s.qulPacks?.[s.qulTranslation] ? `${s.qulPacks[s.qulTranslation].title} (downloaded QUL pack, offline)` : s.translationName} · ${s.reciterName} (credited — see QUL Catalogue/Books for licence notes)`}>
      <Row>
        <Btn label={playing ? 'Stop audio' : continuous ? 'Play from here' : 'Play surah'} onPress={() => (playing ? stop() : playFrom(0))} />
        <Btn ghost label={hide ? 'Show verses' : 'Hide verses (hifz)'} onPress={() => setHide(!hide)} />
        <Btn ghost label="A−" onPress={() => update({ readerFontSize: Math.max(20, s.readerFontSize - 2) })} />
        <Btn ghost label="A+" onPress={() => update({ readerFontSize: Math.min(42, s.readerFontSize + 2) })} />
      </Row>
      <Row>
        <Muted>Continuous Quran:</Muted>
        <Btn ghost={!continuous} label="On — full Quran" onPress={() => toggleContinuous(true)} />
        <Btn ghost={continuous} label="Off — this surah only" onPress={() => toggleContinuous(false)} />
      </Row>
      {continuous && n > 1 && (
        <Row>
          <Btn ghost label={`‹ Open previous surah (${n - 1}. ${SURAHS[n - 2].name})`}
            onPress={() => go('Reader', { surah: n - 1 })} />
        </Row>
      )}
      <Row>
        <Muted>Repeat:</Muted>
        {[1, 3, 5].map(r => (
          <Btn key={r} ghost={s.repeatAyah !== r} label={r === 1 ? 'Once' : `Ayah ×${r}`}
            onPress={() => update({ repeatAyah: r })} />
        ))}
        <Btn ghost={s.repeatAyah !== 0} label="Loop passage" onPress={() => update({ repeatAyah: 0 })} />
      </Row>
      <Row>
        {([['ayah', 'Ayah cards'], ['flowing', 'Flowing'], ['focus', 'Focus one']] as const).map(([m, label]) => (
          <Btn key={m} ghost={s.readerMode !== m} label={label} onPress={() => update({ readerMode: m })} />
        ))}
        <Btn ghost label={s.showTranslation ? 'Hide translation' : 'Show translation'} onPress={() => update({ showTranslation: !s.showTranslation })} />
        <Btn ghost label="Customise toolbar" onPress={() => setShowTools(!showTools)} />
      </Row>
      {showTools && (
        <Card>
          <H>Reader toolbar — choose ayah actions</H>
          <Row>
            {([['play', 'Play ayah'], ['bookmark', 'Bookmark'], ['details', 'Details'], ['note', 'Note'], ['playlist', 'Playlist']] as const).map(([k, label]) => {
              const on = (s.readerToolbar || []).includes(k);
              return <Btn key={k} ghost={!on} label={`${on ? '✓ ' : ''}${label}`} onPress={() => update({ readerToolbar: on ? s.readerToolbar.filter(x => x !== k) : [...(s.readerToolbar || []), k] })} />;
            })}
          </Row>
          <Row>
            <Muted>Line height:</Muted>
            {[1.8, 2.1, 2.5].map(v => <Btn key={v} ghost={s.readerLineHeight !== v} label={String(v)} onPress={() => update({ readerLineHeight: v })} />)}
          </Row>
          <Muted>Saved on this device. Visual look: {s.visualMode} (Visual Quran) — applied below.</Muted>
        </Card>
      )}
      {state === 'loading' && <P>Loading surah…</P>}
      {state === 'error' && (
        <Card>
          <H>Could not load this surah</H>
          <P>Check your connection and try again. Offline Quran packs are on the roadmap (see PARITY.md).</P>
        </Card>
      )}
      {s.readerMode === 'flowing' && ayahs.length > 0 &&
        [...new Set(ayahs.map(a => a.surah))].map(surah => (
          <React.Fragment key={`f-${surah}`}>
            {continuous && headerBand(surah)}
            <ScriptureCard style={s.visualMode === 'night' ? { backgroundColor: '#101820' } : undefined}>
              <Ar size={s.readerFontSize + (s.visualMode === 'large' ? 6 : 0)} lh={s.readerLineHeight}
                style={s.visualMode === 'night' ? { color: '#F3E9CF' } : undefined}>
                {ayahs.filter(a => a.surah === surah)
                  .map(a => `${hide && !peek.includes(`${a.surah}:${a.n}`) ? '••••••' : a.ar} ﴿${a.n}﴾`).join(' ')}
              </Ar>
              <Muted>Flowing mode — continuous text with ayah markers. Tap Ayah cards for per-ayah actions, notes and hifz marks.</Muted>
            </ScriptureCard>
          </React.Fragment>
        ))}
      {(s.readerMode === 'focus'
        ? ayahs.slice(focusIdx, focusIdx + 1).map(a => ({ a, i: focusIdx }))
        : s.readerMode === 'flowing' ? [] : ayahs.map((a, i) => ({ a, i }))
      ).map(({ a, i }) => {
        const key = `${a.surah}:${a.n}`;
        const m = s.marks[key];
        const isPlaying = playing === key;
        return (
          <React.Fragment key={key}>
            {continuous && a.n === 1 && headerBand(a.surah)}
            <ScriptureCard style={[isPlaying ? { borderWidth: 2 } : undefined, s.visualMode === 'night' ? { backgroundColor: '#101820' } : undefined]}>
              <TouchableOpacity onPress={() => hide ? setPeek(peek.includes(key) ? peek.filter(k => k !== key) : [...peek, key]) : mark(key)}
                accessibilityRole="button" accessibilityLabel={hide ? `Ayah ${key} hidden. Tap to ${peek.includes(key) ? 'hide again' : 'peek'}` : `Ayah ${key}. Tap to mark hifz`}>
                <Ar size={s.readerFontSize + (s.visualMode === 'large' ? 6 : 0)} lh={s.readerLineHeight} style={s.visualMode === 'night' ? { color: '#F3E9CF' } : undefined}>
                  {hide && !peek.includes(key) ? '••••••••••' : a.ar} <Text style={{ color: theme.accent, fontSize: 18 }}>﴿{a.n}﴾</Text>
                </Ar>
              </TouchableOpacity>
              {hide && <Muted>{peek.includes(key) ? 'Peeking — tap Arabic to hide again.' : 'Hidden for hifz — tap Arabic to peek at this ayah only.'}</Muted>}
              {s.showTranslation && s.visualMode !== 'minimal' && <P>{a.en}</P>}
              <Muted>
                {SURAHS[a.surah - 1].name} {key} · {m === 'known' ? 'Known · ' : m === 'needs' ? 'Needs work · ' : 'Tap Arabic to mark hifz · '}
                Tafsir: {s.tafsirName} (Details)
              </Muted>
              <Row>
                {(s.readerToolbar || []).includes('play') && <Btn ghost label={isPlaying ? 'Playing…' : 'Play ayah'} onPress={() => playFrom(i)} />}
                {(s.readerToolbar || []).includes('bookmark') && <Btn
                  ghost
                  label={s.bookmarks.includes(key) ? 'Bookmarked' : 'Bookmark'}
                  onPress={() =>
                    update({
                      bookmarks: s.bookmarks.includes(key)
                        ? s.bookmarks.filter(b => b !== key)
                        : [...s.bookmarks, key],
                      lastRead: `${SURAHS[a.surah - 1].name} ${key}`, lastReadSurah: a.surah, lastReadAyah: a.n,
                    })
                  }
                />}
                {(s.readerToolbar || []).includes('details') && <Btn ghost label="Details" onPress={() => go('AyahDetail', { surah: a.surah, ayah: a.n, ar: a.ar, en: a.en })} />}
                {(s.readerToolbar || []).includes('note') && <Btn
                  ghost
                  label={s.notes[key] ? 'Edit note' : 'Add note'}
                  onPress={() => {
                    if (noteKey === key) setNoteKey(null);
                    else { setNoteKey(key); setNoteDraft(s.notes[key] || ''); }
                  }}
                />}
                {(s.readerToolbar || []).includes('playlist') && <Btn
                  ghost
                  label={s.playlist.includes(key) ? 'In playlist' : '+ Playlist'}
                  onPress={() => {
                    if (s.playlist.includes(key)) return;
                    const items = [...s.playlist, key];
                    const lists = s.playlists.length
                      ? s.playlists.map((l, j) => (j === 0 ? { ...l, items: [...new Set([...l.items, key])] } : l))
                      : [{ id: 'default', name: 'My playlist', items }];
                    update({ playlist: items, playlists: lists });
                  }}
                />}
              </Row>
              {!!s.notes[key] && noteKey !== key && <Muted>Note: {s.notes[key]}</Muted>}
              {noteKey === key && (
                <View>
                  <TextInput
                    value={noteDraft}
                    onChangeText={setNoteDraft}
                    multiline
                    autoFocus
                    placeholder={`Note on ${key}…`}
                    accessibilityLabel={`Note on ayah ${key}`}
                    style={{
                      backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 14,
                      padding: 12, color: theme.text, minHeight: 84, textAlignVertical: 'top', marginTop: 8,
                    }}
                  />
                  <Row>
                    <Btn
                      label="Save note"
                      onPress={() => {
                        const notes = { ...s.notes };
                        if (noteDraft.trim()) notes[key] = noteDraft.trim();
                        else delete notes[key];
                        update({ notes });
                        setNoteKey(null);
                      }}
                    />
                    <Btn ghost label="Cancel" onPress={() => setNoteKey(null)} />
                  </Row>
                </View>
              )}
            </ScriptureCard>
          </React.Fragment>
        );
      })}
      {s.readerMode === 'focus' && ayahs.length > 0 && (
        <Row>
          <Btn ghost label="‹ Previous ayah" onPress={() => setFocusIdx(Math.max(0, focusIdx - 1))} />
          <P>{ayahs[focusIdx] ? `${ayahs[focusIdx].surah}:${ayahs[focusIdx].n}` : ''} · {Math.min(focusIdx + 1, ayahs.length)} of {ayahs.length} loaded</P>
          <Btn ghost label="Next ayah ›" onPress={focusNext} />
        </Row>
      )}
      {continuous && state === 'ready' && ayahs.length > 0 && (
        lastLoaded >= 114 ? (
          <Muted>End of the Quran — surah 114, An-Naas. Continuous reading stops here.</Muted>
        ) : loadingNext ? (
          <P>Loading next surah ({lastLoaded + 1}. {SURAHS[lastLoaded].name})…</P>
        ) : nextError ? (
          <Row>
            <Muted>Could not load the next surah. Check your connection.</Muted>
            <Btn ghost label={`Retry — load ${lastLoaded + 1}. ${SURAHS[lastLoaded].name}`} onPress={() => appendNext()} />
          </Row>
        ) : (
          <Row>
            <Btn ghost label={`Continue — load ${lastLoaded + 1}. ${SURAHS[lastLoaded].name}`} onPress={() => appendNext()} />
          </Row>
        )
      )}
    </Screen>
  );
}

// Mushaf page reader lives in ./Mushaf.tsx (real 604-page Hafs Madani reader).

export function Deck() {
  const { s, update, go } = useApp();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [card, setCard] = useState<any>(null);
  const [err, setErr] = useState('');
  // Ayah for my heart: mood -> ayah references only; text fetched live from
  // AlQuran Cloud (Uthmani + Saheeh International), never typed from memory.
  const MOODS: Record<string, string[]> = {
    Hardship: ['94:6', '2:286', '65:3', '94:5'],
    Gratitude: ['14:7', '55:13', '2:152'],
    Knowledge: ['20:114', '96:1', '39:9'],
    Patience: ['2:153', '3:200', '39:10'],
    Hope: ['39:53', '12:87', '65:2'],
    Anxiety: ['13:28', '2:286', '3:173'],
  };
  const mood = MOODS[s.deckMood] ? s.deckMood : 'Hardship';
  const refs = MOODS[mood];
  const ref = refs[i % refs.length];
  useEffect(() => {
    let alive = true; setCard(null); setErr('');
    Promise.all([
      fetch(`https://api.alquran.cloud/v1/ayah/${ref}/quran-uthmani`).then(r => r.json()),
      fetch(`https://api.alquran.cloud/v1/ayah/${ref}/en.sahih`).then(r => r.json()),
    ]).then(([ar, en]) => { if (alive) setCard({ ar: ar.data.text, en: en.data.text, name: ar.data.surah.englishName }); })
      .catch(() => { if (alive) setErr('Could not load this ayah — check your connection. Nothing is shown from memory.'); });
    return () => { alive = false; };
  }, [ref]);
  const fav = (s.deckFav || []).includes(ref);
  return (
    <Screen title="Ayah Deck — for my heart" sub="Choose a state of heart · one ayah at a time · no streaks">
      <Row>
        {Object.keys(MOODS).map(m => (
          <Btn key={m} ghost={mood !== m} label={m} onPress={() => { update({ deckMood: m }); setI(0); setFlip(false); }} />
        ))}
      </Row>
      <ScriptureCard style={{ minHeight: 300, justifyContent: 'center' }}>
        {card ? <Ar size={34}>{card.ar}</Ar> : <P>{err || 'Loading ayah…'}</P>}
        {flip && card && (<><P>{card.en}</P><Muted>{card.name} {ref} · Saheeh International via AlQuran Cloud</Muted></>)}
      </ScriptureCard>
      <Row>
        <Btn label="Flip" onPress={() => setFlip(!flip)} />
        <Btn ghost label="Next card" onPress={() => { setI(i + 1); setFlip(false); }} />
        <Btn ghost label={fav ? 'Saved ✓' : 'Save'} onPress={() => update({ deckFav: fav ? s.deckFav.filter(x => x !== ref) : [...(s.deckFav || []), ref] })} />
        <Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: Number(ref.split(':')[0]) })} />
        {!!card && <Btn ghost label="Share" onPress={() => Share.share({ message: `${card.ar}\n\n${card.en}\n\n— ${card.name} ${ref} · Saheeh International via Quran Tayiba` }).catch(() => {})} />}
      </Row>
      {!!(s.deckFav || []).length && <Muted>Saved for your heart: {s.deckFav.join(' · ')}</Muted>}
      <Muted>References are curated by theme; wording is fetched live and credited. This is a reading aid, not a ruling or therapy.</Muted>
    </Screen>
  );
}
