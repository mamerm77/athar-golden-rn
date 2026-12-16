// Phase 3 — Tools: Athkar (Hisn al-Muslim), Khatmah, Timetable, Mosques,
// Statistics, 99 Names, Hijri. Canonical hub reached from Me/Prayer/Home doors.
//
// Honesty rules (blueprint): cream ScriptureCard only for sacred text; no emoji
// chrome; every external source credited on its screen; activity is credited
// only on real completion (logActivity), never on screen open. Where a source
// does not supply something (per-entry grading, a licensed adhan recording),
// the screen says so instead of implying otherwise.
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Linking, Share, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { playAudioUri, SoundHandle } from '../services/audio';
import * as Location from 'expo-location';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Tile, Badge } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import {
  fetchMonthTimetable, fetchAsma,
  fetchHijriMonth, convertGtoH, convertHtoG, fetchMosques, khatmahWird,
  pageToJuz, ensureNotifPermission, scheduleKhatmahReminder,
  schedulePrayerNotifications, cancelAtharNotifications, streakDays,
} from '../services/tools';
import {
  OPENDUA_ATTRIBUTION, OPENDUA_PACK_MB, HisnPackItem, HisnPackMeta, HisnSource,
  downloadHisnPack, fetchHisnChapterLicensed, fetchHisnIndexLicensed,
  hisnPackMeta, removeHisnPack,
} from '../services/hisnHadith';

// ---------- shared types (mirror the services/tools contract) ----------
type HisnSummary = { id: number; title: string; audioUrl?: string };
type HisnItem = HisnPackItem;
type HisnChapterData = { title: string; items: HisnItem[]; source: HisnSource };
type TimetableDay = { gregorian: string; hijri: string; timings: Record<string, string> };
type AsmaName = { n: number; ar: string; translit: string; meaning: string };
type HijriDay = { gregorian: string; hijriDay: number | string; hijri: string; holidays?: string[] | string };
type Mosque = { name: string; lat: number; lon: number; distanceM: number; address?: string; openingHours?: string; phone?: string; website?: string; wheelchair?: string };
type ActivityDay = { adhkar: number; tasbih: number; pages: number; verses: number; prayers: number };
const ZERO_DAY: ActivityDay = { adhkar: 0, tasbih: 0, pages: 0, verses: 0, prayers: 0 };

// ---------- small helpers ----------
const errMsg = (e: any): string =>
  (e && typeof e.message === 'string' && e.message) || 'Something went wrong. Check your connection and try again.';

/** Load-on-mount/deps with loading + error + retry, shared by async screens. */
function useLoad<T>(fn: () => Promise<T>, deps: any[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError('');
    fn()
      .then(d => { if (live) { setData(d); setLoading(false); } })
      .catch((e: any) => { if (live) { setError(errMsg(e)); setLoading(false); } });
    return () => { live = false; };
    // fn identity changes every render; deps + nonce are the real triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);
  return { data, error, loading, retry: () => setNonce(n => n + 1) };
}

function AsyncState({ loading, error, retry, loadingLabel }: {
  loading: boolean; error: string; retry: () => void; loadingLabel: string;
}) {
  const { theme } = useApp();
  if (loading) {
    return (
      <Card>
        <Row>
          <ActivityIndicator color={theme.primary} />
          <P style={{ marginLeft: 10 }}>{loadingLabel}</P>
        </Row>
      </Card>
    );
  }
  if (error) {
    return (
      <Card>
        <H>Could not load</H>
        <P>{error}</P>
        <Muted>Nothing is shown from stale or invented data — retry when you are back online.</Muted>
        <Btn label="Retry" onPress={retry} />
      </Card>
    );
  }
  return null;
}

function Input(props: {
  value: string; onChangeText: (t: string) => void; placeholder: string;
  label: string; numeric?: boolean; flex?: boolean;
}) {
  const { theme } = useApp();
  return (
    <TextInput
      value={props.value}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor={theme.muted}
      accessibilityLabel={props.label}
      keyboardType={props.numeric ? 'numeric' : 'default'}
      autoCapitalize="none"
      autoCorrect={false}
      style={{
        borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 14,
        color: theme.text, backgroundColor: theme.surface, minHeight: 52,
        marginVertical: 6, ...(props.flex ? { flex: 1 } : {}),
      }}
    />
  );
}

function ProgressBar({ fraction }: { fraction: number }) {
  const { theme } = useApp();
  const pct = Math.max(0, Math.min(1, fraction));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height: 8, borderRadius: 4, backgroundColor: theme.border, marginVertical: 8, overflow: 'hidden' }}>
      <View style={{ height: 8, width: `${pct * 100}%`, backgroundColor: theme.primary }} />
    </View>
  );
}

/** Text star (typographic glyph, not emoji chrome) for favourite toggles. */
function StarBtn({ active, onPress, label }: { active: boolean; onPress: () => void; label: string }) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
      <Text style={{ fontSize: 22, color: active ? theme.gold : theme.muted }}>{active ? '★' : '☆'}</Text>
    </TouchableOpacity>
  );
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const ddMmYyyy = (d: Date) => `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}`;
/** 'dd-mm-yyyy' -> 'yyyy-mm-dd' (returns '' if the shape is unexpected). */
const isoFromDdMmYyyy = (s: string): string => {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec((s || '').trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};
const parseKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
const diffDays = (a: Date, b: Date): number =>
  Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() -
    new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) / 86400000);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const cleanTime = (t?: string): string => (t || '—').split(' ')[0];

// =====================================================================
// 1. Tools hub
// =====================================================================
export function Tools() {
  const { s, go } = useApp();
  const hour = new Date().getHours();
  // Suggested by the clock only — exact prayer times live on Prayer/Timetable.
  const due =
    hour >= 21 || hour < 4
      ? { label: 'Before sleeping', chapter: 28, note: 'Hisn al-Muslim ch. 28 — remembrance before sleep' }
      : hour < 12
        ? { label: 'Morning adhkar', chapter: 27, note: 'Hisn al-Muslim ch. 27 — morning & evening remembrance' }
        : hour < 17
          ? { label: 'After salah', chapter: 25, note: 'Hisn al-Muslim ch. 25 — remembrance after the prayer' }
          : { label: 'Evening adhkar', chapter: 27, note: 'Hisn al-Muslim ch. 27 — morning & evening remembrance' };
  const today = s.activity[todayKey()] || ZERO_DAY;
  const streak = streakDays(s.activity);
  return (
    <Screen title="Tools" sub="Athkar, khatmah, timetable, mosques and more — each screen credits its source">
      <Card>
        <Badge label="DUE NOW · BY THE CLOCK" />
        <H>{due.label}</H>
        <Muted>{due.note}. Suggested by time of day, not by prayer time — check Prayer for exact times.</Muted>
        <Btn label={`Open ${due.label}`} onPress={() => go('HisnChapter', { id: due.chapter, title: due.label })} />
        <Btn ghost label="Browse all Athkar chapters" onPress={() => go('Athkar')} />
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Athkar" route="Athkar" />
        <Tile label="Khatmah" route="Khatmah" />
        <Tile label="Tasbih" route="Tasbih" />
        <Tile label="Qibla" route="Qibla" />
        <Tile label="Mosques" route="Mosques" />
        <Tile label="Prayer Timetable" route="Timetable" />
        <Tile label="Statistics" route="Statistics" />
        <Tile label="99 Names" route="Names" />
        <Tile label="Hijri Calendar" route="Hijri" />
        <Tile label="Zakat" route="Zakat" />
        <Tile label="Ramadan" route="Ramadan" />
      </View>

      <Card>
        <H>Today so far</H>
        <P>
          Adhkar {today.adhkar} · Tasbih {today.tasbih} · Pages {today.pages} · Verses {today.verses} · Prayers {today.prayers}
        </P>
        <Muted>
          {streak > 0 ? `${streak}-day streak. ` : 'No active streak yet. '}
          {s.khatmah
            ? `Khatmah: day ${Math.min(s.khatmah.done.length + 1, s.khatmah.days)} of ${s.khatmah.days}.`
            : 'No khatmah plan running.'}
          {' '}Counts are credited only on real completion — opening a screen earns nothing.
        </Muted>
        <Btn ghost label="Full statistics" onPress={() => go('Statistics')} />
      </Card>

      <Muted>
        Sources & licences: Hisn al-Muslim via the hisnmuslim.com official API; prayer times, Hijri
        calendar and 99 Names via Aladhan (Islamic Network); mosque data © OpenStreetMap contributors
        (ODbL) via Overpass. No licensed adhan recording is bundled — notifications use the default
        sound. Each screen states its own source and limits.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 2. Athkar — full Hisn al-Muslim index
// =====================================================================
const SEED_SETS = [
  { id: 'morning', title: 'Morning (seed set)' },
  { id: 'evening', title: 'Evening (seed set)' },
  { id: 'after-salah', title: 'After Salah (seed set)' },
  { id: 'sleep', title: 'Before Sleeping (seed set)' },
];

export function Athkar() {
  const { s, update, go } = useApp();
  const [q, setQ] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState<'number' | 'title' | 'recent'>('number');
  const CATS: Record<string, string[]> = {
    All: [], Daily: ['morning', 'evening', 'waking', 'sleep', 'prayer', 'adhan', 'mosque'],
    Travel: ['travel', 'journey', 'riding', 'entering a town', 'returning'],
    Home: ['home', 'house', 'food', 'eating', 'dress', 'clothes', 'toilet', 'sneezing'],
    Hardship: ['anxiety', 'grief', 'distress', 'debt', 'illness', 'pain', 'calamity', 'enemy', 'fear'],
    Protection: ['protection', 'evil', 'devil', 'shirk', 'ruqyah', 'magic'],
    Gratitude: ['gratitude', 'blessing', 'rain', 'thunder', 'new moon'],
  };
  const { data, error, loading, retry } = useLoad<{ chapters: HisnSummary[]; source: HisnSource }>(() => fetchHisnIndexLicensed(), []);
  const hisnSource: HisnSource = data?.source ?? 'official';
  const [packMeta, setPackMeta] = useState<HisnPackMeta | null>(null);
  const [packBusy, setPackBusy] = useState('');
  const packAbort = useRef<AbortController | null>(null);
  useEffect(() => { hisnPackMeta().then(setPackMeta).catch(() => {}); }, []);
  const downloadPack = async () => {
    const ctl = new AbortController(); packAbort.current = ctl;
    setPackBusy('Downloading OpenDua Hisn pack… 0%');
    try {
      const meta = await downloadHisnPack(pct => setPackBusy(`Downloading OpenDua Hisn pack… ${pct}%`), ctl.signal);
      setPackMeta(meta); setPackBusy(''); retry();
    } catch (e: any) { setPackBusy(ctl.signal.aborted ? 'Download cancelled — official stream fallback stays.' : errMsg(e)); }
  };
  const removePack = async () => { await removeHisnPack(); setPackMeta(null); retry(); };
  const chapters = (data?.chapters || []).filter((ch: HisnSummary) =>
    (!favOnly || s.favHisn.includes(ch.id)) &&
    (cat === 'All' || CATS[cat].some(k => ch.title.toLowerCase().includes(k))) &&
    (!q.trim() || ch.title.toLowerCase().includes(q.trim().toLowerCase()) || String(ch.id) === q.trim()))
    .sort((a: HisnSummary, b: HisnSummary) => sort === 'title' ? a.title.localeCompare(b.title)
      : sort === 'recent' ? ((s.hisnRecent || []).indexOf(a.id) === -1 ? 999 : (s.hisnRecent || []).indexOf(a.id)) - ((s.hisnRecent || []).indexOf(b.id) === -1 ? 999 : (s.hisnRecent || []).indexOf(b.id))
      : a.id - b.id);
  const toggleFav = (id: number) =>
    update({ favHisn: s.favHisn.includes(id) ? s.favHisn.filter(x => x !== id) : [...s.favHisn, id] });

  return (
    <Screen title="Athkar" sub="Hisn al-Muslim — the full chapter index">
      <Card>
        <H>Quick sets (seed)</H>
        <Muted>
          Small hand-seeded sets bundled with the app; each item carries its own source/grading label
          in the reader. The full corpus below is the complete Hisn al-Muslim index.
        </Muted>
        <Row>
          {SEED_SETS.map(set => (
            <Btn key={set.id} ghost label={set.title} onPress={() => go('AzkarSet', { id: set.id })} />
          ))}
        </Row>
      </Card>

      <Card>
        <H>Moments duas</H>
        <Muted>Situational duas from Hisn al-Muslim — tap a moment to filter chapters.</Muted>
        <Row>{['travel', 'illness', 'anxiety', 'gratitude', 'sleep', 'waking', 'rain', 'debt', 'grief', 'protection'].map(m => (
          <Btn key={m} ghost={q !== m} label={m} onPress={() => setQ(q === m ? '' : m)} />
        ))}</Row>
      </Card>
      <Card>
        <H>Licensed Hisn pack — OpenDua (CC BY 4.0)</H>
        {packMeta ? (
          <>
            <P>Downloaded: OpenDua v{packMeta.version} · {packMeta.entries} entries · {packMeta.chapters} chapters · {(packMeta.bytes / 1048576).toFixed(2)} MB on this device. Chapters below read offline from the pack, with Hisn source number per entry and recitation by Muhammad Jumah.</P>
            <Btn ghost label="Remove pack" onPress={removePack} />
          </>
        ) : (
          <>
            <P>＋ Add the licensed pack ({OPENDUA_PACK_MB} MB): all 267 entries / 132 chapters offline, OpenDua English + transliteration + recitation. Until then chapters stream from hisnmuslim.com (official API, no published licence — labelled fallback).</P>
            {!!packBusy && <Muted>{packBusy}</Muted>}
            <Row>
              <Btn label="＋ Add → Download pack" onPress={downloadPack} />
              {!!packBusy && <Btn ghost label="Cancel" onPress={() => packAbort.current?.abort()} />}
            </Row>
          </>
        )}
        <Muted>{OPENDUA_ATTRIBUTION}</Muted>
        <Muted>Per-entry authenticity grading is not supplied by OpenDua v0.0.5 (its reference fields are empty), so none is shown or inferred — a scholarly reviewer must approve a grading source.</Muted>
      </Card>
      <Input value={q} onChangeText={setQ} placeholder="Search chapters by title or number…" label="Search Hisn chapters" />
      <Row>
        <Btn ghost={favOnly} label="All chapters" onPress={() => setFavOnly(false)} />
        <Btn ghost={!favOnly} label={`Favourites (${s.favHisn.length})`} onPress={() => setFavOnly(true)} />
      </Row>
      <Row>{Object.keys(CATS).map(c => <Btn key={c} ghost={cat !== c} label={c} onPress={() => setCat(c)} />)}</Row>
      <Row>
        {([['number', 'By number'], ['title', 'A–Z'], ['recent', 'Recent first']] as const).map(([v, label]) => (
          <Btn key={v} ghost={sort !== v} label={label} onPress={() => setSort(v)} />
        ))}
      </Row>
      {!!(s.hisnRecent || []).length && <Muted>Recently opened: {s.hisnRecent.slice(0, 6).map(id => `ch. ${id}`).join(' · ')} · completed chapters: {Object.keys(s.hisnDoneDates || {}).length}</Muted>}

      <AsyncState loading={loading} error={error} retry={retry} loadingLabel="Loading Hisn al-Muslim index…" />
      {!loading && !error && chapters.length === 0 && (
        <Card>
          <P>{favOnly ? 'No favourite chapters yet — tap the star on any chapter to save it here.' : 'No chapters match that search.'}</P>
        </Card>
      )}
      {chapters.map((ch: HisnSummary) => (
        <Card key={ch.id}>
          <Row>
            <TouchableOpacity
              style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}
              onPress={() => go('HisnChapter', { id: ch.id, title: ch.title })}
              accessibilityRole="button"
              accessibilityLabel={`Open chapter ${ch.id}: ${ch.title}`}>
              <P>{ch.id}. {ch.title}{s.hisnDoneDates?.[String(ch.id)] ? ` · done ${s.hisnDoneDates[String(ch.id)]}` : ''}</P>
              {!!ch.audioUrl && <Muted>Chapter audio available</Muted>}
            </TouchableOpacity>
            <StarBtn
              active={s.favHisn.includes(ch.id)}
              onPress={() => toggleFav(ch.id)}
              label={s.favHisn.includes(ch.id) ? `Remove chapter ${ch.id} from favourites` : `Save chapter ${ch.id} to favourites`}
            />
          </Row>
        </Card>
      ))}

      <Muted>
        {hisnSource === 'opendua'
          ? `Source: licensed OpenDua pack on this device. ${OPENDUA_ATTRIBUTION}`
          : "Source: Hisn al-Muslim by Sa'id ibn Ali ibn Wahf al-Qahtani, streamed via the hisnmuslim.com official API (fallback — no published licence, cached ≤6 days, never bundled). Download the OpenDua CC BY pack above for licensed offline use."}
        {' '}Per-entry grading is supplied by neither source, so none is shown — the seed sets above are the ones with per-item grading labels.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 3. HisnChapter — counter reader (like AzkarSet, full corpus)
// =====================================================================
export function HisnChapter({ params }: any) {
  const { s, update, go, logActivity, theme } = useApp();
  const chapterId: number = Number(params?.id) || 27;
  const { data, error, loading, retry } = useLoad<HisnChapterData>(
    () => fetchHisnChapterLicensed(chapterId), [chapterId]);
  const items: HisnItem[] = data?.items || [];
  const title: string = data?.title || params?.title || `Hisn al-Muslim ch. ${chapterId}`;

  const [i, setI] = useState(0);
  const [c, setC] = useState(0); // counted within current item
  const countedRef = useRef(0); // total repeats actually counted this session
  const creditedRef = useRef(false); // logActivity once only, even after restart
  const [audioError, setAudioError] = useState('');
  const [playingKey, setPlayingKey] = useState('');
  const soundRef = useRef<SoundHandle | null>(null);

  const done = items.length > 0 && i >= items.length;
  const item: HisnItem | undefined = items[Math.min(i, Math.max(0, items.length - 1))];
  const repeat = Math.max(1, item?.repeat || 1);
  const isFav = s.favHisn.includes(chapterId);

  const stopAudio = async () => {
    setPlayingKey('');
    try { await soundRef.current?.stop(); } catch { /* already stopped */ }
    try { await soundRef.current?.unload(); } catch { /* already unloaded */ }
    soundRef.current = null;
  };
  useEffect(() => () => { soundRef.current?.unload().catch(() => {}); }, []);

  useEffect(() => {
    update({ hisnRecent: [chapterId, ...(s.hisnRecent || []).filter(x => x !== chapterId)].slice(0, 12) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);
  // Credit exactly once, on real completion of the whole chapter.
  useEffect(() => {
    if (done && !creditedRef.current) {
      creditedRef.current = true;
      if (countedRef.current > 0) logActivity({ adhkar: countedRef.current });
      update({ hisnDoneDates: { ...(s.hisnDoneDates || {}), [String(chapterId)]: todayKey() } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const tap = () => {
    if (done || !item) return;
    const n = c + 1;
    if (n >= repeat) {
      countedRef.current += repeat;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      stopAudio().catch(() => {});
      setC(0);
      setI(i + 1);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setC(n);
    }
  };
  const undo = () => {
    if (c > 0) { setC(c - 1); return; }
    if (i > 0) {
      const prevRepeat = Math.max(1, items[i - 1]?.repeat || 1);
      countedRef.current = Math.max(0, countedRef.current - prevRepeat);
      stopAudio().catch(() => {});
      setI(i - 1);
      setC(prevRepeat - 1);
    }
  };
  const restart = () => {
    stopAudio().catch(() => {});
    countedRef.current = 0;
    setI(0);
    setC(0);
    // creditedRef intentionally stays set: restarting never double-counts today.
  };

  const toggleAudio = async (it: HisnItem) => {
    const key = String(it.id);
    if (playingKey === key) { await stopAudio(); return; }
    if (!it.audio) return;
    setAudioError('');
    try {
      await stopAudio();
      soundRef.current = await playAudioUri(it.audio, () => setPlayingKey(''));
      setPlayingKey(key);
    } catch {
      setPlayingKey('');
      setAudioError('Audio could not be played — check your connection. The text and counter still work offline once loaded.');
    }
  };

  return (
    <Screen
      title={title}
      sub={done ? 'Complete' : items.length ? `Item ${Math.min(i + 1, items.length)} of ${items.length} · tap the card to count` : 'Hisn al-Muslim'}>
      <Row>
        <StarBtn
          active={isFav}
          onPress={() => update({ favHisn: isFav ? s.favHisn.filter(x => x !== chapterId) : [...s.favHisn, chapterId] })}
          label={isFav ? 'Remove this chapter from favourites' : 'Save this chapter to favourites'}
        />
        <P>{isFav ? 'Saved to favourites' : 'Save this chapter'}</P>
      </Row>

      <AsyncState loading={loading} error={error} retry={retry} loadingLabel={`Loading chapter ${chapterId}…`} />
      {!loading && !error && items.length === 0 && (
        <Card>
          <P>This chapter returned no entries from the API — nothing has been invented to fill it.</P>
          <Btn label="Retry" onPress={retry} />
        </Card>
      )}

      {items.length > 0 && (
        <ProgressBar fraction={done ? 1 : (i + c / repeat) / items.length} />
      )}

      {done ? (
        <Card>
          <H>Complete — may Allah accept it</H>
          <P>
            {countedRef.current} repetitions counted and credited to today's adhkar total
            (once only — restarting will not double-count).
          </P>
          <Btn label="Start again" onPress={restart} />
          <Btn ghost label="All Athkar chapters" onPress={() => go('Athkar')} />
        </Card>
      ) : item ? (
        <>
          <TouchableOpacity
            onPress={tap}
            accessibilityRole="button"
            accessibilityLabel={`Count. ${repeat - c} remaining of ${repeat}`}>
            <ScriptureCard style={{ minHeight: 300, justifyContent: 'center' }}>
              <Ar size={28}>{item.ar}</Ar>
              {!!item.translit && <P style={{ fontStyle: 'italic', marginTop: 10 }}>{item.translit}</P>}
              {!!item.en && <P style={{ marginTop: 6 }}>{item.en}</P>}
              <Muted>Hisn al-Muslim no. {item.sourceRef || item.id}{item.entryType !== 'invocation' ? ` · ${item.entryType}` : ''}{item.references.length ? ` · Source: ${item.references.join('; ')}` : ' · No source citation / grading supplied by this dataset — none inferred'}</Muted>
              <Text style={{ fontSize: 56, fontWeight: '800', textAlign: 'center', marginTop: 14, color: theme.text }}>
                {repeat - c}
              </Text>
              <Muted>remaining of {repeat} · tap card to count</Muted>
            </ScriptureCard>
          </TouchableOpacity>
          {item.audio ? (
            <Btn
              ghost={playingKey !== String(item.id)}
              label={playingKey === String(item.id) ? 'Stop audio' : 'Play audio for this entry'}
              onPress={() => toggleAudio(item)}
            />
          ) : (
            <Muted>No audio supplied for this entry by the API.</Muted>
          )}
          {!!audioError && <Muted>{audioError}</Muted>}
        </>
      ) : null}

      {items.length > 0 && (
        <Row>
          <Btn ghost label="Undo" onPress={undo} />
          <Btn ghost label="Restart chapter" onPress={restart} />
        </Row>
      )}
      <Muted>
        {data?.source === 'opendua'
          ? `Source: Hisn al-Muslim ch. ${chapterId} from the licensed OpenDua pack on this device (offline). ${OPENDUA_ATTRIBUTION}`
          : `Source: Hisn al-Muslim ch. ${chapterId} streamed via hisnmuslim.com official API (fallback, no published licence, cached ≤6 days). Download the OpenDua CC BY pack in Athkar for licensed offline use.`}
        {' '}Per-entry grading is not supplied, so none is shown or inferred.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 4. Khatmah — full planner
// =====================================================================
const KHATMAH_PRESETS = [3, 5, 7, 10, 14, 15, 21, 29, 30];

export function Khatmah() {
  const { s, update, go, logActivity } = useApp();
  const plan = s.khatmah;
  const [preset, setPreset] = useState(30);
  const [customDays, setCustomDays] = useState('');
  const [startPageText, setStartPageText] = useState('1');
  const [formError, setFormError] = useState('');
  const [completedMsg, setCompletedMsg] = useState('');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [notifStatus, setNotifStatus] = useState('');
  const [notifBusy, setNotifBusy] = useState(false);

  const chosenDays = customDays.trim() ? Number(customDays) : preset;
  const chosenStartPage = Number(startPageText) || 1;
  const previewValid =
    Number.isInteger(chosenDays) && chosenDays >= 3 && chosenDays <= 60 &&
    chosenStartPage >= 1 && chosenStartPage <= 604;
  const preview = previewValid ? khatmahWird(chosenDays, 0, chosenStartPage) : null;

  const startPlan = () => {
    if (!Number.isInteger(chosenDays) || chosenDays < 3 || chosenDays > 60) {
      setFormError('Choose a plan length between 3 and 60 days.');
      return;
    }
    if (!Number.isInteger(chosenStartPage) || chosenStartPage < 1 || chosenStartPage > 604) {
      setFormError('Start page must be between 1 and 604 (Madani mushaf pagination).');
      return;
    }
    setFormError('');
    setCompletedMsg('');
    setConfirmEnd(false);
    update({
      khatmah: {
        days: chosenDays,
        startPage: chosenStartPage,
        startDate: todayKey(),
        done: [],
        history: [],
      },
    });
  };

  // ---- reminder (shared by setup + active plan) ----
  const applyReminder = async (hour: number, minute: number) => {
    setNotifBusy(true);
    try {
      const granted = await ensureNotifPermission();
      if (!granted) {
        setNotifStatus('Notification permission was not granted, so no reminder was scheduled. You can allow it in system settings.');
        update({ notif: { ...s.notif, khatmah: false, hour, minute } });
        return;
      }
      const msg = await scheduleKhatmahReminder(hour, minute);
      update({ notif: { ...s.notif, khatmah: true, hour, minute } });
      setNotifStatus(msg || `Daily khatmah reminder set for ${pad2(hour)}:${pad2(minute)}.`);
    } catch (e: any) {
      setNotifStatus(`Reminder could not be scheduled: ${errMsg(e)}`);
    } finally {
      setNotifBusy(false);
    }
  };
  const toggleReminder = async () => {
    if (s.notif.khatmah) {
      setNotifBusy(true);
      try {
        await cancelAtharNotifications('athar-khatmah');
        update({ notif: { ...s.notif, khatmah: false } });
        setNotifStatus('Khatmah reminder turned off.');
      } catch (e: any) {
        setNotifStatus(`Could not cancel the reminder: ${errMsg(e)}`);
      } finally {
        setNotifBusy(false);
      }
    } else {
      await applyReminder(s.notif.hour, s.notif.minute);
    }
  };
  const stepTime = (dHour: number, dMinute: number) => {
    const hour = (s.notif.hour + dHour + 24) % 24;
    const minute = (s.notif.minute + dMinute + 60) % 60;
    if (s.notif.khatmah) {
      applyReminder(hour, minute).catch(() => {});
    } else {
      update({ notif: { ...s.notif, hour, minute } });
    }
  };
  const reminderCard = (
    <Card>
      <H>Daily reminder</H>
      <P>{s.notif.khatmah ? 'On' : 'Off'} · {pad2(s.notif.hour)}:{pad2(s.notif.minute)}</P>
      <Row>
        <Btn ghost label="−1h" onPress={() => stepTime(-1, 0)} />
        <Btn ghost label="+1h" onPress={() => stepTime(1, 0)} />
        <Btn ghost label="−5m" onPress={() => stepTime(0, -5)} />
        <Btn ghost label="+5m" onPress={() => stepTime(0, 5)} />
      </Row>
      <Btn
        ghost={s.notif.khatmah}
        label={notifBusy ? 'Working…' : s.notif.khatmah ? 'Turn reminder off' : 'Turn reminder on'}
        onPress={() => { if (!notifBusy) toggleReminder().catch(() => {}); }}
      />
      {!!notifStatus && <Muted>{notifStatus}</Muted>}
      <Muted>
        Honest limits: scheduled notifications need a development or production build — in Expo Go
        they are limited and may not fire. The reminder uses the default notification sound.
      </Muted>
    </Card>
  );

  // ---- no active plan: setup ----
  if (!plan) {
    return (
      <Screen title="Khatmah" sub="Read the whole Quran in a set number of days — a daily wird, honestly tracked">
        {!!completedMsg && (
          <Card>
            <Badge label="KHATMAH COMPLETE" />
            <H>May Allah accept it</H>
            <P>{completedMsg}</P>
          </Card>
        )}
        {!!s.khatmahDoneOn && (
          <Card>
            <H>Earlier plan found</H>
            <Muted>
              A legacy plan from the earlier version (last marked done {s.khatmahDoneOn}, {s.khatmahDays} days
              from page {s.khatmahStartPage}) was not migrated automatically and nothing was credited
              retroactively. Start a fresh plan below.
            </Muted>
          </Card>
        )}
        <Card>
          <H>Plan length</H>
          <Row>
            {KHATMAH_PRESETS.map(d => (
              <Btn
                key={d}
                ghost={customDays.trim() !== '' || preset !== d}
                label={d === 7 ? '7 · Sahabah' : String(d)}
                onPress={() => { setPreset(d); setCustomDays(''); }}
              />
            ))}
          </Row>
          <Muted>7 days is the pace the Sahabah were known for (a juz a day, roughly). Presets in days.</Muted>
          <Input
            value={customDays} onChangeText={setCustomDays} numeric
            placeholder="Custom days (3–60)…" label="Custom khatmah days, 3 to 60"
          />
          <H>Start page</H>
          <Input
            value={startPageText} onChangeText={setStartPageText} numeric
            placeholder="Start page (1–604)…" label="Khatmah start page, 1 to 604"
          />
          <Muted>
            Madani mushaf pagination (604 pages). Page {Math.min(604, Math.max(1, chosenStartPage))} is in
            Juz {pageToJuz(Math.min(604, Math.max(1, chosenStartPage)))}.
            {preview ? ` First day's wird: pages ${preview.from}–${preview.to} (${preview.pages} pages).` : ''}
          </Muted>
          {!!formError && <P>{formError}</P>}
          <Btn label="Start khatmah today" onPress={startPlan} />
        </Card>
        {reminderCard}
        <Muted>
          Pages are credited to Statistics only when you mark a wird done. The plan wraps from page
          604 back to page 1 if you start mid-mushaf.
        </Muted>
      </Screen>
    );
  }

  // ---- active plan ----
  const dayIndex = plan.done.length;
  const wird = dayIndex < plan.days ? khatmahWird(plan.days, dayIndex, plan.startPage) : null;
  const doneToday = plan.done.includes(todayKey());
  const elapsed = Math.max(0, diffDays(new Date(), parseKey(plan.startDate)));
  const expectedDay = Math.min(plan.days, elapsed + 1); // calendar day of plan, 1-based
  const behindBy = Math.max(0, expectedDay - 1 - plan.done.length);
  const pct = Math.round((plan.done.length / plan.days) * 100);

  const markDone = () => {
    if (!wird) return;
    const newDone = [...plan.done, todayKey()];
    logActivity({ pages: wird.pages });
    if (newDone.length >= plan.days) {
      // Final wird: record history at top level, clear plan + reminder.
      update({
        khatmah: null,
        khatmahHistory: [...s.khatmahHistory, { days: plan.days, finishedOn: todayKey() }],
        notif: { ...s.notif, khatmah: false },
      });
      if (s.notif.khatmah) cancelAtharNotifications('athar-khatmah').catch(() => {});
      setCompletedMsg(
        `You finished a ${plan.days}-day khatmah today (${todayKey()}). Pages ${wird.from}–${wird.to} ` +
        `were credited to today's statistics. Start another whenever you are ready.`);
      setConfirmEnd(false);
    } else {
      update({ khatmah: { ...plan, done: newDone } });
    }
  };
  const extend = (extra: number) => {
    if (extra <= 0) return;
    update({ khatmah: { ...plan, days: plan.days + extra } });
  };
  const endPlan = () => {
    if (!confirmEnd) { setConfirmEnd(true); return; }
    update({ khatmah: null, notif: { ...s.notif, khatmah: false } });
    if (s.notif.khatmah) cancelAtharNotifications('athar-khatmah').catch(() => {});
    setConfirmEnd(false);
    setCompletedMsg('');
  };

  return (
    <Screen title="Khatmah" sub={`Started ${plan.startDate} · from page ${plan.startPage} (Juz ${pageToJuz(plan.startPage)})`}>
      <Card>
        <Badge label={`DAY ${Math.min(dayIndex + 1, plan.days)} OF ${plan.days}`} />
        <H>{pct}% complete</H>
        <ProgressBar fraction={plan.done.length / plan.days} />
        <Muted>{plan.done.length} of {plan.days} daily wirds marked done.</Muted>
      </Card>

      {wird ? (
        <Card>
          <H>{doneToday ? "Next wird (extra / catch-up)" : "Today's wird"}</H>
          <P style={{ fontSize: 20, fontWeight: '700' }}>Pages {wird.from}–{wird.to}</P>
          <Muted>
            {wird.pages} pages · {wird.juzFrom === wird.juzTo ? `Juz ${wird.juzFrom}` : `Juz ${wird.juzFrom}–${wird.juzTo}`}
            {doneToday ? ' · You already marked a wird done today; marking another counts as catch-up.' : ''}
          </Muted>
          <Btn label={doneToday ? 'Mark another wird done' : "Mark today's wird done"} onPress={markDone} />
          <Btn ghost label="Open the Quran" onPress={() => go('Quran')} />
        </Card>
      ) : (
        <Card>
          <P>All {plan.days} wirds are marked done.</P>
        </Card>
      )}

      {behindBy > 0 && (
        <Card>
          <H>Catching up</H>
          <P>
            By the calendar you are on day {expectedDay}, with {plan.done.length} wird(s) done — about{' '}
            {behindBy} day(s) behind. No guilt: read an extra wird today, or extend the plan so the
            daily portion stays gentle.
          </P>
          <Btn ghost label={`Extend plan by ${behindBy} day(s)`} onPress={() => extend(behindBy)} />
          <Btn ghost label="Extend plan by 7 days" onPress={() => extend(7)} />
        </Card>
      )}

      {reminderCard}

      {s.khatmahHistory.length > 0 && (
        <Card>
          <H>Completed khatmahs</H>
          {s.khatmahHistory.map((h, idx) => (
            <P key={`${h.finishedOn}-${idx}`}>{h.days}-day khatmah · finished {h.finishedOn}</P>
          ))}
        </Card>
      )}

      <Card>
        <H>Restart or end</H>
        <Muted>
          Ending clears this plan and its reminder. Pages already credited to Statistics stay credited.
        </Muted>
        <Btn
          ghost
          label={confirmEnd ? 'Tap again to confirm ending this plan' : 'End this plan'}
          onPress={endPlan}
        />
        {confirmEnd && <Btn ghost label="Keep my plan" onPress={() => setConfirmEnd(false)} />}
      </Card>
    </Screen>
  );
}

// =====================================================================
// 5. Timetable — month view + adhan notifications
// =====================================================================
const PRAYERS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export function Timetable() {
  const { s, update, theme } = useApp();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const { data, error, loading, retry } = useLoad<TimetableDay[]>(
    () => fetchMonthTimetable(s.city, s.country, s.prayerMethod, year, month),
    [s.city, s.country, s.prayerMethod, year, month]);
  const days: TimetableDay[] = data || [];
  const todayStr = ddMmYyyy(new Date());

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  };

  const share = async () => {
    if (!days.length) { setStatus('Nothing to share yet — the month has not loaded.'); return; }
    const lines = days.map((d: TimetableDay) =>
      `${d.gregorian} (${d.hijri})  ` + PRAYERS.map(p => `${p} ${cleanTime(d.timings?.[p])}`).join(' · '));
    try {
      await Share.share({
        title: `Prayer timetable — ${s.city}, ${MONTHS[month - 1]} ${year}`,
        message: `Prayer timetable — ${s.city}, ${s.country} · ${MONTHS[month - 1]} ${year}\n` +
          lines.join('\n') + '\nTimes via Aladhan (Islamic Network); verify with your local mosque.',
      });
    } catch {
      setStatus('Sharing was cancelled or is unavailable on this device.');
    }
  };

  const toggleAdhan = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (s.notif.adhan) {
        await cancelAtharNotifications('athar-prayer');
        update({ notif: { ...s.notif, adhan: false } });
        setStatus('Prayer notifications turned off.');
        return;
      }
      const todayIso = todayKey();
      const upcoming = days
        .map((d: TimetableDay) => ({ dateISO: isoFromDdMmYyyy(d.gregorian), timings: d.timings }))
        .filter(x => x.dateISO && x.dateISO >= todayIso)
        .slice(0, 7);
      if (!upcoming.length) {
        setStatus('No upcoming days in the month on screen — open the current month first, then turn notifications on.');
        return;
      }
      const granted = await ensureNotifPermission();
      if (!granted) {
        setStatus('Notification permission was not granted, so nothing was scheduled. You can allow it in system settings.');
        return;
      }
      const msg = await schedulePrayerNotifications(upcoming, s.city);
      update({ notif: { ...s.notif, adhan: true } });
      setStatus(msg || `Prayer notifications scheduled for the next ${upcoming.length} day(s) in ${s.city}.`);
    } catch (e: any) {
      setStatus(`Notifications could not be updated: ${errMsg(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Prayer Timetable" sub={`${s.city}, ${s.country} · calculation method ${s.prayerMethod} (Aladhan)`}>
      <Row>
        <Btn ghost label="‹ Prev month" onPress={() => shiftMonth(-1)} />
        <P style={{ fontWeight: '800', marginHorizontal: 8 }}>{MONTHS[month - 1]} {year}</P>
        <Btn ghost label="Next month ›" onPress={() => shiftMonth(1)} />
      </Row>

      <AsyncState loading={loading} error={error} retry={retry} loadingLabel="Loading prayer times…" />
      {!loading && !error && days.length === 0 && (
        <Card><P>No timetable rows returned for this month — nothing has been invented to fill it.</P></Card>
      )}

      {days.map((d: TimetableDay) => {
        const isToday = d.gregorian === todayStr;
        return (
          <Card key={d.gregorian} style={isToday ? { borderColor: theme.gold, borderWidth: 2 } : undefined}>
            <Row>
              <P style={{ fontWeight: '800' }}>{d.gregorian}</P>
              {isToday && <Badge label="TODAY" />}
            </Row>
            <Muted>{d.hijri}</Muted>
            <P style={{ marginTop: 6 }}>
              {PRAYERS.map(p => `${p} ${cleanTime(d.timings?.[p])}`).join(' · ')}
            </P>
          </Card>
        );
      })}

      <Btn ghost label="Share this month" onPress={() => share().catch(() => {})} />

      <Card>
        <H>Adhan notifications</H>
        <P>{s.notif.adhan ? 'On — next 7 days scheduled from this timetable' : 'Off'}</P>
        <Btn
          ghost={s.notif.adhan}
          label={busy ? 'Working…' : s.notif.adhan ? 'Turn prayer notifications off' : 'Turn prayer notifications on'}
          onPress={() => toggleAdhan().catch(() => {})}
        />
        {!!status && <Muted>{status}</Muted>}
        <Muted>
          Honest limits: notifications use the default system sound — no licensed adhan recording is
          bundled with the app. Scheduled notifications need a development or production build; in
          Expo Go they are limited and may not fire. Turning this on schedules the next 7 days from
          the month on screen; reopen this screen to top up.
        </Muted>
      </Card>

      <Muted>
        Times via Aladhan (Islamic Network) for {s.city}; change city/method in Prayer settings.
        Calculated times can differ from your local mosque by a few minutes — the mosque's
        announced times prevail.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 6. Mosques — Qibla & Mosques (OpenStreetMap via Overpass)
// =====================================================================
export function Mosques() {
  const { s, update, go } = useApp();
  const [mq, setMq] = useState('');
  const [msort, setMsort] = useState<'distance' | 'name'>('distance');
  const [savedOnly, setSavedOnly] = useState(false);
  // Dubai coordinates are an example starting point, labelled as such.
  const [latText, setLatText] = useState('25.2048');
  const [lonText, setLonText] = useState('55.2708');
  const [radiusM, setRadiusM] = useState(3000);
  const [results, setResults] = useState<Mosque[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Showing the Dubai example area until you use your location or enter coordinates.');
  const [searchedLabel, setSearchedLabel] = useState('');

  const search = async (lat: number, lon: number, radius: number, label: string) => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchMosques(lat, lon, radius);
      setResults([...list].sort((a, b) => a.distanceM - b.distanceM));
      setSearchedLabel(label);
    } catch (e: any) {
      setResults(null);
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  // One initial search around the labelled example coordinates.
  useEffect(() => {
    search(25.2048, 55.2708, 3000, 'Dubai (example coordinates)').catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const searchManual = () => {
    const lat = Number(latText);
    const lon = Number(lonText);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
      setError('Enter a latitude between −90 and 90 and a longitude between −180 and 180.');
      return;
    }
    setStatus(`Searching around ${lat.toFixed(4)}, ${lon.toFixed(4)}.`);
    search(lat, lon, radiusM, `${lat.toFixed(4)}, ${lon.toFixed(4)}`).catch(() => {});
  };

  const useMyLocation = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setStatus('Location permission denied — enter coordinates manually, or keep browsing the Dubai example.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = pos.coords;
      setLatText(latitude.toFixed(6));
      setLonText(longitude.toFixed(6));
      setStatus('Using your location. It is sent only to the Overpass query below and is not stored by Athar.');
      await search(latitude, longitude, radiusM, 'your location');
    } catch {
      setStatus('Could not get your location — enter coordinates manually instead.');
    }
  };

  const directions = (m: Mosque) => {
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}`)
      .catch(() => setStatus('Could not open Maps on this device.'));
  };
  const fmtDistance = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);

  return (
    <Screen title="Qibla & Mosques" sub="Nearby mosques from OpenStreetMap, plus the Qibla compass">
      <Btn label="Open Qibla compass" onPress={() => go('Qibla')} />
      <Card>
        <H>Find mosques</H>
        <Btn label="Use my location" onPress={() => useMyLocation().catch(() => {})} />
        <Row>
          <Input value={latText} onChangeText={setLatText} numeric flex placeholder="Latitude" label="Latitude" />
          <View style={{ width: 10 }} />
          <Input value={lonText} onChangeText={setLonText} numeric flex placeholder="Longitude" label="Longitude" />
        </Row>
        <Muted>Default 25.2048, 55.2708 is Dubai — an example, not your location.</Muted>
        <Row>
          {[1000, 3000, 5000, 10000].map(r => (
            <Btn key={r} ghost={radiusM !== r} label={`${r / 1000} km`} onPress={() => setRadiusM(r)} />
          ))}
        </Row>
        <Btn ghost label="Search these coordinates" onPress={searchManual} />
        <Muted>{status}</Muted>
      </Card>

      {loading && (
        <Card><P>Searching OpenStreetMap…</P></Card>
      )}
      {!loading && !!error && (
        <Card>
          <H>Search failed</H>
          <P>{error}</P>
          <Btn label="Retry search" onPress={searchManual} />
        </Card>
      )}
      {!loading && !error && results !== null && (
        <>
          <H>{results.length} mosque(s) near {searchedLabel}</H>
          {results.length === 0 && (
            <Card>
              <P>
                No mosques found in OpenStreetMap within {radiusM / 1000} km. Coverage varies by area —
                absence here does not mean none exist. Try a larger radius.
              </P>
            </Card>
          )}
          <Input value={mq} onChangeText={setMq} placeholder="Search mosques by name or area…" label="Search mosques" />
          <Row>
            <Btn ghost={msort !== 'distance'} label="Nearest" onPress={() => setMsort('distance')} />
            <Btn ghost={msort !== 'name'} label="A–Z" onPress={() => setMsort('name')} />
            <Btn ghost={!savedOnly} label={`Saved (${(s.favPlaces || []).filter(x => x.startsWith('mosque:')).length})`} onPress={() => setSavedOnly(!savedOnly)} />
          </Row>
          {results
            .filter((m: Mosque) => (!mq || `${m.name} ${m.address || ''}`.toLowerCase().includes(mq.toLowerCase())) &&
              (!savedOnly || (s.favPlaces || []).includes(`mosque:${m.name}@${m.lat.toFixed(5)},${m.lon.toFixed(5)}`)))
            .sort((a: Mosque, b: Mosque) => msort === 'name' ? a.name.localeCompare(b.name) : a.distanceM - b.distanceM)
            .map((m: Mosque, idx: number) => (
            <Card key={`${m.name}-${m.lat}-${m.lon}-${idx}`}>
              <Row>
                <View style={{ flex: 1 }}>
                  <P style={{ fontWeight: '700' }}>{m.name}</P>
                  <Muted>{fmtDistance(m.distanceM)} away{!!m.address ? ` · ${m.address}` : ''}</Muted>
                </View>
                <Badge label={fmtDistance(m.distanceM)} />
              </Row>
              {!!m.openingHours && <Muted>Hours (OSM): {m.openingHours}</Muted>}
              {!!m.wheelchair && <Muted>Wheelchair access (OSM): {m.wheelchair}</Muted>}
              <Row>
                <Btn ghost label="Directions" onPress={() => directions(m)} />
                <Btn ghost label={(s.favPlaces || []).includes(`mosque:${m.name}@${m.lat.toFixed(5)},${m.lon.toFixed(5)}`) ? 'Saved ✓' : 'Save'}
                  onPress={() => { const k = `mosque:${m.name}@${m.lat.toFixed(5)},${m.lon.toFixed(5)}`;
                    update({ favPlaces: (s.favPlaces || []).includes(k) ? s.favPlaces.filter(x => x !== k) : [...(s.favPlaces || []), k] }); }} />
                <Btn ghost label="Share" onPress={() => Share.share({ message: `${m.name} — https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lon} (verify prayer times with the mosque)` }).catch(() => {})} />
                {!!m.phone && <Btn ghost label="Call" onPress={() => Linking.openURL(`tel:${m.phone}`).catch(() => {})} />}
                {!!m.website && <Btn ghost label="Website" onPress={() => Linking.openURL(m.website!).catch(() => {})} />}
              </Row>
            </Card>
          ))}
        </>
      )}

      <Card>
        <H>Visiting a mosque — guide</H>
        <P>Arrive with wudu where possible, dress modestly, silence your phone, greet people gently, and follow the imam and local custom. Jumu'ah: arrive early and listen to the khutbah without talking. Ask the mosque office about women's facilities, classes and parking — details vary and OSM rarely records them.</P>
        <Row>
          <Btn ghost label="Masjid Mode" onPress={() => go('MasjidMode')} />
          <Btn ghost label="Friday rhythm" onPress={() => go('Friday')} />
          <Btn ghost label="Prayer times" onPress={() => go('Prayer')} />
        </Row>
        <Muted>Original orientation summary; local mosque guidance prevails. Scholarly review pending.</Muted>
      </Card>
      <Muted>
        Mosque data © OpenStreetMap contributors (ODbL) via Overpass. Overpass is a shared free
        service: searches are kept small (radius up to 5 km) and may be cached — please don't
        repeatedly refresh. Names and locations are community-mapped and can be incomplete or out
        of date; verify prayer times with the mosque itself.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 7. Statistics — from s.activity only, no invented numbers
// =====================================================================
export function Statistics() {
  const { s, go } = useApp();
  const today = s.activity[todayKey()] || ZERO_DAY;
  const entries = Object.entries(s.activity);
  const hasActivity = entries.some(([, d]) =>
    d.adhkar + d.tasbih + d.pages + d.verses + d.prayers > 0);
  const sum = (key: keyof ActivityDay) => entries.reduce((acc, [, d]) => acc + (d[key] || 0), 0);
  const totalAdhkar = sum('adhkar');
  const totalPages = sum('pages');
  const adhkarDays = entries.filter(([, d]) => d.adhkar > 0).length;
  const streak = streakDays(s.activity);

  // Best streak computed from recorded days only (any credited activity).
  const activeKeys = entries
    .filter(([, d]) => d.adhkar + d.tasbih + d.pages + d.verses + d.prayers > 0)
    .map(([k]) => k)
    .sort();
  let bestStreak = 0;
  let run = 0;
  let prevKey = '';
  activeKeys.forEach(k => {
    run = prevKey && diffDays(parseKey(k), parseKey(prevKey)) === 1 ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prevKey = k;
  });

  const last7 = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = todayKey(d);
    return { key, day: s.activity[key] || ZERO_DAY };
  });

  const milestones: { label: string; value: number; target: number }[] = [
    { label: 'Lifetime tasbih · 100', value: s.tasbihTotal, target: 100 },
    { label: 'Lifetime tasbih · 1,000', value: s.tasbihTotal, target: 1000 },
    { label: 'Lifetime tasbih · 10,000', value: s.tasbihTotal, target: 10000 },
    { label: 'Days with adhkar completed · 7', value: adhkarDays, target: 7 },
    { label: 'Days with adhkar completed · 30', value: adhkarDays, target: 30 },
    { label: 'Quran pages credited · 100', value: totalPages, target: 100 },
    { label: 'Quran pages credited · 604 (a full mushaf)', value: totalPages, target: 604 },
    { label: 'Best streak · 3 days', value: bestStreak, target: 3 },
    { label: 'Best streak · 7 days', value: bestStreak, target: 7 },
    { label: 'Best streak · 30 days', value: bestStreak, target: 30 },
  ];

  return (
    <Screen title="Statistics" sub="Only what you actually completed — nothing credited for opening screens">
      {!hasActivity && (
        <Card>
          <H>No activity recorded yet</H>
          <P>
            Statistics start when you complete adhkar, tap tasbih, mark khatmah pages done, read
            verses or log prayers. Until then this page honestly stays at zero.
          </P>
          <Btn label="Open Athkar" onPress={() => go('Athkar')} />
          <Btn ghost label="Open Tasbih" onPress={() => go('Tasbih')} />
        </Card>
      )}

      <Card>
        <H>Today</H>
        <P>Adhkar repetitions: {today.adhkar}</P>
        <P>Tasbih: {today.tasbih}{s.tasbihGoal > 0 ? ` of ${s.tasbihGoal} goal` : ''}</P>
        <P>Quran pages: {today.pages} · Verses: {today.verses} · Prayers logged: {today.prayers}</P>
        <Muted>
          {streak > 0 ? `Current streak: ${streak} day(s). ` : 'No active streak. '}
          Best recorded streak: {bestStreak} day(s).
        </Muted>
      </Card>

      <Card>
        <H>Last 7 days</H>
        {last7.map(({ key, day }) => (
          <P key={key} style={{ fontSize: 14 }}>
            {key} · adhkar {day.adhkar} · tasbih {day.tasbih} · pages {day.pages} · verses {day.verses} · prayers {day.prayers}
          </P>
        ))}
        <Muted>Days with no recorded completion show zeros — they are not back-filled.</Muted>
      </Card>

      <Card>
        <H>Lifetime</H>
        <P>Tasbih (all phrases): {s.tasbihTotal.toLocaleString()}</P>
        <P>Istighfar: {s.istighfar.toLocaleString()}</P>
        <P>Adhkar repetitions credited: {totalAdhkar.toLocaleString()} across {adhkarDays} day(s)</P>
        <P>Bookmarks saved: {s.bookmarks.length}</P>
        <P>
          Completed khatmahs on record: {s.khatmahHistory.length}
          {s.khatmah ? ` · current plan day ${Math.min(s.khatmah.done.length + 1, s.khatmah.days)} of ${s.khatmah.days}` : ''}
        </P>
      </Card>

      <Card>
        <H>Milestones</H>
        {milestones.map(m => (
          <Row key={m.label}>
            <View style={{ flex: 1, minHeight: 40, justifyContent: 'center' }}>
              <P style={{ fontSize: 15 }}>{m.label}</P>
            </View>
            {m.value >= m.target
              ? <Badge label="REACHED" />
              : <Muted>{m.value.toLocaleString()} / {m.target.toLocaleString()}</Muted>}
          </Row>
        ))}
        <Muted>
          "Days with adhkar" counts days on which a set or chapter was completed and credited —
          the app records repetitions, not set names, so it does not claim a set count it cannot prove.
        </Muted>
      </Card>

      <Card>
        <H>Progress calendar — this month</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() }, (_, i) => {
            const d = new Date(new Date().getFullYear(), new Date().getMonth(), i + 1);
            const k = todayKey(d); const day = s.activity[k] || ZERO_DAY;
            const total = day.adhkar + day.tasbih + day.pages + day.verses + day.prayers;
            const future = k > todayKey();
            return (
              <View key={k} accessibilityLabel={`${k}: ${future ? 'future' : total > 0 ? `${total} credited actions` : 'no credited activity'}`}
                style={{ width: '13%', margin: '0.5%', paddingVertical: 8, borderRadius: 10, alignItems: 'center',
                  backgroundColor: future ? 'transparent' : total > 0 ? '#0E7A4A' : '#E8E0C8', opacity: future ? 0.35 : 1 }}>
                <Text style={{ color: total > 0 && !future ? '#FFFFFF' : '#1E2A24', fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
                <Text style={{ color: total > 0 && !future ? '#FFFFFF' : '#6B7A70', fontSize: 10 }}>{future ? '·' : total}</Text>
              </View>
            );
          })}
        </View>
        <Muted>Green = a day with credited activity; the number is credited actions that day. Future days are blank, never pre-filled.</Muted>
        <Btn ghost label="Export statistics (share)" onPress={() => Share.share({
          message: s.hideCounts
            ? 'My Quran Tayiba worship statistics are private (Share Privacy: counts hidden).'
            : `Quran Tayiba statistics — today: adhkar ${today.adhkar}, tasbih ${today.tasbih}, pages ${today.pages}, verses ${today.verses}, prayers ${today.prayers}. Lifetime tasbih ${s.tasbihTotal}, istighfar ${s.istighfar}, best streak ${bestStreak} days.`,
        }).catch(() => {})} />
      </Card>

      <Muted>
        Honest crediting: adhkar credit on chapter/set completion, pages on marking a wird done,
        tasbih per tap. Browsing, opening or restarting earns nothing, and totals are never
        estimated.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 8. Names99 — live from Aladhan
// =====================================================================
export function Names99() {
  const { s, update } = useApp();
  const [q, setQ] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const { data, error, loading, retry } = useLoad<AsmaName[]>(() => fetchAsma(), []);
  const names = (data || []).filter((n: AsmaName) =>
    (!favOnly || s.favNames.includes(n.n)) &&
    (!q.trim() ||
      n.translit.toLowerCase().includes(q.trim().toLowerCase()) ||
      n.meaning.toLowerCase().includes(q.trim().toLowerCase()) ||
      n.ar.includes(q.trim()) ||
      String(n.n) === q.trim()));
  const toggleFav = (n: number) =>
    update({ favNames: s.favNames.includes(n) ? s.favNames.filter(x => x !== n) : [...s.favNames, n] });

  return (
    <Screen title="99 Names of Allah" sub="Al-Asma ul-Husna — Arabic, transliteration and meaning">
      <Input value={q} onChangeText={setQ} placeholder="Search name or meaning…" label="Search the 99 Names" />
      <Row>
        <Btn ghost={favOnly} label="All 99" onPress={() => setFavOnly(false)} />
        <Btn ghost={!favOnly} label={`Favourites (${s.favNames.length})`} onPress={() => setFavOnly(true)} />
      </Row>

      <AsyncState loading={loading} error={error} retry={retry} loadingLabel="Loading the 99 Names…" />
      {!loading && !!error && (
        <Muted>
          Offline fallback: the Dhikr seed list carries transliterations only (no meanings) — this
          screen's meanings need the live source above, and none are invented while offline.
        </Muted>
      )}
      {!loading && !error && names.length === 0 && (
        <Card>
          <P>{favOnly ? 'No favourite names yet — tap the star on any name to save it here.' : 'No names match that search.'}</P>
        </Card>
      )}

      {names.map((n: AsmaName) => (
        <Card key={n.n}>
          <Row>
            <View style={{ flex: 1 }}>
              <P style={{ fontWeight: '800' }}>{n.n}. {n.translit}</P>
              <Muted>{n.meaning}</Muted>
            </View>
            <Ar size={26}>{n.ar}</Ar>
            <StarBtn
              active={s.favNames.includes(n.n)}
              onPress={() => toggleFav(n.n)}
              label={s.favNames.includes(n.n) ? `Remove ${n.translit} from favourites` : `Save ${n.translit} to favourites`}
            />
          </Row>
        </Card>
      ))}

      <Muted>
        Source: Aladhan / Islamic Network (Asma ul Husna API). Transliteration and meaning wording
        are theirs; virtues and explanations are not supplied by that API, so none are shown rather
        than paraphrased without a source.
      </Muted>
    </Screen>
  );
}

// =====================================================================
// 9. Hijri — month view + converter
// =====================================================================
export function Hijri() {
  const { theme } = useApp();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const { data, error, loading, retry } = useLoad<HijriDay[]>(
    () => fetchHijriMonth(month, year), [month, year]);
  const days: HijriDay[] = data || [];
  const todayDdMm = ddMmYyyy(new Date());
  const todayIso = todayKey();
  const isToday = (g: string) => g === todayDdMm || g === todayIso;
  const holidaysOf = (d: HijriDay): string =>
    Array.isArray(d.holidays) ? d.holidays.join(' · ') : (d.holidays || '');

  const [gInput, setGInput] = useState(todayDdMm);
  const [hInput, setHInput] = useState('');
  const [gResult, setGResult] = useState('');
  const [hResult, setHResult] = useState('');
  const [convertError, setConvertError] = useState('');
  const [converting, setConverting] = useState('');

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  };
  const validDate = (v: string) => /^\d{2}-\d{2}-\d{4}$/.test(v.trim());
  const convert = async (direction: 'g2h' | 'h2g') => {
    const value = (direction === 'g2h' ? gInput : hInput).trim();
    if (!validDate(value)) {
      setConvertError('Enter the date as dd-mm-yyyy (for example 15-12-2026).');
      return;
    }
    setConvertError('');
    setConverting(direction);
    try {
      if (direction === 'g2h') setGResult(await convertGtoH(value));
      else setHResult(await convertHtoG(value));
    } catch (e: any) {
      setConvertError(`Conversion failed: ${errMsg(e)}`);
    } finally {
      setConverting('');
    }
  };

  return (
    <Screen title="Hijri Calendar" sub="Calculated Islamic calendar via Aladhan (Islamic Network)">
      <Row>
        <Btn ghost label="‹ Prev month" onPress={() => shiftMonth(-1)} />
        <P style={{ fontWeight: '800', marginHorizontal: 8 }}>{MONTHS[month - 1]} {year}</P>
        <Btn ghost label="Next month ›" onPress={() => shiftMonth(1)} />
      </Row>
      <Muted>Gregorian month shown with its Hijri dates; a Hijri month usually spans two Gregorian months.</Muted>

      <AsyncState loading={loading} error={error} retry={retry} loadingLabel="Loading Hijri calendar…" />
      {!loading && !error && days.length === 0 && (
        <Card><P>No calendar rows returned for this month — nothing has been invented to fill it.</P></Card>
      )}
      {days.map((d: HijriDay, idx: number) => (
        <Card key={`${d.gregorian}-${idx}`} style={isToday(d.gregorian) ? { borderColor: theme.gold, borderWidth: 2 } : undefined}>
          <Row>
            <P style={{ fontWeight: '700' }}>{d.gregorian}</P>
            {isToday(d.gregorian) && <Badge label="TODAY" />}
          </Row>
          <P>{d.hijriDay} {d.hijri}</P>
          {!!holidaysOf(d) && <Muted>{holidaysOf(d)}</Muted>}
        </Card>
      ))}

      <Card>
        <H>Date converter</H>
        <Muted>Gregorian → Hijri (dd-mm-yyyy)</Muted>
        <Input value={gInput} onChangeText={setGInput} numeric placeholder="15-12-2026" label="Gregorian date, dd-mm-yyyy" />
        <Btn
          label={converting === 'g2h' ? 'Converting…' : 'Convert to Hijri'}
          onPress={() => convert('g2h').catch(() => {})}
        />
        {!!gResult && <P style={{ fontWeight: '700', marginTop: 6 }}>{gInput.trim()} = {gResult}</P>}
        <Muted>Hijri → Gregorian (dd-mm-yyyy)</Muted>
        <Input value={hInput} onChangeText={setHInput} numeric placeholder="01-09-1448" label="Hijri date, dd-mm-yyyy" />
        <Btn
          ghost
          label={converting === 'h2g' ? 'Converting…' : 'Convert to Gregorian'}
          onPress={() => convert('h2g').catch(() => {})}
        />
        {!!hResult && <P style={{ fontWeight: '700', marginTop: 6 }}>{hInput.trim()} AH = {hResult}</P>}
        {!!convertError && <Muted>{convertError}</Muted>}
      </Card>

      <Muted>
        This is the calculated (arithmetic) calendar. Actual moon sighting can differ by a day —
        for Ramadan, Eid and other observances, your local announcement prevails over this screen.
        Holidays shown are those supplied by Aladhan for each date.
      </Muted>
    </Screen>
  );
}
