import React, { useEffect, useState } from 'react';
import { Platform, Share, Text, TextInput, TouchableOpacity } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { fetchPrayer, nextPrayer, formatCountdown } from '../services/api';

// Phase 8 — next feasible tranche (no licences/gates): desk clock, share
// cards (counts hidden per refusals), hifz spaced review + mistake log,
// journal/dua wall (private), focus mode, simple mode, error report,
// voice search (web speech API where available), prayer end times,
// missed-rakah outline (review pending).

export function DeskClock() {
  const { s, update } = useApp();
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
        <Text accessibilityLabel={`Current time ${now.toLocaleTimeString()}`} style={{ fontSize: 56, fontWeight: '800', textAlign: 'center' }}>
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', ...(s.clockSeconds ? { second: '2-digit' as const } : {}), hour12: !s.clock24 })}
        </Text>
        <Row>
          <Btn ghost={!s.clock24} label="24-hour" onPress={() => update({ clock24: true })} />
          <Btn ghost={s.clock24} label="12-hour" onPress={() => update({ clock24: false })} />
          <Btn ghost={!s.clockSeconds} label={s.clockSeconds ? 'Hide seconds' : 'Show seconds'} onPress={() => update({ clockSeconds: !s.clockSeconds })} />
        </Row>
        {!!next && <P style={{ textAlign: 'center' }}>Next: {next.name} {next.time} · {formatCountdown(next.inMinutes)}</P>}
        {!!prayer?.date?.hijri && <Muted>{prayer.date.hijri.day} {prayer.date.hijri.month.en} {prayer.date.hijri.year} AH</Muted>}
      </Card>
      {order.map((k, i) => (
        <Card key={k}>
          <Row><Text style={{ fontWeight: '800', flex: 1 }}>{k}</Text><Text>{(t[k] || '—').slice(0, 5)}</Text></Row>
          <Muted>Ends when {order[i + 1] || 'Fajr (next day)'} begins{(t[order[i + 1]] ? ` (${t[order[i + 1]].slice(0, 5)})` : '')}{next && next.name === (order[i + 1] || 'Fajr') ? ` · ends in ${formatCountdown(next.inMinutes)}` : ''} · method {s.prayerMethod} · scholarly review pending for edge cases</Muted>
        </Card>
      ))}
    </Screen>
  );
}

const GREETINGS = [
  'Assalamu alaikum — may Allah bless your day with light and ease.',
  'Assalamu alaikum — may Allah grant you health, provision and peace of heart.',
  'Jumu\'ah mubarak — may Allah accept your prayers and your reading today.',
  'Ramadan mubarak — may Allah accept your fasts, prayers and charity.',
  'Eid mubarak — taqabbal Allahu minna wa minkum.',
];
export function ShareCards() {
  const { s, go } = useApp();
  const [greeting, setGreeting] = useState(GREETINGS[0]);
  const [custom, setCustom] = useState('');
  const share = (msg: string) => Share.share({ message: msg }).catch(() => {});
  const wirdPages = Math.ceil(604 / s.khatmahDays);
  return (
    <Screen title="Cards & Gifts" sub="Counts and sender identity hidden (plan §14)">
      <Card><H>Greeting card</H>
        <P>{custom.trim() || greeting}</P>
        <Row>{GREETINGS.map((g, i) => <Btn key={i} ghost={greeting !== g} label={`Template ${i + 1}`} onPress={() => { setGreeting(g); setCustom(''); }} />)}</Row>
        <TextInput value={custom} onChangeText={setCustom} placeholder="Or write your own greeting…" accessibilityLabel="Custom greeting"
          multiline style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 56 }} />
        <Btn label="Share greeting" onPress={() => share(`${custom.trim() || greeting} — via Quran Tayiba`)} />
        <Muted>Sender identity and counts are never added (Share Privacy{ s.hideCounts ? ', hide-counts on' : ''}).</Muted></Card>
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
  const [q, setQ] = useState('');
  const today = todayKey();
  const marks = Object.entries(s.marks || {}).filter(([, v]) => v);
  const dueOf = (k: string) => s.hifzDue?.[k]?.due || today;
  const due = marks.filter(([k]) => dueOf(k) <= today);
  const upcoming = marks.filter(([k]) => dueOf(k) > today);
  const grade = (k: string, good: boolean) => {
    const cur = s.hifzDue?.[k] || { due: today, interval: 1, reps: 0 };
    const interval = good ? Math.min(60, Math.max(1, cur.interval * 2)) : 1;
    const d = new Date(); d.setDate(d.getDate() + interval);
    update({ hifzDue: { ...(s.hifzDue || {}), [k]: { due: todayKey(d), interval, reps: cur.reps + 1 } } });
  };
  const mistakes = (s.mistakeLog || []).filter(m => !q || m.toLowerCase().includes(q.toLowerCase()));
  const prompts = [
    'Read one ayah slowly. What does it ask of you today?',
    'Which word in today\'s ayah stays with you, and why?',
    'What gratitude does this ayah awaken? Name one concrete blessing.',
    'What small action will you take today because of this ayah?',
    'Who could you share this ayah\'s comfort with today?',
    'What does this ayah teach you about Allah\'s names and attributes?',
    'Where do you need patience today, in light of this ayah?',
  ];
  const prompt = prompts[Math.floor(Date.now() / 86400000) % prompts.length];
  const [reflection, setReflection] = useState('');
  return (
    <Screen title="Hifz Review" sub="Spaced review from your marks · mistake log · tadabbur · private">
      <Card><H>Due for review ({due.length})</H>
        {marks.length === 0 && <Muted>Mark verses while memorising (reader hifz marking / hide-verses) and they queue here with spaced intervals (1 → 2 → 4 … days).</Muted>}
        {due.slice(0, 30).map(([k, v]) => (
          <Card key={k}>
            <P>{k} — {String(v)} · reviewed {s.hifzDue?.[k]?.reps || 0}×</P>
            <Row>
              <Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: Number(k.split(':')[0]) || s.lastReadSurah })} />
              <Btn label="Remembered ✓" onPress={() => grade(k, true)} />
              <Btn ghost label="Review again tomorrow" onPress={() => grade(k, false)} />
            </Row>
          </Card>
        ))}
        {upcoming.length > 0 && <Muted>Upcoming: {upcoming.slice(0, 10).map(([k]) => `${k} (${dueOf(k)})`).join(' · ')}</Muted>}
        <Btn ghost label="Open reader (hide-verses)" onPress={() => go('Reader', { surah: s.lastReadSurah })} /></Card>
      <Card><H>Mistake log</H>
        <TextInput value={q} onChangeText={setQ} placeholder="Search mistakes…" accessibilityLabel="Search mistake log"
          style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
        {mistakes.map((m, i) => (
          <Row key={i}>
            <P style={{ flex: 1 }}>{(s.mistakeDone || []).includes(m) ? '✓ ' : '• '}{m}</P>
            <Btn ghost label={(s.mistakeDone || []).includes(m) ? 'Reopen' : 'Resolved'}
              onPress={() => update({ mistakeDone: (s.mistakeDone || []).includes(m) ? s.mistakeDone.filter(x => x !== m) : [...(s.mistakeDone || []), m] })} />
            <Btn ghost label="Delete" onPress={() => update({ mistakeLog: s.mistakeLog.filter(x => x !== m) })} />
          </Row>
        ))}
        <TextInput value={mistake} onChangeText={setMistake} placeholder="e.g. 2:255 — word order at …"
          accessibilityLabel="Mistake note" style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
        <Btn label="Log mistake" onPress={() => { if (mistake.trim()) { update({ mistakeLog: [...(s.mistakeLog || []), `${today} ${mistake.trim()}`] }); setMistake(''); } }} />
        <Muted>AI mistake detection is gated (accuracy spike + scholarly sign-off) — this log is manual and honest.</Muted></Card>
      <Card><H>Tadabbur prompt</H>
        <P>{prompt}</P>
        <TextInput value={reflection} onChangeText={setReflection} placeholder="Your reflection (saved to journal)…" accessibilityLabel="Tadabbur reflection"
          multiline style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 64 }} />
        <Btn label="Save reflection" onPress={() => {
          if (!reflection.trim()) return;
          const entry = `${today} — Tadabbur: ${prompt} ${reflection.trim()}`;
          update({ journal: [entry, ...s.journal], tadabburLog: [entry, ...(s.tadabburLog || [])] });
          setReflection('');
        }} />
        {(s.tadabburLog || []).slice(0, 5).map((r, i) => <Muted key={i}>{r}</Muted>)}
        <Btn ghost label="Open journal" onPress={() => go('Journal')} /></Card>
    </Screen>
  );
}

export function Journal() {
  const { s, update } = useApp();
  const [t, setT] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const entries = s.journal.map((j, i) => ({ j, i })).filter(({ j }) => !q || j.toLowerCase().includes(q.toLowerCase()));
  const loved = s.lovedOnes.filter(d => !q || d.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Journal & Dua Wall" sub="Private, on-device only · never a public feed (plan §14)">
      <TextInput value={t} onChangeText={setT} placeholder="Reflection or dua for someone…"
        accessibilityLabel="Journal entry" multiline
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 64 }} />
      <Row>
        <Btn label={editing !== null ? 'Save edit' : 'Add journal entry'} onPress={() => {
          if (!t.trim()) return;
          if (editing !== null) update({ journal: s.journal.map((j, i) => i === editing ? t.trim() : j) });
          else update({ journal: [`${todayKey()} — ${t.trim()}`, ...s.journal] });
          setT(''); setEditing(null);
        }} />
        <Btn ghost label="Pray for someone" onPress={() => { if (t.trim()) { update({ lovedOnes: [...s.lovedOnes, t.trim()] }); setT(''); } }} />
      </Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search journal & dua wall…" accessibilityLabel="Search journal"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <H>Journal ({entries.length})</H>
      {entries.map(({ j, i }) => (
        <Card key={i}>
          <P>{j}</P>
          <Row>
            <Btn ghost label="Edit" onPress={() => { setEditing(i); setT(j); }} />
            <Btn ghost label="Delete" onPress={() => update({ journal: s.journal.filter((_, x) => x !== i) })} />
            <Btn ghost label="Share (your choice)" onPress={() => Share.share({ message: j }).catch(() => {})} />
          </Row>
        </Card>
      ))}
      <H>Dua wall — pray for someone ({loved.length})</H>
      {loved.map((d, i) => (
        <Card key={i}>
          <P>For {d} — may Allah bless them.{s.duaDone?.[d] ? ` Prayed ${s.duaDone[d]} ✓` : ''}</P>
          <Row>
            <Btn ghost label={s.duaDone?.[d] === todayKey() ? 'Prayed today ✓' : 'Mark prayed today'}
              onPress={() => update({ duaDone: { ...(s.duaDone || {}), [d]: todayKey() } })} />
            <Btn ghost label="Remove" onPress={() => update({ lovedOnes: s.lovedOnes.filter(x => x !== d) })} />
          </Row>
        </Card>
      ))}
      <Muted>Stored only on this device; never analytics, never training data. Sharing happens only when you tap Share.</Muted>
    </Screen>
  );
}

export function FocusMode() {
  const { s, update, go } = useApp();
  const [mins, setMins] = useState(s.focusPreset || 10);
  const [left, setLeft] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (left === null || left <= 0 || paused) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left, paused]);
  useEffect(() => {
    if (left === 0) update({ focusLog: [`${todayKey()} — ${mins} min focus`, ...(s.focusLog || [])].slice(0, 60) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0]);
  return (
    <Screen title="Focus Mode" sub="Quiet dhikr/reading timer · pause/resume · no streaks">
      <Card>
        <Text accessibilityLabel={left === null ? `${mins} minutes` : `${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`}
          style={{ fontSize: 48, fontWeight: '800', textAlign: 'center' }}>
          {left === null ? `${mins}:00` : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
        </Text>
        <Row>{[5, 10, 20, 30, 45].map(m => <Btn key={m} ghost={mins !== m} label={`${m} min`} onPress={() => { setMins(m); setLeft(null); setPaused(false); update({ focusPreset: m }); }} />)}</Row>
        <Row>
          {left === null
            ? <Btn label="Start focus" onPress={() => { setLeft(mins * 60); setPaused(false); }} />
            : <>
                <Btn label={paused ? 'Resume' : 'Pause'} onPress={() => setPaused(!paused)} />
                <Btn ghost label="Stop" onPress={() => { setLeft(null); setPaused(false); }} />
              </>}
          <Btn ghost label="Tasbih" onPress={() => go('Tasbih')} />
          <Btn ghost label="Calm breathing" onPress={() => go('Calm')} />
        </Row>
        {left === 0 && <P>Focus complete — alhamdulillah. Logged privately below.</P>}
      </Card>
      <Card>
        <H>Focus history ({(s.focusLog || []).length})</H>
        {(s.focusLog || []).slice(0, 10).map((f, i) => <P key={i}>{f}</P>)}
        {(s.focusLog || []).length === 0 && <Muted>Completed sessions will appear here. Nothing is credited for starting.</Muted>}
      </Card>
    </Screen>
  );
}

export function MoreTools() {
  const { s, update, go } = useApp();
  const [report, setReport] = useState('');
  const [voiceMsg, setVoiceMsg] = useState('');
  const [category, setCategory] = useState('Sacred content');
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
        <P>{s.simpleMode ? 'On: larger reader text (34), fewer Home tiles, calmer layout. Applied on Home and in the reader.' : 'Off: full Home tiles, standard reader text.'}</P>
        <Btn label={s.simpleMode ? 'Turn simple mode off' : 'Turn simple mode on'}
          onPress={() => update({ simpleMode: !s.simpleMode, readerFontSize: !s.simpleMode ? 34 : 28 })} /></Card>
      <Card><H>Voice search</H><P>Speak a surah or topic (web speech engine where available; audio stays with your browser vendor — labelled honestly).</P>
        <Btn label="Start voice search" onPress={voice} />
        {!!voiceMsg && <Muted>{voiceMsg}</Muted>}
        <Btn ghost label="Text search" onPress={() => go('Search')} /></Card>
      <Card><H>Report an error</H>
        <P>Sacred-content corrections matter. Describe the error and where you saw it; share it to the developer. A public correction log is planned (plan §13).</P>
        <Row>{['Sacred content', 'Translation', 'Audio', 'Prayer times', 'Bug', 'Other'].map(c => <Btn key={c} ghost={category !== c} label={c} onPress={() => setCategory(c)} />)}</Row>
        <TextInput value={report} onChangeText={setReport} placeholder="Screen, ayah/hadith reference, what is wrong…"
          accessibilityLabel="Error report" multiline style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 64 }} />
        <Row>
          <Btn label="Save & share report" onPress={() => {
            if (!report.trim()) return;
            const entry = { at: todayKey(), category, body: report.trim() };
            update({ errorReports: [entry, ...(s.errorReports || [])] });
            Share.share({ message: `Quran Tayiba error report [${category}] ${entry.at}: ${report.trim()}` }).catch(() => {});
            setReport('');
          }} />
        </Row>
        {(s.errorReports || []).slice(0, 5).map((r, i) => <Muted key={i}>{r.at} · {r.category} · {r.body}</Muted>)}
        <Muted>Reports are saved on this device and shared only when you tap share — nothing is sent automatically.</Muted></Card>
      <Card><H>Missed rakah guide (outline)</H>
        <P>Outline only — scholarly review pending, madhab differences apply: complete what you missed after the imam's salam; sujud as-sahw cases vary. Do not treat this as a fatwa; ask a qualified scholar.</P></Card>
      <Card><H>Moments duas</H><P>Situational duas live in Hisn al-Muslim chapters (travel, illness, anxiety, gratitude…).</P>
        <Btn ghost label="Open Hisn chapters" onPress={() => go('Athkar')} /></Card>
    </Screen>
  );
}
