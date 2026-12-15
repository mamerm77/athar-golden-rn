import React, { useEffect, useState } from 'react';
import { Share, Text, TextInput, TouchableOpacity, View, Linking } from 'react-native';
import * as Location from 'expo-location';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { REGISTRY, REFUSED, RegFeature } from '../data/registry';
import { fetchPrayer } from '../services/api';
import { fetchHalal, HalalPlace, convertHtoG, scheduleFridayReminder, scheduleEventReminder, fetchMonthTimetable } from '../services/tools';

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
  const { s, update, go } = useApp();
  const [msg, setMsg] = useState('');
  const day = new Date().getDay();
  const isFri = day === 5, isThuEve = day === 4;
  // Week key = date of this week's Friday, so checklists persist per week.
  const fri = new Date(); fri.setDate(fri.getDate() + ((5 - day + 7) % 7));
  const wk = todayKey(fri);
  const items: [string, string][] = [
    ['kahf', 'Read Surah Al-Kahf (18) on Friday'],
    ['jumuah', "Plan and attend Jumu'ah prayer"],
    ['early', 'Arrive early, listen attentively'],
    ['mulk', 'Read Surah Al-Mulk (67) at night'],
    ['sleep', 'Before-sleeping azkar'],
    ['dua', 'Make dua for family and the ummah'],
  ];
  const doneCount = items.filter(([k]) => s.fridayCheck[`${wk}:${k}`]).length;
  const toggle = (k: string) => update({ fridayCheck: { ...s.fridayCheck, [`${wk}:${k}`]: !s.fridayCheck[`${wk}:${k}`] } });
  const setReminder = async (on: boolean, hour: number) => {
    update({ fridayReminder: on, fridayReminderHour: hour });
    setMsg(await scheduleFridayReminder(on, hour));
  };
  return (
    <Screen title="Friday Rhythm" sub={isFri ? "Today is Friday — Jumu'ah" : isThuEve ? "Thursday evening — Jumu'ah eve" : 'Weekly rhythm: Kahf on Friday, Mulk at night'}>
      <Card>
        <H>{isFri ? "Jumu'ah today" : isThuEve ? "Jumu'ah eve — tomorrow is Friday" : "Jumu'ah preparation"}</H>
        <P>Plan the Jumu'ah prayer, arrive early, and read Surah Al-Kahf (18) during Friday. Exact virtues and rulings: scholarly review pending — this card is a rhythm reminder, not a fatwa.</P>
        <Row>
          <Btn label="Read Al-Kahf (18)" onPress={() => go('Reader', { surah: 18 })} />
          <Btn ghost label="Prayer times" onPress={() => go('Prayer')} />
          <Btn ghost label="Share Friday reminder" onPress={() => Share.share({ message: "Friday rhythm: Al-Kahf (18) today, Jumu'ah prayer, Al-Mulk (67) tonight. — via Quran Tayiba" }).catch(() => {})} />
        </Row>
      </Card>
      <Card>
        <H>This week ({wk}) · {doneCount}/{items.length}</H>
        {items.map(([k, label]) => (
          <TouchableOpacity key={k} accessibilityRole="checkbox" accessibilityLabel={label}
            accessibilityState={{ checked: !!s.fridayCheck[`${wk}:${k}`] }} onPress={() => toggle(k)}>
            <P>{s.fridayCheck[`${wk}:${k}`] ? '✓ ' : '○ '}{label}</P>
          </TouchableOpacity>
        ))}
        <Muted>Checklist is private, resets each week, and is never shared as a score.</Muted>
      </Card>
      <Card>
        <H>Friday Kahf reminder</H>
        <P>{s.fridayReminder ? `On — Thu 19:00 eve + Fri ${String(s.fridayReminderHour).padStart(2, '0')}:00 Al-Kahf (local notifications, system sound).` : 'Off.'}</P>
        <Row>
          {[7, 9, 12].map(h => <Btn key={h} ghost={s.fridayReminderHour !== h} label={`Fri ${h}:00`} onPress={() => setReminder(true, h)} />)}
          <Btn ghost label={s.fridayReminder ? 'Turn reminder off' : 'Turn reminder on'} onPress={() => setReminder(!s.fridayReminder, s.fridayReminderHour)} />
        </Row>
        {!!msg && <Muted>{msg}</Muted>}
      </Card>
      <Card>
        <H>Nightly: Al-Mulk (67)</H>
        <P>A short nightly reading rhythm before sleep, alongside the before-sleeping azkar.</P>
        <Row>
          <Btn label="Read Al-Mulk (67)" onPress={() => go('Reader', { surah: 67 })} />
          <Btn ghost label="Sleep azkar" onPress={() => go('AzkarSet', { id: 'sleep' })} />
        </Row>
      </Card>
    </Screen>
  );
}

// ---- Daily ayah archive (past 14 days, same deterministic rotation) ----
export function Archive() {
  const { s, update, go } = useApp();
  const [items, setItems] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [days, setDays] = useState(14);
  useEffect(() => {
    let alive = true;
    (async () => {
      const out: any[] = [];
      const cache = { ...(s.archiveCache || {}) };
      let changed = false;
      for (let back = 0; back < days; back++) {
        const d = new Date(Date.now() - back * 86400000);
        const key = todayKey(d);
        const dayNum = Math.floor(d.getTime() / 86400000);
        const global = (dayNum % 6236) + 1;
        if (cache[key]) { out.push({ back, key, ...cache[key] }); continue; }
        try {
          const [ar, en] = await Promise.all([
            fetch(`https://api.alquran.cloud/v1/ayah/${global}/quran-uthmani`).then(r => r.json()),
            fetch(`https://api.alquran.cloud/v1/ayah/${global}/en.sahih`).then(r => r.json()),
          ]);
          const item = { ar: ar.data.text, en: en.data.text, ref: `${ar.data.surah.englishName} ${ar.data.surah.number}:${ar.data.numberInSurah}`, surah: ar.data.surah.number, ayah: ar.data.numberInSurah };
          cache[key] = item; changed = true;
          out.push({ back, key, ...item });
        } catch { if (alive) setErr('Some days could not load — cached days still show offline.'); }
        if (alive) setItems([...out]);
      }
      // Keep at most 60 cached days.
      const keys = Object.keys(cache).sort().slice(-60);
      if (changed && alive) update({ archiveCache: Object.fromEntries(keys.map(k => [k, cache[k]])) });
      if (alive) setItems([...out]);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);
  const list = items.filter(it => !q || `${it.ref} ${it.en} ${it.key}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Daily Ayah Archive" sub={`Past ${days} days · same rotation as Home · cached on device for offline reading`}>
      <TextInput value={q} onChangeText={setQ} placeholder="Search archive (reference or words)…" accessibilityLabel="Search daily ayah archive"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <Row>{[7, 14, 30].map(d => <Btn key={d} ghost={days !== d} label={`${d} days`} onPress={() => setDays(d)} />)}</Row>
      {!!err && <Muted>{err}</Muted>}
      {list.map(it => {
        const bm = `${it.surah}:${it.ayah}`;
        return (
          <ScriptureCard key={it.key}>
            <Muted>{it.back === 0 ? 'Today' : `${it.back} day${it.back > 1 ? 's' : ''} ago`} · {it.key} · {it.ref}</Muted>
            <Ar>{it.ar}</Ar>
            <P>{it.en}</P>
            <Row>
              <Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: it.surah })} />
              <Btn ghost label={s.bookmarks.includes(bm) ? 'Bookmarked ✓' : 'Bookmark'}
                onPress={() => update({ bookmarks: s.bookmarks.includes(bm) ? s.bookmarks.filter(b => b !== bm) : [...s.bookmarks, bm] })} />
              <Btn ghost label="Share" onPress={() => Share.share({ message: `${it.ar}\n\n${it.en}\n\n— ${it.ref} · Saheeh International via Quran Tayiba` }).catch(() => {})} />
            </Row>
          </ScriptureCard>
        );
      })}
      {items.length === 0 && !err && <Muted>Loading…</Muted>}
      {items.length > 0 && list.length === 0 && <Muted>No archived ayahs match that search.</Muted>}
      <Muted>Translation: Saheeh International via AlQuran Cloud (licence check before release). Cached text stays on this device.</Muted>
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
  const { s, update, go } = useApp();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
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
      <TextInput value={q} onChangeText={setQ} placeholder="Search events…" accessibilityLabel="Search Islamic events"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      {!!msg && <Muted>{msg}</Muted>}
      {EVENTS.filter(e => !q || e.name.toLowerCase().includes(q.toLowerCase())).map(e => {
        const when = dates[e.name] ? new Date(dates[e.name].replace(/\s*\(.*\)\s*$/, '')) : null;
        const inDays = when && !isNaN(when.getTime()) ? Math.round((when.getTime() - Date.now()) / 86400000) : null;
        const reminded = (s.eventReminders || []).includes(e.name);
        return (
        <Card key={e.name}>
          <H>{e.name}</H>
          <P>Next: {dates[e.name] || '…'}{inDays !== null ? ` · in about ${inDays} day${inDays === 1 ? '' : 's'} (estimate)` : ''}</P>
          <Muted>{e.note}</Muted>
          <Row>
            <Btn ghost label={reminded ? 'Reminder on ✓' : 'Remind me'} onPress={async () => {
              if (reminded) { update({ eventReminders: s.eventReminders.filter(x => x !== e.name) }); setMsg(`Reminder preference removed for ${e.name}.`); }
              else { update({ eventReminders: [...(s.eventReminders || []), e.name] }); setMsg(await scheduleEventReminder(e.name, dates[e.name] || '')); }
            }} />
            <Btn ghost label="Share" onPress={() => Share.share({ message: `${e.name} — next estimated ${dates[e.name] || 'date loading'} (moon-sighting governs). — via Quran Tayiba` }).catch(() => {})} />
          </Row>
        </Card>
        );
      })}
      <Btn ghost label="Hijri calendar & converter" onPress={() => go('Hijri')} />
    </Screen>
  );
}

// ---- Halal nearby (OSM, claim-labelled) ----
export function Nearby() {
  const { s, update } = useApp();
  const [results, setResults] = useState<HalalPlace[] | null>(null);
  const [status, setStatus] = useState('Dubai example area until you use your location.');
  const [error, setError] = useState('');
  const [kind, setKind] = useState('All');
  const [claim, setClaim] = useState('All');
  const [radius, setRadius] = useState(5000);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'distance' | 'name'>('distance');
  const [savedOnly, setSavedOnly] = useState(false);
  const [coords, setCoords] = useState<[number, number, string]>([25.2048, 55.2708, 'Dubai (example coordinates)']);
  const search = async (lat: number, lon: number, label: string, r = radius) => {
    setError(''); setCoords([lat, lon, label]);
    try { setResults(await fetchHalal(lat, lon, r)); setStatus(`Halal-tagged places near ${label}.`); }
    catch (e: any) { setResults(null); setError(e?.message || 'Search failed.'); }
  };
  useEffect(() => { search(25.2048, 55.2708, 'Dubai (example coordinates)', 5000); }, []);
  const useLoc = async () => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') { setStatus('Location denied — showing Dubai example.'); return; }
    const pos = await Location.getCurrentPositionAsync({});
    search(pos.coords.latitude, pos.coords.longitude, 'your location');
  };
  const kinds = ['All', ...Array.from(new Set((results || []).map(r => r.kind))).slice(0, 8)];
  const keyOf = (r: HalalPlace) => `halal:${r.name}@${r.lat.toFixed(5)},${r.lon.toFixed(5)}`;
  const list = (results || []).filter(r =>
    (kind === 'All' || r.kind === kind) &&
    (claim === 'All' || r.halalValue === claim) &&
    (!savedOnly || (s.favPlaces || []).includes(keyOf(r))) &&
    (!q || `${r.name} ${r.kind} ${r.cuisine || ''} ${r.address || ''}`.toLowerCase().includes(q.toLowerCase())),
  ).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : a.distanceM - b.distanceM);
  return (
    <Screen title="Halal Nearby" sub="OpenStreetMap halal tags · claim levels shown · no certification claim">
      <Muted>{status} Location is sent only to the Overpass query and is not stored.</Muted>
      <Row>
        <Btn label="Use my location" onPress={useLoc} />
        {[1000, 2000, 5000, 10000].map(r => (
          <Btn key={r} ghost={radius !== r} label={`${r / 1000} km`} onPress={() => { setRadius(r); search(coords[0], coords[1], coords[2], r); }} />
        ))}
      </Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search name, cuisine, area…" accessibilityLabel="Search halal places"
        style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
      <Row>{kinds.map(k => <Btn key={k} ghost={kind !== k} label={k} onPress={() => setKind(k)} />)}</Row>
      <Row>
        {[['All', 'Any claim'], ['only', 'Halal only tag'], ['yes', 'Halal yes tag']].map(([v, label]) => (
          <Btn key={v} ghost={claim !== v} label={label} onPress={() => setClaim(v)} />
        ))}
        <Btn ghost={sort !== 'distance'} label="Nearest" onPress={() => setSort('distance')} />
        <Btn ghost={sort !== 'name'} label="A–Z" onPress={() => setSort('name')} />
        <Btn ghost={!savedOnly} label={`Saved (${(s.favPlaces || []).filter(x => x.startsWith('halal:')).length})`} onPress={() => setSavedOnly(!savedOnly)} />
      </Row>
      {!!error && <Card><P>{error}</P><Btn ghost label="Retry" onPress={() => search(coords[0], coords[1], coords[2])} /></Card>}
      {results && <Muted>{list.length} of {results.length} places shown.</Muted>}
      {list.map((r, i) => {
        const k = keyOf(r); const saved = (s.favPlaces || []).includes(k);
        return (
          <Card key={k + i}>
            <H>{r.name}</H>
            <P>{r.kind}{r.cuisine ? ` · ${r.cuisine}` : ''} · {(r.distanceM / 1000).toFixed(1)} km{r.address ? ` · ${r.address}` : ''}</P>
            {!!r.openingHours && <Muted>Hours (OSM): {r.openingHours}</Muted>}
            <Muted>{r.claim}. Always verify with the venue/certifier before relying on it.</Muted>
            <Row>
              <Btn ghost label="Directions" onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`).catch(() => {})} />
              <Btn ghost label={saved ? 'Saved ✓' : 'Save'} onPress={() => update({ favPlaces: saved ? s.favPlaces.filter(x => x !== k) : [...(s.favPlaces || []), k] })} />
              <Btn ghost label="Share" onPress={() => Share.share({ message: `${r.name} (${r.kind}) — ${r.claim}. Verify halal status with the venue. https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}` }).catch(() => {})} />
              {!!r.phone && <Btn ghost label="Call" onPress={() => Linking.openURL(`tel:${r.phone}`).catch(() => {})} />}
              {!!r.website && <Btn ghost label="Website" onPress={() => Linking.openURL(r.website!).catch(() => {})} />}
            </Row>
          </Card>
        );
      })}
      {results && list.length === 0 && <Muted>No places match these filters. Widen the radius or clear the search.</Muted>}
      <Muted>Data © OpenStreetMap contributors (ODbL) via Overpass. Certified listings need certifier/date/scope provenance (plan §13) — not claimed here.</Muted>
    </Screen>
  );
}

// ---- Ramadan mode (real: countdown, suhoor/iftar, fasting log) ----
export function RamadanMode() {
  const { s, update, go } = useApp();
  const [prayer, setPrayer] = useState<any>(null);
  const [imsak, setImsak] = useState<any[]>([]);
  const [imsakErr, setImsakErr] = useState('');
  useEffect(() => { fetchPrayer(s.city, s.country, s.prayerMethod).then(setPrayer).catch(() => {}); }, [s.city, s.country, s.prayerMethod]);
  useEffect(() => {
    // Imsakiyah: next 30 days from Aladhan month calendars (suhoor/iftar).
    let alive = true;
    (async () => {
      try {
        const now = new Date();
        const months = [0, 1].map(off => { const d = new Date(now.getFullYear(), now.getMonth() + off, 1); return [d.getFullYear(), d.getMonth() + 1] as const; });
        const all = (await Promise.all(months.map(([y, m]) => fetchMonthTimetable(s.city, s.country, s.prayerMethod, y, m)))).flat();
        const rows = all.map(d => {
          const [dd, mm, yy] = d.gregorian.split('-').map(Number);
          const date = new Date(yy, mm - 1, dd);
          return { date, key: todayKey(date), hijri: d.hijri, suhoor: (d.timings.Imsak || d.timings.Fajr || '').slice(0, 5), fajr: (d.timings.Fajr || '').slice(0, 5), iftar: (d.timings.Maghrib || '').slice(0, 5), isha: (d.timings.Isha || '').slice(0, 5) };
        }).filter(r => r.key >= todayKey()).slice(0, 30);
        if (alive) setImsak(rows);
      } catch { if (alive) setImsakErr('Imsakiyah could not load — check your connection. Today\'s suhoor/iftar above still show when loaded.'); }
    })();
    return () => { alive = false; };
  }, [s.city, s.country, s.prayerMethod]);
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
        <H>Imsakiyah — next 30 days</H>
        {!!imsakErr && <Muted>{imsakErr}</Muted>}
        {imsak.length === 0 && !imsakErr && <Muted>Loading 30-day suhoor/iftar table…</Muted>}
        {imsak.map(r => (
          <Row key={r.key}>
            <P style={{ flex: 1 }}>{r.key} · {r.hijri}{r.hijri.includes('Ramadan') ? ' · Ramadan' : ''}</P>
            <P>Suhoor {r.suhoor} · Iftar {r.iftar}</P>
            <Btn ghost label={s.fastingLog?.[r.key] ? 'Fasted ✓' : 'Fast'} onPress={() => update({ fastingLog: { ...(s.fastingLog || {}), [r.key]: !s.fastingLog?.[r.key] } })} />
          </Row>
        ))}
        {!!imsak.length && <Btn ghost label="Share imsakiyah" onPress={() => Share.share({ message: `Imsakiyah — ${s.city} (Aladhan method ${s.prayerMethod}; local mosque governs)\n` + imsak.map(r => `${r.key} (${r.hijri}) Suhoor ${r.suhoor} · Fajr ${r.fajr} · Iftar ${r.iftar} · Isha ${r.isha}`).join('\n') }).catch(() => {})} />}
        <Muted>Suhoor = Imsak where supplied, else Fajr. Calculated estimates; crescent sighting and your local mosque govern Ramadan dates and times.</Muted>
      </Card>
      <Card>
        <H>Taraweeh & last ten nights</H>
        {[['taraweeh', 'Taraweeh tonight'], ['qiyam', 'Night prayer / qiyam'], ['laylat', 'Seek Laylat al-Qadr in the odd nights'], ['itikaf', "I'tikaf plan (where able)"], ['fitr', 'Zakat al-Fitr before Eid prayer']].map(([k, label]) => {
          const key = `${todayKey()}:${k}`; const done = !!s.ramadanCheck?.[key];
          return (
            <TouchableOpacity key={k} accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: done }}
              onPress={() => update({ ramadanCheck: { ...(s.ramadanCheck || {}), [key]: !done } })}>
              <P>{done ? '✓ ' : '○ '}{label}</P>
            </TouchableOpacity>
          );
        })}
        <Muted>Private daily checklist — no streaks, no scores shared.</Muted>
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
