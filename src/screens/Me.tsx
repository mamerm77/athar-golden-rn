import React, { useEffect, useRef, useState } from 'react';
import { Share, Text, TextInput, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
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
  const today = todayKey();
  const [date, setDate] = useState(today);
  const shift = (n: number) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); const k = todayKey(d); if (k <= today) setDate(k); };
  const dayPrayed = date === today ? s.prayed : (s.prayedHistory?.[date] || {});
  const toggle = (p: string) => {
    const next = { ...dayPrayed, [p]: !dayPrayed[p] };
    if (date === today) {
      if (!s.prayed[p]) logActivity({ prayers: 1 });
      update({ prayed: next, prayedHistory: { ...(s.prayedHistory || {}), [today]: next } });
    } else update({ prayedHistory: { ...(s.prayedHistory || {}), [date]: next } });
  };
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = todayKey(d);
    const rec = k === today ? s.prayed : (s.prayedHistory?.[k] || {});
    return { k, n: prayers.filter(p => rec[p]).length };
  });
  return (
    <Screen title="Worship Tracker & Qada" sub="Dated history · honest counts · mercy for illness, travel and grief">
      <Card>
        <H>{date === today ? `Today · ${date}` : date}</H>
        <Row>
          <Btn ghost label="‹ Previous day" onPress={() => shift(-1)} />
          <Btn ghost label="Next day ›" onPress={() => shift(1)} />
          {date !== today && <Btn ghost label="Back to today" onPress={() => setDate(today)} />}
        </Row>
        <Muted>Last 7 days: {last7.map(d => `${d.k.slice(5)} ${d.n}/5`).join(' · ')}</Muted>
      </Card>
      {prayers.map(p => (
        <Card key={p}>
          <Row>
            <Text style={{ fontWeight: '800', fontSize: 17, flex: 1 }}>{p}</Text>
            <Btn ghost={!dayPrayed[p]} label={dayPrayed[p] ? 'Prayed ✓' : 'Mark prayed'} onPress={() => toggle(p)} />
          </Row>
          <Row>
            <P>Qada owed: {s.qada[p] || 0}</P>
            <Btn ghost label="+1 owed" onPress={() => update({ qada: { ...s.qada, [p]: (s.qada[p] || 0) + 1 }, qadaLog: [`${today} — ${p} qada +1 owed`, ...(s.qadaLog || [])].slice(0, 60) })} />
            <Btn ghost label="Made up" onPress={() => { if ((s.qada[p] || 0) > 0) update({ qada: { ...s.qada, [p]: s.qada[p] - 1 }, qadaLog: [`${today} — ${p} qada made up`, ...(s.qadaLog || [])].slice(0, 60) }); }} />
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
      {(s.qadaLog || []).length > 0 && (
        <Card><H>Qada history</H>{s.qadaLog.slice(0, 10).map((l, i) => <P key={i}>{l}</P>)}</Card>
      )}
      <Muted>Only today's marks credit today's statistics; editing past days corrects history without inflating today.</Muted>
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
  const { s, update, go } = useApp();
  const PATTERNS: Record<string, { phases: [string, number][]; note: string }> = {
    'Box 4-4-4-4': { phases: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Rest', 4]], note: 'Steady square breathing.' },
    'Calm 4-4-6': { phases: [['Breathe in', 4], ['Hold', 4], ['Breathe out slowly', 6]], note: 'Longer out-breath to settle.' },
    'Sleep 4-7-8': { phases: [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]], note: 'Slow wind-down before sleep azkar.' },
    'Gentle 5-5': { phases: [['Breathe in', 5], ['Breathe out', 5]], note: 'Simple even breathing.' },
  };
  const [pattern, setPattern] = useState('Calm 4-4-6');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [left, setLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const timer = useRef<any>(null);
  const phases = PATTERNS[pattern].phases;
  const stop = (logIt: boolean) => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null; setRunning(false);
    if (logIt && cycles > 0) update({ calmLog: [`${todayKey()} ${pattern} ×${cycles}`, ...(s.calmLog || [])].slice(0, 30) });
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const start = () => {
    stop(false); setCycles(0); setPhaseIdx(0); setLeft(phases[0][1]); setRunning(true);
    let idx = 0, remain = phases[0][1], doneCycles = 0;
    timer.current = setInterval(() => {
      remain -= 1;
      if (remain <= 0) {
        idx += 1;
        if (idx >= phases.length) { idx = 0; doneCycles += 1; setCycles(doneCycles); }
        remain = phases[idx][1]; setPhaseIdx(idx);
      }
      setLeft(remain);
    }, 1000);
  };
  return (
    <Screen title="Calm" sub="Breathing, sleep and grief — with mercy · no licensed audio claimed">
      <Row>{Object.keys(PATTERNS).map(k => <Btn key={k} ghost={pattern !== k} label={k} onPress={() => { stop(false); setPattern(k); }} />)}</Row>
      <Card>
        <H>{running ? phases[phaseIdx][0] : pattern}</H>
        <P style={{ fontSize: 44, fontWeight: '800', textAlign: 'center' }}>{running ? left : '·'}</P>
        <P>{PATTERNS[pattern].note} Cycles this session: {cycles}</P>
        <Row>
          {!running ? <Btn label="Start breathing" onPress={start} /> : <Btn label="Stop & log session" onPress={() => stop(true)} />}
          <Btn ghost label="Sleep azkar" onPress={() => go('AzkarSet', { id: 'sleep' })} />
          <Btn ghost label="Morning/evening azkar" onPress={() => go('Athkar')} />
        </Row>
        <Muted>General wellbeing breathing only — not a religious ruling and not medical advice. Stop if dizzy. Ney/oud/rain recordings need a verified licence (Calm Sounds preference only).</Muted>
      </Card>
      <Card>
        <H>Sleep wind-down</H>
        <P>Dim lights, Al-Mulk (67), before-sleeping azkar, then the Sleep 4-7-8 pattern above.</P>
        <Row>
          <Btn ghost label="Read Al-Mulk (67)" onPress={() => go('Reader', { surah: 67 })} />
          <Btn ghost label="Friday & nightly rhythm" onPress={() => go('Friday')} />
        </Row>
      </Card>
      <Card>
        <H>Anxiety & grief</H>
        <P>Duas for anxiety, grief and debt are in Hisn al-Muslim (Athkar → Moments). Write privately in the Journal; pray for someone by name in My Duas. No streaks, no scores.</P>
        <Row>
          <Btn ghost label="Athkar moments" onPress={() => go('Athkar')} />
          <Btn ghost label="Journal" onPress={() => go('Journal')} />
          <Btn ghost label="My Duas" onPress={() => go('Personal')} />
        </Row>
      </Card>
      {!!(s.calmLog || []).length && <Card><H>Recent sessions</H>{s.calmLog.slice(0, 7).map((x, i) => <P key={i}>{x}</P>)}</Card>}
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
  const [label, setLabel] = useState('');
  const [q, setQ] = useState('');
  const total = s.ledger.reduce((a, l) => a + l.amount, 0);
  const list = s.ledger.map((l, i) => ({ ...l, i })).filter(l => !q || l.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Sadaqa & Giving Ledger" sub="Quran Tayiba never holds funds — no custody, no commission">
      <Card>
        <H>Private giving ledger</H>
        <P>Total logged privately: AED {total.toLocaleString()} · {s.ledger.length} entr{s.ledger.length === 1 ? 'y' : 'ies'}</P>
        <TextInput value={q} onChangeText={setQ} placeholder="Search ledger…" accessibilityLabel="Search giving ledger"
          style={{ borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 52 }} />
        {list.length === 0 && <Muted>Nothing logged yet.</Muted>}
        {list.map(l => (
          <Row key={l.i}>
            <P style={{ flex: 1 }}>{l.label}: AED {l.amount.toLocaleString()}</P>
            <Btn ghost label="Delete" onPress={() => update({ ledger: s.ledger.filter((_, x) => x !== l.i) })} />
          </Row>
        ))}
        <TextInput value={label} onChangeText={setLabel} placeholder="Label (e.g. Masjid, food bank, family)…"
          accessibilityLabel="Sadaqa label" style={{ borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 52 }} />
        <TextInput value={amt} onChangeText={setAmt} placeholder="Amount AED" keyboardType="numeric"
          accessibilityLabel="Sadaqa amount" style={{ borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 52 }} />
        <Row>
          <Btn label="Log gift privately" onPress={() => {
            if (+amt) update({ ledger: [...s.ledger, { label: `${todayKey()} ${label.trim() || 'Sadaqa'}`, amount: +amt }] });
            setAmt(''); setLabel('');
          }} />
          <Btn ghost label="Export ledger (share)" onPress={() => Share.share({
            message: 'My private giving ledger (Quran Tayiba — amounts ' + (s.hideCounts ? 'hidden by Share Privacy' : 'shown by my choice') + '):\n' +
              s.ledger.map(l => s.hideCounts ? `• ${l.label}` : `• ${l.label}: AED ${l.amount}`).join('\n'),
          }).catch(() => {})} />
        </Row>
      </Card>
      <Muted>Vetted-partner giving links need charity verification + scholarly gate — not shipped as a placeholder button. This ledger records only what you gave elsewhere.</Muted>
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
        <H>Reading reminders</H>
        <P>Daily khatmah wird reminder: {s.notif.khatmah ? `on at ${String(s.notif.hour).padStart(2, '0')}:${String(s.notif.minute).padStart(2, '0')}` : 'off'} · Friday Kahf reminder: {s.fridayReminder ? `on (Fri ${s.fridayReminderHour}:00)` : 'off'}.</P>
        <Row>
          <Btn ghost label="Khatmah reminder" onPress={() => go('Khatmah')} />
          <Btn ghost label="Friday reminder" onPress={() => go('Friday')} />
        </Row>
        <Muted>Local notifications only, system sound; scheduling needs the iOS/Android app (web saves the preference).</Muted>
      </Card>
      <Card>
        <H>Welcome & onboarding</H>
        <P>Guest-first, no account wall. Replay the welcome cards any time.</P>
        <Btn ghost label="Replay onboarding" onPress={() => update({ onboarded: false })} />
      </Card>
      <Card>
        <H>Internal QA</H>
        <Muted>Feature Index is a build-coverage tool, not shipped navigation.</Muted>
        <Btn ghost label="Open Feature Index (internal)" onPress={() => go('Index')} />
      </Card>
    </Screen>
  );
}
