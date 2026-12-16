import React, { useEffect, useState } from 'react';
import { Platform, Share, Text, TextInput } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile, Ar } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { fetchPrayer, nextPrayer, formatCountdown } from '../services/api';
import { fetchMonthTimetable } from '../services/tools';
import { fetchQFTafsirs, fetchEditions } from '../services/catalog';

// Phase 9 — next master-plan tranche (no licences/gates/accounts):
// Family Circle + Schools (local-only), Root Galaxy (curated roots),
// Tafseer library (live catalogues), Tasbih notes, Timetable PDF,
// Masjid mode (manual/foreground), Legacy letters (private), Touch Cloth
// (optional reverence aid), Share-cards hide-counts privacy toggle.

const input = { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 } as const;

export function Phase9Hub() {
  return (
    <Screen title="More from the Plan" sub="Phase 9 · local-first, honest labels">
      <Row>
        <Tile label="Family Circle" route="FamilyCircle" />
        <Tile label="Schools" route="Schools" />
        <Tile label="Root Galaxy" route="RootGalaxy" />
        <Tile label="Tafseer Library" route="TafsirLibrary" />
        <Tile label="Tasbih Notes" route="TasbihNotes" />
        <Tile label="Timetable PDF" route="TimetablePdf" />
        <Tile label="Masjid Mode" route="MasjidMode" />
        <Tile label="Legacy Letters" route="LegacyLetters" />
        <Tile label="Touch Cloth" route="TouchCloth" />
        <Tile label="Share Privacy" route="SharePrivacy" />
      </Row>
      <Muted>Family/Schools data stays on this device — no accounts, no chat, no child analytics (plan §14 refusals).</Muted>
    </Screen>
  );
}

export function FamilyCircle() {
  const { s, update } = useApp();
  const [name, setName] = useState('');
  const today = todayKey();
  const toggle = (n: string) => {
    const key = `${today}:${n}`;
    update({ familyCheckins: { ...s.familyCheckins, [key]: !s.familyCheckins[key] } });
  };
  return (
    <Screen title="Family Circle" sub="Local household check-ins · no account wall (ATH-003)">
      <Card>
        <H>Members on this device</H>
        {s.familyMembers.length === 0 && <Muted>Add family members who share this device. Nothing leaves the phone; there is no chat and no cloud circle yet.</Muted>}
        {s.familyMembers.map(n => (
          <Row key={n}>
            <P style={{ flex: 1 }}>{n} — {s.familyCheckins[`${today}:${n}`] ? 'wird done today ✓' : 'not yet today'}</P>
            <Btn ghost label={s.familyCheckins[`${today}:${n}`] ? 'Undo' : 'Mark wird done'} onPress={() => toggle(n)} />
            <Btn ghost label="Remove" onPress={() => update({ familyMembers: s.familyMembers.filter(x => x !== n) })} />
          </Row>
        ))}
        <TextInput value={name} onChangeText={setName} placeholder="Name" accessibilityLabel="Family member name" style={input} />
        <Btn label="Add member" onPress={() => { const n = name.trim(); if (n && !s.familyMembers.includes(n)) update({ familyMembers: [...s.familyMembers, n] }); setName(''); }} />
      </Card>
      <Card>
        <H>Last 7 days</H>
        {Array.from({ length: 7 }, (_, i) => {
          const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = todayKey(d);
          const done = s.familyMembers.filter(n => s.familyCheckins[`${k}:${n}`]);
          return <P key={k}>{k} — {s.familyMembers.length ? `${done.length}/${s.familyMembers.length} wird check-ins` : 'no members yet'}{done.length ? ` (${done.join(', ')})` : ''}</P>;
        })}
        <Muted>History stays on this device and is shown as encouragement, never as a ranking.</Muted>
      </Card>
      <Card>
        <H>Invite (share text)</H>
        <P>Invite family to read today's wird together — counts are never shared.</P>
        <Btn label="Share invitation" onPress={() => Share.share({ message: 'Assalamu alaikum — let us read today’s Quran wird together, each at our own pace. — via Quran Tayiba' }).catch(() => {})} />
        <Muted>Synced circles need accounts + safeguarding review (gated) — this local version makes no such claim.</Muted>
      </Card>
    </Screen>
  );
}

export function Schools() {
  const { s, update, go } = useApp();
  const [name, setName] = useState('');
  const today = todayKey();
  const lessons = ['Qaida lesson', 'Short surah memorisation', 'Daily azkar', 'Seerah story'];
  return (
    <Screen title="Schools" sub="Teacher's local class list · no child accounts/chat/analytics">
      <Card>
        <H>Class (this device only)</H>
        {s.classStudents.length === 0 && <Muted>Add students by first name or initials. Progress is a simple lesson tick-list kept locally.</Muted>}
        {s.classStudents.map(n => (
          <Card key={n}>
            <Row><P style={{ flex: 1, fontWeight: '800' }}>{n}</P>
              <Btn ghost label="Remove" onPress={() => update({ classStudents: s.classStudents.filter(x => x !== n) })} /></Row>
            {lessons.map(l => {
              const key = `${today}:${n}:${l}`;
              return (
                <Row key={l}>
                  <P style={{ flex: 1 }}>{s.classDone[key] ? '✓' : '○'} {l}</P>
                  <Btn ghost label={s.classDone[key] ? 'Undo' : 'Done'} onPress={() => update({ classDone: { ...s.classDone, [key]: !s.classDone[key] } })} />
                </Row>
              );
            })}
          </Card>
        ))}
        <TextInput value={name} onChangeText={setName} placeholder="Student first name / initials" accessibilityLabel="Student name" style={input} />
        <Btn label="Add student" onPress={() => { const n = name.trim(); if (n && !s.classStudents.includes(n)) update({ classStudents: [...s.classStudents, n] }); setName(''); }} />
      </Card>
      <Card>
        <H>Today ({today}) summary</H>
        <P>{s.classStudents.map(n => `${n}: ${lessons.filter(l => s.classDone[`${today}:${n}:${l}`]).length}/${lessons.length}`).join(' · ') || 'No students yet.'}</P>
        <Btn ghost label="Export today (share)" onPress={() => Share.share({ message: `Class lesson ticks ${today}:\n` + s.classStudents.map(n => `${n}: ` + lessons.map(l => `${s.classDone[`${today}:${n}:${l}`] ? '✓' : '○'} ${l}`).join(', ')).join('\n') }).catch(() => {})} />
        <Muted>Lesson ticks are dated; yesterday's ticks remain in history and do not carry over as today's.</Muted>
      </Card>
      <Row>
        <Btn ghost label="Qaida lessons" onPress={() => go('Qaida')} />
        <Btn ghost label="Kids" onPress={() => go('Kids')} />
        <Btn ghost label="Foundations" onPress={() => go('Foundations')} />
      </Row>
      <Muted>School accounts, parent reporting and safeguarding workflows are gated — not claimed here.</Muted>
    </Screen>
  );
}

const ROOTS: { root: string; translit: string; meaning: string; example: string }[] = [
  { root: 'ر ح م', translit: 'r-ḥ-m', meaning: 'mercy, compassion, womb', example: 'Ar-Rahman, Ar-Rahim (1:1)' },
  { root: 'ح م د', translit: 'ḥ-m-d', meaning: 'praise', example: 'Alhamdu (1:2)' },
  { root: 'ع ل م', translit: 'ʿ-l-m', meaning: 'knowledge, knowing', example: 'Al-ʿAlim; ʿallama (96:4–5)' },
  { root: 'ك ت ب', translit: 'k-t-b', meaning: 'writing, book, decree', example: 'Al-Kitab (2:2)' },
  { root: 'ق ر أ', translit: 'q-r-ʾ', meaning: 'reading, reciting', example: 'Iqra (96:1); Quran' },
  { root: 'ه د ي', translit: 'h-d-y', meaning: 'guidance', example: 'Hudan — guidance (2:2)' },
  { root: 'ن و ر', translit: 'n-w-r', meaning: 'light', example: 'An-Nur (24:35)' },
  { root: 'س ل م', translit: 's-l-m', meaning: 'peace, safety, submission', example: 'Islam; As-Salam' },
  { root: 'أ م ن', translit: 'ʾ-m-n', meaning: 'faith, security, trust', example: 'Iman; Al-Mu’min' },
  { root: 'ت ق و', translit: 't-q-w', meaning: 'guarding, God-consciousness', example: 'Taqwa; muttaqin (2:2)' },
  { root: 'ص ل و', translit: 'ṣ-l-w', meaning: 'prayer, connection', example: 'Salah (2:3)' },
  { root: 'ز ك و', translit: 'z-k-w', meaning: 'purification, growth', example: 'Zakah (2:43)' },
  { root: 'ذ ك ر', translit: 'dh-k-r', meaning: 'remembrance, mention', example: 'Dhikr (13:28)' },
  { root: 'ش ك ر', translit: 'sh-k-r', meaning: 'gratitude', example: 'Shukr (14:7)' },
  { root: 'ص ب ر', translit: 'ṣ-b-r', meaning: 'patience, endurance', example: 'Sabr (2:153)' },
  { root: 'غ ف ر', translit: 'gh-f-r', meaning: 'forgiveness, covering', example: 'Al-Ghafoor' },
  { root: 'ر ز ق', translit: 'r-z-q', meaning: 'provision', example: 'Ar-Razzaq; rizq' },
  { root: 'ح ي ي', translit: 'ḥ-y-y', meaning: 'life', example: 'Al-Hayy (2:255)' },
  { root: 'ق و م', translit: 'q-w-m', meaning: 'standing, upholding', example: 'Al-Qayyum (2:255); iqamah' },
  { root: 'و ح د', translit: 'w-ḥ-d', meaning: 'oneness, unity', example: 'Al-Wahid; tawhid' },
];

export function RootGalaxy() {
  const { go } = useApp();
  const [q, setQ] = useState('');
  const list = ROOTS.filter(r => !q || `${r.root} ${r.translit} ${r.meaning} ${r.example}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Root Galaxy" sub="Common Quranic roots · curated starter set, review pending">
      <TextInput value={q} onChangeText={setQ} placeholder="Search root, meaning…" accessibilityLabel="Search roots" style={input} />
      {list.map(r => (
        <Card key={r.translit}>
          <Ar size={30}>{r.root}</Ar>
          <P style={{ fontWeight: '800' }}>{r.translit} — {r.meaning}</P>
          <Muted>{r.example}</Muted>
        </Card>
      ))}
      <Card>
        <P>Full lemma/POS morphology is live in Morphology & Linguistics (QuranMorph CC BY pack); i‘rab remains Partial. This galaxy is an original starter set.</P>
        <Row>
          <Btn ghost label="Word by word (ayah detail)" onPress={() => go('Reader', { surah: 1 })} />
          <Btn ghost label="Morphology & Linguistics" onPress={() => go('Morphology')} />
          <Btn ghost label="Search the Quran" onPress={() => go('Search')} />
        </Row>
      </Card>
    </Screen>
  );
}

export function TafsirLibrary() {
  const { s, update, go } = useApp();
  const [items, setItems] = useState<{ id: string; name: string; meta: string }[]>([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const [qf, eds] = await Promise.all([fetchQFTafsirs(), fetchEditions()]);
        const aq = eds.filter(e => e.type === 'tafsir').map(e => ({ id: `alquran:${e.identifier}`, name: e.englishName, meta: `${e.language} · AlQuran Cloud` }));
        setItems([...qf.map(t => ({ id: `qf:${t.id}`, name: t.name, meta: `${t.language}${t.author ? ' · ' + t.author : ''} · Quran Foundation` })), ...aq]);
      } catch { setErr('Tafseer catalogue could not load — check connection. Nothing is listed from memory.'); }
    })();
  }, []);
  return (
    <Screen title="Tafseer Library" sub="Live catalogues · streamed per ayah, credited">
      {!!err && <Card><P>{err}</P></Card>}
      {!err && items.length === 0 && <Card><P>Loading tafseer books…</P></Card>}
      <Muted>{items.length ? `${items.length} tafseer books available (plan target: 13 core books — catalogue depth exceeds it; selection wires into ayah detail).` : ''}</Muted>
      {items.map(t => (
        <Card key={t.id}>
          <P style={{ fontWeight: '800' }}>{t.name}{s.tafsirSource === t.id ? '  ✓ selected' : ''}</P>
          <Muted>{t.meta}</Muted>
          <Btn ghost={s.tafsirSource === t.id} label={s.tafsirSource === t.id ? 'Selected' : 'Use this tafseer'}
            onPress={() => update({ tafsirSource: t.id, tafsirName: t.name })} />
        </Card>
      ))}
      <Btn ghost label="Open reader" onPress={() => go('Reader', { surah: s.lastReadSurah })} />
    </Screen>
  );
}

export function TasbihNotes() {
  const { s, update, go } = useApp();
  const [t, setT] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  return (
    <Screen title="Tasbih Notes" sub="Private notes beside your dhikr">
      <Card>
        <P>Lifetime tasbih: {s.tasbihTotal} · goal {s.tasbihGoal}</P>
        <Btn ghost label="Open tasbih" onPress={() => go('Tasbih')} />
      </Card>
      <TextInput value={t} onChangeText={setT} placeholder="Intention, reflection, dua…" accessibilityLabel="Tasbih note" multiline style={{ ...input, minHeight: 64 }} />
      <Btn label={editing !== null ? 'Save edit' : 'Save note'} onPress={() => {
        if (!t.trim()) return;
        if (editing !== null) update({ tasbihNotes: s.tasbihNotes.map((n, j) => j === editing ? t.trim() : n) });
        else update({ tasbihNotes: [`${todayKey()} — ${t.trim()}`, ...s.tasbihNotes] });
        setT(''); setEditing(null);
      }} />
      <TextInput value={q} onChangeText={setQ} placeholder="Search notes…" accessibilityLabel="Search tasbih notes" style={input} />
      {s.tasbihNotes.map((n, i) => ({ n, i })).filter(({ n }) => !q || n.toLowerCase().includes(q.toLowerCase())).map(({ n, i }) => (
        <Card key={i}><P>{n}</P>
          <Row>
            <Btn ghost label="Edit" onPress={() => { setEditing(i); setT(n); }} />
            <Btn ghost label="Delete" onPress={() => update({ tasbihNotes: s.tasbihNotes.filter((_, j) => j !== i) })} />
          </Row></Card>
      ))}
      <Muted>On-device only; counts are never shared (plan §14).</Muted>
    </Screen>
  );
}

export function TimetablePdf() {
  const { s } = useApp();
  const [status, setStatus] = useState('');
  const now = new Date();
  const build = async () => {
    try {
      const days = await fetchMonthTimetable(s.city, s.country, s.prayerMethod, now.getFullYear(), now.getMonth() + 1);
      const prayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
      const rows = days.map((d: any) => `<tr><td>${d.gregorian}</td><td>${d.hijri}</td>${prayers.map(p => `<td>${(d.timings?.[p] || '').slice(0, 5)}</td>`).join('')}</tr>`).join('');
      if (Platform.OS === 'web') {
        const w = (globalThis as any).open('', '_blank');
        if (!w) { setStatus('Popup blocked — allow popups, then retry.'); return; }
        w.document.write(`<html><head><title>Prayer timetable — ${s.city}</title><style>body{font-family:serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 8px;text-align:center}</style></head><body><h1>Prayer timetable — ${s.city}, ${s.country}</h1><p>Method ${s.prayerMethod} · Aladhan (Islamic Network) · verify with your local mosque.</p><table><tr><th>Date</th><th>Hijri</th>${prayers.map(p => `<th>${p}</th>`).join('')}</tr>${rows}</table></body></html>`);
        w.document.close(); w.focus(); w.print();
        setStatus('Print dialog opened — choose “Save as PDF”.');
      } else {
        const text = days.map((d: any) => `${d.gregorian} (${d.hijri}) ` + prayers.map(p => `${p} ${(d.timings?.[p] || '').slice(0, 5)}`).join(' · ')).join('\n');
        await Share.share({ title: `Prayer timetable — ${s.city}`, message: `Prayer timetable — ${s.city}\n${text}\nTimes via Aladhan; verify with your local mosque.` });
        setStatus('Shared as text — native PDF generation needs a dev build; not faked.');
      }
    } catch { setStatus('Timetable could not load — check connection.'); }
  };
  return (
    <Screen title="Prayer Timetable PDF" sub={`${s.city} · this month`}>
      <Card>
        <P>Generate a printable month timetable. On web this opens the print dialog (Save as PDF); on device it shares the month as text until a native PDF build lands.</P>
        <Btn label="Generate timetable" onPress={() => build().catch(() => {})} />
        {!!status && <Muted>{status}</Muted>}
      </Card>
    </Screen>
  );
}

export function MasjidMode() {
  const { s, update, go } = useApp();
  const [next, setNext] = useState<any>(null);
  const [note, setNote] = useState('');
  const [q, setQ] = useState('');
  const [started, setStarted] = useState<number | null>(null);
  useEffect(() => {
    fetchPrayer(s.city, s.country, s.prayerMethod)
      .then(p => setNext(nextPrayer(p.timings, new Date()))).catch(() => {});
  }, [s.city, s.country, s.prayerMethod]);
  const checks = ['Phone on silent', 'Wudu done', 'Arrive early / rows straight', 'Khutbah: listen quietly'];
  return (
    <Screen title="Masjid Mode" sub="Manual, foreground only · no background location (plan refusal)">
      <Card>
        <H>{next ? `Next: ${next.name} ${next.time} · ${formatCountdown(next.inMinutes)}` : 'Prayer times loading…'}</H>
        <P>Silence your phone before entering. This mode never tracks location in the background.</P>
        {checks.map(c => (
          <Row key={c}>
            <P style={{ flex: 1 }}>{s.masjidCheck[c] ? '✓' : '○'} {c}</P>
            <Btn ghost label={s.masjidCheck[c] ? 'Undo' : 'Done'} onPress={() => update({ masjidCheck: { ...s.masjidCheck, [c]: !s.masjidCheck[c] } })} />
          </Row>
        ))}
        <Row>
          {started === null
            ? <Btn label="Start masjid session" onPress={() => setStarted(Date.now())} />
            : <Btn label="End session & log" onPress={() => {
                const mins = Math.max(1, Math.round((Date.now() - started) / 60000));
                update({ masjidSessions: [`${todayKey()} — ${mins} min${next ? ` · ${next.name}` : ''}`, ...(s.masjidSessions || [])].slice(0, 60) });
                setStarted(null);
              }} />}
          <Btn ghost label="Nearby mosques" onPress={() => go('Mosques')} />
          <Btn ghost label="Qibla" onPress={() => go('Qibla')} />
        </Row>
      </Card>
      <Card>
        <H>Khutbah notes (private)</H>
        <TextInput value={note} onChangeText={setNote} placeholder="Key point from today’s khutbah…" accessibilityLabel="Khutbah note" multiline style={{ ...input, minHeight: 56 }} />
        <Btn label="Save note" onPress={() => { if (note.trim()) { update({ khutbahNotes: [`${todayKey()} — ${note.trim()}`, ...s.khutbahNotes] }); setNote(''); } }} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search khutbah notes…" accessibilityLabel="Search khutbah notes" style={input} />
        {s.khutbahNotes.map((n, i) => ({ n, i })).filter(({ n }) => !q || n.toLowerCase().includes(q.toLowerCase())).map(({ n, i }) => (
          <Row key={i}><P style={{ flex: 1 }}>• {n}</P>
            <Btn ghost label="Delete" onPress={() => update({ khutbahNotes: s.khutbahNotes.filter((_, j) => j !== i) })} /></Row>
        ))}
        {(s.masjidSessions || []).length > 0 && <><H>Session history</H>{s.masjidSessions.slice(0, 8).map((x, i) => <P key={i}>{x}</P>)}</>}
      </Card>
    </Screen>
  );
}

export function LegacyLetters() {
  const { s, update } = useApp();
  const [to, setTo] = useState('');
  const [body, setBody] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  return (
    <Screen title="Legacy Letters" sub="Private letters for loved ones · on-device only">
      <TextInput value={to} onChangeText={setTo} placeholder="For whom?" accessibilityLabel="Letter recipient" style={input} />
      <TextInput value={body} onChangeText={setBody} placeholder="Your letter…" accessibilityLabel="Letter body" multiline style={{ ...input, minHeight: 96 }} />
      <Btn label={editing !== null ? 'Save edit' : 'Save letter'} onPress={() => {
        if (!body.trim()) return;
        if (editing !== null) update({ legacyLetters: s.legacyLetters.map((l, j) => j === editing ? { ...l, to: to.trim() || '—', body: body.trim() } : l) });
        else update({ legacyLetters: [{ to: to.trim() || '—', body: body.trim(), at: todayKey() }, ...s.legacyLetters] });
        setTo(''); setBody(''); setEditing(null);
      }} />
      <TextInput value={q} onChangeText={setQ} placeholder="Search letters…" accessibilityLabel="Search legacy letters" style={input} />
      {s.legacyLetters.map((l, i) => ({ l, i })).filter(({ l }) => !q || `${l.to} ${l.body}`.toLowerCase().includes(q.toLowerCase())).map(({ l, i }) => (
        <Card key={i}>
          <P style={{ fontWeight: '800' }}>For {l.to} · {l.at}</P>
          <P>{l.body}</P>
          <Row>
            <Btn ghost label="Edit" onPress={() => { setEditing(i); setTo(l.to); setBody(l.body); }} />
            <Btn ghost label="Share / export" onPress={() => Share.share({ message: `For ${l.to}\n\n${l.body}` }).catch(() => {})} />
            <Btn ghost label="Delete" onPress={() => update({ legacyLetters: s.legacyLetters.filter((_, j) => j !== i) })} />
          </Row>
        </Card>
      ))}
      <Muted>No cloud vault, no scheduled delivery, no custody claim — export anything you need kept. Encrypted vaults are gated on a security design.</Muted>
    </Screen>
  );
}

export function TouchCloth() {
  const { s, update, go } = useApp();
  const steps = ['Make wudu if you are able', 'Clean hands, quiet place', 'Begin with Bismillah', 'Handle the Mushaf with care'];
  return (
    <Screen title="Touch Cloth" sub="Optional reverence aid before reading">
      <Card>
        <P>A gentle preparation checklist. This is an aid to reverence, not a ruling — schools differ on touching a printed Mushaf; follow your scholar.</P>
        {steps.map(st => (
          <Row key={st}>
            <P style={{ flex: 1 }}>{s.masjidCheck[`cloth:${st}`] ? '✓' : '○'} {st}</P>
            <Btn ghost label={s.masjidCheck[`cloth:${st}`] ? 'Undo' : 'Done'}
              onPress={() => update({ masjidCheck: { ...s.masjidCheck, [`cloth:${st}`]: !s.masjidCheck[`cloth:${st}`] } })} />
          </Row>
        ))}
        <P>{s.touchClothPref ? 'Preference on: show this checklist before the Mushaf (from Home/Directory doors).' : 'Preference off.'}{s.touchClothLast ? ` Last completed ${s.touchClothLast}.` : ''}</P>
        <Row>
          <Btn ghost label={s.touchClothPref ? 'Turn preference off' : 'Show before Mushaf'} onPress={() => update({ touchClothPref: !s.touchClothPref })} />
          <Btn ghost label="Mark preparation complete" onPress={() => update({ touchClothLast: todayKey() })} />
        </Row>
        <Row>
          <Btn label="Open Mushaf" onPress={() => go('Mushaf')} />
          <Btn ghost label="Mushaf Library" onPress={() => go('MushafLibrary')} />
        </Row>
      </Card>
    </Screen>
  );
}

export function SharePrivacy() {
  const { s, update, go } = useApp();
  return (
    <Screen title="Share Privacy" sub="Share cards hide counts (plan §14)">
      <Card>
        <P>{s.hideCounts
          ? 'On: shared cards hide page ranges, totals and sender identity.'
          : 'Off: wird cards may include page ranges. Totals/sender are never shared either way.'}</P>
        <Btn label={s.hideCounts ? 'Allow page ranges on cards' : 'Hide counts on share cards'}
          onPress={() => update({ hideCounts: !s.hideCounts })} />
        <Btn ghost label="Cards & Gifts" onPress={() => go('ShareCards')} />
      </Card>
      <Card>
        <H>Preview — what a shared wird card says</H>
        <P>{s.hideCounts ? "Today's Quran wird is ready — join me in reading today. — via Quran Tayiba" : `Today's Quran wird: Mushaf pages ${s.khatmahStartPage}–${Math.min(604, s.khatmahStartPage + Math.ceil(604 / s.khatmahDays) - 1)}. Join me in reading today. — via Quran Tayiba`}</P>
        <Muted>Enforced on wird cards, greeting cards, gift plans, statistics export and giving-ledger export. Ayah shares include only the ayah, its reference and translation credit.</Muted>
        <Row>
          <Btn ghost label="Statistics export" onPress={() => go('Statistics')} />
          <Btn ghost label="Giving ledger" onPress={() => go('Sadaqa')} />
        </Row>
      </Card>
      <Muted>Refused by design: streak awards, pressure tiers, public worship leaderboards.</Muted>
    </Screen>
  );
}
