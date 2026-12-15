import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Audio } from 'expo-av';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { SURAHS } from '../data/surahs';
import { MUSHAFS } from '../data/content';
import { fetchSurah, Ayah } from '../services/api';
import { useApp } from '../store/AppContext';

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
    <Screen title="Quran" sub="114 surahs · search by name or number">
      <Card>
        <H>Continue</H>
        <P>{s.lastRead}</P>
        <Btn label="Resume reading" onPress={() => go('Reader', { surah: s.lastReadSurah })} />
      </Card>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search surah…"
        accessibilityLabel="Search surah"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 14, padding: 14, color: theme.text, minHeight: 52 }}
      />
      <Row>
        {(['All', 'Bookmarked', 'Memorised'] as const).map(f => (
          <Btn key={f} ghost={filter !== f} label={f} onPress={() => setFilter(f)} />
        ))}
      </Row>
      <Row>
        <Btn ghost label="Books library" onPress={() => go('Books')} />
        <Btn ghost label="Audio & reciters" onPress={() => go('Audio')} />
        <Btn ghost label="Mushaf editions" onPress={() => go('Mushaf')} />
        <Btn ghost label="Ayah Deck" onPress={() => go('Deck')} />
        <Btn ghost label="Search & Topics" onPress={() => go('Search')} />
        <Btn ghost label="Hadith collections" onPress={() => go('Hadith')} />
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
            <TouchableOpacity onPress={() => mark(key)} accessibilityRole="button" accessibilityLabel={`Ayah ${a.n}. Tap to mark hifz`}>
              <Ar size={s.readerFontSize}>
                {hide ? '••••••••••' : a.ar} <Text style={{ color: theme.accent, fontSize: 18 }}>﴿{a.n}﴾</Text>
              </Ar>
            </TouchableOpacity>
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
          </ScriptureCard>
        );
      })}
    </Screen>
  );
}

export function Mushaf() {
  const { go, s: st, update } = useApp();
  const [ed, setEd] = useState(MUSHAFS[0]);
  const page = st.mushafPositions[ed.id] || 1;
  const setPage = (p: number) => update({ mushafPositions: { ...st.mushafPositions, [ed.id]: p } });
  return (
    <Screen title="Mushaf Library" sub="Editions and positions are real; page images need a licence — no copied Mushaf assets are bundled">
      <Row>
        {MUSHAFS.map(m => (
          <Btn key={m.id} ghost={ed.id !== m.id} label={m.name} onPress={() => setEd(m)} />
        ))}
      </Row>
      <ScriptureCard style={{ minHeight: 420 }}>
        <Badge label={ed.riwayah} />
        <H>{ed.name} — Page {page} / {ed.pages}</H>
        <Ar size={30}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝</Ar>
        <Muted>
          {ed.note}. This sample text is a placeholder for the licensed page-image pack
          (King Fahd Complex / publisher licence required). Until then, read in the flowing reader.
        </Muted>
        <Btn label="Read in flowing reader" onPress={() => go('Reader', { surah: 1 })} />
      </ScriptureCard>
      <Row>
        <Btn ghost label="‹ Prev page" onPress={() => setPage(Math.max(1, page - 1))} />
        <Btn ghost label="Next page ›" onPress={() => setPage(Math.min(ed.pages, page + 1))} />
        <Btn ghost label="Go to surah" onPress={() => go('Quran')} />
      </Row>
    </Screen>
  );
}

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

