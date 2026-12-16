import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Share, TextInput } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';
import { playAudioUri, SoundHandle } from '../services/audio';
import { surahAudioUrl } from '../services/catalog';
import {
  QUL_SEED, QUL_COUNTS, QUL_CATALOGUE_CREDIT, QulEntry, QulKind, Match,
  cachedCatalogue, refreshCatalogue, matchEntry, downloadPack, removePack, ledgerLine,
} from '../services/qulCatalogue';

// QUL catalogue downloads — Amer's design: Arabic Mushafs bundled by
// default; translation/tafsir/recitation packs are NOT included until the
// user taps Add -> Download. QUL file downloads are sign-in gated (no
// bypass): packs fetch the same title from a credited public API when a
// live title match is verified, stored on-device only. Unmatched titles
// stay honest Add doors to their QUL page. Per-title licence ledger below.
const TABS: { kind: QulKind; label: string }[] = [
  { kind: 'translation', label: 'Translations' },
  { kind: 'tafsir', label: 'Tafsir' },
  { kind: 'audio', label: 'Recitations' },
];

export function QulCatalogue() {
  const { s, update, theme, go } = useApp();
  const [entries, setEntries] = useState<QulEntry[]>(QUL_SEED);
  const [source, setSource] = useState('Seed snapshot: first public QUL page per category, 2026-12-16');
  const [kind, setKind] = useState<QulKind>('translation');
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('All');
  const [limit, setLimit] = useState(30);
  const [addOpen, setAddOpen] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, Match | null | 'checking'>>({});
  const [progress, setProgress] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [ledgerOpen, setLedgerOpen] = useState<string | null>(null);
  const abortRef = useRef<Record<string, AbortController>>({});
  const soundRef = useRef<SoundHandle | null>(null);
  const [playing, setPlaying] = useState('');
  useEffect(() => () => { soundRef.current?.unload().catch(() => {}); }, []);

  const packs = s.qulPacks || {};
  const storageMB = Object.values(packs).reduce((a, p) => a + (p.sizeMB || 0), 0);

  useEffect(() => {
    cachedCatalogue().then(c => {
      if (c) { setEntries(c); setSource('QUL public catalogue (cached refresh, ≤6 days)'); }
    }).catch(() => {});
  }, []);

  const refresh = async () => {
    setError(''); setProgress(p => ({ ...p, __refresh: 'Reading QUL public pages…' }));
    try {
      const merged = await refreshCatalogue(msg => setProgress(p => ({ ...p, __refresh: msg })));
      setEntries(merged);
      setSource(`QUL public catalogue refreshed ${new Date().toLocaleDateString()} (${merged.length} titles read)`);
    } catch (e: any) {
      setError(`${e?.message || 'Refresh failed.'} Showing the seed snapshot instead — counts below are QUL's published totals.`);
    } finally {
      setProgress(p => { const n = { ...p }; delete n.__refresh; return n; });
    }
  };

  const inKind = entries.filter(e => e.kind === kind);
  const langs = useMemo(
    () => ['All', ...Array.from(new Set(inKind.map(e => e.language).filter(Boolean))).sort()],
    [entries, kind],
  );
  const shown = inKind
    .filter(e => (lang === 'All' || e.language === lang) &&
      (!q || `${e.title} ${e.language}`.toLowerCase().includes(q.toLowerCase())))
    .slice(0, limit);

  const openAdd = async (e: QulEntry) => {
    setAddOpen(e.slug);
    if (matches[e.slug] === undefined) {
      setMatches(m => ({ ...m, [e.slug]: 'checking' }));
      const match = await matchEntry(e).catch(() => null);
      setMatches(m => ({ ...m, [e.slug]: match }));
    }
  };

  const download = async (e: QulEntry) => {
    const match = matches[e.slug];
    if (!match || match === 'checking' || !match.downloadable) return;
    setError('');
    const ctl = new AbortController();
    abortRef.current[e.slug] = ctl;
    setProgress(p => ({ ...p, [e.slug]: 'Starting…' }));
    try {
      const { meta } = await downloadPack(e, match, ctl.signal, (pct, mb) =>
        setProgress(p => ({ ...p, [e.slug]: pct !== null ? `Downloading… ${pct}% (${mb.toFixed(1)} MB)` : `Downloading… ${mb.toFixed(1)} MB` })));
      update({ qulPacks: { ...packs, [e.slug]: meta } });
      setAddOpen(null);
    } catch (err: any) {
      if (err?.message !== 'cancelled') setError(`${e.title}: ${err?.message || 'download failed'}`);
    } finally {
      setProgress(p => { const n = { ...p }; delete n[e.slug]; return n; });
      delete abortRef.current[e.slug];
    }
  };

  const remove = async (e: QulEntry) => {
    await removePack(e.slug, packs[e.slug]);
    const next = { ...packs }; delete next[e.slug];
    update({
      qulPacks: next,
      ...(s.qulTranslation === e.slug ? { qulTranslation: '' } : {}),
      ...(s.qulTafsir === e.slug ? { qulTafsir: '' } : {}),
      ...(s.qulRecitation === e.slug ? { qulRecitation: '' } : {}),
    });
  };

  const usePack = (e: QulEntry) => {
    const meta = packs[e.slug];
    if (!meta) return;
    if (e.kind === 'translation') {
      update({ qulTranslation: e.slug, ...(meta.source === 'AlQuran Cloud' ? { translationEdition: meta.edition, translationName: e.title } : {}) });
      go('Reader', { surah: s.lastReadSurah || 1 });
    } else if (e.kind === 'tafsir') {
      update({ qulTafsir: e.slug, ...(meta.source === 'AlQuran Cloud' ? { tafsirSource: `alquran:${meta.edition}`, tafsirName: e.title } : {}) });
      go('AyahDetail', { surah: s.lastReadSurah || 1, ayah: s.lastReadAyah || 1 });
    } else {
      update({ qulRecitation: e.slug, reciterEdition: meta.edition, reciterName: e.title });
      go('Audio');
    }
  };

  const playSample = async (e: QulEntry) => {
    const meta = packs[e.slug];
    if (!meta) return;
    try {
      await soundRef.current?.unload().catch(() => {});
      soundRef.current = await playAudioUri(surahAudioUrl(meta.edition, 1), () => setPlaying(''));
      setPlaying(e.slug);
    } catch { setError(`${e.title}: could not stream Al-Faatiha from the matched edition.`); }
  };

  const shareLedger = () => {
    const lines = entries.map(e => { const m = matches[e.slug]; return ledgerLine(e, m === 'checking' ? null : m, !!packs[e.slug]); });
    Share.share({ message: `Quran Tayiba — QUL catalogue licence ledger (${entries.length} titles listed)\n${QUL_CATALOGUE_CREDIT}\n\n${lines.join('\n')}` }).catch(() => {});
  };

  return (
    <Screen title="QUL Catalogue" sub="214 translations · 114 tafsir · 133 recitations (QUL) · Add → Download packs">
      <Card>
        <H>Download-on-request, as designed</H>
        <P>Arabic Mushafs are bundled by default. Nothing below is included until you tap ＋ Add, then Download. Downloaded packs live on this device only and work offline in the reader, Ayah details and Audio.</P>
        <Muted>{QUL_CATALOGUE_CREDIT}</Muted>
        <Muted>{source}. QUL published totals: {QUL_COUNTS.translation} translations · {QUL_COUNTS.tafsir} tafsir · {QUL_COUNTS.audio} recitations. Listed here now: {entries.filter(e => e.kind === 'translation').length} / {entries.filter(e => e.kind === 'tafsir').length} / {entries.filter(e => e.kind === 'audio').length}.</Muted>
        <Row>
          <Btn ghost label={progress.__refresh || 'Refresh from QUL'} onPress={refresh} />
          <Btn ghost label="Share licence ledger" onPress={shareLedger} />
          <Btn ghost label="Mushaf Library" onPress={() => go('MushafLibrary')} />
        </Row>
      </Card>
      <Card>
        <H>Downloaded packs</H>
        <P>{Object.keys(packs).length} pack(s) · {storageMB.toFixed(2)} MB used{Platform.OS === 'web' ? ' (web: browser storage; large tafsir packs may exceed it — native app recommended)' : ' in app documents'}</P>
        {Object.entries(packs).map(([slug, p]) => (
          <Muted key={slug}>{p.title} — {p.kind} · {p.sizeMB.toFixed(2)} MB · {p.ayat ? `${p.ayat.toLocaleString()} ayat offline` : 'recitation manifest'} · via {p.source}</Muted>
        ))}
        {!Object.keys(packs).length && <Muted>No packs yet. Add a translation below to read it offline.</Muted>}
      </Card>
      {!!error && <Card><P>{error}</P></Card>}
      <Row>{TABS.map(t => <Btn key={t.kind} ghost={kind !== t.kind} label={`${t.label} (${QUL_COUNTS[t.kind]})`} onPress={() => { setKind(t.kind); setLang('All'); setLimit(30); }} />)}</Row>
      <TextInput value={q} onChangeText={setQ} placeholder="Search QUL titles or languages…" accessibilityLabel="Search QUL catalogue"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 14, padding: 14, color: theme.text, minHeight: 52 }} />
      <Row>{langs.slice(0, 16).map(l => <Btn key={l} ghost={lang !== l} label={l} onPress={() => setLang(l)} />)}</Row>
      <Muted>{shown.length} shown of {inKind.length} listed{inKind.length < QUL_COUNTS[kind] ? ` (QUL total ${QUL_COUNTS[kind]} — Refresh reads the full public list)` : ''}.</Muted>

      {shown.map(e => {
        const pack = packs[e.slug];
        const match = matches[e.slug];
        const pct = progress[e.slug];
        const selected = (e.kind === 'translation' && s.qulTranslation === e.slug) ||
          (e.kind === 'tafsir' && s.qulTafsir === e.slug) ||
          (e.kind === 'audio' && s.qulRecitation === e.slug);
        return (
          <Card key={`${e.kind}:${e.slug}`}>
            <Row>
              <Badge label={pack ? 'DOWNLOADED' : 'ADD'} />
              <Badge label={e.kind.toUpperCase()} />
              {!!selected && <Badge label="IN USE" />}
            </Row>
            <H>{e.title}</H>
            <Muted>{[e.language, e.granularity, e.formats].filter(Boolean).join(' · ')} · QUL{e.seed ? ' · seed snapshot' : ''}</Muted>
            <Muted>Licence: {e.licenceStatus}. Rights: {e.rightsHolder}.</Muted>
            {pct ? (
              <>
                <P>{pct}</P>
                <Btn ghost label="Cancel download" onPress={() => abortRef.current[e.slug]?.abort()} />
              </>
            ) : pack ? (
              <>
                <Muted>{pack.sizeMB.toFixed(2)} MB on this device · via {pack.source} ({pack.edition}){pack.ayat ? ` · ${pack.ayat.toLocaleString()} ayat offline` : ' · manifest; audio streams/downloads per surah'}.</Muted>
                <Row>
                  <Btn label={e.kind === 'audio' ? 'Use reciter' : e.kind === 'tafsir' ? 'Use tafsir' : 'Read with this'} onPress={() => usePack(e)} />
                  {e.kind === 'audio' && <Btn ghost label={playing === e.slug ? 'Playing Al-Faatiha…' : 'Play Al-Faatiha'} onPress={() => playSample(e)} />}
                  <Btn ghost label="Remove pack" onPress={() => remove(e)} />
                </Row>
              </>
            ) : addOpen === e.slug ? (
              <>
                {match === 'checking' || match === undefined ? <P>Checking credited public sources for this exact title…</P>
                  : match?.downloadable ? (
                    <>
                      <P>Add “{e.title}”? The QUL file needs a QUL account, so the pack downloads the same title from {match.source} ({match.label}) to this device only, for offline use. It is not bundled or redistributed.</P>
                      <Muted>{match.note}</Muted>
                      <Row>
                        <Btn label="Download pack" onPress={() => download(e)} />
                        <Btn ghost label="Not now" onPress={() => setAddOpen(null)} />
                      </Row>
                    </>
                  ) : (
                    <>
                      <P>{match ? match.note : 'No verified same-title pack source yet. The QUL file itself is sign-in gated, and per-title licence is not yet confirmed — so this title cannot be downloaded in-app yet, honestly.'}</P>
                      <Row>
                        <Btn ghost label="Open on QUL" onPress={() => Linking.openURL(e.qulUrl).catch(() => {})} />
                        {!!match && e.kind === 'tafsir' && (
                          <Btn label="Use streamed tafsir" onPress={() => { update({ tafsirSource: match.edition, tafsirName: e.title }); go('AyahDetail', { surah: s.lastReadSurah || 1, ayah: s.lastReadAyah || 1 }); }} />
                        )}
                        <Btn ghost label="Not now" onPress={() => setAddOpen(null)} />
                      </Row>
                    </>
                  )}
              </>
            ) : (
              <Row>
                <Btn label="＋ Add" onPress={() => openAdd(e)} />
                <Btn ghost label="Licence ledger" onPress={() => setLedgerOpen(ledgerOpen === e.slug ? null : e.slug)} />
                <Btn ghost label="QUL page" onPress={() => Linking.openURL(e.qulUrl).catch(() => {})} />
              </Row>
            )}
            {ledgerOpen === e.slug && <Muted>{ledgerLine(e, match === 'checking' ? null : match, !!pack)}</Muted>}
          </Card>
        );
      })}
      {shown.length >= limit && <Btn ghost label={`Show more (showing ${limit})`} onPress={() => setLimit(limit + 30)} />}
      {shown.length === 0 && <Muted>No titles match. Try Refresh from QUL, or clear the search.</Muted>}
      <Muted>Store-release note: every title needs its QUL licence tab confirmed (or Amer's qul-bundle/QUL-account files diffed) before commercial release — see QUL-CREDITS.md. Packs are personal, on-device copies from credited APIs.</Muted>
    </Screen>
  );
}
