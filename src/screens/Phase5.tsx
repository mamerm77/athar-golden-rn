import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Share, Platform, Animated } from 'react-native';
import { playAudioUri, SoundHandle } from '../services/audio';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import ViewShot, { captureRef, ViewShotRef } from 'react-native-view-shot';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { SURAHS } from '../data/surahs';
import {
  HADITH_COLLECTIONS, HadithItem, fetchHadithSections, fetchHadithSection, searchHadith,
  searchTopics, fetchTopic, topicColour, searchQuranText, Topic, TopicAyah, TextHit,
} from '../services/phase5';
import { ayahAudioUrl } from '../services/catalog';
import { HADITH_ENGLISH_NOTICE, HADITH_RIGHTS, hadithRightsFor } from '../services/hisnHadith';
import { useApp } from '../store/AppContext';

// Phase 5 — Hadith collections, Quran search (Surah/Text/Topics), verse video.
// Licence labels are in-app per source; see services/phase5.ts + PARITY.md.

const inputStyle = (theme: any) => ({
  backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
  borderRadius: 14, padding: 14, color: theme.text, minHeight: 52,
});

export function HadithLibrary() {
  const { go, s } = useApp();
  return (
    <Screen title="Hadith" sub="10 collections · Arabic + reference + named grades · English restricted (rights unconfirmed)">
      <Muted>
        Source: fawazahmed0/hadith-api dataset via jsDelivr CDN (project under The Unlicense),
        streamed in-app and never bundled. The Unlicense covers the dataset compilation, not the
        modern English translations. {HADITH_ENGLISH_NOTICE} Sunnah.com API is not used (key-gated,
        forbids copying whole books).
      </Muted>
      <Card>
        <H>Translator-rights ledger (audit 2026-12-16)</H>
        {HADITH_RIGHTS.map(r => (
          <Muted key={r.collection}>{r.name}: English by {r.translator} · {r.publisher} · rights {r.status}. {r.evidence}. Next: {r.action}.</Muted>
        ))}
        <Btn ghost label="Share rights ledger" onPress={() => Share.share({ message:
          'Quran Tayiba — hadith English translator-rights ledger (audit 2026-12-16)\n\n' +
          HADITH_RIGHTS.map(r => `${r.name}: ${r.translator} · ${r.publisher} · rights ${r.status}. ${r.evidence}. Next: ${r.action}.`).join('\n') +
          '\n\nNo collection has a verified open English licence; English is restricted in-app until written terms or a licensed replacement.' }).catch(() => {})} />
      </Card>
      {!!s.favHadith.length && <Card><H>Favourites ({s.favHadith.length})</H><Muted>{s.favHadith.join(' · ')}</Muted></Card>}
      {HADITH_COLLECTIONS.map(c => (
        <TouchableOpacity key={c.id} onPress={() => go('HadithCollection', { collection: c.id })}
          accessibilityRole="button" accessibilityLabel={`Open ${c.name}`}>
          <Card><H>{c.name}</H><Muted>{c.note}</Muted></Card>
        </TouchableOpacity>
      ))}
      <Btn ghost label="Seed selection (graded)" onPress={() => go('HadithSeed')} />
    </Screen>
  );
}

export function HadithCollection({ params }: any) {
  const collection: string = params?.collection || 'bukhari';
  const meta = HADITH_COLLECTIONS.find(c => c.id === collection);
  const { go, theme } = useApp();
  const [sections, setSections] = useState<{ n: number; name: string }[]>([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<HadithItem[] | null>(null);
  const [busy, setBusy] = useState('');
  const [showEn, setShowEn] = useState(false);
  useEffect(() => { fetchHadithSections(collection).then(setSections).catch(() => setBusy('Could not load books. Check your connection.')); }, [collection]);
  const search = async () => {
    if (!showEn) { setBusy('English search is restricted until you show English above (rights unconfirmed).'); return; }
    setBusy('Searching the full collection…');
    try { setResults(await searchHadith(collection, q)); setBusy(''); }
    catch { setBusy('Search failed. Check your connection.'); }
  };
  return (
    <Screen title={meta?.name ?? collection} sub="Books/chapters · Arabic + reference + named grades · English restricted">
      <Card>
        <Muted>English: {hadithRightsFor(collection)?.translator} · {hadithRightsFor(collection)?.publisher} · rights unconfirmed. {HADITH_ENGLISH_NOTICE}</Muted>
        <Btn ghost={!showEn} label={showEn ? 'Hide English (rights unconfirmed)' : 'Show streamed English — I understand rights are unconfirmed'} onPress={() => setShowEn(!showEn)} />
      </Card>
      <Row>
        <TextInput value={q} onChangeText={setQ} placeholder={showEn ? 'Search this collection (English)…' : 'Enable English above to search'}
          accessibilityLabel="Search hadith" style={{ ...inputStyle(theme), flex: 1 }} />
        <Btn label="Search" onPress={search} />
      </Row>
      {!!busy && <Muted>{busy}</Muted>}
      {results !== null && (
        <>
          <H>{results.length} results{results.length === 40 ? ' (first 40)' : ''}</H>
          {results.map(h => <HadithCard key={h.number} collection={collection} h={h} showEn={showEn} />)}
          <Btn ghost label="Back to books" onPress={() => setResults(null)} />
        </>
      )}
      {results === null && sections.map(sec => (
        <TouchableOpacity key={sec.n} accessibilityRole="button" accessibilityLabel={`Book ${sec.n} ${sec.name}`}
          onPress={() => go('HadithSection', { collection, section: sec.n, sectionName: sec.name })}>
          <Card><P>Book {sec.n}. {sec.name}</P></Card>
        </TouchableOpacity>
      ))}
      {results === null && sections.length === 0 && !busy && <P>Loading books…</P>}
    </Screen>
  );
}

function HadithCard({ collection, h, showEn }: { collection: string; h: HadithItem; showEn?: boolean }) {
  const { s, update } = useApp();
  const key = `${collection}:${h.number}`;
  const fav = s.favHadith.includes(key);
  const name = HADITH_COLLECTIONS.find(c => c.id === collection)?.name ?? collection;
  return (
    <ScriptureCard>
      <Row><Badge label={`${name} ${h.number}`} /><Muted> Book {h.book}, Hadith {h.inBook}</Muted></Row>
      {!!h.ar && <Ar size={22}>{h.ar}</Ar>}
      {showEn && !!h.en
        ? <><P>{h.en}</P><Muted>English: {hadithRightsFor(collection)?.translator} · rights unconfirmed — streamed preview only, not licensed for redistribution.</Muted></>
        : <Muted>English hidden — translator rights unconfirmed (see ledger in Hadith library).</Muted>}
      {h.grades.length > 0
        ? h.grades.map((g, i) => <Muted key={i}>Grade: {g.grade} — {g.name}</Muted>)
        : <Muted>No grade supplied by this dataset for this entry — none invented.</Muted>}
      <Row>
        <Btn ghost label={fav ? 'Favourited' : 'Favourite'} onPress={() =>
          update({ favHadith: fav ? s.favHadith.filter(f => f !== key) : [...s.favHadith, key] })} />
        <Btn ghost label="Share" onPress={() =>
          Share.share({ message: `${showEn && h.en ? h.en + '\n\n' : ''}${h.ar ? h.ar + '\n\n' : ''}— ${name} ${h.number} (Book ${h.book}, Hadith ${h.inBook})${h.grades.length ? '\n' + h.grades.map(g => `Grade: ${g.grade} — ${g.name}`).join('\n') : ''}${showEn && h.en ? `\nEnglish: ${hadithRightsFor(collection)?.translator} (rights unconfirmed)` : ''}\nShared from Quran Tayiba` }).catch(() => {})} />
      </Row>
    </ScriptureCard>
  );
}

export function HadithSection({ params }: any) {
  const collection: string = params?.collection || 'bukhari';
  const section: number = params?.section || 1;
  const [items, setItems] = useState<HadithItem[]>([]);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(20);
  const [showEn, setShowEn] = useState(false);
  useEffect(() => {
    fetchHadithSection(collection, section).then(setItems)
      .catch(() => setError('Could not load this book. Check your connection.'));
  }, [collection, section]);
  return (
    <Screen title={`Book ${section}`} sub={params?.sectionName ?? ''}>
      {!!error && <Card><P>{error}</P></Card>}
      {items.length === 0 && !error && <P>Loading hadith…</P>}
      <Muted>{items.length} hadith in this book · Arabic streamed from hadith-api dataset (Unlicense project). English by {hadithRightsFor(collection)?.translator} is restricted — rights unconfirmed.</Muted>
      <Btn ghost={!showEn} label={showEn ? 'Hide English (rights unconfirmed)' : 'Show streamed English — I understand rights are unconfirmed'} onPress={() => setShowEn(!showEn)} />
      {items.slice(0, shown).map(h => <HadithCard key={h.number} collection={collection} h={h} showEn={showEn} />)}
      {shown < items.length && <Btn label={`Show more (${items.length - shown} left)`} onPress={() => setShown(shown + 20)} />}
    </Screen>
  );
}

// ---------- Quran search: Surah / Text / Topics ----------
export function QuranSearch() {
  const { s, update, go, theme } = useApp();
  const [mode, setMode] = useState<'Surah' | 'Text' | 'Topics'>('Text');
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<TextHit[]>([]);
  const [total, setTotal] = useState(0);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [busy, setBusy] = useState('');
  const run = async () => {
    if (q.trim().length < 2) return;
    update({ recentSearches: [q.trim(), ...(s.recentSearches || []).filter(x => x !== q.trim())].slice(0, 10) });
    setBusy('Searching…');
    try {
      if (mode === 'Text') { const r = await searchQuranText(q); setHits(r.hits); setTotal(r.total); }
      if (mode === 'Topics') setTopics(await searchTopics(q));
      setBusy('');
    } catch { setBusy('Search failed. Check your connection.'); }
  };
  const surahs = SURAHS.filter(x => x.name.toLowerCase().includes(q.toLowerCase()) || String(x.n) === q.trim());
  return (
    <Screen title="Search" sub="Surah · Quran text · Topics (338 QSAC topics, CC BY 4.0) ">
      <Row>{(['Surah', 'Text', 'Topics'] as const).map(m =>
        <Btn key={m} ghost={mode !== m} label={m} onPress={() => setMode(m)} />)}</Row>
      <Row>
        <TextInput value={q} onChangeText={setQ}
          placeholder={mode === 'Topics' ? 'Search topics — patience, mercy…' : mode === 'Text' ? 'Search Quran text / translation…' : 'Search surah name or number…'}
          accessibilityLabel="Search" style={{ ...inputStyle(theme), flex: 1 }} />
        {mode !== 'Surah' && <Btn label="Search" onPress={run} />}
      </Row>
      {!!busy && <Muted>{busy}</Muted>}
      {(s.recentSearches || []).length > 0 && (
        <Row>
          <Muted>Recent:</Muted>
          {s.recentSearches.map(r => <Btn key={r} ghost label={r} onPress={() => setQ(r)} />)}
          <Btn ghost label="Clear" onPress={() => update({ recentSearches: [] })} />
        </Row>
      )}
      {q.trim().length >= 2 && (
        <Card>
          <H>Your library</H>
          {s.bookmarks.filter(b => b.includes(q.trim())).map(b => (
            <Btn key={b} ghost label={`Bookmark ${b}`} onPress={() => go('Reader', { surah: Number(b.split(':')[0]) || 1 })} />
          ))}
          {Object.entries(s.notes).filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5).map(([k, v]) => (
            <P key={k}>Note {k}: {v}</P>
          ))}
          {s.bookmarks.filter(b => b.includes(q.trim())).length === 0 &&
            Object.entries(s.notes).filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(q.trim().toLowerCase())).length === 0 &&
            <Muted>No bookmarks or notes match.</Muted>}
        </Card>
      )}
      {(s.recentSearches || []).length > 0 && (
        <Row>
          <Muted>Recent:</Muted>
          {s.recentSearches.map(r => <Btn key={r} ghost label={r} onPress={() => setQ(r)} />)}
          <Btn ghost label="Clear" onPress={() => update({ recentSearches: [] })} />
        </Row>
      )}
      {q.trim().length >= 2 && (
        <Card>
          <H>Your library</H>
          {s.bookmarks.filter(b => b.includes(q.trim())).map(b => (
            <Btn key={b} ghost label={`Bookmark ${b}`} onPress={() => go('Reader', { surah: Number(b.split(':')[0]) || 1 })} />
          ))}
          {Object.entries(s.notes).filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5).map(([k, v]) => (
            <P key={k}>Note {k}: {v}</P>
          ))}
          {s.bookmarks.filter(b => b.includes(q.trim())).length === 0 &&
            Object.entries(s.notes).filter(([k, v]) => `${k} ${v}`.toLowerCase().includes(q.trim().toLowerCase())).length === 0 &&
            <Muted>No bookmarks or notes match.</Muted>}
        </Card>
      )}
      {mode === 'Surah' && surahs.map(x => (
        <TouchableOpacity key={x.n} onPress={() => go('Reader', { surah: x.n })} accessibilityRole="button">
          <Card><P>{x.n}. {x.name}</P><Muted>{x.ayahs} ayahs · Juz {x.juz}</Muted></Card>
        </TouchableOpacity>
      ))}
      {mode === 'Text' && hits.length > 0 && <Muted>{total} results via Quran Foundation search (displayed in-app) — showing {hits.length}</Muted>}
      {mode === 'Text' && hits.map(h => (
        <TouchableOpacity key={`${h.surah}:${h.ayah}`} accessibilityRole="button"
          onPress={() => go('AyahDetail', { surah: h.surah, ayah: h.ayah, ar: h.ar, en: h.translation })}>
          <ScriptureCard>
            <Badge label={`${SURAHS[h.surah - 1].name} ${h.surah}:${h.ayah}`} />
            <Ar size={24}>{h.ar}</Ar>
            {!!h.translation && <P>{h.translation}</P>}
          </ScriptureCard>
        </TouchableOpacity>
      ))}
      {mode === 'Topics' && topics.map(t => (
        <TouchableOpacity key={t.slug} onPress={() => go('TopicDetail', { slug: t.slug })} accessibilityRole="button">
          <Card>
            <Row>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: topicColour(t.domain), marginRight: 8 }} />
              <H>{t.name}</H>
            </Row>
            <P>{t.description}</P>
            <Muted>{t.domain} · {t.category} · {t.count} ayahs · QSAC annotation (CC BY 4.0, LLM-assisted + human review)</Muted>
          </Card>
        </TouchableOpacity>
      ))}
    </Screen>
  );
}

export function TopicDetail({ params }: any) {
  const { go } = useApp();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [ayahs, setAyahs] = useState<TopicAyah[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    fetchTopic(params?.slug || 'patience')
      .then(r => { setTopic(r.topic); setAyahs(r.ayahs); })
      .catch(() => setError('Could not load this topic. Check your connection.'));
  }, [params?.slug]);
  return (
    <Screen title={topic?.name ?? 'Topic'} sub={topic ? `${topic.domain} · ${topic.category} · ${topic.count} ayahs` : ''}>
      {!!error && <Card><P>{error}</P></Card>}
      {!!topic && (
        <Card>
          <Row>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: topicColour(topic.domain), marginRight: 8 }} />
            <P>{topic.description}</P>
          </Row>
          <Muted>Topic colour is Athar's domain palette. Annotations: QSAC via islamic.app API (CC BY 4.0; LLM-assisted + human review — scholarly review pending). Showing first {ayahs.length} ayahs.</Muted>
        </Card>
      )}
      {ayahs.map(a => (
        <TouchableOpacity key={`${a.surah}:${a.ayah}`} accessibilityRole="button"
          onPress={() => go('AyahDetail', { surah: a.surah, ayah: a.ayah, ar: a.text })}>
          <ScriptureCard>
            <Badge label={`${a.surahName} ${a.surah}:${a.ayah}`} />
            <Ar size={24}>{a.text}</Ar>
          </ScriptureCard>
        </TouchableOpacity>
      ))}
    </Screen>
  );
}

// ---------- Verse-to-video (honest Expo Go export) ----------
export function VerseVideo({ params }: any) {
  const { s, theme } = useApp();
  const surah: number = params?.surah || 1;
  const ayah: number = params?.ayah || 1;
  const ar: string = params?.ar || '';
  const en: string = params?.en || '';
  const global: number = params?.global || ayah;
  const ref = `${SURAHS[surah - 1].name} ${surah}:${ayah}`;
  const fade = useRef(new Animated.Value(0)).current;
  const shotRef = useRef<ViewShotRef>(null);
  const soundRef = useRef<SoundHandle | null>(null);
  const [status, setStatus] = useState('');
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: 1600, useNativeDriver: true }),
      Animated.delay(2400),
      Animated.timing(fade, { toValue: 0.25, duration: 1200, useNativeDriver: true }),
    ])).start();
    return () => { soundRef.current?.unload().catch(() => {}); };
  }, []);
  const play = async () => {
    try {
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(ayahAudioUrl(s.reciterEdition, global), () => setPlaying(false));
      setPlaying(true);
    } catch { setStatus('Could not play recitation. Check your connection.'); }
  };
  const shareCard = async () => {
    try {
      if (Platform.OS === 'web') { setStatus('Card export needs the mobile app.'); return; }
      const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png' });
    } catch { setStatus('Could not export the card.'); }
  };
  const shareAudio = async () => {
    try {
      if (Platform.OS === 'web' || !FileSystem.cacheDirectory) { setStatus('Audio export needs the mobile app.'); return; }
      setStatus('Downloading recitation MP3…');
      const dest = `${FileSystem.cacheDirectory}athar-${surah}-${ayah}.mp3`;
      const res = await FileSystem.downloadAsync(ayahAudioUrl(s.reciterEdition, global), dest);
      if (res.status !== 200) throw new Error(String(res.status));
      setStatus('');
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(res.uri, { mimeType: 'audio/mpeg' });
    } catch { setStatus('Could not export the audio.'); }
  };
  return (
    <Screen title="Verse video" sub={`${ref} · animated card + recitation`}>
      <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }}>
        <View style={{ backgroundColor: theme.deep, borderRadius: 24, padding: 28, minHeight: 420, justifyContent: 'center' }}>
          <Animated.View style={{ opacity: fade }}>
            <Text style={{ fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 32, lineHeight: 68, color: '#FBF3DC', textAlign: 'right', writingDirection: 'rtl' }}>{ar}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 17, lineHeight: 25, marginTop: 16 }}>{en}</Text>
            <Text style={{ color: theme.gold, fontWeight: '800', marginTop: 18 }}>{ref} · {s.reciterName} · ATHAR</Text>
          </Animated.View>
        </View>
      </ViewShot>
      <Row>
        <Btn label={playing ? 'Playing…' : 'Play recitation'} onPress={play} />
        <Btn ghost label="Share card image" onPress={shareCard} />
        <Btn ghost label="Share audio MP3" onPress={shareAudio} />
      </Row>
      {!!status && <Muted>{status}</Muted>}
      <Card>
        <H>About MP4 export — honest status</H>
        <P>
          This animated card with recitation is real in Expo Go, and the card image and recitation
          MP3 export separately today. A single rendered MP4 (frames + audio muxed) needs a native
          encoder — Expo Go cannot load one, and ffmpeg-kit was retired in 2025. The dev-build route
          is scaffolded in native-video/ (AVFoundation/MediaCodec frame encoder, unverified) and
          reciter-audio export rights must be cleared before store release. No fake video is produced.
        </P>
      </Card>
    </Screen>
  );
}
