import React, { useEffect, useRef, useState } from 'react';
import { Platform, Share, Text, TextInput, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile, Ar, Badge } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { similarVerses, SimilarVerse, searchTopics, fetchTopic, topicColour, Topic } from '../services/phase5';
import { SURAHS } from '../data/surahs';

// Phase 13 — continue deepening the 49 Partial features. Everything here is
// local-first / computed / user-supplied / live-streamed with credit.
// Nothing licensed is bundled, no accounts, no custody, no fake native
// capability: web-only powers (speech, camera, WebM, print, file picker)
// are labelled web-only; native equivalents need a dev build (see
// Decision Brief). Promotions are scoped and evidenced in PARITY.md.

const input = { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48, marginVertical: 6 } as const;
const share = (message: string) => Share.share({ message }).catch(() => {});
const toggleIn = (list: string[], x: string) => (list.includes(x) ? list.filter(y => y !== x) : [...list, x]);

export function Phase13Hub() {
  const { go } = useApp();
  return (
    <Screen title="Phase 13 — Deepened" sub="Voice commands · mutashabihat lab · majlis & companion studios · decision brief">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Decision Brief" route="DecisionBrief" />
        <Tile label="Voice Commands" route="VoiceCommands" />
        <Tile label="Mutashabihat" route="MutashabihatLab" />
        <Tile label="Majlis Studio" route="MajlisStudio" />
        <Tile label="Companion" route="CompanionStudio" />
        <Tile label="Charity Check" route="CharityCheck" />
        <Tile label="Your Audio" route="UserAudio" />
        <Tile label="Offline Plan" route="OfflinePlanner" />
        <Tile label="Languages +21" route="LanguageRequests" />
        <Tile label="Root Lab" route="RootLab" />
        <Tile label="Tajweed Lab" route="TajweedLab" />
        <Tile label="Study Progress" route="StudyProgress" />
        <Tile label="Widget Export" route="WidgetExport" />
        <Tile label="Video Studio" route="VideoStudio" />
        <Tile label="Catalogue" route="CatalogueHealth" />
        <Tile label="Editions" route="MushafEditions" />
        <Tile label="Print Studio" route="PrintStudio" />
        <Tile label="AR Qibla" route="ArQibla" />
        <Tile label="Hadith Study" route="HadithStudy" />
        <Tile label="Hisn Plan" route="HisnPlan" />
        <Tile label="Qaida Report" route="QaidaReport" />
        <Tile label="Topic Lab" route="TopicLab" />
        <Tile label="Directory" route="Directory" />
      </View>
      <Card>
        <H>What deepened</H>
        <P>Voice/typed commands with history; mutashabihat finder with threshold, saved pairs and a recall quiz; majlis check-ins and agendas; a local companion studio; charity due-diligence checklist; your-own-audio import (web); offline budget planner; 21-language request list; 48-root lab with favourites and quiz; tajweed rule cards; study progress export; widget config export; web WebM verse-video export; live catalogue health vs 200/60/70 targets; edition comparison; print studio; web camera Qibla overlay; hadith/Hisn study plans; Qaida parent report; topic colour lab.</P>
        <Muted>Remaining Partial items are blocked on licences, scholarly/native-speaker/safeguarding review, native shell, or accounts/sync/moderation — itemised for Amer in the Decision Brief. Nothing gated or refused was touched.</Muted>
        <Row><Btn label="Open Decision Brief" onPress={() => go('DecisionBrief')} /><Btn ghost label="Feature Directory" onPress={() => go('Directory')} /></Row>
      </Card>
    </Screen>
  );
}

// ---------- Licence / review decision brief for Amer ----------
const DECISIONS: { id: string; title: string; who: string; what: string; blocks: string; next: string }[] = [
  { id: 'kfgqpc', title: 'Mushaf page images (Hafs/Warsh/Qaloon/Indo-Pak/Fahd)', who: 'Amer → King Fahd Complex / publishers', what: 'Written redistribution licence per edition, or accept line-rendered text + streamed Way2Quran PDFs only. Way2Quran redistribution licence is unverified — confirm permission before store release.', blocks: 'Mushaf Hafs/Warsh/Fahd/Indo-Pak, Line-by-line, Qaloon page layout, Nurani (Planned)', next: 'Email KFGQPC licensing; record reply in PARITY.' },
  { id: 'catalogue', title: 'Translations / tafsir / reciters at Golden scale (200/60/70)', who: 'Amer → each publisher/reciter estate', what: 'Per-title licence: stream vs download vs bundle, territory, fee. Current catalogues stream credited via AlQuran Cloud / Quran Foundation (cache ≤6 days, no redistribution).', blocks: '200/60/70 catalogue ops; offline translation/tafsir packs', next: 'Pick top 20 titles by demand; request terms.' },
  { id: 'audio', title: 'Adhan / muezzin / ney-oud / special Fajr / ruqyah recordings', who: 'Amer → muezzins/reciters/labels, or commission', what: 'Licence a named recording set, or commission originals with written rights. Until then: system sound + user-imported audio only.', blocks: 'Adhan library, Muezzin library, Ney/oud, Special Fajr adhan, Ruqyah library', next: 'Shortlist 3 muezzins; get quotes.' },
  { id: 'hadith-rights', title: 'Hadith English translation rights — audit done, English restricted', who: 'Amer → Darussalam / rights holders', what: 'Audit 2026-12-16 identified translators per collection (Muhsin Khan, Siddiqui, Darussalam team, 4 unnamed); none openly licensed and no complete open alternative found, so English is hidden behind a rights-notice toggle with an in-app ledger. Store release needs written terms or a licensed/commissioned translation.', blocks: 'Hadith 9 collections (store/commercial release)', next: 'Send enquiry A6 to Darussalam/Sunnah.com; record reply.' },
  { id: 'hisn', title: 'Hisn grading — OpenDua CC BY pack adopted', who: 'Scholarly reviewer', what: 'OpenDua v0.0.5 CC BY 4.0 pack integrated 2026-12-16 (267 entries, offline, attribution); official API stream is labelled fallback only. OpenDua supplies Hisn source numbers but empty references and no grading — reviewer to approve a grading source (grader + work per entry) and proofread.', blocks: 'Hisn 132 chapters (grading display only)', next: 'Reviewer confirms grading edition to cite.' },
  { id: 'morphology', title: 'Linguistics i‘rab/morphology dataset route — QuranMorph chosen', who: 'Amer (done 2026-12-16)', what: 'QuranMorph CC BY 4.0 pack integrated (lemma+POS, download-on-request). Remaining: scholarly proofread + a licensed syntax corpus for full i‘rab.', blocks: 'Full i‘rab only; linguistics now Partial', next: 'Scholarly review; syntax corpus decision.' },
  { id: 'scholar', title: 'Named scholarly reviewer', who: 'Amer appoints', what: 'One named reviewer (or board) to sign off: seerah, pathways, Hajj/Umrah, missed-rakah, mutashabihat presentation, topic colours, tajweed cards, mosque guide, calculators, kids content.', blocks: 'Seerah routes/collections, Learn pathways, Hajj, Missed rakah, Topic colours, Tajweed reader, Mosque guide, Kids stories', next: 'Appoint reviewer; agree review queue order.' },
  { id: 'native-speakers', title: 'Native-speaker review — 12 live + 21 planned languages', who: 'Amer → reviewers per language', what: 'Review machine-assisted core packs (religious terminology first), then body content. Bangla/Bahasa depth and EN/AR/UR depth included. No unreviewed machine translation of sacred content.', blocks: '33-language framework, Bangla depth, Bahasa depth, Languages EN AR UR + drafts', next: 'Start ar/ur/bn/id/ms reviewers.' },
  { id: 'safeguarding', title: 'Safeguarding review — kids, schools, family, majlis', who: 'Amer → safeguarding lead', what: 'Approve kids stories/Qaida audio plan, teacher/school flows, any future synced family/group/majlis features before accounts are built. No child profiles/chat/analytics (refused).', blocks: 'Kids stories, Kids & Qaida, Majlis live, Companion sync', next: 'Written safeguarding policy for the app.' },
  { id: 'dev-accounts', title: 'Apple/Google developer accounts + EAS dev build', who: 'Amer (accounts are his)', what: 'Enrol, then dev build to verify: widgets/Live Activities/Watch/TV/car, dynamic Hijri icon, Spotlight, AR Qibla, closed-app adhan, native PDF, single-MP4 verse video, document-picker audio import.', blocks: 'Widgets ×3, Favourite rotation, Widget designer, Apple Watch, TV app, Car mode, Hijri icon, Spotlight, AR Qibla, Timetable/Gift PDF (native), Share ayah video (MP4)', next: 'Enrol; schedule dev-build week.' },
  { id: 'accounts-sync', title: 'Accounts / sync / moderation backend', who: 'Amer (product + budget decision)', what: 'Decide whether to fund backend + moderation for: vetted donation links, gift pool, majlis live attendance, companion sync, bookmarks iCloud sync. No custody of funds; no unmoderated anything.', blocks: 'Ethical donations (vetted links), Engagement & gift pool, Majlis QR live, Companion studio sync', next: 'Amer decides R+1 scope/budget.' },
  { id: 'places', title: 'Places provider + certified halal provenance', who: 'Amer → provider/certifiers', what: 'OSM/Overpass is fair-use and claim-labelled; production scale needs a places provider and certifier data feeds before any “certified halal” claim.', blocks: 'Offline-first (full corpus), halal certification claims', next: 'Compare providers; keep claim labels until then.' },
  { id: 'device', title: 'Real-device test pass', who: 'Amer + Muse (Expo Go, then dev build)', what: '13 phases have never run on a phone: notifications, compass, Arabic shaping at max size, downloads, image/video share, Mushaf paging, RTL, deep links, camera/mic permissions.', blocks: 'Release readiness app-wide', next: 'Run athar-rn-device-test plan on iPhone + Android.' },
];

export function DecisionBrief() {
  const { s, update } = useApp();
  const done = DECISIONS.filter(d => s.decisionCheck[d.id]).length;
  const brief = () => share(
    'Quran Tayiba — licence & review decisions for Amer\n\n' +
    DECISIONS.map((d, i) => `${i + 1}. ${d.title}\nWho: ${d.who}\nWhat: ${d.what}\nBlocks: ${d.blocks}\nNext: ${d.next}${s.decisionCheck[d.id] ? '\n[decided/assigned]' : ''}`).join('\n\n') +
    '\n\nRegistry: see Directory. No gated/refused items included.');
  return (
    <Screen title="Decision Brief" sub={`Licences · review · native shell · accounts — ${done}/${DECISIONS.length} decided or assigned`}>
      <Card>
        <P>These are the decisions only Amer (or people he appoints) can make. Code cannot finish the remaining Partial features without them. Tick each item when decided or assigned; ticks persist on this device.</P>
        <Row><Btn label="Share full brief" onPress={brief} /></Row>
      </Card>
      {DECISIONS.map((d, i) => (
        <Card key={d.id}>
          <Row><Badge label={`${i + 1}`} /><P style={{ flex: 1, fontWeight: '800', marginLeft: 8 }}>{d.title}</P></Row>
          <P><Text style={{ fontWeight: '800' }}>Who: </Text>{d.who}</P>
          <P><Text style={{ fontWeight: '800' }}>What is needed: </Text>{d.what}</P>
          <Muted>Blocks: {d.blocks}</Muted>
          <Muted>Next action: {d.next}</Muted>
          <Btn ghost={!s.decisionCheck[d.id]} label={s.decisionCheck[d.id] ? '✓ Decided / assigned' : 'Mark decided / assigned'}
            onPress={() => update({ decisionCheck: { ...s.decisionCheck, [d.id]: !s.decisionCheck[d.id] } })} />
        </Card>
      ))}
    </Screen>
  );
}

// ---------- Voice / typed commands ----------
export function VoiceCommands() {
  const { s, update, go } = useApp();
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const run = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    update({ voiceHistory: [raw.trim(), ...s.voiceHistory].slice(0, 20) });
    const surahNum = q.match(/surah\s+(\d{1,3})/) || q.match(/^(\d{1,3})$/);
    const named = SURAHS.find(x => q.includes(x.name.toLowerCase().replace(/[^a-z ]/g, '')));
    if (surahNum) { const n = Math.min(114, Math.max(1, Number(surahNum[1]))); setStatus(`Opening surah ${n}`); go('Reader', { surah: n }); }
    else if (named && /surah|read|open/.test(q)) { setStatus(`Opening ${named.name}`); go('Reader', { surah: named.n }); }
    else if (/mushaf|page/.test(q)) go('Mushaf');
    else if (/qibla|direction/.test(q)) go('Qibla');
    else if (/prayer|athan|adhan|salah/.test(q)) go('Prayer');
    else if (/tasbih|dhikr|zikr/.test(q)) go('Tasbih');
    else if (/athkar|azkar|hisn|morning|evening/.test(q)) go('Athkar');
    else if (/hadith/.test(q)) go('Hadith');
    else if (/khatmah|wird/.test(q)) go('Khatmah');
    else if (/ramadan|fast/.test(q)) go('Ramadan');
    else if (/friday|kahf|jumu/.test(q)) go('Friday');
    else if (/search|find/.test(q)) go('Search');
    else if (/bookmark/.test(q)) go('Search');
    else if (/home/.test(q)) go('Home');
    else setStatus('Not recognised — try “surah 36”, “qibla”, “morning athkar”, “search”.');
    setText('');
  };
  const listen = () => {
    const w: any = typeof window !== 'undefined' ? window : null;
    const Rec = w && (w.SpeechRecognition || w.webkitSpeechRecognition);
    if (!Rec) { setStatus('Speech recognition is not available in this browser/app — typed commands below work everywhere. Native speech needs a dev build.'); return; }
    try {
      const rec = new Rec();
      rec.lang = s.language === 'ar' ? 'ar-AE' : 'en-US';
      rec.onresult = (e: any) => { const t = e.results?.[0]?.[0]?.transcript || ''; setStatus(`Heard: ${t}`); run(t); };
      rec.onerror = () => setStatus('Microphone unavailable or permission denied — typed commands still work.');
      setStatus('Listening… speak a command.');
      rec.start();
    } catch { setStatus('Could not start speech recognition — typed commands still work.'); }
  };
  return (
    <Screen title="Voice Commands" sub="Speak (web) or type · navigation only, no recitation recording">
      <Card>
        <Btn label="Tap and speak" onPress={listen} />
        <TextInput value={text} onChangeText={setText} placeholder="Type a command — e.g. surah 36" accessibilityLabel="Voice command text" style={input} onSubmitEditing={() => run(text)} />
        <Btn ghost label="Run command" onPress={() => run(text)} />
        {!!status && <P>{status}</P>}
        <Muted>Web speech uses your browser's recogniser; audio is not stored by the app. In the mobile app, typed commands work now and native speech recognition needs a development build — labelled, not faked. This is navigation only; it never grades recitation (gated).</Muted>
      </Card>
      <Card>
        <H>Try</H>
        <Row>{['Surah 36', 'Open Mushaf', 'Qibla', 'Morning athkar', 'Hadith', 'Khatmah', 'Friday Kahf', 'Search'].map(c => (
          <Btn key={c} ghost label={c} onPress={() => run(c)} />))}</Row>
      </Card>
      {!!s.voiceHistory.length && (
        <Card><H>Recent commands</H>{s.voiceHistory.map((h, i) => <P key={i}>· {h}</P>)}
          <Btn ghost label="Clear history" onPress={() => update({ voiceHistory: [] })} /></Card>
      )}
    </Screen>
  );
}

// ---------- Mutashabihat lab ----------
export function MutashabihatLab() {
  const { s, update, go } = useApp();
  const [ref, setRef] = useState(`${s.lastReadSurah}:${s.lastReadAyah}`);
  const [min, setMin] = useState(0.3);
  const [rows, setRows] = useState<SimilarVerse[]>([]);
  const [status, setStatus] = useState('');
  const [quiz, setQuiz] = useState<{ answer: string; options: string[] } | null>(null);
  const find = async () => {
    const m = ref.match(/(\d{1,3})\s*[: ]\s*(\d{1,3})/);
    if (!m) { setStatus('Enter a reference like 94:5'); return; }
    setStatus('Computing similarity from the Uthmani text…');
    try {
      const r = await similarVerses(Number(m[1]), Number(m[2]), 20);
      setRows(r); setQuiz(null);
      setStatus(r.length ? `${r.length} similar verses found (computed, not a scholarly list).` : 'No similar verses above threshold.');
    } catch { setStatus('Could not load the Quran text — check connection.'); }
  };
  const startQuiz = () => {
    const pool = rows.filter(r => r.score >= min);
    if (pool.length < 3) { setStatus('Find at least 3 similar verses first.'); return; }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter(r => r !== pick).slice(0, 2).map(r => `${r.surah}:${r.ayah}`);
    setQuiz({ answer: `${pick.surah}:${pick.ayah}`, options: [`${pick.surah}:${pick.ayah}`, ...others].sort() });
    setStatus('Quiz: one of these references is the most similar verse shown first in the list order — choose its reference from memory of the list, then check.');
  };
  const shown = rows.filter(r => r.score >= min);
  return (
    <Screen title="Mutashabihat Lab" sub="Similar verses, computed on-device · saved pairs · recall quiz">
      <Card>
        <TextInput value={ref} onChangeText={setRef} placeholder="Reference — e.g. 94:5" accessibilityLabel="Verse reference" style={input} />
        <Row>{[0.2, 0.3, 0.45, 0.6].map(t => (
          <Btn key={t} ghost={min !== t} label={`≥ ${Math.round(t * 100)}%`} onPress={() => setMin(t)} />))}</Row>
        <Btn label="Find similar verses" onPress={find} />
        {!!status && <P>{status}</P>}
        <Muted>Similarity is computed from the Uthmani text itself (token + bigram overlap), streamed/credited, never bundled. It is a study aid, not a scholarly mutashabihat list — reviewer sign-off is in the Decision Brief.</Muted>
      </Card>
      {shown.map(r => {
        const key = `${ref.trim()}→${r.surah}:${r.ayah}`;
        return (
          <Card key={key}>
            <Row><P style={{ flex: 1, fontWeight: '800' }}>{SURAHS[r.surah - 1]?.name} {r.surah}:{r.ayah} · {Math.round(r.score * 100)}%</P>
              <Btn ghost label={s.mutashabihatSaved.includes(key) ? 'Saved ✓' : 'Save pair'}
                onPress={() => update({ mutashabihatSaved: toggleIn(s.mutashabihatSaved, key) })} /></Row>
            <Ar size={22}>{r.text}</Ar>
            <Btn ghost label="Open in Reader" onPress={() => go('Reader', { surah: r.surah })} />
          </Card>
        );
      })}
      <Card>
        <H>Recall quiz</H>
        <P>Score: {s.mutashabihatScore.correct}/{s.mutashabihatScore.total}</P>
        <Btn ghost label="Start quiz from results" onPress={startQuiz} />
        {quiz && <Row>{quiz.options.map(o => (
          <Btn key={o} ghost label={o} onPress={() => {
            const ok = o === quiz.answer;
            update({ mutashabihatScore: { correct: s.mutashabihatScore.correct + (ok ? 1 : 0), total: s.mutashabihatScore.total + 1 } });
            setStatus(ok ? 'Correct — may Allah bless your memorisation.' : `Not quite — it was ${quiz.answer}.`);
            setQuiz(null);
          }} />))}</Row>}
      </Card>
      {!!s.mutashabihatSaved.length && (
        <Card><H>Saved pairs</H>{s.mutashabihatSaved.map(k => <P key={k}>· {k}</P>)}
          <Row><Btn ghost label="Share saved pairs" onPress={() => share('Mutashabihat pairs I am revising:\n' + s.mutashabihatSaved.join('\n') + '\n— via Quran Tayiba')} />
          <Btn ghost label="Clear" onPress={() => update({ mutashabihatSaved: [] })} /></Row></Card>
      )}
    </Screen>
  );
}

// ---------- Majlis studio (local check-ins + agenda) ----------
export function MajlisStudio() {
  const { s, update, go } = useApp();
  const [name, setName] = useState('');
  const [code, setCode] = useState(s.majlis[0]?.code || '');
  const active = code || s.majlis[0]?.code || '';
  const people = active ? (s.majlisCheckins[active] || []) : [];
  return (
    <Screen title="Majlis Studio" sub="Local check-ins + agenda for your gathering code">
      {!s.majlis.length && <Card><P>No majlis yet — create one first.</P><Btn label="Create majlis (QR)" onPress={() => go('MajlisQR')} /></Card>}
      {!!s.majlis.length && (
        <Card>
          <H>Choose majlis</H>
          <Row>{s.majlis.map(m => <Btn key={m.code} ghost={active !== m.code} label={`${m.name} · ${m.code}`} onPress={() => setCode(m.code)} />)}</Row>
          <H>Agenda / notes</H>
          <TextInput value={s.majlisAgenda[active] || ''} multiline placeholder="Tonight: Kahf reading, then dua…" accessibilityLabel="Majlis agenda"
            onChangeText={t => update({ majlisAgenda: { ...s.majlisAgenda, [active]: t } })} style={[input, { minHeight: 80 }]} />
          <H>Check in (on this device)</H>
          <TextInput value={name} onChangeText={setName} placeholder="Attendee name" accessibilityLabel="Attendee name" style={input} />
          <Btn label="Check in" onPress={() => {
            const n = name.trim(); if (!n || !active) return;
            update({ majlisCheckins: { ...s.majlisCheckins, [active]: [...people, `${n} · ${todayKey()}`] } }); setName('');
          }} />
          {people.map((p, i) => (
            <Row key={i}><P style={{ flex: 1 }}>✓ {p}</P>
              <Btn ghost label="Remove" onPress={() => update({ majlisCheckins: { ...s.majlisCheckins, [active]: people.filter((_, j) => j !== i) } })} /></Row>
          ))}
          <Row>
            <Btn ghost label="Share agenda + attendance" onPress={() => share(`Majlis ${active}\nAgenda: ${s.majlisAgenda[active] || '—'}\nChecked in (${people.length}): ${people.join(', ') || '—'}\n— via Quran Tayiba`)} />
            <Btn ghost label="QR invite" onPress={() => go('MajlisQR')} />
          </Row>
          <Muted>Local-first: check-ins never leave this device unless you share them. Synced live attendance/chat needs accounts + moderation — gated (Decision Brief).</Muted>
        </Card>
      )}
    </Screen>
  );
}

// ---------- Companion studio (local) ----------
export function CompanionStudio() {
  const { s, update, go } = useApp();
  const [goal, setGoal] = useState(s.companionGoal);
  const [note, setNote] = useState('');
  const today = todayKey();
  const doneToday = s.companionLog.some(x => x.startsWith(today));
  return (
    <Screen title="Companion Studio" sub="A quiet local companion · goal, daily check-in, weekly view">
      <Card>
        <H>Your current goal</H>
        <TextInput value={goal} onChangeText={setGoal} placeholder="e.g. Read 2 pages after Fajr" accessibilityLabel="Companion goal" style={input} />
        <Btn label="Save goal" onPress={() => update({ companionGoal: goal.trim() })} />
        {!!s.companionGoal && <P>Goal: {s.companionGoal}</P>}
      </Card>
      <Card>
        <H>Today's check-in</H>
        <TextInput value={note} onChangeText={setNote} placeholder="One line — how did today go?" accessibilityLabel="Daily check-in" style={input} />
        <Btn label={doneToday ? 'Add another check-in' : 'Check in today'} onPress={() => {
          update({ companionLog: [`${today} — ${note.trim() || 'Checked in'}`, ...s.companionLog].slice(0, 90) }); setNote('');
        }} />
        <Muted>No streaks, no shame, no scores. This is a private log on your device — not medical or scholarly advice, and not an AI companion (gated).</Muted>
      </Card>
      <Card>
        <H>Last 7 check-ins</H>
        {s.companionLog.slice(0, 7).map((x, i) => <P key={i}>· {x}</P>)}
        {!s.companionLog.length && <P>No check-ins yet.</P>}
        <Row>
          <Btn ghost label="Daily plan" onPress={() => go('MoreTools')} />
          <Btn ghost label="Journal" onPress={() => go('Journal')} />
          <Btn ghost label="Share weekly summary" onPress={() => share(`My week with Quran Tayiba\nGoal: ${s.companionGoal || '—'}\n${s.companionLog.slice(0, 7).join('\n')}`)} />
        </Row>
      </Card>
    </Screen>
  );
}

// ---------- Charity due diligence ----------
const CHARITY_CHECKS = [
  'Registered charity / licence number verified',
  'Audited accounts published (last year)',
  'Zakat policy stated (100% zakat? admin taken?)',
  'Admin / fundraising fees disclosed',
  'Safeguarding + anti-fraud policy published',
  'Donation goes directly to the charity (app holds no funds)',
  'Receipt / tax documentation offered',
  'Independent ratings or regulator listing checked',
];
export function CharityCheck() {
  const { s, update, go } = useApp();
  const done = CHARITY_CHECKS.filter(c => s.charityChecks[c]).length;
  return (
    <Screen title="Charity Check" sub="Due-diligence before you give · app never holds funds">
      <Card>
        <TextInput value={s.charityName} onChangeText={t => update({ charityName: t })} placeholder="Charity name" accessibilityLabel="Charity name" style={input} />
        <P>{done}/{CHARITY_CHECKS.length} checks confirmed{done === CHARITY_CHECKS.length ? ' — thorough work, may Allah accept it.' : ''}</P>
        {CHARITY_CHECKS.map(c => (
          <Btn key={c} ghost={!s.charityChecks[c]} label={`${s.charityChecks[c] ? '✓ ' : ''}${c}`}
            onPress={() => update({ charityChecks: { ...s.charityChecks, [c]: !s.charityChecks[c] } })} />
        ))}
        <Row>
          <Btn ghost label="Share checklist" onPress={() => share(`Charity check — ${s.charityName || 'unnamed'}\n` + CHARITY_CHECKS.map(c => `${s.charityChecks[c] ? '✓' : '○'} ${c}`).join('\n') + '\n— via Quran Tayiba (no custody, no commission)')} />
          <Btn ghost label="Sadaqa hub" onPress={() => go('Sadaqa')} />
          <Btn ghost label="Gift Pool" onPress={() => go('GiftPool')} />
        </Row>
        <Muted>Vetted in-app donation links remain gated until Amer approves a vetting process and moderation (Decision Brief). This checklist helps you vet any charity yourself; it is not a fatwa on zakat eligibility.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Your own audio (web import) ----------
export function UserAudio() {
  const { s, update, go } = useApp();
  const [status, setStatus] = useState('');
  const urlRef = useRef<string>('');
  const pick = () => {
    const d: any = typeof document !== 'undefined' ? document : null;
    if (Platform.OS !== 'web' || !d) { setStatus('File import is web-only in this preview; the mobile app needs a document-picker dev build — labelled, not faked.'); return; }
    const el = d.createElement('input');
    el.type = 'file'; el.accept = 'audio/*';
    el.onchange = () => {
      const f = el.files?.[0]; if (!f) return;
      urlRef.current = URL.createObjectURL(f);
      update({ userAudioName: f.name, soundChoice: 'user-audio' });
      setStatus(`Loaded “${f.name}” for this session. It stays on your device and is never uploaded.`);
    };
    el.click();
  };
  const play = () => {
    if (!urlRef.current) { setStatus('Choose an audio file first (web).'); return; }
    try { const a: any = new (window as any).Audio(urlRef.current); a.play(); setStatus('Playing your audio…'); }
    catch { setStatus('Could not play that file in this browser.'); }
  };
  return (
    <Screen title="Your Audio" sub="Use a recording you own · adhan / calm / ruqyah">
      <Card>
        <P>{s.userAudioName ? `Selected: ${s.userAudioName}` : 'No personal audio selected yet.'}</P>
        <Row><Btn label="Choose audio file (web)" onPress={pick} /><Btn ghost label="Play preview" onPress={play} /></Row>
        {!!status && <P>{status}</P>}
        <Muted>Licensed adhan/muezzin/ney-oud/Fajr/ruqyah recordings are not bundled until Amer licences them (Decision Brief). Audio you import is yours to use; the app stores only its name, never uploads it. Assigning it as a closed-app adhan needs a dev build.</Muted>
        <Row><Btn ghost label="Calm Sounds" onPress={() => go('CalmSounds')} /><Btn ghost label="Fajr" onPress={() => go('Fajr')} /><Btn ghost label="Prayer" onPress={() => go('Prayer')} /></Row>
      </Card>
    </Screen>
  );
}

// ---------- Offline planner ----------
export function OfflinePlanner() {
  const { s, update, go } = useApp();
  const downloads = Object.keys(s.downloads).length;
  const translations = Object.keys(s.downloadedTranslations).length;
  const readiness = Math.min(100, downloads * 4 + translations * 10 + (s.bookmarks.length ? 10 : 0) + (s.backupAt ? 20 : 0));
  return (
    <Screen title="Offline Planner" sub="Budget, readiness, and what to fetch before you travel">
      <Card>
        <H>Offline readiness: {readiness}%</H>
        <P>{downloads} surah audio download(s) · {translations} translation book(s) · {s.bookmarks.length} bookmark(s) · backup {s.backupAt ? `exported ${s.backupAt}` : 'not exported yet'}</P>
        <H>Storage budget</H>
        <Row>{[200, 500, 1000, 2000].map(mb => (
          <Btn key={mb} ghost={s.offlineBudgetMB !== mb} label={`${mb >= 1000 ? mb / 1000 + ' GB' : mb + ' MB'}`} onPress={() => update({ offlineBudgetMB: mb })} />))}</Row>
        <Muted>At roughly 3–8 MB per surah MP3, a {s.offlineBudgetMB} MB budget holds about {Math.floor(s.offlineBudgetMB / 8)}–{Math.floor(s.offlineBudgetMB / 3)} surahs. Streamed corpora still need a first connection; full offline-first needs licensed packs (Decision Brief).</Muted>
        <Row>
          <Btn label="Offline packs & backup" onPress={() => go('Offline')} />
          <Btn ghost label="Audio catalogue" onPress={() => go('Audio')} />
          <Btn ghost label="Mushaf Library" onPress={() => go('MushafLibrary')} />
          <Btn ghost label="Share travel checklist" onPress={() => share(`Offline travel checklist — Quran Tayiba\nBudget: ${s.offlineBudgetMB} MB\nDownloaded surahs: ${downloads}\nTranslation books: ${translations}\nBackup: ${s.backupAt || 'export before travel'}`)} />
        </Row>
      </Card>
    </Screen>
  );
}

// ---------- Language requests (+21) ----------
const MORE_LANGS = ['Deutsch', 'Português', 'Italiano', 'Nederlands', 'Polski', 'Українська', '中文', '日本語', '한국어', 'ไทย', 'Tiếng Việt', 'Kiswahili', 'Hausa', 'Yorùbá', 'አማርኛ', 'සිංහල', 'नेपाली', 'ਪੰਜਾਬੀ', 'ગુજરાતી', 'தமிழ்', 'తెలుగు'];
export function LanguageRequests() {
  const { s, update, go } = useApp();
  return (
    <Screen title="Languages +21" sub="Request the next core packs · native review required">
      <Card>
        <P>12 core packs are live. Tap to request any of the remaining 21 — requests persist here and can be shared to prioritise reviewer hiring.</P>
        <Row>{MORE_LANGS.map(l => (
          <Btn key={l} ghost={!s.languageRequests.includes(l)} label={`${s.languageRequests.includes(l) ? '✓ ' : ''}${l}`}
            onPress={() => update({ languageRequests: toggleIn(s.languageRequests, l) })} />))}</Row>
        <Row>
          <Btn ghost label="Share requests" onPress={() => share(`Quran Tayiba language requests: ${s.languageRequests.join(', ') || 'none yet'}`)} />
          <Btn ghost label="Live languages" onPress={() => go('LanguageDepth')} />
        </Row>
        <Muted>Each new pack needs a native-speaker reviewer, especially for religious terminology, plus RTL/layout QA where applicable. No unreviewed machine translation of sacred content.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Root lab ----------
const ROOTS: [string, string, string][] = [
  ['كتب', 'write / decree', '2:183'], ['علم', 'know', '2:32'], ['رحم', 'mercy', '1:3'], ['غفر', 'forgive', '2:199'],
  ['صبر', 'patience', '2:153'], ['شكر', 'gratitude', '14:7'], ['ذكر', 'remembrance', '2:152'], ['عبد', 'worship', '1:5'],
  ['خلق', 'create', '96:1'], ['رزق', 'provision', '51:58'], ['هدي', 'guidance', '2:2'], ['نور', 'light', '24:35'],
  ['ظلم', 'wrongdoing', '2:279'], ['عدل', 'justice', '16:90'], ['حقّ', 'truth / right', '2:42'], ['ملك', 'dominion', '1:4'],
  ['حكم', 'judge / wisdom', '2:129'], ['سلم', 'peace / submission', '2:208'], ['أمن', 'security / faith', '2:285'], ['توب', 'repentance', '2:37'],
  ['خوف', 'fear', '2:155'], ['رجو', 'hope', '18:110'], ['حبب', 'love', '2:165'], ['صدق', 'truthfulness', '9:119'],
  ['وعد', 'promise', '4:122'], ['عهد', 'covenant', '2:40'], ['صلو', 'prayer', '2:43'], ['زكو', 'purity / growth', '2:43'],
  ['صوم', 'fasting', '2:183'], ['حجج', 'pilgrimage', '2:196'], ['نصر', 'help', '2:214'], ['فتح', 'opening / victory', '48:1'],
  ['حيي', 'life', '2:255'], ['موت', 'death', '3:185'], ['بعث', 'send / resurrect', '2:213'], ['حسب', 'reckoning', '2:202'],
  ['جزي', 'recompense', '99:7'], ['قلب', 'heart / turning', '2:7'], ['نفس', 'self / soul', '91:7'], ['روح', 'spirit', '17:85'],
  ['عقل', 'reason', '2:44'], ['فكر', 'reflect', '3:191'], ['نظر', 'look', '88:17'], ['سمع', 'hear', '2:7'],
  ['بصر', 'see / insight', '2:7'], ['قول', 'say', '2:8'], ['عمل', 'work / deed', '103:3'], ['خير', 'good', '2:110'],
];
export function RootLab() {
  const { s, update, go } = useApp();
  const [q, setQ] = useState('');
  const [quiz, setQuiz] = useState<{ root: string; answer: string; options: string[] } | null>(null);
  const [score, setScore] = useState('');
  const rows = ROOTS.filter(([r, m]) => !q || r.includes(q) || m.toLowerCase().includes(q.toLowerCase()));
  const startQuiz = () => {
    const pick = ROOTS[Math.floor(Math.random() * ROOTS.length)];
    const others = ROOTS.filter(x => x !== pick).sort(() => 0.5 - Math.random()).slice(0, 2).map(x => x[1]);
    setQuiz({ root: pick[0], answer: pick[1], options: [pick[1], ...others].sort() }); setScore('');
  };
  return (
    <Screen title="Root Lab" sub="48 common Quranic roots · favourites · quiz">
      <Card>
        <TextInput value={q} onChangeText={setQ} placeholder="Search root or meaning" accessibilityLabel="Root search" style={input} />
        <Row><Btn ghost label="Root quiz" onPress={startQuiz} /><Btn ghost label="Root Galaxy" onPress={() => go('RootGalaxy')} /></Row>
        {quiz && <Card><Ar size={30}>{quiz.root}</Ar><P>What does this root mean?</P>
          <Row>{quiz.options.map(o => <Btn key={o} ghost label={o} onPress={() => { setScore(o === quiz.answer ? 'Correct.' : `It means: ${quiz.answer}`); setQuiz(null); }} />)}</Row></Card>}
        {!!score && <P>{score}</P>}
        <Muted>Starter meanings for study; full lemma/POS morphology is live in Morphology & Linguistics (QuranMorph CC BY pack), i‘rab Partial, scholarly review pending.</Muted>
      </Card>
      {rows.map(([r, m, ref]) => (
        <Card key={r}><Row><Ar size={26} style={{ flex: 1 }}>{r}</Ar>
          <Btn ghost label={s.rootFav.includes(r) ? '★' : '☆'} onPress={() => update({ rootFav: toggleIn(s.rootFav, r) })} /></Row>
          <P>{m} · e.g. {ref}</P></Card>
      ))}
    </Screen>
  );
}

// ---------- Tajweed lab ----------
const TAJWEED: [string, string][] = [
  ['Madd (elongation)', 'Lengthen the vowel where the sign appears; natural madd is two counts.'],
  ['Ghunnah (nasalisation)', 'A nasal sound from the nose on noon/meem with shadda, about two counts.'],
  ['Idgham (merging)', 'Noon sakinah/tanween merges into the following letter (yarmaloon letters).'],
  ['Ikhfa (concealment)', 'Noon sakinah is partially hidden before 15 letters, with ghunnah.'],
  ['Iqlab (conversion)', 'Noon sakinah before ba is read as a hidden meem with ghunnah.'],
  ['Qalqalah (echo)', 'A slight bounce on qaf, ta, ba, jeem, dal when sakin.'],
  ['Lam shamsiyyah / qamariyyah', 'The lam of “al-” assimilates before sun letters, is pronounced before moon letters.'],
  ['Waqf signs', 'Small marks guide where to stop, continue, or either — follow your teacher.'],
];
export function TajweedLab() {
  const { s, update, go } = useApp();
  return (
    <Screen title="Tajweed Lab" sub="Rule cards · tick as you learn · colours in Mushaf">
      <Card>
        <P>{TAJWEED.filter(([t]) => s.studyDone.includes('tajweed:' + t)).length}/{TAJWEED.length} rules studied</P>
        <Row><Btn label="Open Mushaf (tajweed colours)" onPress={() => go('Mushaf')} /><Btn ghost label="Qaida" onPress={() => go('Qaida')} /></Row>
        <Muted>Original summaries for orientation — learn recitation from a qualified teacher; scholarly review pending (Decision Brief). Colours in the Mushaf reader come from Quran Foundation tajweed markup, credited in-app.</Muted>
      </Card>
      {TAJWEED.map(([t, d]) => (
        <Card key={t}><P style={{ fontWeight: '800' }}>{t}</P><P>{d}</P>
          <Btn ghost={!s.studyDone.includes('tajweed:' + t)} label={s.studyDone.includes('tajweed:' + t) ? '✓ Studied' : 'Mark studied'}
            onPress={() => update({ studyDone: toggleIn(s.studyDone, 'tajweed:' + t) })} /></Card>
      ))}
    </Screen>
  );
}

// ---------- Study progress ----------
export function StudyProgress() {
  const { s, update, go } = useApp();
  const areas: [string, string, string][] = [
    ['Seerah routes', 'Foundations', 'Original outlines — scholarly review pending'],
    ['Seerah collections', 'Foundations', 'Original outlines — scholarly review pending'],
    ['Learn pathways', 'Foundations', 'Pathway outlines with progress'],
    ['Kids stories', 'Kids', 'Safeguarding review pending'],
    ['Hajj & Umrah', 'Hajj', 'Steps, counters, Hisn duas — scholar review pending'],
    ['Missed rakah guide', 'MoreTools', 'Outline — review pending'],
    ['Mosque guide', 'Nearby', 'Visiting guide — local guidance prevails'],
    ['Qaida & Kids', 'Qaida', 'Letter audio + teacher review pending'],
  ];
  return (
    <Screen title="Study Progress" sub="One place for every learning door · export your progress">
      {areas.map(([label, route, note]) => (
        <Card key={label}><Row><P style={{ flex: 1, fontWeight: '800' }}>{label}</P>
          <Btn ghost label="Open" onPress={() => go(route)} /></Row>
          <Muted>{note}</Muted>
          <Btn ghost={!s.studyDone.includes(label)} label={s.studyDone.includes(label) ? '✓ In progress / done' : 'Mark started'}
            onPress={() => update({ studyDone: toggleIn(s.studyDone, label) })} /></Card>
      ))}
      <Card>
        <P>Pathway steps done: {s.pathwayDone.length} · Qaida lessons: {s.qaidaDone.length} · Kids stars: {s.kidsStars}</P>
        <Btn ghost label="Share progress" onPress={() => share(`My Quran Tayiba study progress\nStarted: ${s.studyDone.join(', ') || '—'}\nPathway steps: ${s.pathwayDone.length} · Qaida lessons: ${s.qaidaDone.length}`)} />
      </Card>
    </Screen>
  );
}

// ---------- Widget / native-shell export ----------
export function WidgetExport() {
  const { s, go } = useApp();
  const config = {
    app: 'Quran Tayiba', widgetStyle: s.widgetStyle, widgetContent: s.widgetContent,
    favouriteRotation: s.widgetFavs, deepLinks: ['athar://surah/112', 'athar://prayer', 'athar://qibla', 'athar://khatmah', 'athar://athkar', 'athar://majlis/CODE', 'athar://voice'],
    lastRead: s.lastRead, city: s.city, language: s.language,
    note: 'Config for the EAS dev build; real widgets/Watch/TV/car/Hijri icon/Spotlight need Amer developer accounts + entitlements.',
  };
  return (
    <Screen title="Widget Export" sub="Designer config + deep links, ready for the dev build">
      <Card>
        <P>Style: {s.widgetStyle} · Content: {s.widgetContent}</P>
        <P>Favourite rotation: {s.widgetFavs.join(', ') || 'none chosen yet'}</P>
        <Text style={{ fontFamily: Platform.OS === 'web' ? 'monospace' : undefined, fontSize: 12 }}>{JSON.stringify(config, null, 2)}</Text>
        <Row>
          <Btn label="Share config JSON" onPress={() => share(JSON.stringify(config, null, 2))} />
          <Btn ghost label="Widget Designer" onPress={() => go('WidgetDesigner')} />
          <Btn ghost label="Car & TV" onPress={() => go('CarTv')} />
        </Row>
        <H>Test deep links in-app</H>
        <Row>
          <Btn ghost label="Surah 112" onPress={() => go('Reader', { surah: 112 })} />
          <Btn ghost label="Prayer" onPress={() => go('Prayer')} />
          <Btn ghost label="Qibla" onPress={() => go('Qibla')} />
          <Btn ghost label="Voice" onPress={() => go('VoiceCommands')} />
        </Row>
        <Muted>Previews only until the dev build: widgets, Live Activities, Watch, TV, CarPlay/Android Auto, dynamic Hijri icon and OS Spotlight cannot run in Expo Go or web — not claimed as working.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Verse video studio (web WebM) ----------
export function VideoStudio() {
  const { s, go } = useApp();
  const [ref, setRef] = useState(s.lastRead);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const make = async () => {
    const w: any = typeof window !== 'undefined' ? window : null;
    if (Platform.OS !== 'web' || !w?.document) { setStatus('WebM export is web-only here; single-MP4 on mobile needs the native encoder dev build (scaffold in native-video/).'); return; }
    try {
      const canvas = w.document.createElement('canvas'); canvas.width = 720; canvas.height = 720;
      const ctx = canvas.getContext('2d');
      const stream = canvas.captureStream(30);
      const rec = new w.MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks: any[] = [];
      rec.ondataavailable = (e: any) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        const blob = new w.Blob(chunks, { type: 'video/webm' });
        const a = w.document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'quran-tayiba-verse.webm'; a.click();
        setStatus('WebM downloaded — share it anywhere. (MP4 needs the dev build.)');
      };
      rec.start(); setStatus('Recording 3-second card…');
      const t0 = Date.now();
      const draw = () => {
        const t = Math.min(1, (Date.now() - t0) / 3000);
        ctx.fillStyle = '#0B3D2E'; ctx.fillRect(0, 0, 720, 720);
        ctx.strokeStyle = '#C9A227'; ctx.lineWidth = 6; ctx.strokeRect(36, 36, 648, 648);
        ctx.globalAlpha = 0.25 + 0.75 * t;
        ctx.fillStyle = '#FBF3DC'; ctx.textAlign = 'center'; ctx.font = '34px serif';
        const lines = (text || 'Add your verse text in the box above').match(/.{1,28}(\s|$)/g) || [];
        lines.slice(0, 8).forEach((ln: string, i: number) => ctx.fillText(ln.trim(), 360, 260 + i * 48));
        ctx.font = 'bold 28px sans-serif'; ctx.fillStyle = '#C9A227';
        ctx.fillText(ref, 360, 620);
        ctx.globalAlpha = 1;
        if (t < 1) w.requestAnimationFrame(draw); else rec.stop();
      };
      draw();
    } catch { setStatus('This browser could not record WebM — try Chrome/Edge, or use PNG + MP3 export.'); }
  };
  return (
    <Screen title="Video Studio" sub="Verse card → real video file (web WebM)">
      <Card>
        <TextInput value={ref} onChangeText={setRef} placeholder="Reference — e.g. Al-Kahf 18:10" accessibilityLabel="Verse reference" style={input} />
        <TextInput value={text} onChangeText={setText} multiline placeholder="Paste the verse translation/text you want on the card" accessibilityLabel="Verse text" style={[input, { minHeight: 90 }]} />
        <Btn label="Create & download WebM video" onPress={make} />
        {!!status && <P>{status}</P>}
        <Row><Btn ghost label="Verse video (PNG + MP3)" onPress={() => go('VerseVideo')} /></Row>
        <Muted>You supply the text, so no licensed translation is bundled. Recitation audio in the video needs recording rights + native muxing — Decision Brief.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Catalogue health ----------
export function CatalogueHealth() {
  const [rows, setRows] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const check = async () => {
    setStatus('Checking live catalogues…');
    try {
      const j = await (await fetch('https://api.alquran.cloud/v1/edition')).json();
      const all: any[] = j.data || [];
      const by = (f: string) => all.filter(e => e.format === f).length;
      const type = (t: string) => all.filter(e => e.type === t).length;
      setRows([
        `Audio editions: ${by('audio')} (Golden-scale target 200+)`,
        `Translation editions: ${type('translation')} (target 70+)`,
        `Tafsir editions: ${type('tafsir')} (target 60+ with Quran Foundation)`,
        `Total editions in this catalogue: ${all.length}`,
        `Checked: ${new Date().toLocaleString()}`,
      ]);
      setStatus('Live counts from AlQuran Cloud, credited; streamed, never bundled.');
    } catch { setStatus('Could not reach the catalogue — check connection.'); }
  };
  return (
    <Screen title="Catalogue Health" sub="Live counts vs 200 / 60 / 70 targets">
      <Card>
        <Btn label="Check live catalogue" onPress={check} />
        {!!status && <P>{status}</P>}
        {rows.map(r => <P key={r}>· {r}</P>)}
        <Muted>Closing the gap to Golden-scale counts is per-title licensing (Decision Brief), not code. Counts here are computed live, never hard-coded.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Mushaf editions comparison ----------
export function MushafEditions() {
  const { s, go } = useApp();
  const eds: [string, string, string][] = [
    ['Hafs (Madani)', '604-page line-rendered reader (streamed) + bundled Madani DK V1 604pp offline + Library PDF', 'Page images/glyph fonts need KFGQPC licence'],
    ['Warsh', 'Real ayah text reader bundled offline (6,213 ayat, Madani counting, search/jump) + Library PDF', 'No page layout in QUL; text licence not yet confirmed'],
    ['Fahd (King Fahd)', 'Library PDF editions', 'Publisher licence pending'],
    ['Indo-Pak', 'Bundled 15-line page reader offline (610pp, DigitalKhatt font) + Library PDF', 'Device/scholarly check pending'],
    ['Qaloon', 'Real ayah text reader bundled offline (6,214 ayat, Madani counting, search/jump) + Library PDFs', 'No page layout in QUL; text licence not yet confirmed'],
    ['Nurani', 'Planned — no screen faked', 'Licensed edition pending'],
  ];
  return (
    <Screen title="Mushaf Editions" sub="What is readable today, what needs a licence">
      {eds.map(([name, now, block]) => (
        <Card key={name}><P style={{ fontWeight: '800' }}>{name}</P><P>{now}</P><Muted>{block}</Muted></Card>
      ))}
      <Card>
        <P>Saved positions: {Object.entries(s.mushafPositions).map(([k, v]) => `${k} p.${v}`).join(' · ')}</P>
        <Row><Btn label="Open Mushaf reader" onPress={() => go('Mushaf')} /><Btn ghost label="Mushaf Library (51)" onPress={() => go('MushafLibrary')} /></Row>
        <Muted>Arabic editions are included by default: QUL/DigitalKhatt packs are bundled offline (QUL-CREDITS.md), Library PDFs stream/cache credited to Way2Quran; translation books download only on your tap of Add → Download. Redistribution licence unverified — Decision Brief.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Print studio ----------
export function PrintStudio() {
  const { s, go } = useApp();
  const [title, setTitle] = useState('A gift for you');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');
  const print = () => {
    const w: any = typeof window !== 'undefined' ? window : null;
    if (Platform.OS !== 'web' || !w?.open) {
      share(`${title}\n\n${body}\n\n— via Quran Tayiba`);
      setStatus('Native PDF needs the dev build; shared as text instead (labelled).');
      return;
    }
    const win = w.open('', '_blank');
    if (!win) { setStatus('Popup blocked — allow popups to print.'); return; }
    const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    win.document.write(`<html><head><title>${esc(title)}</title><style>body{font-family:Georgia,serif;background:#F7F1DF;color:#123;padding:48px}h1{color:#0B3D2E}.frame{border:3px solid #C9A227;border-radius:16px;padding:40px;max-width:640px;margin:auto;white-space:pre-wrap;line-height:1.7}</style></head><body><div class="frame"><h1>${esc(title)}</h1><div>${esc(body)}</div><p style="color:#8a6d00">— Quran Tayiba</p></div><script>window.print()</script></body></html>`);
    win.document.close();
    setStatus('Print dialog opened — choose “Save as PDF”.');
  };
  return (
    <Screen title="Print Studio" sub="Gift booklet / cards → print or PDF (web)">
      <Card>
        <TextInput value={title} onChangeText={setTitle} placeholder="Title" accessibilityLabel="Print title" style={input} />
        <TextInput value={body} onChangeText={setBody} multiline placeholder="Your message, dua, or wird…" accessibilityLabel="Print body" style={[input, { minHeight: 120 }]} />
        <Btn label="Print / save as PDF" onPress={print} />
        {!!status && <P>{status}</P>}
        <Row><Btn ghost label="Prayer timetable PDF" onPress={() => go('TimetablePdf')} /><Btn ghost label="Share cards" onPress={() => go('ShareCards')} /></Row>
        <Muted>Counts are hidden by your Share Privacy setting ({s.hideCounts ? 'on' : 'off'}). Native in-app PDF generation needs the dev build.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- AR Qibla (web camera overlay) ----------
export function ArQibla() {
  const { s, go } = useApp();
  const [status, setStatus] = useState('');
  const hostRef = useRef<any>(null);
  const streamRef = useRef<any>(null);
  useEffect(() => () => { streamRef.current?.getTracks?.().forEach((t: any) => t.stop()); }, []);
  // Bearing from saved coordinates to the Kaaba (21.4225, 39.8262).
  const bearing = (() => {
    const rad = Math.PI / 180;
    const φ1 = s.qiblaLat * rad, φ2 = 21.4225 * rad, Δλ = (39.8262 - s.qiblaLon) * rad;
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return Math.round((Math.atan2(y, x) / rad + 360) % 360);
  })();
  const camera = async () => {
    const nav: any = typeof navigator !== 'undefined' ? navigator : null;
    if (Platform.OS !== 'web' || !nav?.mediaDevices?.getUserMedia) {
      setStatus('Camera overlay is web-only here; native AR Qibla needs a dev build + device sensors — labelled, not faked.');
      return;
    }
    try {
      const stream = await nav.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      const doc: any = (window as any).document;
      const video = doc.createElement('video');
      video.srcObject = stream; video.autoplay = true; video.playsInline = true;
      video.style.width = '100%'; video.style.borderRadius = '16px';
      const host = hostRef.current;
      if (host) { host.innerHTML = ''; host.appendChild(video); }
      setStatus(`Camera on. Turn until you face ${bearing}° from north (use the compass screen for live heading).`);
    } catch { setStatus('Camera permission denied or unavailable — compass and satellite modes still work.'); }
  };
  return (
    <Screen title="AR Qibla" sub={`Bearing ${bearing}° from ${s.city} · camera overlay (web)`}>
      <Card>
        <View ref={hostRef} style={{ minHeight: 60 }} />
        <Text style={{ fontSize: 44, textAlign: 'center', transform: [{ rotate: `${bearing}deg` }] }}>↑</Text>
        <P style={{ textAlign: 'center' }}>Qibla bearing: {bearing}°</P>
        <Row><Btn label="Turn camera on (web)" onPress={camera} /><Btn ghost label="Compass / globe / blind" onPress={() => go('Qibla')} /></Row>
        {!!status && <P>{status}</P>}
        <Muted>Video stays on your device and is never uploaded. True AR anchoring needs native ARKit/ARCore in a dev build; satellite imagery opens externally (OSM/Google), not bundled.</Muted>
      </Card>
    </Screen>
  );
}

// ---------- Hadith / Hisn study plans, Qaida report, Topic lab ----------
export function HadithStudy() {
  const { s, go } = useApp();
  const collections = ['Bukhari', 'Muslim', 'Abu Dawud', 'Tirmidhi', "Nasa'i", 'Ibn Majah', 'Muwatta', 'Nawawi 40', 'Qudsi 40', 'Dehlawi 40'];
  const todayPick = collections[new Date().getDate() % collections.length];
  return (
    <Screen title="Hadith Study" sub="Daily rotation · favourites · honest grading">
      <Card>
        <H>Today's collection: {todayPick}</H>
        <P>Favourites saved: {s.favHadith.length}</P>
        <Row><Btn label="Open Hadith library" onPress={() => go('Hadith')} />
          <Btn ghost label="Share favourites" onPress={() => share(`Hadith I saved in Quran Tayiba:\n${s.favHadith.join('\n') || '—'}`)} /></Row>
        <Muted>10 collections streamed (Unlicense dataset, credited, never bundled); grades shown only where the dataset supplies named graders — none invented. English translation rights check is in the Decision Brief.</Muted>
      </Card>
    </Screen>
  );
}

export function HisnPlan() {
  const { s, go } = useApp();
  const doneDays = Object.keys(s.hisnDoneDates).length;
  return (
    <Screen title="Hisn Plan" sub="132 chapters · daily rhythm · completion history">
      <Card>
        <P>Favourite chapters: {s.favHisn.length} · Chapters completed on {doneDays} day(s) · Recently opened: {s.hisnRecent.slice(0, 5).join(', ') || '—'}</P>
        <Row><Btn label="Open Athkar / Hisn" onPress={() => go('Athkar')} /><Btn ghost label="Moments duas" onPress={() => go('MoreTools')} /></Row>
        <Muted>Licensed OpenDua CC BY 4.0 pack (Add then Download in Athkar) with official hisnmuslim.com stream as labelled fallback. Per-entry grading is supplied by neither source and is never invented; ruqyah selections live in Athkar search until a licensed ruqyah library lands.</Muted>
      </Card>
    </Screen>
  );
}

export function QaidaReport() {
  const { s, go } = useApp();
  const pct = s.qaidaPractice.total ? Math.round(s.qaidaPractice.correct / s.qaidaPractice.total * 100) : 0;
  return (
    <Screen title="Qaida Report" sub="Parent/teacher summary · no child accounts or analytics">
      <Card>
        <P>Lessons done: {s.qaidaDone.length} · Practice: {s.qaidaPractice.correct}/{s.qaidaPractice.total} ({pct}%) · Kids stars: {s.kidsStars}</P>
        <Row>
          <Btn label="Qaida lessons" onPress={() => go('Qaida')} />
          <Btn ghost label="Kids" onPress={() => go('Kids')} />
          <Btn ghost label="Share report" onPress={() => share(`Qaida progress — Quran Tayiba\nLessons done: ${s.qaidaDone.length}\nPractice score: ${s.qaidaPractice.correct}/${s.qaidaPractice.total}\nKids stars: ${s.kidsStars}\n(No child account, no analytics — shared by parent/teacher only.)`)} />
        </Row>
        <Muted>Original Athar lessons; no book text/artwork copied. Letter audio needs recording + teacher/safeguarding review — no fake audio, no TTS for Quranic pronunciation.</Muted>
      </Card>
    </Screen>
  );
}

export function TopicLab() {
  const { s, update, go } = useApp();
  const [q, setQ] = useState('mercy');
  const [topics, setTopics] = useState<Topic[]>([]);
  const [status, setStatus] = useState('');
  const search = async () => {
    setStatus('Searching 338 QSAC topics…');
    try { const r = await searchTopics(q); setTopics(r); setStatus(`${r.length} topic(s) found.`); }
    catch { setStatus('Could not reach the topics service — check connection.'); }
  };
  const open = async (t: Topic) => {
    try { await fetchTopic(t.slug); go('TopicDetail', { slug: t.slug }); }
    catch { go('TopicDetail', { slug: t.slug }); }
  };
  return (
    <Screen title="Topic Lab" sub="Colour-coded topics · QSAC (CC BY 4.0), credited">
      <Card>
        <Row><P style={{ flex: 1 }}>Topic colours {s.topicColours ? 'on' : 'off'}</P>
          <Btn ghost label="Toggle" onPress={() => update({ topicColours: !s.topicColours })} /></Row>
        <TextInput value={q} onChangeText={setQ} placeholder="Topic — e.g. mercy, patience, family" accessibilityLabel="Topic search" style={input} />
        <Btn label="Search topics" onPress={search} />
        {!!status && <P>{status}</P>}
        <Muted>Domain colours are an Athar palette over QSAC domains (LLM-assisted annotation, human review per QSAC). Inline colouring inside the flowing reader and scholarly sign-off remain pending.</Muted>
      </Card>
      {topics.map(t => (
        <Card key={t.slug}>
          <Row>
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: s.topicColours ? topicColour(t.domain || t.name) : '#999', marginRight: 8 }} />
            <P style={{ flex: 1, fontWeight: '800' }}>{t.name}</P><Badge label={`${t.count} ayahs`} />
          </Row>
          {!!t.domain && <Muted>{t.domain}{t.category ? ` · ${t.category}` : ''}</Muted>}
          {!!t.description && <P>{t.description}</P>}
          <Btn ghost label="Open topic ayahs" onPress={() => open(t)} />
        </Card>
      ))}
    </Screen>
  );
}
