import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { REGISTRY, REFUSED, RegFeature } from '../data/registry';
import { fetchPrayer } from '../services/api';
import { fetchHalal, HalalPlace, convertHtoG } from '../services/tools';

// Phase 7 — Quran Tayiba master-plan alignment (144-feature registry).
// Honesty rules (plan §0/§13/§14): Live/Partial open real screens; Planned
// opens a labelled status door only; Gated is absent from production nav
// (status shown in Directory only); Refused is never built.

const STATUS_ORDER = ['All', 'Live', 'Partial', 'Planned', 'Gated', 'Refused'] as const;
const PLACEMENTS = ['All', 'Home', 'Quran', 'Dhikr', 'Prayer', 'Me', 'Contextual'] as const;

export function Directory() {
  const { go } = useApp();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string>('All');
  const [place, setPlace] = useState<string>('All');
  const counts = (st: string) => REGISTRY.filter(f => f.status === st).length;
  const list = REGISTRY.filter(f =>
    (status === 'All' || f.status === status) &&
    (place === 'All' || f.placement === place) &&
    (f.name + f.source).toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Feature Directory" sub={`Quran Tayiba · ${REGISTRY.length} registry features · ${counts('Live')} live · ${counts('Partial')} partial · ${counts('Planned')} planned · ${counts('Gated')} gated · ${REFUSED.length} refused`}>
      <TextInput value={q} onChangeText={setQ} placeholder="Search 144 features…" accessibilityLabel="Search features"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <Row>{STATUS_ORDER.map(st => <Btn key={st} ghost={status !== st} label={st} onPress={() => setStatus(st)} />)}</Row>
      <Row>{PLACEMENTS.map(p => <Btn key={p} ghost={place !== p} label={p} onPress={() => setPlace(p)} />)}</Row>
      {status === 'Refused' ? (
        <>
          <Muted>Refused (master plan §14) — will not build. Re-decision only by Amer, never silently.</Muted>
          {REFUSED.map(r => <Card key={r}><Row><Badge label="REFUSED" /><Text style={{ marginLeft: 8, fontWeight: '700', flex: 1 }}>{r}</Text></Row></Card>)}
        </>
      ) : list.map(f => (
        <TouchableOpacity key={f.placement + f.name} accessibilityRole="button" accessibilityLabel={`${f.name}, ${f.status}`}
          onPress={() => (f.route && (f.status === 'Live' || f.status === 'Partial') ? go(f.route) : go('FeatureDoor', { name: f.name }))}>
          <Card>
            <Row><Badge label={f.status.toUpperCase()} /><Badge label={f.placement} />
              <Text style={{ marginLeft: 8, fontWeight: '700', flex: 1 }}>{f.name}</Text></Row>
            <Muted>{f.source} · {f.wave} · {f.priority}{f.route && f.status !== 'Gated' ? ' · opens screen' : ' · status door only'}</Muted>
            {!!f.note && <Muted>{f.note}</Muted>}
          </Card>
        </TouchableOpacity>
      ))}
      {status !== 'Refused' && list.length === 0 && <Muted>No features match.</Muted>}
    </Screen>
  );
}

export function FeatureDoor({ params }: any) {
  const f: RegFeature | undefined = REGISTRY.find(x => x.name === params?.name);
  const { go } = useApp();
  if (!f) return <Screen title="Feature"><Muted>Not in registry.</Muted></Screen>;
  return (
    <Screen title={f.name} sub={`${f.source} · ${f.placement} · ${f.wave} · ${f.priority}`}>
      <Card>
        <H>{f.status === 'Gated' ? 'GATED — NOT IN PRODUCTION NAVIGATION' : 'STATUS & PLAN — NO SCREEN YET, NOTHING FAKED'}</H>
        <P>Status: {f.status}. {f.note || 'Specified in the master plan; not built yet in this preview.'}</P>
        <P>Dependency: {f.dependency}</P>
        <Muted>Master plan §2 registry · production_visible={String(f.productionVisible)} · door: {f.door}</Muted>
      </Card>
      {!!f.route && f.status !== 'Gated' && <Btn label="Open related screen" onPress={() => go(f.route!)} />}
      <Btn ghost label="Back to Directory" onPress={() => go('Directory')} />
    </Screen>
  );
}

// ---- Friday rhythm: Jumu'ah card + Kahf (Fri) / Mulk (night) ----
export function Friday() {
  const { go } = useApp();
  const day = new Date().getDay(); // 5 = Friday
  const isFri = day === 5, isThuEve = day === 4;
  return (
    <Screen title="Friday Rhythm" sub={isFri ? "Today is Friday — Jumu'ah" : isThuEve ? "Thursday evening — Jumu'ah eve" : 'Weekly rhythm: Kahf on Friday, Mulk at night'}>
      <Card>
        <H>{isFri ? "Jumu'ah today" : "Jumu'ah preparation"}</H>
        <P>Plan the Jumu'ah prayer, arrive early, and read Surah Al-Kahf (18) during Friday. Exact virtues and rulings: scholarly review pending — this card is a rhythm reminder, not a fatwa.</P>
        <Row>
          <Btn label="Read Al-Kahf (18)" onPress={() => go('Reader', { surah: 18 })} />
          <Btn ghost label="Prayer times" onPress={() => go('Prayer')} />
        </Row>
      </Card>
      <Card>
        <H>Nightly: Al-Mulk (67)</H>
        <P>A short nightly reading rhythm before sleep, alongside the before-sleeping azkar.</P>
        <Row>
          <Btn label="Read Al-Mulk (67)" onPress={() => go('Reader', { surah: 67 })} />
          <Btn ghost label="Sleep azkar" onPress={() => go('AzkarSet', { id: 'sleep' })} />
        </Row>
      </Card>
      <Card>
        <H>Weekly rhythm</H>
        <P>Friday: Al-Kahf + Jumu'ah. Every night: Al-Mulk + sleep azkar. Morning/evening azkar daily. No streaks, no shame — a missed week is simply resumed.</P>
      </Card>
    </Screen>
  );
}

// ---- Daily ayah archive (past 14 days, same deterministic rotation) ----
export function Archive() {
  const { go } = useApp();
  const [items, setItems] = useState<any[]>([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const out: any[] = [];
        for (let back = 0; back < 14; back++) {
          const dayNum = Math.floor((Date.now() - back * 86400000) / 86400000);
          const global = (dayNum % 6236) + 1;
          const [ar, en] = await Promise.all([
            fetch(`https://api.alquran.cloud/v1/ayah/${global}/quran-uthmani`).then(r => r.json()),
            fetch(`https://api.alquran.cloud/v1/ayah/${global}/en.sahih`).then(r => r.json()),
          ]);
          out.push({ back, ar: ar.data.text, en: en.data.text, ref: `${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`, surah: ar.data.surah.number });
          setItems([...out]);
        }
      } catch { setErr('Could not load the archive — check connection and reopen.'); }
    })();
  }, []);
  return (
    <Screen title="Daily Ayah Archive" sub="Past 14 days · same rotation as Home · editorial review pending">
      {!!err && <Muted>{err}</Muted>}
      {items.map(it => (
        <ScriptureCard key={it.back}>
          <Muted>{it.back === 0 ? 'Today' : `${it.back} day${it.back > 1 ? 's' : ''} ago`} · {it.ref}</Muted>
          <Ar>{it.ar}</Ar>
          <P>{it.en}</P>
          <Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: it.surah })} />
        </ScriptureCard>
      ))}
      {items.length === 0 && !err && <Muted>Loading…</Muted>}
      <Muted>Translation: Saheeh International via AlQuran Cloud (licence check before release).</Muted>
    </Screen>
  );
}

// ---- Islamic events (Hijri, next occurrence estimate) ----
const EVENTS: { name: string; hDay: number; hMonth: number; note: string }[] = [
  { name: 'Islamic New Year (1 Muharram)', hDay: 1, hMonth: 1, note: 'Start of the Hijri year.' },
  { name: 'Day of Ashura (10 Muharram)', hDay: 10, hMonth: 1, note: 'Fasting recommended by many scholars; review pending.' },
  { name: "Mawlid an-Nabi (12 Rabi' al-Awwal)", hDay: 12, hMonth: 3, note: 'Observed differently across communities; shown as a calendar marker only.' },
  { name: "Isra and Mi'raj (27 Rajab)", hDay: 27, hMonth: 7, note: 'Calendar marker; date conventions vary.' },
  { name: "Mid-Sha'ban (15 Sha'ban)", hDay: 15, hMonth: 8, note: 'Calendar marker; practices vary.' },
  { name: 'Ramadan begins (1 Ramadan)', hDay: 1, hMonth: 9, note: 'Moon-sighting dependent; local announcement governs.' },
  { name: 'Laylat al-Qadr (sought in last ten nights)', hDay: 27, hMonth: 9, note: 'Sought in the odd nights of the last ten; 27th shown as marker only.' },
  { name: 'Eid al-Fitr (1 Shawwal)', hDay: 1, hMonth: 10, note: 'Moon-sighting dependent.' },
  { name: 'Day of Arafah (9 Dhul-Hijjah)', hDay: 9, hMonth: 12, note: 'Fasting for non-pilgrims recommended by many scholars; review pending.' },
  { name: 'Eid al-Adha (10 Dhul-Hijjah)', hDay: 10, hMonth: 12, note: 'Moon-sighting dependent.' },
];
export function Events() {
  const { s, go } = useApp();
  const [hijri, setHijri] = useState<any>(null);
  const [dates, setDates] = useState<Record<string, string>>({});
  useEffect(() => {
    fetchPrayer(s.city, s.country, s.prayerMethod).then(p => setHijri(p.date?.hijri)).catch(() => {});
  }, [s.city, s.country, s.prayerMethod]);
  useEffect(() => {
    if (!hijri) return;
    (async () => {
      const out: Record<string, string> = {};
      for (const e of EVENTS) {
        let year = Number(hijri.year);
        const passed = e.hMonth < Number(hijri.month.number) || (e.hMonth === Number(hijri.month.number) && e.hDay < Number(hijri.day));
        if (passed) year += 1;
        try { out[e.name] = await convertHtoG(`${String(e.hDay).padStart(2, '0')}-${String(e.hMonth).padStart(2, '0')}-${year}`); }
        catch { out[e.name] = 'date unavailable offline'; }
      }
      setDates(out);
    })();
  }, [hijri]);
  return (
    <Screen title="Islamic Events" sub={hijri ? `Today: ${hijri.day} ${hijri.month.en} ${hijri.year} AH · estimates only, moon-sighting governs` : 'Loading Hijri date…'}>
      {EVENTS.map(e => (
        <Card key={e.name}>
          <H>{e.name}</H>
          <P>Next: {dates[e.name] || '…'}</P>
          <Muted>{e.note}</Muted>
        </Card>
      ))}
      <Btn ghost label="Hijri calendar & converter" onPress={() => go('Hijri')} />
    </Screen>
  );
}

// ---- Halal nearby (OSM, claim-labelled) ----
export function Nearby() {
  const [results, setResults] = useState<HalalPlace[] | null>(null);
  const [status, setStatus] = useState('Dubai example area until you use your location.');
  const [error, setError] = useState('');
  const search = async (lat: number, lon: number, label: string) => {
    setError('');
    try { setResults(await fetchHalal(lat, lon)); setStatus(`Halal-tagged places near ${label}.`); }
    catch (e: any) { setResults(null); setError(e?.message || 'Search failed.'); }
  };
  useEffect(() => { search(25.2048, 55.2708, 'Dubai (example coordinates)'); }, []);
  const useLoc = async () => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') { setStatus('Location denied — showing Dubai example.'); return; }
    const pos = await Location.getCurrentPositionAsync({});
    search(pos.coords.latitude, pos.coords.longitude, 'your location');
  };
  return (
    <Screen title="Halal Nearby" sub="OpenStreetMap halal tags · claim levels shown · no certification claim">
      <Muted>{status} Location is sent only to the Overpass query and is not stored.</Muted>
      <Btn label="Use my location" onPress={useLoc} />
      {!!error && <Card><P>{error}</P></Card>}
      {results?.map((r, i) => (
        <Card key={i}>
          <H>{r.name}</H>
          <P>{r.kind} · {(r.distanceM / 1000).toFixed(1)} km{r.address ? ` · ${r.address}` : ''}</P>
          <Muted>{r.claim}. Always verify with the venue/certifier before relying on it.</Muted>
        </Card>
      ))}
      {results && results.length === 0 && <Muted>No halal-tagged places found nearby in OpenStreetMap.</Muted>}
      <Muted>Data © OpenStreetMap contributors (ODbL) via Overpass. Certified listings need certifier/date/scope provenance (plan §13) — not claimed here.</Muted>
    </Screen>
  );
}

// ---- Ramadan mode (real: countdown, suhoor/iftar, fasting log) ----
export function RamadanMode() {
  const { s, update, go } = useApp();
  const [prayer, setPrayer] = useState<any>(null);
  useEffect(() => { fetchPrayer(s.city, s.country, s.prayerMethod).then(setPrayer).catch(() => {}); }, [s.city, s.country, s.prayerMethod]);
  const h = prayer?.date?.hijri;
  const inRamadan = h && Number(h.month.number) === 9;
  // Days to 1 Ramadan (estimate from Hijri month/day; moon-sighting governs).
  let countdown = '';
  if (h) {
    const month = Number(h.month.number), day = Number(h.day);
    if (inRamadan) countdown = `Ramadan day ${day} — may Allah accept it.`;
    else {
      const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
      let days = 0, m = month;
      days += monthLengths[m - 1] - day;
      m = m % 12 + 1;
      while (m !== 9) { days += monthLengths[m - 1]; m = m % 12 + 1; }
      countdown = `≈${days} days to 1 Ramadan (estimate; crescent sighting governs, ±1 day).`;
    }
  }
  const t = prayer?.timings || {};
  const today = todayKey();
  const fastedToday = !!s.fastingLog?.[today];
  const fastedCount = Object.values(s.fastingLog || {}).filter(Boolean).length;
  return (
    <Screen title="Ramadan" sub={h ? `${h.day} ${h.month.en} ${h.year} AH · ${s.city}` : 'Loading…'}>
      <Card>
        <H>{countdown || 'Countdown loading…'}</H>
        <P>Suhoor ends (Fajr): {(t.Fajr || '—').slice(0, 5)} · Iftar (Maghrib): {(t.Maghrib || '—').slice(0, 5)}</P>
        <Muted>Source: Aladhan · method {s.prayerMethod}. Imsakiyah = these timings; local mosque announcement governs.</Muted>
      </Card>
      <Card>
        <H>Fasting log</H>
        <P>{fastedCount} day{fastedCount === 1 ? '' : 's'} logged. Private, no streaks, no shame.</P>
        <Btn label={fastedToday ? 'Fasted today ✓ (tap to undo)' : 'Mark fasted today'}
          onPress={() => update({ fastingLog: { ...(s.fastingLog || {}), [today]: !fastedToday } })} />
      </Card>
      <Card>
        <H>Ramadan rhythm</H>
        <P>Khatmah wird, taraweeh, last-ten-nights seeking, morning/evening azkar, sadaqa. Make-up fasts are tracked in Me → Tracker.</P>
        <Row>
          <Btn ghost label="Khatmah plan" onPress={() => go('Khatmah')} />
          <Btn ghost label="Tracker" onPress={() => go('Tracker')} />
          <Btn ghost label="Sadaqa" onPress={() => go('Sadaqa')} />
          <Btn ghost label="Events" onPress={() => go('Events')} />
        </Row>
      </Card>
    </Screen>
  );
}

// ---- Foundations / Learn pathways (original outlines, review pending) ----
const PATHWAYS: { title: string; lessons: string[] }[] = [
  { title: 'Foundations of Islam', lessons: ['The five pillars — overview', 'Wudu step by step', 'How to pray — rakats overview', 'Fasting basics', 'Zakat basics (calculator in Me)'] },
  { title: 'Seerah route (original summaries)', lessons: ['Makkah: revelation begins', 'Migration to Madinah', 'Badr and Uhud — lessons', 'Treaty of Hudaybiyyah', 'Conquest of Makkah — mercy', 'Farewell Sermon'] },
  { title: 'Kids stories (original outlines)', lessons: ['Prophet Nuh and the ark — outline', 'Prophet Yusuf and patience — outline', 'Prophet Musa and courage — outline', 'The Year of the Elephant — outline'] },
  { title: 'Quran skills', lessons: ['Qaida: letters to words', 'Tajweed colours in the Mushaf reader', 'Memorisation: hide-and-peek method', 'Mutashabihat: similar verses'] },
];
export function Pathways() {
  const { s, update, go } = useApp();
  const done = s.pathwayDone || [];
  const toggle = (id: string) => update({ pathwayDone: done.includes(id) ? done.filter(x => x !== id) : [...done, id] });
  return (
    <Screen title="Foundations & Learn" sub="Original pathway outlines · scholarly review pending · nothing copied">
      {PATHWAYS.map(p => (
        <Card key={p.title}>
          <H>{p.title}</H>
          {p.lessons.map(l => {
            const id = `${p.title}:${l}`;
            return (
              <TouchableOpacity key={id} accessibilityRole="checkbox" accessibilityState={{ checked: done.includes(id) }} onPress={() => toggle(id)}>
                <P>{done.includes(id) ? '✓ ' : '○ '}{l}</P>
              </TouchableOpacity>
            );
          })}
        </Card>
      ))}
      <Row>
        <Btn ghost label="Qaida lessons" onPress={() => go('Qaida')} />
        <Btn ghost label="Kids" onPress={() => go('Kids')} />
        <Btn ghost label="99 Names" onPress={() => go('Names')} />
      </Row>
      <Muted>Lesson bodies are outlines until a named scholarly reviewer approves full text (plan §13). Seerah/kids items are original summaries, not copied book text.</Muted>
    </Screen>
  );
}
