import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile } from '../components/ui';
import { useApp } from '../store/AppContext';
import { FOUNDATIONS, CALM, SEERAH } from '../data/content';
import { LANGS, TOTAL_KEYS, t } from '../i18n';

export function Me() {
  const { go, s } = useApp();
  return (
    <Screen title="Me" sub="Your worship, plans and settings — guest-first, on this device">
      <Card>
        <H>Today</H>
        <P>
          Last read {s.lastRead} · {s.bookmarks.length} bookmarks · istighfar {s.istighfar.toLocaleString()}
        </P>
        <Btn label="Open tracker" onPress={() => go('Tracker')} />
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Tools" route="Tools" />
        <Tile label="Tracker" route="Tracker" />
        <Tile label="Khatmah" route="Khatmah" />
        <Tile label="Statistics" route="Statistics" />
        <Tile label="Zakat" route="Zakat" />
        <Tile label="Calm" route="Calm" />
        <Tile label="Learn" route="Learn" />
        <Tile label="Sadaqa" route="Sadaqa" />
        <Tile label="My Duas" route="Personal" />
        <Tile label="Offline Packs" route="Offline" />
        <Tile label="Widgets" route="Widgets" />
        <Tile label="Settings" route="Settings" />
      </View>
      <Card>
        <H>Look &amp; Feel</H>
        <P>Golden is the main design. Other design packs live here, not in the tab bar.</P>
        <Btn ghost label="Choose design" onPress={() => go('Designs')} />
      </Card>
    </Screen>
  );
}

export function Tracker() {
  const { s, update, logActivity } = useApp();
  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  return (
    <Screen title="Worship Tracker & Qada" sub="Honest counts · mercy for illness, travel and grief">
      {prayers.map(p => (
        <Card key={p}>
          <Row>
            <Text style={{ fontWeight: '800', fontSize: 17 }}>{p}</Text>
            <Btn
              ghost={!s.prayed[p]}
              label={s.prayed[p] ? 'Prayed ✓' : 'Mark prayed'}
              onPress={() => { if (!s.prayed[p]) logActivity({ prayers: 1 }); update({ prayed: { ...s.prayed, [p]: !s.prayed[p] } }); }}
            />
          </Row>
          <Row>
            <P>Qada owed: {s.qada[p] || 0}</P>
            <Btn ghost label="+1 owed" onPress={() => update({ qada: { ...s.qada, [p]: (s.qada[p] || 0) + 1 } })} />
            <Btn ghost label="Made up" onPress={() => update({ qada: { ...s.qada, [p]: Math.max(0, (s.qada[p] || 0) - 1) } })} />
          </Row>
        </Card>
      ))}
      <Card>
        <H>Fasting</H>
        <P>Make-up fasts owed: {s.fasts}</P>
        <Row>
          <Btn ghost label="+1 owed" onPress={() => update({ fasts: s.fasts + 1 })} />
          <Btn ghost label="Fasted" onPress={() => update({ fasts: Math.max(0, s.fasts - 1) })} />
        </Row>
      </Card>
      <Muted>Prayed marks credit today's statistics (Me → Statistics). The toggle set itself is single-day in this MVP.</Muted>
    </Screen>
  );
}

export function Zakat() {
  const [cash, setCash] = useState('100000');
  const [gold, setGold] = useState('0');
  const [debts, setDebts] = useState('0');
  const total = Math.max(0, (+cash || 0) + (+gold || 0) - (+debts || 0));
  const due = total * 0.025;
  const fields: [string, string, (v: string) => void][] = [
    ['Cash & savings (AED)', cash, setCash],
    ['Gold/silver/business (AED)', gold, setGold],
    ['Debts owed (AED)', debts, setDebts],
  ];
  return (
    <Screen title="Zakat Calculator" sub="2.5% · nisab gold 85g / silver 595g · not a fatwa">
      {fields.map(([label, value, setter]) => (
        <Card key={label}>
          <P>{label}</P>
          <TextInput
            value={value} onChangeText={setter} keyboardType="numeric" accessibilityLabel={label}
            style={{ borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 18, minHeight: 52 }}
          />
        </Card>
      ))}
      <Card>
        <H>Zakat due: AED {due.toLocaleString(undefined, { maximumFractionDigits: 2 })}</H>
        <Muted>Nisab threshold, hawl and edge cases require scholarly review; live gold price not wired.</Muted>
      </Card>
    </Screen>
  );
}

export function Calm() {
  return (
    <Screen title="Calm" sub="Breathing, sleep and grief — with mercy">
      {CALM.map(c => (
        <Card key={c}>
          <H>{c}</H>
          <Muted>Licensed audio placeholder</Muted>
        </Card>
      ))}
    </Screen>
  );
}

export function Foundations() {
  return (
    <Screen title="Foundations & Learn" sub="New-Muslim pathway · reviewer-badged before release">
      {FOUNDATIONS.map(c => <Card key={c}><H>{c}</H></Card>)}
      <H>Seerah</H>
      {SEERAH.map(c => <Card key={c}><P>{c}</P></Card>)}
      <Muted>Lesson content is a placeholder outline; Qaida/kids curriculum needs licensed, reviewed material.</Muted>
    </Screen>
  );
}

export function Sadaqa() {
  const { s, update } = useApp();
  const [amt, setAmt] = useState('');
  return (
    <Screen title="Sadaqa & Giving Ledger" sub="Quran Tayiba never holds funds — no custody, no commission">
      <Card>
        <H>Private giving ledger</H>
        {s.ledger.length === 0 && <Muted>Nothing logged yet.</Muted>}
        {s.ledger.map((l, i) => <P key={i}>{l.label}: AED {l.amount}</P>)}
        <TextInput
          value={amt} onChangeText={setAmt} placeholder="Amount AED" keyboardType="numeric"
          accessibilityLabel="Sadaqa amount"
          style={{ borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 52 }}
        />
        <Btn
          label="Log gift privately"
          onPress={() => { if (+amt) update({ ledger: [...s.ledger, { label: 'Sadaqa', amount: +amt }] }); setAmt(''); }}
        />
      </Card>
      <Muted>Vetted-partner giving links need charity verification + scholarly gate — not shipped as a placeholder button.</Muted>
    </Screen>
  );
}

const METHODS: [number, string][] = [
  [8, 'UAE (Gulf)'], [4, 'Umm al-Qura (Makkah)'], [3, 'Muslim World League'],
  [2, 'ISNA (North America)'], [5, 'Egyptian'], [1, 'Karachi'],
];
export function Settings() {
  const { go, s, update, theme } = useApp();
  const input = {
    borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 14,
    color: theme.text, minHeight: 52, backgroundColor: theme.card,
  } as const;
  return (
    <Screen title={t(s.language, 'settings')} sub="Guest-first · no analytics · sacred content free">
      <Card>
        <H>{t(s.language, 'lookAndFeel')}</H>
        <P>Design pack: {theme.name}</P>
        <Btn label={t(s.language, 'chooseDesign')} onPress={() => go('Designs')} />
      </Card>
      <Card>
        <H>{t(s.language, 'language')}</H>
        <Row>
          {LANGS.map(({ code, label, rtl, coverage }) => (
            <Btn
              key={code}
              ghost={s.language !== code}
              label={`${label} · ${coverage}%${rtl ? ' · RTL' : ''}`}
              onPress={() => update({ language: code })}
            />
          ))}
        </Row>
        <Muted>
          {LANGS.length} languages here (English + {LANGS.length - 1} core packs) of Golden's 27. Coverage % is computed
          from the {TOTAL_KEYS} core UI strings only — most in-app content is still English. Translations are
          machine-assisted and pending native-speaker review. RTL: Arabic, Urdu, Persian; restart may be needed
          for full RTL mirroring on device.
        </Muted>
      </Card>
      <Card>
        <H>Prayer location &amp; method</H>
        <P>City</P>
        <TextInput value={s.city} onChangeText={v => update({ city: v })} style={input} accessibilityLabel="City" />
        <P>Country</P>
        <TextInput value={s.country} onChangeText={v => update({ country: v })} style={input} accessibilityLabel="Country" />
        <Row>
          {METHODS.map(([id, label]) => (
            <Btn key={id} ghost={s.prayerMethod !== id} label={label} onPress={() => update({ prayerMethod: id })} />
          ))}
        </Row>
      </Card>
      <Card>
        <H>{t(s.language, 'reader')}</H>
        <P>Arabic size {s.readerFontSize} · adjust with A−/A+ in the reader. Bundled Noto Naskh Arabic (OFL) since Phase 2.</P>
      </Card>
      <Card>
        <H>{t(s.language, 'privacy')}</H>
        <P>All data stays on this device (AsyncStorage). No account, no tracking. Export/delete tools are a release task.</P>
      </Card>
      <Card>
        <H>Internal QA</H>
        <Muted>Feature Index is a build-coverage tool, not shipped navigation.</Muted>
        <Btn ghost label="Open Feature Index (internal)" onPress={() => go('Index')} />
      </Card>
    </Screen>
  );
}
