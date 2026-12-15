import React from 'react';
import { View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile } from '../components/ui';
import { useApp } from '../store/AppContext';

// Phase 12 — deepen Partial: data/provider depth, reader depth, offline,
// Ramadan/Imsakiyah, halal/mosque filters, e-library shelves, Qaida
// practice, original Visual Quran looks, Hisn organisation. Promotions are
// scoped and evidenced in PARITY.md; licence/review/native blockers remain
// labelled on their own screens.
export function Phase12Hub() {
  const { go } = useApp();
  return (
    <Screen title="Phase 12 — Deepened" sub="Ramadan imsakiyah · finders with filters · reader modes · offline backup">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Ramadan & Imsakiyah" route="Ramadan" />
        <Tile label="Halal Nearby" route="Nearby" />
        <Tile label="Mosques" route="Mosques" />
        <Tile label="Books & Shelves" route="Books" />
        <Tile label="Audio Offline" route="Audio" />
        <Tile label="Academy" route="Learn" />
        <Tile label="Qaida Practice" route="Qaida" />
        <Tile label="Offline & Backup" route="Offline" />
        <Tile label="Reader Modes" route="Reader" />
        <Tile label="Ayah for my Heart" route="Deck" />
        <Tile label="Calm Breathing" route="Calm" />
        <Tile label="Fajr Challenge" route="Fajr" />
        <Tile label="Qibla Globe/Blind" route="Qibla" />
        <Tile label="Athkar / Hisn" route="Athkar" />
        <Tile label="Visual Quran" route="VisualQuran" />
        <Tile label="Directory" route="Directory" />
      </View>
      <Card>
        <H>What deepened</H>
        <P>30-day imsakiyah with fasting toggles and share; halal/mosque search, kind/claim/radius filters, saved places, directions; e-library shelves, saved books, language filter and live catalogue counts; audio download queue and downloaded-only view; reader flowing/focus modes with a customisable toolbar; mood-based Ayah Deck fetched live; breathing timer; Fajr challenges with accessible equivalents; Qibla globe/map/blind modes; Hisn categories, recent and completion dates; offline inventory by source plus backup export/import.</P>
        <Muted>Still blocked honestly: licensed editions/audio, scholarly and native-speaker review, native shell (widgets/Watch/TV/car), accounts/sync. See Directory notes per feature.</Muted>
        <Row><Btn ghost label="Feature Directory" onPress={() => go('Directory')} /></Row>
      </Card>
    </Screen>
  );
}
