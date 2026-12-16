import React, { useRef, useState } from 'react';
import { Linking, Platform, Text, TextInput, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { Screen, Card, H, P, Muted, Btn, Row, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';
import { MUSHAF_LIBRARY, MushafEdition } from '../data/mushafLibrary';

// Amer's Mushaf Library design:
// - 25 Arabic editions (7 Mushafs + 18 Qira'at) included by default: open
//   immediately, no add/download step. (Streamed/cached from Way2Quran —
//   GBs are not literally in the binary; labelled honestly.)
// - 26 translation books NOT included: ADD (+) -> Download option -> only
//   on Download does the book download into the app (progress, size shown
//   first, cancel/delete, persisted), then readable offline + selectable
//   as translation. Undownloaded translations are not readable/selectable.
// Licensing: Way2Quran source credit; redistribution licence not verified.

const SECTIONS = ['Arabic (included)', 'Translations (add)', 'Downloaded', 'Favourites'] as const;
const webBlobs: Record<number, string> = {}; // web session blob URLs

export function MushafLibrary() {
  const { s, update, go } = useApp();
  const [q, setQ] = useState('');
  const [section, setSection] = useState<string>('Arabic (included)');
  const [addOpen, setAddOpen] = useState<number | null>(null);
  const [progress, setProgress] = useState<Record<number, number>>({});
  const [error, setError] = useState('');
  const cancelRef = useRef<Record<number, boolean>>({});
  const favs = s.favMushafs || [];
  const downloaded = s.downloadedTranslations || {};
  const isArabic = (e: MushafEdition) => e.section !== 'Translations';
  const list = MUSHAF_LIBRARY.filter(e => {
    const inSection =
      section === 'Arabic (included)' ? isArabic(e) :
      section === 'Translations (add)' ? e.section === 'Translations' :
      section === 'Downloaded' ? !!downloaded[e.id] :
      favs.includes(e.id);
    return inSection && (e.title + e.language).toLowerCase().includes(q.toLowerCase());
  });
  const storageMB = Object.values(downloaded).reduce((a, d: any) => a + (d.sizeMB || 0), 0);
  const last = MUSHAF_LIBRARY.find(e => e.id === s.lastMushaf);

  const download = async (e: MushafEdition) => {
    setError(''); cancelRef.current[e.id] = false;
    setProgress(p => ({ ...p, [e.id]: 0 }));
    try {
      let uri = '';
      if (Platform.OS === 'web') {
        const res = await fetch(e.url);
        if (!res.ok || !res.body) throw new Error(`Download failed (${res.status})`);
        const total = Number(res.headers.get('content-length') || 0);
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = []; let got = 0;
        for (;;) {
          if (cancelRef.current[e.id]) { await reader.cancel(); throw new Error('cancelled'); }
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value); got += value.length;
          if (total) setProgress(p => ({ ...p, [e.id]: Math.round((got / total) * 100) }));
        }
        uri = URL.createObjectURL(new Blob(chunks as any, { type: 'application/pdf' }));
        webBlobs[e.id] = uri;
      } else {
        if (!FileSystem.documentDirectory) throw new Error('No document storage on this device.');
        const dir = `${FileSystem.documentDirectory}mushafs/`;
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
        const dest = dir + e.file;
        const dl = FileSystem.createDownloadResumable(e.url, dest, {}, pr => {
          if (pr.totalBytesExpectedToWrite > 0)
            setProgress(p => ({ ...p, [e.id]: Math.round((pr.totalBytesWritten / pr.totalBytesExpectedToWrite) * 100) }));
        });
        const iv = setInterval(() => { if (cancelRef.current[e.id]) { dl.pauseAsync().catch(() => {}); clearInterval(iv); } }, 500);
        const res = await dl.downloadAsync();
        clearInterval(iv);
        if (cancelRef.current[e.id]) { await FileSystem.deleteAsync(dest, { idempotent: true }).catch(() => {}); throw new Error('cancelled'); }
        if (!res?.uri) throw new Error('Download did not complete.');
        uri = res.uri;
      }
      update({ downloadedTranslations: { ...downloaded, [e.id]: { uri, sizeMB: parseFloat(e.size), at: Date.now() } } });
      setAddOpen(null);
    } catch (err: any) {
      if (err?.message !== 'cancelled') setError(`${e.title}: ${err?.message || 'download failed'}`);
    } finally {
      setProgress(p => { const n = { ...p }; delete n[e.id]; return n; });
    }
  };

  const remove = async (e: MushafEdition) => {
    const d = downloaded[e.id];
    if (d?.uri && Platform.OS !== 'web') await FileSystem.deleteAsync(d.uri, { idempotent: true }).catch(() => {});
    if (webBlobs[e.id]) { URL.revokeObjectURL(webBlobs[e.id]); delete webBlobs[e.id]; }
    const n = { ...downloaded }; delete n[e.id];
    update({ downloadedTranslations: n, ...(s.prefTranslationMushaf === e.title ? { prefTranslationMushaf: '' } : {}) });
  };

  const open = (e: MushafEdition) => { update({ lastMushaf: e.id }); go('PdfViewer', { id: e.id }); };

  return (
    <Screen title="Mushaf Library" sub="25 Arabic editions included · 26 translation books to add · Way2Quran">
      {!!s.prefTranslationMushaf && (
        <Card><H>Preferred translation</H><P>{s.prefTranslationMushaf}</P>
          <Muted>Downloaded translation Mushaf (distinct from ayah-by-ayah text translations in Books).</Muted></Card>
      )}
      {!!last && isArabic(last) && (
        <Card><H>Last opened</H><P>{last.title} · {last.size}</P><Btn label="Continue reading" onPress={() => open(last)} /></Card>
      )}
      <TextInput value={q} onChangeText={setQ} placeholder="Search editions or languages…" accessibilityLabel="Search Mushaf library"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <Row>{SECTIONS.map(x => <Btn key={x} ghost={section !== x} label={x} onPress={() => setSection(x)} />)}</Row>
      {section === 'Downloaded' && (
        <Card><H>Downloaded translations</H>
          <P>{Object.keys(downloaded).length} book(s) · {storageMB.toFixed(1)} MB used</P>
          <Muted>Remove any book below to free space. {Platform.OS === 'web' ? 'On web, downloads live in this browser session storage and may need re-downloading after it is cleared.' : 'Stored in app documents, readable offline.'}</Muted>
        </Card>
      )}
      {!!error && <Card><P>{error}</P></Card>}
      {list.map(e => {
        const dl = downloaded[e.id];
        const pct = progress[e.id];
        return (
          <Card key={e.id}>
            <Row><Badge label={isArabic(e) ? 'INCLUDED' : dl ? 'DOWNLOADED' : 'ADD'} />
              <Badge label={e.section.toUpperCase()} />
              <Text style={{ marginLeft: 8, fontWeight: '700', flex: 1 }}>{e.title}</Text></Row>
            <Muted>{e.language} · PDF {e.size} · Way2Quran</Muted>
            {pct !== undefined ? (
              <>
                <P>Downloading… {pct}% of {e.size}</P>
                <Btn ghost label="Cancel download" onPress={() => { cancelRef.current[e.id] = true; }} />
              </>
            ) : isArabic(e) ? (
              <Row>
                <Btn label="Read now" onPress={() => open(e)} />
                <Btn ghost label={favs.includes(e.id) ? '★ Favourite' : '☆ Favourite'}
                  onPress={() => update({ favMushafs: favs.includes(e.id) ? favs.filter(x => x !== e.id) : [...favs, e.id] })} />
              </Row>
            ) : dl ? (
              <Row>
                <Btn label="Read (downloaded)" onPress={() => open(e)} />
                <Btn ghost label="Use as translation" onPress={() => { update({ prefTranslationMushaf: e.title }); open(e); }} />
                <Btn ghost label="Remove" onPress={() => remove(e)} />
              </Row>
            ) : addOpen === e.id ? (
              <>
                <P>Add “{e.title}” to your library? Download size: {e.size}. It becomes readable offline and selectable as a translation only after downloading.</P>
                <Row>
                  <Btn label={`Download (${e.size})`} onPress={() => download(e)} />
                  <Btn ghost label="Not now" onPress={() => setAddOpen(null)} />
                </Row>
              </>
            ) : (
              <Row>
                <Btn label="＋ Add" onPress={() => setAddOpen(e.id)} />
                <Muted>Not included yet — add to download.</Muted>
              </Row>
            )}
          </Card>
        );
      })}
      {list.length === 0 && <Muted>Nothing here yet.</Muted>}
      <Muted>Arabic editions open immediately (streamed/cached from Way2Quran; the 8.74 GB set is not inside the app binary). Translation books download only when you choose. Source credit: Way2Quran; redistribution licence not verified — personal/reference use.</Muted>
    </Screen>
  );
}

export function PdfViewer({ params }: any) {
  const { s, update, go } = useApp();
  const e: MushafEdition | undefined = MUSHAF_LIBRARY.find(x => x.id === params?.id);
  if (!e) return <Screen title="Mushaf PDF"><Muted>Edition not found.</Muted></Screen>;
  const dl = (s.downloadedTranslations || {})[e.id];
  if (e.section === 'Translations' && !dl) {
    return (
      <Screen title={e.title} sub="Translation book — not downloaded yet">
        <Card><H>Add this translation first</H>
          <P>“{e.title}” ({e.size}) is not included by default. Add and download it in the Mushaf Library to read it offline and select it as your translation.</P>
          <Btn label="Go to Mushaf Library" onPress={() => go('MushafLibrary')} />
        </Card>
      </Screen>
    );
  }
  const src = dl ? (webBlobs[e.id] || dl.uri) : e.url;
  return (
    <Screen title={e.title} sub={`${e.section} · ${e.language} · PDF ${e.size} · ${dl ? 'downloaded, offline' : 'included, streamed'} · Way2Quran`}>
      {Platform.OS === 'web' ? (
        <View style={{ height: 640, borderRadius: 16, overflow: 'hidden' }}>
          {React.createElement('iframe', { src, title: e.title, style: { width: '100%', height: '100%', border: 0 } })}
        </View>
      ) : (
        <Card><H>Opens in your PDF viewer</H>
          <P>{dl ? 'Downloaded into the app — opens offline.' : `Included edition, streamed (${e.size}) — Wi-Fi recommended first open.`}</P></Card>
      )}
      <Row>
        <Btn label={Platform.OS === 'web' ? 'Open full PDF' : 'Open PDF'}
          onPress={() => { update({ lastMushaf: e.id }); Linking.openURL(src).catch(() => {}); }} />
        {e.section === 'Translations' && !!dl && (
          <Btn ghost label="Set as preferred translation" onPress={() => update({ prefTranslationMushaf: e.title })} />
        )}
      </Row>
      <Muted>Source credit: Way2Quran (way2quran.com). Personal/reference use; redistribution licence not verified.</Muted>
    </Screen>
  );
}
