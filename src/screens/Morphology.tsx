import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Screen, Card, H, P, Muted, Ar, Btn, Row, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';
import { SURAHS } from '../data/surahs';
import {
  MORPH_CREDIT, MORPH_PACK_MB, MorphIndex, MorphMeta, MorphWord,
  morphMeta, loadMorph, downloadMorph, removeMorph, morphForAyah,
  searchLemmas, lemmaOccurrences, rootLemmas, posLabel, Occurrence,
} from '../services/morphology';

// Morphology + linguistics (2026-12-16). QuranMorph (CC BY 4.0) lemma+POS
// pack, download-on-request; computed root matching labelled heuristic;
// i'rab honestly Partial — the dataset has no syntax, and no parsing is
// invented. Grammar lessons are original Athar text, review pending.

const input = (theme: any) => ({
  backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
  borderRadius: 14, padding: 14, color: theme.text, minHeight: 52, flex: 1, margin: 4,
});

export function MorphWordRows({ words, onLemma }: { words: MorphWord[]; onLemma?: (lemma: string) => void }) {
  const { theme } = useApp();
  return (
    <>
      {words.map((w, i) => (
        <Row key={i}>
          <Text style={{ fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 24, lineHeight: 44, color: theme.text, minWidth: 90, textAlign: 'right' }}>
            {w[0] || w[1]}
          </Text>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <P>
              {posLabel(w[2])} <Muted>({w[2]}{w[3] ? ` · ${w[3]}` : ''})</Muted>
            </P>
            {!!w[1] && (
              <TouchableOpacity disabled={!onLemma} onPress={() => onLemma && onLemma(w[1])}
                accessibilityRole={onLemma ? 'button' : undefined} accessibilityLabel={`Lemma ${w[1]}`}>
                <Muted>lemma: {w[1]}{onLemma ? ' — tap for occurrences' : ''}</Muted>
              </TouchableOpacity>
            )}
          </View>
        </Row>
      ))}
    </>
  );
}

/** Ayah-detail card: real per-word morphology when the pack is downloaded. */
export function MorphologyCard({ surah, ayah }: { surah: number; ayah: number }) {
  const { go } = useApp();
  const [words, setWords] = useState<MorphWord[] | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let alive = true;
    loadMorph().then(idx => {
      if (!alive) return;
      setWords(idx ? morphForAyah(idx, surah, ayah) : null);
      setChecked(true);
    }).catch(() => { if (alive) setChecked(true); });
    return () => { alive = false; };
  }, [surah, ayah]);
  if (!checked) return null;
  return (
    <Card>
      <H>Morphology — lemma & part of speech</H>
      {words && words.length ? (
        <>
          <MorphWordRows words={words} onLemma={lemma => go('Morphology', { lemma })} />
          <Muted>{MORPH_CREDIT}</Muted>
        </>
      ) : (
        <>
          <P>Download the QuranMorph pack ({MORPH_PACK_MB} MB, CC BY 4.0) once and every ayah shows each word's lemma and part of speech offline — 77,429 words.</P>
          <Btn label="＋ Add morphology pack" onPress={() => go('Morphology')} />
          <Muted>{MORPH_CREDIT}</Muted>
        </>
      )}
    </Card>
  );
}

// Curated starter roots (original Athar list, merged from Root Galaxy/Lab;
// meanings are study glosses, scholarly review pending).
const ROOTS: [string, string][] = [
  ['رحم', 'mercy'], ['حمد', 'praise'], ['علم', 'know'], ['كتب', 'write / decree'],
  ['قرأ', 'read / recite'], ['هدي', 'guidance'], ['نور', 'light'], ['سلم', 'peace / submission'],
  ['أمن', 'faith / security'], ['تقو', 'God-consciousness'], ['صلو', 'prayer'], ['زكو', 'purification'],
  ['ذكر', 'remembrance'], ['شكر', 'gratitude'], ['صبر', 'patience'], ['غفر', 'forgiveness'],
  ['رزق', 'provision'], ['حيي', 'life'], ['قوم', 'stand / uphold'], ['وحد', 'oneness'],
  ['عبد', 'worship'], ['خلق', 'create'], ['ظلم', 'wrongdoing'], ['عدل', 'justice'],
  ['حق', 'truth / right'], ['ملك', 'dominion'], ['حكم', 'judge / wisdom'], ['توب', 'repentance'],
  ['خوف', 'fear'], ['رجو', 'hope'], ['حبب', 'love'], ['صدق', 'truthfulness'],
  ['وعد', 'promise'], ['عهد', 'covenant'], ['صوم', 'fasting'], ['حجج', 'pilgrimage'],
  ['نصر', 'help'], ['فتح', 'opening / victory'], ['موت', 'death'], ['بعث', 'send / resurrect'],
  ['حسب', 'reckoning'], ['قلب', 'heart / turning'], ['نفس', 'self / soul'], ['روح', 'spirit'],
  ['عقل', 'reason'], ['فكر', 'reflect'], ['نظر', 'look'], ['سمع', 'hear'],
  ['بصر', 'see / insight'], ['قول', 'say'], ['عمل', 'work / deed'], ['خير', 'good'],
];

// Original grammar lessons (Athar text; examples are single words/short
// labels only). Scholarly review pending — labelled in the UI.
const LESSONS: [string, string][] = [
  ['1 · Three word classes', 'Classical grammar divides every word into ism (noun — names a person, thing or idea, and can carry the definite article al- and tanween), fi‘l (verb — tied to a time: past, present or command) and harf (particle — a small word whose meaning completes only with others, like prepositions and conjunctions). The morphology pack tags every Quranic word with its class and finer part of speech.'],
  ['2 · Root and pattern', 'Most Arabic words grow from a root of (usually) three consonants poured into a pattern. The root carries the core idea; the pattern shapes it into a verb, a doer, a place, an instrument and so on. Learning to see the root inside a word turns one memorised word into a family. QuranMorph gives lemmas, not roots — the Root Explorer matches root letters inside lemmas computationally, so treat its lists as study leads, not a scholarly root index.'],
  ['3 · The lemma', 'A lemma is the dictionary headword a word belongs to: every inflected form in the text points back to one lemma. Searching by lemma (above) gathers all forms of the same dictionary word across the Quran, which is how concordances are built.'],
  ['4 · I‘rab — case endings', 'Nouns and present-tense verbs change their final vowel with their job in the sentence: raf‘ (nominative, -u), nasb (accusative, -a) and jarr (genitive, -i, nouns only). The ending is a signal, not decoration: it tells you who did what to whom even when word order moves. Full i‘rab (parsing every word’s role) needs a syntax dataset — QuranMorph does not include it, so Tayiba labels i‘rab Partial and never invents a parse.'],
  ['5 · Nominal sentence', 'A jumlah ismiyyah starts with a noun: the mubtada (subject, in raf‘) and the khabar (what is said about it, also raf‘). There is no word for "is" in the present tense — the two raf‘ nouns side by side make the statement.'],
  ['6 · Verbal sentence', 'A jumlah fi‘liyyah starts with a verb. The doer (fa‘il) follows in raf‘; a direct object (maf‘ul bihi), when present, is in nasb. The verb itself agrees with its doer in gender and, when it comes first, stays singular.'],
  ['7 · Idafa — possession', 'Two nouns joined as "X of Y" form an idafa: the first noun never takes al- or tanween, and the second is always in jarr. The pair behaves as one unit, so case endings for the whole phrase sit on the first noun while the second stays genitive.'],
  ['8 · Verb forms I–X', 'From one root, Arabic builds up to ten verb forms by adding letters: Form II often intensifies or causes, III involves another party, IV causes, V/VI are reflexive or mutual, VII/VIII middle voice, X asks or seeks. The POS tag tells you tense and voice; recognising the form tells you how the root’s meaning has been bent.'],
  ['9 · Particles that govern', 'Small words steer big grammar: prepositions put the next noun in jarr; inna and its sisters put their subject in nasb; kana and its sisters put their predicate in nasb; lam + present verb negates the past and cuts the ending (jazm). The pack tags these as PREP, PART and their compounds — tap a lemma to see every place one governs.'],
  ['10 · Pronouns, attached and separate', 'Arabic pronouns often attach to the end of a word: to a noun they mean possession, to a verb the object, to a preposition its complement. QuranMorph tags the whole word, so an attached pronoun rides inside the token — word-by-word meanings in Ayah details help split it back out.'],
];

export function Morphology({ params }: any) {
  const { s, theme, go } = useApp();
  const [meta, setMeta] = useState<MorphMeta | null>(null);
  const [idx, setIdx] = useState<MorphIndex | null>(null);
  const [busy, setBusy] = useState('');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const [surah, setSurah] = useState(String(params?.surah || s.lastReadSurah || 1));
  const [ayah, setAyah] = useState(String(params?.ayah || s.lastReadAyah || 1));
  const [lemmaQ, setLemmaQ] = useState<string>(params?.lemma || '');
  const [lemmaHits, setLemmaHits] = useState<{ lemma: string; count: number }[]>([]);
  const [occ, setOcc] = useState<{ lemma: string; total: number; rows: Occurrence[] } | null>(null);
  const [root, setRoot] = useState('');
  const [rootHits, setRootHits] = useState<{ lemma: string; count: number }[]>([]);
  const [lesson, setLesson] = useState(-1);

  const refresh = async () => {
    setMeta(await morphMeta().catch(() => null));
    setIdx(await loadMorph().catch(() => null));
  };
  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    if (idx && params?.lemma) showOccurrences(params.lemma);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const download = async () => {
    setError(''); setBusy('download');
    const ctl = new AbortController(); abortRef.current = ctl;
    try {
      const m = await downloadMorph(ctl.signal, (pct, mb) =>
        setProgress(pct != null ? `${pct}% · ${mb.toFixed(1)} MB` : `${mb.toFixed(1)} MB…`));
      setMeta(m); setIdx(await loadMorph());
      setProgress('');
    } catch (e: any) {
      setError(e?.message === 'cancelled' ? 'Download cancelled — nothing saved.' : (e?.message || 'Download failed. Check your connection.'));
      setProgress('');
    } finally { setBusy(''); abortRef.current = null; }
  };
  const remove = async () => { await removeMorph(); setMeta(null); setIdx(null); setOcc(null); setLemmaHits([]); setRootHits([]); };

  const showOccurrences = (lemma: string) => {
    if (!idx) return;
    const r = lemmaOccurrences(idx, lemma);
    setOcc({ lemma, total: r.total, rows: r.rows });
  };
  const ayahWords = idx ? morphForAyah(idx, Number(surah) || 1, Number(ayah) || 1) : [];

  return (
    <Screen title="Morphology & Linguistics" sub="Lemma + part of speech for every word · QuranMorph CC BY 4.0 · i‘rab honestly partial">
      <Card>
        <H>QuranMorph pack — download on request</H>
        {meta && idx ? (
          <>
            <P>Downloaded: {idx.rows.toLocaleString()} words · {idx.ayat.toLocaleString()} ayat · {idx.lemmas.toLocaleString()} lemmas · {meta.sizeMB} MB on this device. Works offline.</P>
            <Row><Btn ghost label="Remove pack" onPress={remove} /></Row>
          </>
        ) : (
          <>
            <P>Nothing is bundled. Tap Add → Download to fetch the {MORPH_PACK_MB} MB QuranMorph dataset (lemma + part-of-speech for 77,429 words) to this device only; it is parsed into a compact offline index.</P>
            {busy === 'download' ? (
              <Row>
                <P>{progress || 'Downloading…'}</P>
                <Btn ghost label="Cancel" onPress={() => abortRef.current?.abort()} />
              </Row>
            ) : (
              <Btn label="＋ Add → Download morphology pack" onPress={download} />
            )}
          </>
        )}
        {!!error && <P>{error}</P>}
        <Muted>{MORPH_CREDIT} The authors’ download is form-gated, so the pack fetches their verbatim CC BY distribution from its public mirror (pinned revision); attribution travels with the data.</Muted>
      </Card>

      {idx && (
        <>
          <Card>
            <H>Word analysis — any ayah</H>
            <Row>
              <TextInput value={surah} onChangeText={setSurah} keyboardType="number-pad" accessibilityLabel="Surah number" placeholder="Surah" style={input(theme)} />
              <TextInput value={ayah} onChangeText={setAyah} keyboardType="number-pad" accessibilityLabel="Ayah number" placeholder="Ayah" style={input(theme)} />
            </Row>
            <Muted>{SURAHS[(Number(surah) || 1) - 1]?.name} {surah}:{ayah} · {ayahWords.length} words</Muted>
            {ayahWords.length
              ? <MorphWordRows words={ayahWords} onLemma={showOccurrences} />
              : <P>No morphology rows for that reference — check the surah/ayah numbers.</P>}
            <Btn ghost label="Open ayah details" onPress={() => go('AyahDetail', { surah: Number(surah) || 1, ayah: Number(ayah) || 1 })} />
          </Card>

          <Card>
            <H>Lemma search — every occurrence</H>
            <Row>
              <TextInput value={lemmaQ} onChangeText={setLemmaQ} accessibilityLabel="Lemma search" placeholder="Search a lemma (Arabic)…" style={input(theme)} />
              <Btn label="Search" onPress={() => { setLemmaHits(searchLemmas(idx, lemmaQ)); setOcc(null); }} />
            </Row>
            {lemmaHits.map(h => (
              <TouchableOpacity key={h.lemma} accessibilityRole="button" onPress={() => showOccurrences(h.lemma)}>
                <Row><Ar size={24} style={{ flex: 1 }}>{h.lemma}</Ar><Badge label={`${h.count}×`} /></Row>
              </TouchableOpacity>
            ))}
            {occ && (
              <>
                <H>{occ.lemma} — {occ.total} occurrence{occ.total === 1 ? '' : 's'}{occ.total > occ.rows.length ? ` (showing ${occ.rows.length})` : ''}</H>
                {occ.rows.map((o, i) => (
                  <TouchableOpacity key={i} accessibilityRole="button"
                    onPress={() => go('AyahDetail', { surah: o.surah, ayah: o.ayah })}>
                    <Row>
                      <Badge label={`${SURAHS[o.surah - 1]?.name} ${o.surah}:${o.ayah} · word ${o.word}`} />
                      <Ar size={22} style={{ flex: 1 }}>{o.form || o.lemma}</Ar>
                      <Muted>{posLabel(o.pos)}</Muted>
                    </Row>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </Card>

          <Card>
            <H>Root explorer — computed, labelled</H>
            <P>QuranMorph annotates no roots. Pick a curated root (or type 2–4 letters) and Tayiba matches its consonants inside lemmas on-device. A study lead, not a scholarly root index — review pending.</P>
            <Row>
              <TextInput value={root} onChangeText={setRoot} accessibilityLabel="Root letters" placeholder="Root letters, e.g. علم" style={input(theme)} />
              <Btn label="Match lemmas" onPress={() => setRootHits(rootLemmas(idx, root))} />
            </Row>
            <Row>
              {ROOTS.slice(0, 24).map(([r, m]) => (
                <Btn key={r} ghost label={`${r} · ${m}`} onPress={() => { setRoot(r); setRootHits(rootLemmas(idx, r)); }} />
              ))}
            </Row>
            {rootHits.map(h => (
              <TouchableOpacity key={h.lemma} accessibilityRole="button" onPress={() => showOccurrences(h.lemma)}>
                <Row><Ar size={24} style={{ flex: 1 }}>{h.lemma}</Ar><Badge label={`${h.count}×`} /></Row>
              </TouchableOpacity>
            ))}
            <Row>
              <Btn ghost label="Root Galaxy" onPress={() => go('RootGalaxy')} />
              <Btn ghost label="Root Lab quiz" onPress={() => go('RootLab')} />
            </Row>
          </Card>
        </>
      )}

      <Card>
        <H>I‘rab (syntax parsing) — Partial, named</H>
        <P>QuranMorph is lemma + part-of-speech only; it contains no i‘rab. Tayiba therefore shows word class and lemma for every word and teaches the parsing system below, but does not invent per-word syntactic roles. A licensed syntax corpus (or scholarly-reviewed annotation) is still needed for full i‘rab — see the Decision Brief.</P>
      </Card>

      <Card>
        <H>Grammar lessons — original, review pending</H>
        {LESSONS.map(([title, body], i) => (
          <View key={title}>
            <TouchableOpacity accessibilityRole="button" onPress={() => setLesson(lesson === i ? -1 : i)}>
              <P style={{ fontWeight: '700', paddingVertical: 8 }}>{lesson === i ? '▾' : '▸'} {title}</P>
            </TouchableOpacity>
            {lesson === i && <P>{body}</P>}
          </View>
        ))}
        <Muted>Original Athar lessons; scholarly review pending. Word meanings stay in Ayah details (Quran Foundation); mutashabihat is computed on-device there too.</Muted>
        <Row>
          <Btn ghost label="Books → Linguistics" onPress={() => go('Books')} />
          <Btn ghost label="Search & Topics" onPress={() => go('Search')} />
        </Row>
      </Card>
    </Screen>
  );
}
