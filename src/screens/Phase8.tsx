import React, { useEffect, useState } from 'react';
import { Platform, Share, Text, TextInput } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { fetchPrayer, nextPrayer, formatCountdown } from '../services/api';

// Phase 8 — next feasible tranche (no licences/gates): desk clock, share
// cards (counts hidden per refusals), hifz spaced review + mistake log,
// journal/dua wall (private), focus mode, simple mode, error report,
// voice search (web speech API where available), prayer end times,
// missed-rakah outline (review pending).

export function DeskClock() {
  const { s } = useApp();
  const [now, setNow] = useState(new Date());
  const [prayer, setPrayer] = useState<any>(null);
  useEffect(() => {
    fetchPrayer(s.city, s.country, s.prayerMethod).then(setPrayer).catch(() => {});
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [s.city, s.country, s.prayerMethod]);
  const t = prayer?.timings || {};
  const next = t.Fajr ? nextPrayer(t, now) : null;
  const order = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  return (
    <Screen title="Prayer Focus Clock" sub={`${s.city} · desk clock`}>
      <Card>
        <Text style={{ fontSize: 56, fontWeight: '800', textAlign: 'center' }}>
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </Text>
        {!!next && <P style={{ textAlign: 'center' }}>Next: {next.name} {next.time} · {formatCountdown(next.inMinutes)}</P>}
        {!!prayer?.date?.hijri && <Muted>{prayer.date.hijri.day} {prayer.date.hijri.month.en} {prayer.date.hijri.year} AH</Muted>}
      </Card>
      {order.map((k, i) => (
        <Card key={k}>
          <Row><Text style={{ fontWeight: '800', flex: 1 }}>{k}</Text><Text>{(t[k] || '—').slice(0, 5)}</Text></Row>
          <Muted>Ends when {order[i + 1] || 'Fajr (next day)'} begins{(t[order[i + 1]] ? ` (${t[order[i + 1]].slice(0, 5)})` : '')} · method {s.prayerMethod} · scholarly review pending for edge cases</Muted>
        </Card>
      ))}
    </Screen>
  );
}

export function ShareCards() {
  const { s, go } = useApp();
  const share = (msg: string) => Share.share({ message: msg }).catch(() => {});
  const wirdPages = Math.ceil(604 / s.khatmahDays);
  return (
    <Screen title="Cards & Gifts" sub="Counts and sender identity hidden (plan §14)">
      <Card><H>Greeting card</H>
        <P>Assalamu alaikum — may Allah bless your day with light and ease.</P>
        <Btn label="Share greeting" onPress={() => share('Assalamu alaikum — may Allah bless your day with light and ease. — via Quran Tayiba')} /></Card>
      <Card><H>Share wird card</H>
        <P>{s.hideCounts ? "Today's wird is ready. Join me in reading today. (Page ranges hidden — Share Privacy.)" : `Today's wird: pages ${s.khatmahStartPage}–${Math.min(604, s.khatmahStartPage + wirdPages - 1)} of the Mushaf. Join me in reading today.`}</P>
        <Btn label="Share wird invitation" onPress={() => share(s.hideCounts ? "Today's Quran wird is ready — join me in reading today. — via Quran Tayiba" : `Today's Quran wird: Mushaf pages ${s.khatmahStartPage}–${Math.min(604, s.khatmahStartPage + wirdPages - 1)}. Join me in reading today. — via Quran Tayiba`)} /></Card>
      <Card><H>Gift booklet</H>
        <P>Gift a reading plan: 7-day, 30-day khatmah, morning/evening azkar, Friday Kahf rhythm. PDF booklet generation is planned; share the plan as text today.</P>
        <Row>
          <Btn label="Share gift plan" onPress={() => share('A gift for you: a gentle Quran reading plan — daily wird, morning/evening azkar, Al-Kahf on Fridays, Al-Mulk at night. No streaks, just presence. — via Quran Tayiba')} />
          <Btn ghost label="Khatmah plans" onPress={() => go('Khatmah')} />
        </Row></Card>
      <Card><H>Verse card</H><P>Gold-frame ayah image cards live in ayah detail and Verse Video.</P>
        <Btn ghost label="Verse video card" onPress={() => go('VerseVideo')} /></Card>
    </Screen>
  );
}

export function HifzReview() {
  const { s, update, go } = useApp();
  const [mistake, setMistake] = useState('');
  const due = Object.entries(s.marks || {}).filter(([, v]) => v);
  return (
    <Screen title="Hifz Review" sub="Spaced review from your marks · mistake log · private">
      <Card><H>Due for review ({due.length})</H>
        {due.length === 0 && <Muted>Mark verses while memorising (reader hifz marking / hide-verses) and they queue here.</Muted>}
        {due.slice(0, 30).map(([k, v]) => <P key={k}>{k} — {String(v)}</P>)}
        <Btn ghost label="Open reader (hide-verses)" onPress={() => go('Reader', { surah: s.lastReadSurah })} /></Card>
      <Card><H>Mistake log</H>
        {(s.mistakeLog || []).map((m, i) => <P key={i}>• {m}</P>)}
        <TextInput value={mistake} onChangeText={setMistake} placeholder="e.g. 2:255 — word order at …"
          accessibilityLabel="Mistake note" style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
        <Btn label="Log mistake" onPress={() => { if (mistake.trim()) { update({ mistakeLog: [...(s.mistakeLog || []), `${todayKey()} ${mistake.trim()}`] }); setMistake(''); } }} />
        <Muted>AI mistake detection is gated (accuracy spike + scholarly sign-off) — this log is manual and honest.</Muted></Card>
      <Card><H>Tadabbur prompt</H>
        <P>Read one ayah slowly. What does it ask of you today? Write it in your journal.</P>
        <Btn ghost label="Open journal" onPress={() => go('Journal')} /></Card>
    </Screen>
  );
}

export function Journal() {
  const { s, update } = useApp();
  const [t, setT] = useState('');
  return (
    <Screen title="Journal & Dua Wall" sub="Private, on-device only · never a public feed (plan §14)">
      <TextInput value={t} onChangeText={setT} placeholder="Reflection or dua for someone…"
        accessibilityLabel="Journal entry" multiline
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 64 }} />
      <Row>
        <Btn label="Add journal entry" onPress={() => { if (t.trim()) { update({ journal: [`${todayKey()} — ${t.trim()}`, ...s.journal] }); setT(''); } }} />
        <Btn ghost label="Pray for someone" onPress={() => { if (t.trim()) { update({ lovedOnes: [...s.lovedOnes, t.trim()] }); setT(''); } }} />
      </Row>
      <H>Journal</H>
      {s.journal.map((j, i) => <Card key={i}><P>{j}</P></Card>)}
      <H>Dua wall (private)</H>
      {s.lovedOnes.map((d, i) => <Card key={i}><P>For {d} — may Allah bless them.</P></Card>)}
      <Muted>Stored only on this device; never analytics, never training data.</Muted>
    </Screen>
  );
}

export function FocusMode() {
  const { go } = useApp();
  const [mins, setMins] = useState(10);
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return (
    <Screen title="Focus Mode" sub="Quiet dhikr/reading timer · no streaks">
      <Card>
        <Text style={{ fontSize: 48, fontWeight: '800', textAlign: 'center' }}>
          {left === null ? `${mins}:00` : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
        </Text>
        <Row>{[5, 10, 20, 30].map(m => <Btn key={m} ghost={mins !== m} label={`${m} min`} onPress={() => { setMins(m); setLeft(null); }} />)}</Row>
        <Row>
          <Btn label={left === null ? 'Start focus' : 'Stop'} onPress={() => setLeft(left === null ? mins * 60 : null)} />
          <Btn ghost label="Tasbih" onPress={() => go('Tasbih')} />
          <Btn ghost label="Calm breathing" onPress={() => go('Calm')} />
        </Row>
        {left === 0 && <P>Focus complete — alhamdulillah.</P>}
      </Card>
    </Screen>
  );
}

export function MoreTools() {
  const { s, update, go } = useApp();
  const [report, setReport] = useState('');
  const [voiceMsg, setVoiceMsg] = useState('');
  const voice = () => {
    const SR = Platform.OS === 'web' ? ((globalThis as any).SpeechRecognition || (globalThis as any).webkitSpeechRecognition) : null;
    if (!SR) { setVoiceMsg('Voice search needs a browser/device speech engine — not available here. Use text search.'); return; }
    const rec = new SR(); rec.lang = 'en-US';
    rec.onresult = (e: any) => setVoiceMsg(`Heard: “${e.results[0][0].transcript}” — opening search.`);
    rec.onerror = () => setVoiceMsg('Voice recognition failed — use text search.');
    rec.start();
    setTimeout(() => go('Search'), 2500);
  };
  return (
    <Screen title="More" sub="Simple mode · voice search · error report · guides">
      <Card><H>Simple mode</H>
        <P>{s.simpleMode ? 'On: larger reader text, calmer home.' : 'Off.'}</P>
        <Btn label={s.simpleMode ? 'Turn simple mode off' : 'Turn simple mode on'}
          onPress={() => update({ simpleMode: !s.simpleMode, readerFontSize: !s.simpleMode ? 34 : 28 })} /></Card>
      <Card><H>Voice search</H><P>Speak a surah or topic (web speech engine where available; audio stays with your browser vendor — labelled honestly).</P>
        <Btn label="Start voice search" onPress={voice} />
        {!!voiceMsg && <Muted>{voiceMsg}</Muted>}
        <Btn ghost label="Text search" onPress={() => go('Search')} /></Card>
      <Card><H>Report an error</H>
        <P>Sacred-content corrections matter. Describe the error and where you saw it; share it to the developer. A public correction log is planned (plan §13).</P>
        <TextInput value={report} onChangeText={setReport} placeholder="Screen, ayah/hadith reference, what is wrong…"
          accessibilityLabel="Error report" multiline style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 64 }} />
        <Btn label="Share error report" onPress={() => Share.share({ message: `Quran Tayiba error report: ${report}` }).catch(() => {})} /></Card>
      <Card><H>Missed rakah guide (outline)</H>
        <P>Outline only — scholarly review pending, madhab differences apply: complete what you missed after the imam's salam; sujud as-sahw cases vary. Do not treat this as a fatwa; ask a qualified scholar.</P></Card>
      <Card><H>Moments duas</H><P>Situational duas live in Hisn al-Muslim chapters (travel, illness, anxiety, gratitude…).</P>
        <Btn ghost label="Open Hisn chapters" onPress={() => go('Athkar')} /></Card>
    </Screen>
  );
}
