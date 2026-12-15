import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile } from '../components/ui';
import { useApp } from '../store/AppContext';
import { FOUNDATIONS, CALM, SEERAH } from '../data/content';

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
        <Tile label="Tracker" route="Tracker" />
        <Tile label="Khatmah" route="Khatmah" />
        <Tile label="Zakat" route="Zakat" />
        <Tile label="Calm" route="Calm" />
        <Tile label="Learn" route="Foundations" />
        <Tile label="Sadaqa" route="Sadaqa" />
        <Tile label="My Duas" route="Personal" />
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
  const { s, update } = useApp();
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
              onPress={() => update({ prayed: { ...s.prayed, [p]: !s.prayed[p] } })}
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
      <Muted>Note: prayed marks are a single-day set in this MVP; dated history lands with the stats pack.</Muted>
    </Screen>
  );
}

export function Khatmah() {
  const { s, update } = useApp();
  const days = s.khatmahDays;
  const per = Math.ceil(604 / days);
  const end = Math.min(604, s.khatmahStartPage + per - 1);
  const today = new Date().toISOString().slice(0, 10);
  const doneToday = s.khatmahDoneOn === today;
  return (
    <Screen title="Khatmah Planner" sub="Pick a pace · missed a day? Extend — never auto-escalate">
      <Row>
        {[3, 5, 7, 10, 14, 15, 21, 29, 30, 60].map(d => (
          <Btn key={d} ghost={days !== d} label={`${d}d`} onPress={() => update({ khatmahDays: d })} />
        ))}
      </Row>
      <Card>
        <H>{days} days → ~{per} pages/day</H>
        <P>
          Today's wird: pages {s.khatmahStartPage}–{end} of 604
          {doneToday ? ' · done today, alhamdulillah' : ''}
        </P>
        {!doneToday && (
          <Btn
            label="Mark today's wird done"
            onPress={() => update({ khatmahDoneOn: today, khatmahStartPage: end >= 604 ? 1 : end + 1 })}
          />
        )}
        <Btn ghost label="Restart from page 1" onPress={() => update({ khatmahStartPage: 1, khatmahDoneOn: '' })} />
      </Card>
      <Muted>Group khatmah, reminders and dua al-khatm: next phase (see PARITY.md).</Muted>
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
    <Screen title="Sadaqa & Giving Ledger" sub="ATHAR never holds funds">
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
    <Screen title="Settings" sub="Guest-first · no analytics · sacred content free">
      <Card>
        <H>Look &amp; Feel</H>
        <P>Design pack: {theme.name}</P>
        <Btn label="Choose design" onPress={() => go('Designs')} />
      </Card>
      <Card>
        <H>Language</H>
        <Row>
          {([['en', 'English'], ['ar', 'العربية'], ['ur', 'اردو']] as const).map(([code, label]) => (
            <Btn key={code} ghost={s.language !== code} label={label} onPress={() => update({ language: code })} />
          ))}
        </Row>
        <Muted>Preference saved. Full UI translation packs (Golden has 27 languages) are a licensed-content phase — interface is English in this MVP.</Muted>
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
        <H>Reader</H>
        <P>Arabic size {s.readerFontSize} · adjust with A−/A+ in the reader. Noto Naskh Arabic bundling is a release task (ATH-01).</P>
      </Card>
      <Card>
        <H>Privacy</H>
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
