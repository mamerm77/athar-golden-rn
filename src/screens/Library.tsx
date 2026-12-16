import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Share, Platform } from 'react-native';
import { playAudioUri, SoundHandle } from '../services/audio';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import ViewShot, { captureRef, ViewShotRef } from 'react-native-view-shot';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { MUSHAFS } from '../data/content';
import { SURAHS } from '../data/surahs';
import {
  Edition, fetchEditions, fetchQFTranslations, fetchQFTafsirs, fetchWords,
  fetchTafsir, fetchAyahEdition, ayahAudioUrl, surahAudioUrl, reciterCategory,
  RECITER_CATEGORIES, Word,
} from '../services/catalog';
import { useApp } from '../store/AppContext';
import { HADITH_COLLECTIONS, similarVerses, SimilarVerse } from '../services/phase5';
import { packAyahText } from '../services/qulCatalogue';
import { MorphologyCard } from './Morphology';

// Phase 2 — Books library + Audio catalogue. Canonical home: Quran tab doors
// (blueprint: one canonical home, doors elsewhere; never a 6th tab).
// All catalogue data is live from AlQuran Cloud / Quran Foundation APIs with
// licence status labelled per source. Nothing is copied from Golden Quran.

const inputStyle = (theme: any) => ({
  backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
  borderRadius: 14, padding: 14, color: theme.text, minHeight: 52,
});
function useCatalogue() {
  const [editions, setEditions] = useState<Edition[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    fetchEditions()
      .then(e => { if (alive) setEditions(e); })
      .catch(() => { if (alive) setError('Could not load the catalogue. Check your connection.'); });
    return () => { alive = false; };
  }, []);
  return { editions, error };
}
const matches = (q: string, ...fields: string[]) =>
  fields.join(' ').toLowerCase().includes(q.trim().toLowerCase());

type BookCat = 'Quran editions' | 'Tafsir' | 'Translations' | 'Hadith' | 'Linguistics';
export function Books() {
  const { s, update, theme, go } = useApp();
  const { editions, error } = useCatalogue();
  const [cat, setCat] = useState<BookCat>('Quran editions');
  const [q, setQ] = useState('');
  const [qfTafsirs, setQfTafsirs] = useState<{ id: number; name: string; language: string }[]>([]);
  const [qfCount, setQfCount] = useState(0);
  const [lang, setLang] = useState('All');
  const [shelf, setShelf] = useState('All');
  const [limit, setLimit] = useState(60);
  const SHELVES = ['Want to read', 'Reading', 'Reference'];
  const bookBtns = (id: string, label: string) => {
    const fav = (s.favBooks || []).includes(id);
    const cur = s.bookShelves?.[id];
    return (
      <Row>
        <Btn ghost label={fav ? 'Saved ✓' : 'Save'} onPress={() => update({ favBooks: fav ? s.favBooks.filter(x => x !== id) : [...(s.favBooks || []), id] })} />
        <Btn ghost label={cur ? `Shelf: ${cur}` : 'Add to shelf'} onPress={() => {
          const next = SHELVES[(SHELVES.indexOf(cur || '') + 1) % (SHELVES.length + 1)];
          const shelves = { ...(s.bookShelves || {}) };
          if (next) shelves[id] = next; else delete shelves[id];
          update({ bookShelves: shelves, recentBooks: [label, ...(s.recentBooks || []).filter(x => x !== label)].slice(0, 10) });
        }} />
      </Row>
    );
  };
  const shelfOk = (id: string) => shelf === 'All' || (shelf === 'Saved' ? (s.favBooks || []).includes(id) : s.bookShelves?.[id] === shelf);
  useEffect(() => {
    fetchQFTafsirs().then(setQfTafsirs).catch(() => {});
    fetchQFTranslations().then(t => setQfCount(t.length)).catch(() => {});
  }, []);
  const translations = editions.filter(e => e.format === 'text' && e.type === 'translation');
  const tafsirs = editions.filter(e => e.type === 'tafsir');
  const quranTexts = editions.filter(e => e.format === 'text' && e.type === 'quran');
  const langs = ['All', ...Array.from(new Set(editions.map(e => e.language))).sort().slice(0, 14)];
  const shown = (list: Edition[]) => list
    .filter(e => (!q || matches(q, e.englishName, e.name, e.language, e.identifier)) && (lang === 'All' || e.language === lang) && shelfOk(e.identifier))
    .sort((a, b) => a.englishName.localeCompare(b.englishName)).slice(0, limit);

  return (
    <Screen title="Books" sub="Library inside the Quran tab · live catalogue, licence labelled per source">
      <Card><H>QUL Catalogue — download packs</H><P>214 translations · 114 tafsir · 133 recitations on QUL (Tarteel). Add → Download packs for offline reading; per-title licence ledger inside.</P><Btn label="Open QUL Catalogue" onPress={() => go('QulCatalogue')} /></Card>
      <Row>
        {(['Quran editions', 'Tafsir', 'Translations', 'Hadith', 'Linguistics'] as BookCat[]).map(c => (
          <Btn key={c} ghost={cat !== c} label={c} onPress={() => setCat(c)} />
        ))}
      </Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search the library…" accessibilityLabel="Search library" style={inputStyle(theme)} />
      <Row>{langs.map(l => <Btn key={l} ghost={lang !== l} label={l} onPress={() => setLang(l)} />)}</Row>
      <Row>{['All', 'Saved', ...SHELVES].map(sh => <Btn key={sh} ghost={shelf !== sh} label={sh} onPress={() => setShelf(sh)} />)}</Row>
      <Muted>Catalogue live now: {editions.length} editions · {translations.length} translations · {tafsirs.length + qfTafsirs.length} tafsirs ({qfTafsirs.length} Quran Foundation + {tafsirs.length} AlQuran Cloud) · {qfCount} QF translations listed. Counts are computed from the live APIs, never typed in.</Muted>
      {!!(s.recentBooks || []).length && <Muted>Recently shelved: {s.recentBooks.join(' · ')}</Muted>}
      {!!error && <Card><P>{error}</P></Card>}
      {editions.length === 0 && !error && <P>Loading catalogue…</P>}

      {cat === 'Quran editions' && (
        <>
          <Card><H>Mushaf Library — 51 PDF editions</H><P>7 Mushafs · 18 Qira'at · 26 translation Mushafs, streamed from Way2Quran (not bundled; licence labelled in library). Translation Mushafs can be set as your preferred translation edition.</P><Btn label="Open Mushaf Library" onPress={() => go('MushafLibrary')} /></Card>
          <Muted>Print editions below are placeholders pending publisher licence. Text editions are live via AlQuran Cloud; Quran text may be shown freely, unmodified, with source credit.</Muted>
          {MUSHAFS.map(m => (
            <Card key={m.id}><H>{m.name}</H><P>{m.riwayah} · {m.pages} pages</P><Muted>{m.note}</Muted></Card>
          ))}
          <H>Text editions ({quranTexts.length} live)</H>
          {shown(quranTexts).map(e => (
            <Card key={e.identifier}><P>{e.englishName}</P><Muted>{e.language} · {e.identifier} · AlQuran Cloud</Muted>{bookBtns(e.identifier, e.englishName)}</Card>
          ))}
        </>
      )}

      {cat === 'Tafsir' && (
        <>
          <Muted>Selected tafsir is used in Ayah details. Quran Foundation content is displayed in-app under its Developer Terms (no redistribution, cache ≤ 1 week). Golden-scale 82-book catalogue needs per-title licences.</Muted>
          <H>Quran Foundation tafsirs ({qfTafsirs.length} live)</H>
          {qfTafsirs.filter(t => !q || matches(q, t.name, t.language)).map(t => {
            const src = `qf:${t.id}`;
            return (
              <Card key={src}>
                <P>{t.name}</P><Muted>{t.language} · Quran Foundation API</Muted>
                <Btn ghost={s.tafsirSource !== src} label={s.tafsirSource === src ? 'Selected' : 'Use this tafsir'}
                  onPress={() => update({ tafsirSource: src, tafsirName: t.name, recentBooks: [t.name, ...(s.recentBooks || []).filter(x => x !== t.name)].slice(0, 10) })} />
                {bookBtns(src, t.name)}
              </Card>
            );
          })}
          <H>AlQuran Cloud tafsirs ({tafsirs.length} live)</H>
          {shown(tafsirs).map(e => {
            const src = `alquran:${e.identifier}`;
            return (
              <Card key={src}>
                <P>{e.englishName}</P><Muted>{e.language} · {e.identifier} · credit translator/author</Muted>
                <Btn ghost={s.tafsirSource !== src} label={s.tafsirSource === src ? 'Selected' : 'Use this tafsir'}
                  onPress={() => update({ tafsirSource: src, tafsirName: e.englishName, recentBooks: [e.englishName, ...(s.recentBooks || []).filter(x => x !== e.englishName)].slice(0, 10) })} />
                {bookBtns(e.identifier, e.englishName)}
              </Card>
            );
          })}
        </>
      )}

      {cat === 'Translations' && (
        <>
          <Muted>{translations.length} translation editions live via AlQuran Cloud ({qfCount} more listed by Quran Foundation). Translations remain their translators' copyright — credited by name, streamed in-app, not bundled. Selected translation is used in the reader.</Muted>
          {shown(translations).map(e => (
            <Card key={e.identifier}>
              <P>{e.englishName}</P><Muted>{e.language} · {e.identifier}</Muted>
              <Btn ghost={s.translationEdition !== e.identifier}
                label={s.translationEdition === e.identifier ? 'Selected' : 'Use in reader'}
                onPress={() => update({ translationEdition: e.identifier, translationName: e.englishName, recentBooks: [e.englishName, ...(s.recentBooks || []).filter(x => x !== e.englishName)].slice(0, 10) })} />
              {bookBtns(e.identifier, e.englishName)}
            </Card>
          ))}
          {shown(translations).length >= limit && <Btn ghost label={`Show more (showing ${limit})`} onPress={() => setLimit(limit + 60)} />}
        </>
      )}

      {cat === 'Hadith' && (
        <>
          <Muted>Phase 5: 10 collections live via fawazahmed0/hadith-api dataset on jsDelivr (project under The Unlicense; streamed, never bundled). Arabic + reference + named grades, books/chapters, favourites. English restricted: 2026-12-16 audit identified translators per collection, none openly licensed — rights ledger in Hadith library; written terms or licensed replacement before store release. Golden's 32 books need further licensed corpora.</Muted>
          {HADITH_COLLECTIONS.map(c => (
            <Card key={c.id}><H>{c.name}</H><Muted>{c.note}</Muted>
              <Btn ghost label="Open collection" onPress={() => go('HadithCollection', { collection: c.id })} /></Card>
          ))}
        </>
      )}

      {cat === 'Linguistics' && (
        <>
          <Card>
            <H>Word-by-word meanings — live</H>
            <P>Per-word Arabic, transliteration and meaning via Quran Foundation API, in Ayah details (tap “Details” on any ayah in the reader).</P>
            <Muted>Displayed in-app under Quran Foundation Developer Terms; cache ≤ 1 week.</Muted>
          </Card>
          <Card>
            <H>Morphology & linguistics — QuranMorph pack, live</H>
            <P>Amer chose the QuranMorph route (CC BY 4.0, verified on SinaLab 2026-12-16): download-on-request pack with lemma + part-of-speech for 77,429 words, per-word analysis in Ayah details, lemma occurrences, computed root explorer and original grammar lessons. I'rab stays Partial — QuranMorph has no syntax and no parse is invented. QAC (GPL verbatim-only) and MASAQ (CC BY-NC) remain unused.</P>
            <Btn label="Open Morphology & Linguistics" onPress={() => go('Morphology')} />
          </Card>
          <Card>
            <H>Rhetoric (balaghah) · Asbab al-Nuzul — placeholder, named</H>
            <P>No verified open balaghah dataset found. Asbab: Tafsir Center dataset (CC BY 4.0, 201 ayahs) ships as SQLite with no query API — needs a bundled-pack decision. Nothing generated or guessed.</P>
          </Card>
          <Card>
            <H>Mutashabihat (similar verses) — computed, live</H>
            <P>Computed on-device from the Uthmani text itself (normalised token + bigram similarity) in Ayah details. Validated: Ar-Rahman refrain matches at 100%, 94:5 → 94:6 top match, 2:255 → 3:2 among top matches. Labelled computed; scholarly review pending.</P>
          </Card>
          <Card>
            <H>Topics & topic colours — live</H>
            <P>338 topics (QSAC, CC BY 4.0) via islamic.app API in Quran → Search & Topics, with Athar domain colours. LLM-assisted annotation + human review; scholarly review pending.</P>
            <Btn ghost label="Open Search & Topics" onPress={() => go('Search')} />
          </Card>
        </>
      )}
    </Screen>
  );
}

// ---------- Audio catalogue + playlists ----------
export function AudioCatalogue() {
  const { s, update, theme, go } = useApp();
  const { editions, error } = useCatalogue();
  const [cat, setCat] = useState<string>('All');
  const [q, setQ] = useState('');
  const [surahQ, setSurahQ] = useState('');
  const [playing, setPlaying] = useState<string>('');
  const [busy, setBusy] = useState('');
  const [dlOnly, setDlOnly] = useState(false);
  const [queue, setQueue] = useState<number[]>([]);
  const queueRef = useRef<number[]>([]);
  const soundRef = useRef<SoundHandle | null>(null);
  useEffect(() => () => { soundRef.current?.unload().catch(() => {}); }, []);

  const audio = editions.filter(e => e.format === 'audio');
  const reciters = audio.filter(e =>
    (cat === 'All' || reciterCategory(e) === cat) && (!q || matches(q, e.englishName, e.identifier)));
  const selected = audio.find(e => e.identifier === s.reciterEdition);
  const surahs = SURAHS.filter(x => (!surahQ || matches(surahQ, x.name, String(x.n))) &&
    (!dlOnly || !!s.downloads[`surah:${s.reciterEdition}:${x.n}`])).slice(0, 40);
  const downloadedCount = Object.keys(s.downloads).filter(k => k.startsWith(`surah:${s.reciterEdition}:`)).length;

  const playUri = async (uri: string, label: string) => {
    try {
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(uri, () => setPlaying(''));
      setPlaying(label);
    } catch { setPlaying(''); }
  };
  const stop = async () => { await soundRef.current?.stop().catch(() => {}); setPlaying(''); };

  const downloadSurah = async (surah: number) => {
    if (Platform.OS === 'web' || !FileSystem.documentDirectory) { setBusy('Downloads need the mobile app (not web).'); return; }
    const key = `surah:${s.reciterEdition}:${surah}`;
    setBusy(`Downloading surah ${surah}…`);
    try {
      const dir = `${FileSystem.documentDirectory}audio/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
      const dest = `${dir}${s.reciterEdition.replace(/[^a-z0-9.]/gi, '_')}-${surah}.mp3`;
      const res = await FileSystem.downloadAsync(surahAudioUrl(s.reciterEdition, surah), dest);
      if (res.status !== 200) throw new Error(String(res.status));
      update({ downloads: { ...s.downloads, [key]: res.uri } });
      setBusy(`Surah ${surah} downloaded for offline listening.`);
    } catch {
      setBusy('Download failed — this reciter may not have a full-surah file. Streaming still works in the reader.');
    }
  };

  const downloadQueue = async (list: number[]) => {
    queueRef.current = [...list]; setQueue([...list]);
    while (queueRef.current.length) {
      const n = queueRef.current[0];
      await downloadSurah(n);
      queueRef.current = queueRef.current.slice(1); setQueue([...queueRef.current]);
    }
    setBusy('Download queue finished. Downloaded surahs play offline; manage storage in Offline Packs.');
  };
  const removeDownload = async (surah: number) => {
    const key = `surah:${s.reciterEdition}:${surah}`;
    try { await FileSystem.deleteAsync(s.downloads[key], { idempotent: true }); } catch {}
    const next = { ...s.downloads }; delete next[key];
    update({ downloads: next }); setBusy(`Surah ${surah} download removed.`);
  };

  return (
    <Screen title="Audio" sub="Reciters live via Islamic Network CDN · credit the reciter · recordings are streamed, not bundled">
      <Row>
        <Btn ghost label="My playlists" onPress={() => go('Playlists')} />
        <Btn ghost label="Offline packs" onPress={() => go('Offline')} />
        <Btn ghost label="QUL recitations" onPress={() => go('QulCatalogue')} />
        {!!playing && <Btn label={`Stop (${playing})`} onPress={stop} />}
      </Row>
      {!!error && <Card><P>{error}</P></Card>}
      <Card>
        <H>Selected reciter</H>
        <P>{s.reciterName} ({s.reciterEdition}){selected ? ` · ${reciterCategory(selected)}` : ''}</P>
        <Muted>Used for per-ayah audio in the reader (verse-by-verse editions) and full-surah streaming/downloads below. {audio.length} audio editions live; Golden's 200+ with offline packs needs per-reciter rights. Hadr/Haramain/Learning groupings appear only where edition metadata verifies them.</Muted>
      </Card>
      <Row>
        {RECITER_CATEGORIES.map(c => <Btn key={c} ghost={cat !== c} label={c} onPress={() => setCat(c)} />)}
      </Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search reciters…" accessibilityLabel="Search reciters" style={inputStyle(theme)} />
      <Muted>{reciters.length} reciters match. Showing first 40.</Muted>
      {reciters.slice(0, 40).map(e => (
        <Card key={e.identifier}>
          <Row><P>{e.englishName}</P><Badge label={reciterCategory(e)} /></Row>
          <Muted>{e.language} · {e.type === 'versebyverse' ? 'verse by verse (reader highlight)' : 'full surah'} · {e.identifier}</Muted>
          <Btn ghost={s.reciterEdition !== e.identifier} label={s.reciterEdition === e.identifier ? 'Selected' : 'Use this reciter'}
            onPress={() => update({ reciterEdition: e.identifier, reciterName: e.englishName })} />
        </Card>
      ))}
      <H>Full-surah listening & offline</H>
      <TextInput value={surahQ} onChangeText={setSurahQ} placeholder="Search surah…" accessibilityLabel="Search surah for audio" style={inputStyle(theme)} />
      <Row>
        <Btn ghost={!dlOnly} label={`Downloaded (${downloadedCount})`} onPress={() => setDlOnly(!dlOnly)} />
        <Btn ghost label="Download next 5" onPress={() => downloadQueue(SURAHS.filter(x => !s.downloads[`surah:${s.reciterEdition}:${x.n}`]).slice(0, 5).map(x => x.n))} />
        {!!queue.length && <Btn ghost label={`Cancel queue (${queue.length})`} onPress={() => { queueRef.current = []; setQueue([]); setBusy('Queue cancelled after the current file.'); }} />}
      </Row>
      {!!busy && <Muted>{busy}</Muted>}
      {surahs.map(x => {
        const key = `surah:${s.reciterEdition}:${x.n}`;
        const local = s.downloads[key];
        return (
          <Card key={x.n}>
            <P>{x.n}. {x.name}</P>
            <Muted>{local ? 'Downloaded — plays offline' : 'Stream, or download the MP3 to this device'}</Muted>
            <Row>
              <Btn ghost label={playing === x.name ? 'Playing…' : 'Play surah'}
                onPress={() => playUri(local || surahAudioUrl(s.reciterEdition, x.n), x.name)} />
              {!local ? <Btn ghost label="Download" onPress={() => downloadSurah(x.n)} /> : <Btn ghost label="Remove download" onPress={() => removeDownload(x.n)} />}
              <Btn ghost label="Read" onPress={() => go('Reader', { surah: x.n })} />
            </Row>
          </Card>
        );
      })}
      <Card>
        <H>Verse-to-video sharing</H>
        <P>Phase 5: animated ayah card with recitation in Ayah details → Verse video; card image and recitation MP3 export separately in Expo Go. Single MP4 mux needs a native encoder (dev build; ffmpeg-kit retired) — scaffolded in native-video/, unverified, plus reciter-audio export rights.</P>
      </Card>
    </Screen>
  );
}

const AYAH_OFFSETS = (() => { let acc = 0; return SURAHS.map(x => { const o = acc; acc += x.ayahs; return o; }); })();
export const globalAyah = (surah: number, ayah: number) => AYAH_OFFSETS[surah - 1] + ayah;

export function Playlists() {
  const { s, update, theme } = useApp();
  const [name, setName] = useState('');
  const [q, setQ] = useState('');
  const [playing, setPlaying] = useState('');
  const soundRef = useRef<SoundHandle | null>(null);
  useEffect(() => () => { soundRef.current?.unload().catch(() => {}); }, []);
  const lists = s.playlists.length
    ? s.playlists
    : (s.playlist.length ? [{ id: 'legacy', name: 'Reader playlist', items: s.playlist }] : []);

  const playQueue = async (items: string[], index: number, round = 1) => {
    if (index >= items.length) {
      const repeat = s.playlistRepeat ?? 1;
      if (items.length && (repeat === 0 || round < repeat)) { playQueue(items, 0, round + 1); return; }
      setPlaying(''); return;
    }
    const [surah, ayah] = items[index].split(':').map(Number);
    try {
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(
        ayahAudioUrl(s.reciterEdition, globalAyah(surah, ayah)), () => playQueue(items, index + 1, round));
      setPlaying(items[index]);
    } catch { setPlaying(''); }
  };
  const save = (next: typeof lists) => update({ playlists: next, playlist: next[0]?.items ?? [] });

  return (
    <Screen title="Playlists" sub={`Ayah playlists · played with ${s.reciterName} · saved on this device`}>
      <Row>
        <TextInput value={name} onChangeText={setName} placeholder="New playlist name…" accessibilityLabel="New playlist name"
          style={{ ...inputStyle(theme), flex: 1 }} />
        <Btn label="Create" onPress={() => {
          if (!name.trim()) return;
          save([...lists, { id: String(Date.now()), name: name.trim(), items: [] }]);
          setName('');
        }} />
      </Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search playlists…" accessibilityLabel="Search playlists"
        style={{ ...inputStyle(theme) }} />
      <Row>
        <Muted>Repeat queue:</Muted>
        {([[1, 'Once'], [2, '×2'], [3, '×3'], [0, 'Loop']] as [number, string][]).map(([v, label]) => (
          <Btn key={label} ghost={(s.playlistRepeat ?? 1) !== v} label={label} onPress={() => update({ playlistRepeat: v })} />
        ))}
      </Row>
      {!!playing && <Btn label={`Stop (${playing})`} onPress={async () => { await soundRef.current?.stop().catch(() => {}); setPlaying(''); }} />}
      {lists.length === 0 && <Muted>No playlists yet. Create one here, then add ayahs from the reader with “+ Playlist”.</Muted>}
      {lists.filter(l => !q || `${l.name} ${l.items.join(' ')}`.toLowerCase().includes(q.toLowerCase())).map(list => (
        <Card key={list.id}>
          <H>{list.name}</H>
          <Muted>{list.items.length} ayahs{list.items.length ? `: ${list.items.join(' · ')}` : ''}</Muted>
          <Row>
            {!!list.items.length && <Btn ghost label="Play playlist" onPress={() => playQueue(list.items, 0)} />}
            <Btn ghost label="Rename" onPress={() => { if (name.trim()) { save(lists.map(l => l.id === list.id ? { ...l, name: name.trim() } : l)); setName(''); } }} />
            <Btn ghost label="Share list" onPress={() => Share.share({ message: `Quran playlist “${list.name}”: ${list.items.join(' · ') || '(empty)'} — via Quran Tayiba` }).catch(() => {})} />
            <Btn ghost label="Delete playlist" onPress={() => save(lists.filter(l => l.id !== list.id))} />
          </Row>
          <Muted>Rename uses the name field above. Reorder with ↑ ↓.</Muted>
          {list.items.map((item, idx) => (
            <Row key={`${item}-${idx}`}>
              <P style={{ flex: 1 }}>{idx + 1}. {item}</P>
              <Btn ghost label="↑" onPress={() => { if (idx === 0) return; const items = [...list.items]; [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]]; save(lists.map(l => l.id === list.id ? { ...l, items } : l)); }} />
              <Btn ghost label="↓" onPress={() => { if (idx >= list.items.length - 1) return; const items = [...list.items]; [items[idx + 1], items[idx]] = [items[idx], items[idx + 1]]; save(lists.map(l => l.id === list.id ? { ...l, items } : l)); }} />
              <Btn ghost label="Remove" onPress={() => save(lists.map(l =>
                l.id === list.id ? { ...l, items: l.items.filter((_, x) => x !== idx) } : l))} />
            </Row>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

// ---------- Ayah details: translation / tafsir / words / share ----------
export function AyahDetail({ params }: any) {
  const { s, update, theme, go } = useApp();
  const surah: number = params?.surah || 1;
  const ayah: number = params?.ayah || 1;
  const [ar, setAr] = useState<string>(params?.ar || '');
  const [translation, setTranslation] = useState<string>(params?.en || '');
  const [tafsir, setTafsir] = useState('');
  const [words, setWords] = useState<Word[]>([]);
  const [status, setStatus] = useState('');
  const [similar, setSimilar] = useState<SimilarVerse[]>([]);
  const [similarState, setSimilarState] = useState('');
  const shotRef = useRef<ViewShotRef>(null);
  const ref = `${SURAHS[surah - 1].name} ${surah}:${ayah}`;

  useEffect(() => {
    let alive = true;
    if (!ar) fetchAyahEdition('quran-uthmani', surah, ayah).then(t => { if (alive) setAr(t); }).catch(() => {});
    // Downloaded QUL packs win offline; streamed sources are the fallback.
    packAyahText(s.qulTranslation, s.qulPacks?.[s.qulTranslation], surah, ayah)
      .then(t => {
        if (t) { if (alive) setTranslation(t); return; }
        return fetchAyahEdition(s.translationEdition, surah, ayah)
          .then(x => { if (alive) setTranslation(x); });
      }).catch(() => {});
    packAyahText(s.qulTafsir, s.qulPacks?.[s.qulTafsir], surah, ayah)
      .then(t => {
        if (t) { if (alive) setTafsir(t); return; }
        return fetchTafsir(s.tafsirSource, surah, ayah)
          .then(x => { if (alive) setTafsir(x); });
      })
      .catch(() => { if (alive) setTafsir('Could not load tafsir. Check your connection, or choose another tafsir in Books / QUL Catalogue.'); });
    fetchWords(surah, ayah).then(w => { if (alive) setWords(w); }).catch(() => {});
    setSimilarState('Computing similar verses from the Quran text…');
    similarVerses(surah, ayah)
      .then(v => { if (alive) { setSimilar(v); setSimilarState(v.length ? '' : 'No close textual matches above the similarity threshold.'); } })
      .catch(() => { if (alive) setSimilarState('Could not load the Quran text for similarity. Check your connection.'); });
    return () => { alive = false; };
  }, [surah, ayah, s.translationEdition, s.tafsirSource, s.qulTranslation, s.qulTafsir]);

  const shareText = () =>
    Share.share({ message: `${ar}\n\n${translation}\n\n— ${ref} · ${s.translationName}\nShared from ATHAR` }).catch(() => {});
  const shareImage = async () => {
    try {
      if (Platform.OS === 'web') { setStatus('Image sharing needs the mobile app. Text sharing works here.'); return; }
      const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png' });
      else setStatus('Sharing is not available on this device.');
    } catch { setStatus('Could not create the image card.'); }
  };

  return (
    <Screen title={ref} sub="Translation · tafsir · word by word · share">
      <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }}>
        <ScriptureCard>
          <Ar size={30}>{ar} <Text style={{ color: theme.accent, fontSize: 18 }}>﴿{ayah}﴾</Text></Ar>
          <P>{translation}</P>
          <Muted>{ref} · {s.translationName} · ATHAR</Muted>
        </ScriptureCard>
      </ViewShot>
      <Row>
        <Btn label="Share text" onPress={shareText} />
        <Btn ghost label="Share image card" onPress={shareImage} />
        <Btn ghost label="Verse video" onPress={() => go('VerseVideo', { surah, ayah, ar, en: translation, global: globalAyah(surah, ayah) })} />
      </Row>
      {!!status && <Muted>{status}</Muted>}
      <Card>
        <H>Word by word</H>
        {words.length === 0 && <Muted>Loading words… (Quran Foundation API)</Muted>}
        {words.map((w, i) => (
          <Row key={i}>
            <Text style={{ fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 24, lineHeight: 44, color: theme.text, minWidth: 90, textAlign: 'right' }}>{w.ar}</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <P>{w.meaning}</P>
              {!!w.translit && <Muted>{w.translit}</Muted>}
            </View>
          </Row>
        ))}
        <Muted>Word meanings via Quran Foundation. Morphology (lemma + part of speech) is in the card below — QuranMorph CC BY 4.0 pack. Rhetoric/asbab: no verified open API dataset yet.</Muted>
      </Card>
      <MorphologyCard surah={surah} ayah={ayah} />
      <Card>
        <H>Tafsir — {s.tafsirName}</H>
        <P>{tafsir || 'Loading tafsir…'}</P>
        <Muted>Change tafsir or translation in Quran → Books. Content credited to its author/publisher; displayed in-app, not redistributed.</Muted>
      </Card>
      <Card>
        <H>Mutashabihat (similar verses) — computed</H>
        <Muted>Computed on-device from the Uthmani text (normalised token + bigram similarity), not a copied dataset. Scholarly review pending; percentages are textual similarity, not a scholarly ruling.</Muted>
        {!!similarState && <P>{similarState}</P>}
        {similar.map(v => (
          <TouchableOpacity key={`${v.surah}:${v.ayah}`} accessibilityRole="button"
            onPress={() => go('AyahDetail', { surah: v.surah, ayah: v.ayah, ar: v.text })}>
            <View style={{ paddingVertical: 8 }}>
              <Row><Badge label={`${SURAHS[v.surah - 1].name} ${v.surah}:${v.ayah}`} /><Muted> {Math.round(v.score * 100)}% similar</Muted></Row>
              <Ar size={22}>{v.text}</Ar>
            </View>
          </TouchableOpacity>
        ))}
        <Btn ghost label={s.bookmarks.includes(`${surah}:${ayah}`) ? 'Bookmarked' : 'Bookmark ayah'}
          onPress={() => update({
            bookmarks: s.bookmarks.includes(`${surah}:${ayah}`)
              ? s.bookmarks.filter(b => b !== `${surah}:${ayah}`)
              : [...s.bookmarks, `${surah}:${ayah}`],
          })} />
      </Card>
    </Screen>
  );
}
