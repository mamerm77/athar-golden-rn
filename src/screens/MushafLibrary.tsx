import React, { useState } from 'react';
import { Linking, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';
import { MUSHAF_LIBRARY, MushafEdition } from '../data/mushafLibrary';

// Mushaf Library: all 51 downloaded editions, streamed from Way2Quran.
// PDFs are NOT bundled (8.74 GB); redistribution licence not verified —
// personal/reference streaming, credited. Download-to-device opens the
// PDF externally on native; on web the viewer embeds it.
const SECTIONS = ['All', 'Mushafs', "Qira'at", 'Translations', 'Favourites'] as const;

export function MushafLibrary() {
  const { s, update, go } = useApp();
  const [q, setQ] = useState('');
  const [section, setSection] = useState<string>('All');
  const favs = s.favMushafs || [];
  const list = MUSHAF_LIBRARY.filter(e =>
    (section === 'All' || e.section === section || (section === 'Favourites' && favs.includes(e.id))) &&
    (e.title + e.language).toLowerCase().includes(q.toLowerCase()));
  const last = MUSHAF_LIBRARY.find(e => e.id === s.lastMushaf);
  return (
    <Screen title="Mushaf Library" sub="51 editions · 7 Mushafs · 18 Qira'at · 26 translation Mushafs · streamed from Way2Quran, not bundled">
      {!!s.prefTranslationMushaf && (
        <Card><H>Preferred translation Mushaf</H><P>{s.prefTranslationMushaf}</P>
          <Muted>PDF translation edition (distinct from ayah-by-ayah text translations in Books).</Muted></Card>
      )}
      {!!last && (
        <Card><H>Last opened</H><P>{last.title} · {last.size}</P>
          <Btn label="Continue" onPress={() => go('PdfViewer', { id: last.id })} /></Card>
      )}
      <TextInput value={q} onChangeText={setQ} placeholder="Search editions or languages…" accessibilityLabel="Search Mushaf library"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <Row>{SECTIONS.map(x => <Btn key={x} ghost={section !== x} label={x} onPress={() => setSection(x)} />)}</Row>
      {list.map(e => (
        <Card key={e.id}>
          <Row><Badge label={e.section.toUpperCase()} />
            <Text style={{ marginLeft: 8, fontWeight: '700', flex: 1 }}>{e.title}</Text></Row>
          <Muted>{e.language} · PDF {e.size} · source: Way2Quran (media.way2quran.com)</Muted>
          <Row>
            <Btn label="Open PDF" onPress={() => { update({ lastMushaf: e.id }); go('PdfViewer', { id: e.id }); }} />
            <Btn ghost label={favs.includes(e.id) ? '★ Favourite' : '☆ Favourite'}
              onPress={() => update({ favMushafs: favs.includes(e.id) ? favs.filter(x => x !== e.id) : [...favs, e.id] })} />
            {e.section === 'Translations' && (
              <Btn ghost label="Use as translation" onPress={() => {
                update({ prefTranslationMushaf: e.title, lastMushaf: e.id });
                go('PdfViewer', { id: e.id });
              }} />
            )}
          </Row>
        </Card>
      ))}
      {list.length === 0 && <Muted>No editions match.</Muted>}
      <Muted>Licensing: PDFs stream from Way2Quran for personal/reference reading; redistribution licence not verified, nothing is bundled or claimed as owned. Large files (up to 695 MB) — mind mobile data; download on Wi-Fi.</Muted>
    </Screen>
  );
}

export function PdfViewer({ params }: any) {
  const e: MushafEdition | undefined = MUSHAF_LIBRARY.find(x => x.id === params?.id);
  const { update } = useApp();
  if (!e) return <Screen title="Mushaf PDF"><Muted>Edition not found.</Muted></Screen>;
  return (
    <Screen title={e.title} sub={`${e.section} · ${e.language} · PDF ${e.size} · Way2Quran`}>
      {Platform.OS === 'web' ? (
        <View style={{ height: 640, borderRadius: 16, overflow: 'hidden' }}>
          {React.createElement('iframe', { src: e.url, title: e.title, style: { width: '100%', height: '100%', border: 0 } })}
        </View>
      ) : (
        <Card>
          <H>Opens in your PDF viewer</H>
          <P>On this device the PDF opens externally (no in-app PDF engine bundled). Streaming {e.size} — Wi-Fi recommended.</P>
        </Card>
      )}
      <Row>
        <Btn label={Platform.OS === 'web' ? 'Download / open full PDF' : 'Open / download PDF'}
          onPress={() => { update({ lastMushaf: e.id }); Linking.openURL(e.url).catch(() => {}); }} />
        {e.section === 'Translations' && (
          <Btn ghost label="Set as preferred translation"
            onPress={() => update({ prefTranslationMushaf: e.title })} />
        )}
      </Row>
      <Muted>Source credit: Way2Quran (way2quran.com). Personal/reference streaming; redistribution licence not verified.</Muted>
    </Screen>
  );
}
