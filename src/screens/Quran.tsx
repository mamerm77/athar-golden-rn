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
  const [focusIdx, setFocusIdx] = useState(0);
  const [showTools, setShowTools] = useState(false);
  const soundRef = useRef<SoundHandle | null>(null);
  const ayahsRef = useRef<Ayah[]>([]);
  ayahsRef.current = ayahs;

  useEffect(() => {
    let alive = true;
    setState('loading');
    fetchSurah(n, s.translationEdition, s.reciterEdition)
      .then(async a => {
        // Downloaded QUL translation pack wins offline, ayah by ayah.
        if (s.qulTranslation && s.qulPacks?.[s.qulTranslation]) {
          const meta = s.qulPacks[s.qulTranslation];
          a = await Promise.all(a.map(async x => {
            const t = await packAyahText(s.qulTranslation, meta, n, x.n).catch(() => null);
            return t ? { ...x, en: t } : x;
          }));
        }
        if (alive) { setAyahs(a); setState('ready'); }
      })
      .catch(() => { if (alive) setState('error'); });
    return () => {
      alive = false;
      soundRef.current?.unload().catch(() => {});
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
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(a.audio, () => {
        if (s.repeatAyah > 1 && repeatsRef.current < s.repeatAyah - 1) {
          repeatsRef.current += 1;
          playFrom(index, true);
        } else playFrom(index + 1);
      });
      setPlaying(a.n);
      update({ lastRead: `${SURAHS[n - 1].name} ${n}:${a.n}`, lastReadSurah: n, lastReadAyah: a.n });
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

  return (
    <Screen title={SURAHS[n - 1].name} sub={`Uthmani text · ${s.qulTranslation && s.qulPacks?.[s.qulTranslation] ? `${s.qulPacks[s.qulTranslation].title} (downloaded QUL pack, offline)` : s.translationName} · ${s.reciterName} (credited — see QUL Catalogue/Books for licence notes)`}>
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
      {s.readerMode === 'flowing' && ayahs.length > 0 && (
        <ScriptureCard style={s.visualMode === 'night' ? { backgroundColor: '#101820' } : undefined}>
          <Ar size={s.readerFontSize + (s.visualMode === 'large' ? 6 : 0)} lh={s.readerLineHeight}
            style={s.visualMode === 'night' ? { color: '#F3E9CF' } : undefined}>
            {ayahs.map(a => `${hide && !peek.includes(`${n}:${a.n}`) ? '••••••' : a.ar} ﴿${a.n}﴾`).join(' ')}
          </Ar>
          <Muted>Flowing mode — continuous text with ayah markers. Tap Ayah cards for per-ayah actions, notes and hifz marks.</Muted>
        </ScriptureCard>
      )}
      {(s.readerMode === 'focus' ? ayahs.slice(focusIdx, focusIdx + 1) : s.readerMode === 'flowing' ? [] : ayahs).map((a) => {
        const i = ayahs.indexOf(a);
        const key = `${n}:${a.n}`;
        const m = s.marks[key];
        const isPlaying = playing === a.n;
        return (
          <ScriptureCard key={a.n} style={[isPlaying ? { borderWidth: 2 } : undefined, s.visualMode === 'night' ? { backgroundColor: '#101820' } : undefined]}>
            <TouchableOpacity onPress={() => hide ? setPeek(peek.includes(key) ? peek.filter(k => k !== key) : [...peek, key]) : mark(key)}
              accessibilityRole="button" accessibilityLabel={hide ? `Ayah ${a.n} hidden. Tap to ${peek.includes(key) ? 'hide again' : 'peek'}` : `Ayah ${a.n}. Tap to mark hifz`}>
              <Ar size={s.readerFontSize + (s.visualMode === 'large' ? 6 : 0)} lh={s.readerLineHeight} style={s.visualMode === 'night' ? { color: '#F3E9CF' } : undefined}>
                {hide && !peek.includes(key) ? '••••••••••' : a.ar} <Text style={{ color: theme.accent, fontSize: 18 }}>﴿{a.n}﴾</Text>
              </Ar>
            </TouchableOpacity>
            {hide && <Muted>{peek.includes(key) ? 'Peeking — tap Arabic to hide again.' : 'Hidden for hifz — tap Arabic to peek at this ayah only.'}</Muted>}
            {s.showTranslation && s.visualMode !== 'minimal' && <P>{a.en}</P>}
            <Muted>
              {m === 'known' ? 'Known · ' : m === 'needs' ? 'Needs work · ' : 'Tap Arabic to mark hifz · '}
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
                    lastRead: `${SURAHS[n - 1].name} ${key}`, lastReadSurah: n, lastReadAyah: a.n,
                  })
                }
              />}
              {(s.readerToolbar || []).includes('details') && <Btn ghost label="Details" onPress={() => go('AyahDetail', { surah: n, ayah: a.n, ar: a.ar, en: a.en })} />}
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
                    ? s.playlists.map((l, i) => (i === 0 ? { ...l, items: [...new Set([...l.items, key])] } : l))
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
      {s.readerMode === 'focus' && ayahs.length > 0 && (
        <Row>
          <Btn ghost label="‹ Previous ayah" onPress={() => setFocusIdx(Math.max(0, focusIdx - 1))} />
          <P>{Math.min(focusIdx + 1, ayahs.length)} of {ayahs.length}</P>
          <Btn ghost label="Next ayah ›" onPress={() => setFocusIdx(Math.min(ayahs.length - 1, focusIdx + 1))} />
        </Row>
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
