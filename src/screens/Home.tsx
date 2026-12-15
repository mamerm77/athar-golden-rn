import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, ScriptureCard, ArchHero, H, P, Muted, Ar, Btn, Row, Tile, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';
import { fetchPrayer, fetchDailyAyah, nextPrayer, formatCountdown, PRAYER_ORDER, PrayerData } from '../services/api';

const FALLBACK = { Fajr: '05:33', Sunrise: '06:53', Dhuhr: '12:16', Asr: '15:14', Maghrib: '17:34', Isha: '18:54' };

export default function Home() {
  const { theme, s, go, update } = useApp();
  const [prayer, setPrayer] = useState<PrayerData | null>(null);
  const [prayerError, setPrayerError] = useState(false);
  const [ayah, setAyah] = useState<any>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    fetchPrayer(s.city, s.country, s.prayerMethod).then(setPrayer).catch(() => setPrayerError(true));
    fetchDailyAyah().then(setAyah).catch(() => {});
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, [s.city, s.country, s.prayerMethod]);

  const t = prayer?.timings || FALLBACK;
  const next = nextPrayer(t, now);
  const hijri = prayer?.date?.hijri
    ? `${prayer.date.hijri.day} ${prayer.date.hijri.month.en} ${prayer.date.hijri.year} AH`
    : 'Hijri date loading…';
  const hour = now.getHours();
  const dueAzkar = hour < 12 ? { label: 'Morning Azkar', id: 'morning' } : hour < 19 ? { label: 'Evening Azkar', id: 'evening' } : { label: 'Before Sleeping', id: 'sleep' };
  const pagesPerDay = Math.ceil(604 / s.khatmahDays);
  const wirdEnd = Math.min(604, s.khatmahStartPage + pagesPerDay - 1);
  const today = now.toISOString().slice(0, 10);
  const wirdDone = s.khatmahDoneOn === today;

  return (
    <Screen title="Quran Tayiba" sub="Quran · Dhikr · Prayer — your day, in sequence">
      <ArchHero>
        <Badge label={`NEXT PRAYER · ${s.city.toUpperCase()}`} />
        <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 10 }}>
          {next.name} {next.time}
        </Text>
        <Text style={{ color: theme.gold, fontSize: 17, fontWeight: '700', marginTop: 4 }}>
          {formatCountdown(next.inMinutes)}{next.tomorrow ? ' (tomorrow)' : ''}
        </Text>
        <Text style={{ color: '#E8E3D0', marginTop: 8 }}>{hijri}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 }}>
          {prayerError ? 'Offline — showing saved example times for Dubai. ' : ''}Source: Aladhan · method {s.prayerMethod}
        </Text>
        <Row>
          {PRAYER_ORDER.map(k => (
            <Text key={k} style={{ color: k === next.name ? theme.gold : '#fff', marginHorizontal: 6, marginTop: 10, fontWeight: k === next.name ? '800' : '400' }}>
              {k} {(t[k] || '').slice(0, 5)}
            </Text>
          ))}
        </Row>
      </ArchHero>

      {!s.onboarded && (
        <Card>
          <H>Welcome to Quran Tayiba</H>
          <P>Guest-first — no account, no ads, your data stays on this device. Five tabs: Home, Quran, Dhikr, Prayer, Me. Set your city and prayer method in Me → Settings, choose a design in Look &amp; Feel, and read the Mushaf or flowing reader from the Quran tab.</P>
          <Row>
            <Btn label="Start reading" onPress={() => { update({ onboarded: true }); go('Reader', { surah: s.lastReadSurah }); }} />
            <Btn ghost label="Settings" onPress={() => { update({ onboarded: true }); go('Settings'); }} />
            <Btn ghost label="Skip" onPress={() => update({ onboarded: true })} />
          </Row>
        </Card>
      )}
      <Card>
        <H>Daily plan</H>
        <P>{next.name} {next.time} next · {dueAzkar.label} due now · wird pages {s.khatmahStartPage}–{wirdEnd}{wirdDone ? ' done ✓' : ''} · continue {s.lastRead}</P>
        <Muted>Blessed times today: Fajr {(t.Fajr || '').slice(0, 5)} · Maghrib {(t.Maghrib || '').slice(0, 5)} · last third of the night before Fajr — timings from Aladhan, method {s.prayerMethod}.</Muted>
        <Row>
          <Btn ghost label={dueAzkar.label} onPress={() => go('AzkarSet', { id: dueAzkar.id })} />
          <Btn ghost label="Friday rhythm" onPress={() => go('Friday')} />
          <Btn ghost label="Daily ayah archive" onPress={() => go('Archive')} />
        </Row>
      </Card>
      <Card>
        <H>Continue reading</H>
        <P>{s.lastRead}</P>
        <Btn label="Resume in Quran" onPress={() => go('Reader', { surah: s.lastReadSurah })} />
      </Card>

      <Card>
        <H>Today's wird</H>
        <P>
          Khatmah {s.khatmahDays} days · pages {s.khatmahStartPage}–{wirdEnd} today
          {wirdDone ? ' · done, alhamdulillah' : ''}
        </P>
        <Row>
          {!wirdDone && (
            <Btn
              ghost
              label="Mark wird done"
              onPress={() => update({ khatmahDoneOn: today, khatmahStartPage: wirdEnd >= 604 ? 1 : wirdEnd + 1 })}
            />
          )}
          <Btn ghost label="Khatmah plan" onPress={() => go('Khatmah')} />
          <Btn ghost label={dueAzkar.label} onPress={() => go('AzkarSet', { id: dueAzkar.id })} />
        </Row>
      </Card>

      <ScriptureCard>
        <H>Daily Ayah</H>
        {ayah ? (
          <>
            <Ar>{ayah.ar}</Ar>
            <P>{ayah.en}</P>
            <Muted>{ayah.ref} · Saheeh International via AlQuran Cloud (licence check before release)</Muted>
            <Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: ayah.surah })} />
          </>
        ) : (
          <P>Loading daily ayah… (needs connection first time)</P>
        )}
      </ScriptureCard>

      <H>Today{s.simpleMode ? ' · simple mode' : ''}</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Quran" route="Quran" />
        <Tile label="Mushafs" route="Mushaf" />
        <Tile label="Mushaf Library (51)" route="MushafLibrary" />
        <Tile label="Dhikr" route="Dhikr" />
        <Tile label="Prayer" route="Prayer" />
        <Tile label="Qibla" route="Qibla" />
        <Tile label="Ramadan" route="Ramadan" />
        <Tile label="Tracker" route="Tracker" />
        <Tile label="Sadaqa" route="Sadaqa" />
        <Tile label="Tools" route="Tools" />
        <Tile label="Learn" route="Learn" />
        <Tile label="Hajj & Umrah" route="Hajj" />
        <Tile label="Friday" route="Friday" />
        <Tile label="Directory" route="Directory" />
        <Tile label="Events" route="Events" />
        {!s.simpleMode && <Tile label="Halal Nearby" route="Nearby" />}
        <Tile label="Focus Clock" route="DeskClock" />
        {!s.simpleMode && <Tile label="Cards" route="ShareCards" />}
        <Tile label="Hifz Review" route="HifzReview" />
        <Tile label="Journal" route="Journal" />
        <Tile label="More" route="MoreTools" />
        {!s.simpleMode && <Tile label="Family & More" route="Phase9" />}
        {!s.simpleMode && <Tile label="Plan Phase 10" route="Phase10" />}
        {!s.simpleMode && <Tile label="Phase 12 Deepened" route="Phase12" />}
        {!s.simpleMode && <Tile label="Phase 13 Deepened" route="Phase13" />}
        <Tile label="Masjid Mode" route="MasjidMode" />
        <Tile label="Me" route="Me" />
      </View>

      <Card>
        <H>Istighfar</H>
        <P>{s.istighfar.toLocaleString()} counted — a private journey, no streaks, no shame.</P>
        <Btn ghost label="Count istighfar" onPress={() => go('Tasbih')} />
      </Card>
    </Screen>
  );
}
