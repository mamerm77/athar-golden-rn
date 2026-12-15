import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Audio } from 'expo-av';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row } from '../components/ui';
import { SURAHS } from '../data/surahs';
import { fetchSurah, Ayah } from '../services/api';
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
        <Btn label={t(s.language, 'continueReading')} onPress={() => go('Reader', { surah: s.lastReadSurah })} />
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

export function Reader({ params }: any) {
  const n: number = params?.surah || 1;
  const { s, update, theme, go } = useApp();
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hide, setHide] = useState(false);
  const [peek, setPeek] = useState<string[]>([]);
  const [noteKey, setNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [playing, setPlaying] = useState<number | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const ayahsRef = useRef<Ayah[]>([]);
  ayahsRef.current = ayahs;

  useEffect(() => {
    let alive = true;
    setState('loading');
    fetchSurah(n, s.translationEdition, s.reciterEdition)
      .then(a => { if (alive) { setAyahs(a); setState('ready'); } })
      .catch(() => { if (alive) setState('error'); });
    return () => {
      alive = false;
      soundRef.current?.unloadAsync().catch(() => {});
      soundRef.current = null;
    };
  }, [n, s.translationEdition, s.reciterEdition]);

  const repeatsRef = useRef(0);
  const playFrom = async (index: number, isRepeat = false) => {
    const list = ayahsRef.current;
    if (index >= list.length) {
      // repeatAyah 0 = loop the passage; otherwise stop at surah end.
      if (s.repeatAyah === 0 && list.length) return playFrom(0);
      setPlaying(null); return;
    }
    if (!isRepeat) repeatsRef.current = 0;
    const a = list[index];
    try {
      await soundRef.current?.unloadAsync().catch(() => {});
      const { sound } = await Audio.Sound.createAsync({ uri: a.audio }, { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(a.n);
      update({ lastRead: `${SURAHS[n - 1].name} ${n}:${a.n}`, lastReadSurah: n, lastReadAyah: a.n });
      sound.setOnPlaybackStatusUpdate(st => {
        if (st.isLoaded && st.didJustFinish) {
          // Repeat this ayah (repeatAyah times total) before advancing.
          if (s.repeatAyah > 1 && repeatsRef.current < s.repeatAyah - 1) {
            repeatsRef.current += 1;
            playFrom(index, true);
          } else playFrom(index + 1);
        }
      });
    } catch {
      setPlaying(null);
    }
  };
  const stop = async () => {
    await soundRef.current?.stopAsync().catch(() => {});
    setPlaying(null);
  };
  const mark = (key: string) => {
    const cur = s.marks[key];
    const next = cur === 'known' ? 'needs' : cur === 'needs' ? '' : 'known';
    update({ marks: { ...s.marks, [key]: next } });
  };

  return (
    <Screen title={SURAHS[n - 1].name} sub={`Uthmani text · ${s.translationName} · ${s.reciterName} (streamed, credited — see Books/Audio for licence notes)`}>
      <Row>
        <Btn label={playing ? 'Stop audio' : 'Play surah'} onPress={() => (playing ? stop() : playFrom(0))} />
        <Btn ghost label={hide ? 'Show verses' : 'Hide verses (hifz)'} onPress={() => setHide(!hide)} />
        <Btn ghost label="A−" onPress={() => update({ readerFontSize: Math.max(20, s.readerFontSize - 2) })} />
        <Btn ghost label="A+" onPress={() => update({ readerFontSize: Math.min(42, s.readerFontSize + 2) })} />
      </Row>
      <Row>
        <Muted>Repeat:</Muted>
        {[1, 3, 5].map(r => (
          <Btn key={r} ghost={s.repeatAyah !== r} label={r === 1 ? 'Once' : `Ayah ×${r}`}
            onPress={() => update({ repeatAyah: r })} />
        ))}
        <Btn ghost={s.repeatAyah !== 0} label="Loop passage" onPress={() => update({ repeatAyah: 0 })} />
      </Row>
      {state === 'loading' && <P>Loading surah…</P>}
      {state === 'error' && (
        <Card>
          <H>Could not load this surah</H>
          <P>Check your connection and try again. Offline Quran packs are on the roadmap (see PARITY.md).</P>
        </Card>
      )}
      {ayahs.map((a, i) => {
        const key = `${n}:${a.n}`;
        const m = s.marks[key];
        const isPlaying = playing === a.n;
        return (
          <ScriptureCard key={a.n} style={isPlaying ? { borderWidth: 2 } : undefined}>
            <TouchableOpacity onPress={() => hide ? setPeek(peek.includes(key) ? peek.filter(k => k !== key) : [...peek, key]) : mark(key)}
              accessibilityRole="button" accessibilityLabel={hide ? `Ayah ${a.n} hidden. Tap to ${peek.includes(key) ? 'hide again' : 'peek'}` : `Ayah ${a.n}. Tap to mark hifz`}>
              <Ar size={s.readerFontSize}>
                {hide && !peek.includes(key) ? '••••••••••' : a.ar} <Text style={{ color: theme.accent, fontSize: 18 }}>﴿{a.n}﴾</Text>
              </Ar>
            </TouchableOpacity>
            {hide && <Muted>{peek.includes(key) ? 'Peeking — tap Arabic to hide again.' : 'Hidden for hifz — tap Arabic to peek at this ayah only.'}</Muted>}
            <P>{a.en}</P>
            <Muted>
              {m === 'known' ? 'Known · ' : m === 'needs' ? 'Needs work · ' : 'Tap Arabic to mark hifz · '}
              Tafsir: {s.tafsirName} (Details)
            </Muted>
            <Row>
              <Btn ghost label={isPlaying ? 'Playing…' : 'Play ayah'} onPress={() => playFrom(i)} />
              <Btn
                ghost
                label={s.bookmarks.includes(key) ? 'Bookmarked' : 'Bookmark'}
                onPress={() =>
                  update({
                    bookmarks: s.bookmarks.includes(key)
                      ? s.bookmarks.filter(b => b !== key)
                      : [...s.bookmarks, key],
                    lastRead: `${SURAHS[n - 1].name} ${key}`, lastReadSurah: n, lastReadAyah: a.n,
                  })
                }
              />
              <Btn ghost label="Details" onPress={() => go('AyahDetail', { surah: n, ayah: a.n, ar: a.ar, en: a.en })} />
              <Btn
                ghost
                label={s.notes[key] ? 'Edit note' : 'Add note'}
                onPress={() => {
                  if (noteKey === key) setNoteKey(null);
                  else { setNoteKey(key); setNoteDraft(s.notes[key] || ''); }
                }}
              />
              <Btn
                ghost
                label={s.playlist.includes(key) ? 'In playlist' : '+ Playlist'}
                onPress={() => {
                  if (s.playlist.includes(key)) return;
                  const items = [...s.playlist, key];
                  const lists = s.playlists.length
                    ? s.playlists.map((l, i) => (i === 0 ? { ...l, items: [...new Set([...l.items, key])] } : l))
                    : [{ id: 'default', name: 'My playlist', items }];
                  update({ playlist: items, playlists: lists });
                }}
              />
            </Row>
            {!!s.notes[key] && noteKey !== key && <Muted>Note: {s.notes[key]}</Muted>}
            {noteKey === key && (
              <View>
                <TextInput
                  value={noteDraft}
                  onChangeText={setNoteDraft}
                  multiline
                  autoFocus
                  placeholder={`Note on ${n}:${a.n}…`}
                  accessibilityLabel={`Note on ayah ${n}:${a.n}`}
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
        );
      })}
    </Screen>
  );
}

// Mushaf page reader lives in ./Mushaf.tsx (real 604-page Hafs Madani reader).

export function Deck() {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const cards = [
    { ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', en: 'Indeed, with hardship comes ease.', ref: '94:6' },
    { ar: 'فَاذْكُرُونِي أَذْكُرْكُمْ', en: 'So remember Me; I will remember you.', ref: '2:152' },
    { ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', en: 'My Lord, increase me in knowledge.', ref: '20:114' },
  ];
  const c = cards[i % cards.length];
  return (
    <Screen title="Ayah Deck" sub="One ayah at a time · no streaks">
      <ScriptureCard style={{ minHeight: 300, justifyContent: 'center' }}>
        <Ar size={34}>{c.ar}</Ar>
        {flip && (<><P>{c.en}</P><Muted>{c.ref} · tafseer: licensed catalogue needed</Muted></>)}
      </ScriptureCard>
      <Row>
        <Btn label="Flip" onPress={() => setFlip(!flip)} />
        <Btn ghost label="Next card" onPress={() => { setI(i + 1); setFlip(false); }} />
      </Row>
      <Muted>Seed deck of 3 — full deck draws from the reader corpus once offline packs land.</Muted>
    </Screen>
  );
}

