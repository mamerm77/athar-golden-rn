import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Share, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Tile, Badge } from '../components/ui';
import { useApp } from '../store/AppContext';

// Phase 4 — Education. All lesson text below is original Athar-authored
// teaching material (same skills as Qaida Noorania, original words/examples;
// no book text or artwork copied). Short Quranic example words are quoted for
// identification. Scholarly/teacher review required before release.

// ---------------------------------------------------------------- Qaida
type Lesson = { id: string; title: string; goal: string; teach: string[]; examples: { ar: string; read: string; note: string }[]; quiz: { q: string; options: string[]; answer: number } };
export const QAIDA: Lesson[] = [
  { id: 'letters', title: '1 · The Arabic letters', goal: 'Recognise all 28 letters by shape and name.',
    teach: ['Arabic is read right to left. Most letters join to the letter after them, so a letter has up to four shapes: alone, at the start, in the middle, and at the end.', 'Six letters never join forwards: ا د ذ ر ز و — the pen lifts after them.'],
    examples: [{ ar: 'ب', read: 'baa', note: 'one dot below' }, { ar: 'ت', read: 'taa', note: 'two dots above' }, { ar: 'ث', read: 'thaa', note: 'three dots above' }, { ar: 'ن', read: 'noon', note: 'one dot above, deep bowl' }],
    quiz: { q: 'Which letter has three dots above?', options: ['ب', 'ت', 'ث'], answer: 2 } },
  { id: 'harakat', title: '2 · Short vowels (harakat)', goal: 'Read fatha, kasra and damma on any letter.',
    teach: ['Fatha ( َ ) is a short “a” above the letter. Kasra ( ِ ) is a short “i” below. Damma ( ُ ) is a short “u” above.', 'Say the letter and its vowel together as one sound: بَ ba, بِ bi, بُ bu.'],
    examples: [{ ar: 'بَ بِ بُ', read: 'ba bi bu', note: 'same letter, three vowels' }, { ar: 'كَتَبَ', read: 'kataba', note: 'he wrote' }, { ar: 'عَلِمَ', read: 'ʿalima', note: 'he knew' }],
    quiz: { q: 'How is بِ read?', options: ['ba', 'bi', 'bu'], answer: 1 } },
  { id: 'joining', title: '3 · Joining letters', goal: 'Read joined two- and three-letter words.',
    teach: ['When letters join, each keeps its “teeth” or bowl but loses its tail. Dots never move — they are how you tell ب ت ث ن ي apart in the middle of a word.', 'Read slowly letter by letter, then blend: كَـ + تَـ + بَ = كَتَبَ.'],
    examples: [{ ar: 'بَاب', read: 'baab', note: 'door — ا does not join forwards' }, { ar: 'نُور', read: 'noor', note: 'light' }, { ar: 'كِتَاب', read: 'kitaab', note: 'book' }],
    quiz: { q: 'Which letter never joins to the next letter?', options: ['ب', 'ر', 'س'], answer: 1 } },
  { id: 'tanween', title: '4 · Tanween (double vowels)', goal: 'Read ً ٍ ٌ endings as -an, -in, -un.',
    teach: ['A doubled vowel sign adds an “n” sound: بًا ban, بٍ bin, بٌ bun.', 'Tanween usually sits on the last letter of a word and is dropped when you stop on that word.'],
    examples: [{ ar: 'كِتَابٌ', read: 'kitaabun', note: 'a book' }, { ar: 'نُورًا', read: 'nooran', note: 'light (accusative)' }, { ar: 'بَيْتٍ', read: 'baytin', note: 'of a house' }],
    quiz: { q: 'How is بٌ read?', options: ['bu', 'bun', 'ban'], answer: 1 } },
  { id: 'madd', title: '5 · Long vowels (madd)', goal: 'Stretch ا و ي after their matching short vowel.',
    teach: ['Fatha + ا stretches to “aa”, damma + و to “oo”, kasra + ي to “ee”. Hold each for about two counts.', 'The madd letter itself carries no vowel sign.'],
    examples: [{ ar: 'قَالَ', read: 'qaala', note: 'he said' }, { ar: 'يَقُولُ', read: 'yaqoolu', note: 'he says' }, { ar: 'قِيلَ', read: 'qeela', note: 'it was said' }],
    quiz: { q: 'In قَالَ, what does ا do?', options: ['Adds “n”', 'Stretches the a', 'Stops the sound'], answer: 1 } },
  { id: 'sukoon', title: '6 · Sukoon (stillness)', goal: 'Close a syllable with ْ without a vowel.',
    teach: ['Sukoon ( ْ ) means the letter has no vowel — pronounce it and stop the breath on it: بْ “b”.', 'It often ends a syllable: مِنْ min, عَنْ ʿan.'],
    examples: [{ ar: 'مِنْ', read: 'min', note: 'from' }, { ar: 'قُلْ', read: 'qul', note: 'say' }, { ar: 'الْحَمْدُ', read: 'al-hamdu', note: 'all praise' }],
    quiz: { q: 'What does sukoon tell you?', options: ['Stretch the vowel', 'No vowel on this letter', 'Double the letter'], answer: 1 } },
  { id: 'shadda', title: '7 · Shadda (doubling)', goal: 'Read ّ as a doubled, held letter.',
    teach: ['Shadda ( ّ ) doubles the letter: the first copy closes the syllable (like sukoon), the second carries the vowel.', 'Hold it slightly: رَبّ rabb, إِنَّ inna.'],
    examples: [{ ar: 'رَبِّ', read: 'rabbi', note: 'my Lord' }, { ar: 'إِنَّ', read: 'inna', note: 'indeed' }, { ar: 'مُحَمَّد', read: 'Muhammad', note: 'the م is doubled' }],
    quiz: { q: 'Shadda means the letter is…', options: ['Silent', 'Doubled', 'Stretched'], answer: 1 } },
  { id: 'tajweed', title: '8 · First tajweed rules', goal: 'Meet noon sakinah, qalqalah and stopping.',
    teach: ['Noon sakinah/tanween before throat letters (ء ه ع ح غ خ) is pronounced clearly (izhar); before most other letters it merges or hides — your teacher will drill each family.', 'Qalqalah: ق ط ب ج د with sukoon get a small echoing bounce. When you stop at a verse end, drop the final short vowel.'],
    examples: [{ ar: 'مِنْ عِلْمٍ', read: 'min ʿilmin', note: 'izhar — clear noon' }, { ar: 'قَدْ', read: 'qad', note: 'qalqalah on د' }, { ar: 'أَحَدٌ', read: 'ahad (stopping)', note: 'final tanween dropped at stop' }],
    quiz: { q: 'Which letters carry qalqalah?', options: ['ا و ي', 'ق ط ب ج د', 'م ن ل ر'], answer: 1 } },
];

export function Learn() {
  const { s, go } = useApp();
  const pathwaysDone = (s.pathwayDone || []).length;
  return (
    <Screen title="Academy — Learn" sub="Qaida, kids, pathways and Hajj & Umrah — original Athar lessons, teacher review before release">
      <Card>
        <H>Your progress (private, on this device)</H>
        <P>Qaida {s.qaidaDone.length}/{QAIDA.length} lessons · practice {s.qaidaPractice?.correct || 0}/{s.qaidaPractice?.total || 0} correct · Kids {s.kidsStars} stars · Pathways {pathwaysDone} steps done</P>
        <Muted>Credited only on real completion and correct answers — opening a screen earns nothing.</Muted>
        <Row>
          <Btn label="Continue Qaida" onPress={() => go('Qaida')} />
          <Btn ghost label="Daily practice" onPress={() => go('Qaida', { practice: true })} />
          <Btn ghost label="Foundations pathways" onPress={() => go('Foundations')} />
        </Row>
      </Card>
      <Card>
        <H>Qaida — letters to reading</H>
        <P>{s.qaidaDone.length} of {QAIDA.length} lessons complete.</P>
        <Btn label="Continue Qaida" onPress={() => go('Qaida')} />
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Qaida" route="Qaida" />
        <Tile label="Kids" route="Kids" />
        <Tile label="Hajj & Umrah" route="Hajj" />
        <Tile label="Foundations" route="Foundations" />
        <Tile label="Offline Packs" route="Offline" />
        <Tile label="Widgets" route="Widgets" />
      </View>
      <Muted>Letter audio: no licensed recording is bundled yet — lessons are text-first and labelled; a recorded teacher pack is a content phase (device text-to-speech is not used for Quranic pronunciation).</Muted>
    </Screen>
  );
}

export function Qaida({ params }: any) {
  const { s, update, go } = useApp();
  const [mode, setMode] = useState<'lessons' | 'cards' | 'quiz'>(params?.practice ? 'quiz' : 'lessons');
  const [ci, setCi] = useState(0);
  const [flip, setFlip] = useState(false);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const examples = QAIDA.flatMap(l => l.examples.map(e => ({ ...e, lesson: l.title })));
  const card = examples[ci % examples.length];
  const quizLesson = QAIDA[qi % QAIDA.length];
  return (
    <Screen title="Qaida — Reading Foundations" sub="Eight original lessons + flashcards and mixed practice · no fake audio">
      <Row>
        <Btn ghost={mode !== 'lessons'} label="Lessons" onPress={() => setMode('lessons')} />
        <Btn ghost={mode !== 'cards'} label="Flashcards" onPress={() => setMode('cards')} />
        <Btn ghost={mode !== 'quiz'} label="Mixed quiz" onPress={() => setMode('quiz')} />
      </Row>
      <Muted>Practice score: {s.qaidaPractice?.correct || 0} correct of {s.qaidaPractice?.total || 0} answered{s.qaidaPractice?.last ? ` · last ${s.qaidaPractice.last}` : ''}. Letter audio remains a licensed teacher recording — text-to-speech is not used for Quranic pronunciation.</Muted>
      {mode === 'cards' && (
        <ScriptureCard style={{ minHeight: 240, justifyContent: 'center' }}>
          <Ar size={44}>{card.ar}</Ar>
          {flip ? <><P>{card.read} — {card.note}</P><Muted>{card.lesson}</Muted></> : <Muted>Read it aloud, then flip to check.</Muted>}
          <Row>
            <Btn label="Flip" onPress={() => setFlip(!flip)} />
            <Btn ghost label="Next card" onPress={() => { setCi(ci + 1); setFlip(false); }} />
            <Btn ghost label="Shuffle" onPress={() => { setCi(Math.floor(Math.random() * examples.length)); setFlip(false); }} />
          </Row>
        </ScriptureCard>
      )}
      {mode === 'quiz' && (
        <Card>
          <H>{quizLesson.title}</H>
          <P>{quizLesson.quiz.q}</P>
          <Row>
            {quizLesson.quiz.options.map((o, i) => (
              <Btn key={i} ghost={picked !== i} label={o} onPress={() => {
                if (picked !== null) return;
                setPicked(i);
                const ok = i === quizLesson.quiz.answer;
                update({ qaidaPractice: { correct: (s.qaidaPractice?.correct || 0) + (ok ? 1 : 0), total: (s.qaidaPractice?.total || 0) + 1, last: new Date().toISOString().slice(0, 10) } });
              }} />
            ))}
          </Row>
          {picked !== null && <P>{picked === quizLesson.quiz.answer ? 'Correct — well done.' : 'Not quite — open the lesson below and try the next one.'}</P>}
          <Row>
            <Btn ghost label="Next question" onPress={() => { setQi(qi + 1); setPicked(null); }} />
            <Btn ghost label="Open this lesson" onPress={() => go('QaidaLesson', { id: quizLesson.id })} />
          </Row>
        </Card>
      )}
      {mode === 'lessons' && <>
      {QAIDA.map(l => (
        <Card key={l.id}>
          <Row><H>{l.title}</H>{s.qaidaDone.includes(l.id) ? <Badge label="DONE" /> : null}</Row>
          <P>{l.goal}</P>
          <Btn ghost label="Open lesson" onPress={() => go('QaidaLesson', { id: l.id })} />
        </Card>
      ))}</>}
    </Screen>
  );
}

export function QaidaLesson({ params }: any) {
  const { s, update, theme } = useApp();
  const lesson = QAIDA.find(l => l.id === params?.id) || QAIDA[0];
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === lesson.quiz.answer;
  return (
    <Screen title={lesson.title} sub={lesson.goal}>
      {lesson.teach.map((para, i) => <Card key={i}><P>{para}</P></Card>)}
      <H>Examples</H>
      {lesson.examples.map((e, i) => (
        <ScriptureCard key={i}>
          <Ar size={34}>{e.ar}</Ar>
          <P>{e.read} — {e.note}</P>
        </ScriptureCard>
      ))}
      <H>Check yourself</H>
      <Card>
        <P>{lesson.quiz.q}</P>
        <Row>
          {lesson.quiz.options.map((o, i) => (
            <Btn key={i} ghost={picked !== i} label={o} onPress={() => setPicked(i)} />
          ))}
        </Row>
        {picked !== null && (
          <Text style={{ color: correct ? theme.primary : theme.muted, fontWeight: '700', marginTop: 8 }}>
            {correct ? 'Correct — well done.' : 'Not quite — look at the examples above and try again.'}
          </Text>
        )}
        {correct && !s.qaidaDone.includes(lesson.id) && (
          <Btn label="Mark lesson complete" onPress={() => update({ qaidaDone: [...s.qaidaDone, lesson.id] })} />
        )}
        {s.qaidaDone.includes(lesson.id) && <Badge label="COMPLETED" />}
      </Card>
      <Muted>Original Athar lesson text. Pronunciation should be checked with a qualified teacher; audio pack pending licence.</Muted>
    </Screen>
  );
}

// ---------------------------------------------------------------- Kids
const LETTERS: { ar: string; name: string; word: string; meaning: string }[] = [
  ['ا', 'Alif', 'أَسَد', 'lion'], ['ب', 'Baa', 'بَاب', 'door'], ['ت', 'Taa', 'تُفَّاح', 'apple'], ['ث', 'Thaa', 'ثَعْلَب', 'fox'],
  ['ج', 'Jeem', 'جَمَل', 'camel'], ['ح', 'Haa', 'حِصَان', 'horse'], ['خ', 'Khaa', 'خُبْز', 'bread'], ['د', 'Daal', 'دَجَاجَة', 'hen'],
  ['ذ', 'Dhaal', 'ذَهَب', 'gold'], ['ر', 'Raa', 'رَجُل', 'man'], ['ز', 'Zaay', 'زَهْرَة', 'flower'], ['س', 'Seen', 'سَمَاء', 'sky'],
  ['ش', 'Sheen', 'شَمْس', 'sun'], ['ص', 'Saad', 'صَقْر', 'falcon'], ['ض', 'Daad', 'ضَوْء', 'light'], ['ط', 'Taa (heavy)', 'طَائِر', 'bird'],
  ['ظ', 'Zaa (heavy)', 'ظَبْي', 'gazelle'], ['ع', 'Ayn', 'عَيْن', 'eye'], ['غ', 'Ghayn', 'غَيْم', 'cloud'], ['ف', 'Faa', 'فِيل', 'elephant'],
  ['ق', 'Qaaf', 'قَمَر', 'moon'], ['ك', 'Kaaf', 'كِتَاب', 'book'], ['ل', 'Laam', 'لَيْل', 'night'], ['م', 'Meem', 'مَاء', 'water'],
  ['ن', 'Noon', 'نُور', 'light'], ['ه', 'Haa (soft)', 'هِلَال', 'crescent'], ['و', 'Waaw', 'وَرْدَة', 'rose'], ['ي', 'Yaa', 'يَد', 'hand'],
].map(([ar, name, word, meaning]) => ({ ar, name, word, meaning }));
const SHORT_SURAHS = [
  { n: 112, name: 'Al-Ikhlas' }, { n: 113, name: 'Al-Falaq' }, { n: 114, name: 'An-Nas' },
  { n: 108, name: 'Al-Kawthar' }, { n: 110, name: 'An-Nasr' }, { n: 105, name: 'Al-Fil' },
];

export function Kids() {
  const { s, update, go, theme } = useApp();
  const [mode, setMode] = useState<'cards' | 'quiz' | 'trace'>('cards');
  const [qi, setQi] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [gate, setGate] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [traced, setTraced] = useState(0);
  const q = LETTERS[qi % LETTERS.length];
  const options = [q, LETTERS[(qi + 7) % 28], LETTERS[(qi + 13) % 28]];
  return (
    <Screen title="Kids — Arabic Letters" sub="Alphabet cards, a listening-free letter quiz, tracing dots, and short surahs. Original medallion artwork only.">
      <Row>
        <Btn ghost={mode !== 'cards'} label="Letter cards" onPress={() => setMode('cards')} />
        <Btn ghost={mode !== 'quiz'} label="Letter quiz" onPress={() => setMode('quiz')} />
        <Btn ghost={mode !== 'trace'} label="Trace" onPress={() => setMode('trace')} />
      </Row>
      <P>Stars earned: {s.kidsStars} ★</P>
      {mode === 'cards' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {LETTERS.map(l => (
            <View key={l.ar} style={{ width: '31%', margin: '1%', backgroundColor: theme.mushafBg, borderColor: theme.gold, borderWidth: 1.5, borderRadius: 18, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontFamily: 'NotoNaskhArabic_700Bold', fontSize: 40, color: theme.deep }}>{l.ar}</Text>
              <Text style={{ fontWeight: '700', color: theme.text }}>{l.name}</Text>
              <Text style={{ fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 20, color: theme.text }}>{l.word}</Text>
              <Muted>{l.meaning}</Muted>
            </View>
          ))}
        </View>
      )}
      {mode === 'quiz' && (
        <Card>
          <H>Which letter is {q.name}?</H>
          <Row>
            {options.map(o => (
              <TouchableOpacity key={o.ar} accessibilityRole="button" accessibilityLabel={`Letter ${o.name}`}
                style={{ width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: theme.gold, alignItems: 'center', justifyContent: 'center', margin: 6, backgroundColor: theme.mushafBg }}
                onPress={() => {
                  if (o.ar === q.ar) { setFeedback('Correct! A star for you.'); update({ kidsStars: s.kidsStars + 1 }); setQi(qi + 1); }
                  else setFeedback('Try again — look at the dots.');
                }}>
                <Text style={{ fontFamily: 'NotoNaskhArabic_700Bold', fontSize: 38, color: theme.deep }}>{o.ar}</Text>
              </TouchableOpacity>
            ))}
          </Row>
          {!!feedback && <P>{feedback}</P>}
        </Card>
      )}
      {mode === 'trace' && (
        <Card>
          <H>Trace the letter {q.name}</H>
          <Muted>Tap each gold dot in order. (Freehand tracing canvas is a dev-build enhancement; dot-tracing works everywhere.)</Muted>
          <View style={{ alignItems: 'center', paddingVertical: 10 }}>
            <Text style={{ fontFamily: 'NotoNaskhArabic_400Regular', fontSize: 110, color: theme.muted, opacity: 0.45 }}>{q.ar}</Text>
            <Row>
              {[0, 1, 2, 3, 4].map(i => (
                <TouchableOpacity key={i} accessibilityRole="button" accessibilityLabel={`Trace dot ${i + 1}`}
                  disabled={i !== traced}
                  style={{ width: 34, height: 34, borderRadius: 17, margin: 5, backgroundColor: i < traced ? theme.primary : theme.gold, opacity: i <= traced ? 1 : 0.4 }}
                  onPress={() => { const n = traced + 1; setTraced(n >= 5 ? 0 : n); if (n >= 5) { update({ kidsStars: s.kidsStars + 1 }); setQi(qi + 1); } }} />
              ))}
            </Row>
          </View>
        </Card>
      )}
      <H>Short surahs to memorise</H>
      {SHORT_SURAHS.map(x => (
        <Card key={x.n}><Row><P>{x.n} · {x.name}</P><Btn ghost label="Open in reader" onPress={() => go('Reader', { surah: x.n })} /></Row></Card>
      ))}
      <H>For parents</H>
      <Card>
        {!unlocked ? (
          <>
            <P>Parent gate: what is 7 + 5? (keeps little hands out of settings)</P>
            <Row>
              {['10', '12', '14'].map(v => (
                <Btn key={v} ghost label={v} onPress={() => { setGate(v); if (v === '12') setUnlocked(true); }} />
              ))}
            </Row>
            {!!gate && gate !== '12' && <Muted>Not quite — grown-ups only.</Muted>}
          </>
        ) : (
          <>
            <P>Parent area unlocked for this visit.</P>
            <Row>
              <Btn ghost label="App settings" onPress={() => go('Settings')} />
              <Btn ghost label="Reset stars" onPress={() => update({ kidsStars: 0 })} />
            </Row>
          </>
        )}
      </Card>
    </Screen>
  );
}

// ---------------------------------------------------------------- Hajj & Umrah
const UMRAH = [
  { id: 'ihram', title: 'Ihram & intention', body: 'Bathe, wear ihram garments, pray two rakʿahs if able, then intend Umrah at or before the miqat and begin the talbiyah. Men uncover the head; sewn garments and perfume are avoided while in ihram.' },
  { id: 'tawaf', title: 'Tawaf — seven circuits', body: 'Circle the Kaaba seven times counter-clockwise, beginning at the Black Stone corner. Keep the Kaaba on your left; use the counter below so you never lose count.' },
  { id: 'maqam', title: 'Two rakʿahs & Zamzam', body: 'Pray two rakʿahs behind Maqam Ibrahim if space allows, then drink Zamzam water.' },
  { id: 'sai', title: "Sa'i — Safa to Marwah", body: 'Walk seven lengths between Safa and Marwah, beginning at Safa. Men jog lightly between the green markers.' },
  { id: 'halq', title: 'Shaving or trimming', body: 'Men shave or shorten the hair; women trim a fingertip length. Umrah is complete and ihram restrictions lift.' },
];
const HAJJ = [
  { id: 'h8', title: '8 Dhul-Hijjah — Mina', body: 'Enter ihram for Hajj, travel to Mina, pray Dhuhr to Fajr shortened (not combined), spend the night.' },
  { id: 'h9', title: '9 Dhul-Hijjah — Arafat', body: 'The essence of Hajj: stand at Arafat from midday to sunset in dua. After sunset, move to Muzdalifah, pray Maghrib and Isha combined, collect pebbles.' },
  { id: 'h10', title: '10 Dhul-Hijjah — Stoning, sacrifice, tawaf', body: 'Stone Jamrat al-Aqabah (7 pebbles), offer/arrange the sacrifice, shave or trim, then Tawaf al-Ifadah and Saʿi in Makkah.' },
  { id: 'h11', title: '11–13 Dhul-Hijjah — Days of Tashreeq', body: 'Stay in Mina, stone all three jamarat each afternoon (7 pebbles each), then farewell tawaf before leaving Makkah.' },
];

export function Hajj() {
  const { s, update, go } = useApp();
  const [tab, setTab] = useState<'umrah' | 'hajj'>('umrah');
  const steps = tab === 'umrah' ? UMRAH : HAJJ;
  const counter = (label: string, value: number, set: (n: number) => void) => (
    <Card>
      <H>{label}: {value} / 7</H>
      <Row>
        <Btn label={value >= 7 ? 'Complete — alhamdulillah' : `Count ${value + 1}`} onPress={() => set(Math.min(7, value + 1))} />
        <Btn ghost label="Undo" onPress={() => set(Math.max(0, value - 1))} />
        <Btn ghost label="Reset" onPress={() => set(0)} />
      </Row>
    </Card>
  );
  return (
    <Screen title="Hajj & Umrah Guide" sub="Step-by-step rites with a persisted checklist and Tawaf / Sa'i counters">
      <Row>
        <Btn ghost={tab !== 'umrah'} label="Umrah" onPress={() => setTab('umrah')} />
        <Btn ghost={tab !== 'hajj'} label="Hajj" onPress={() => setTab('hajj')} />
      </Row>
      {steps.map((step, i) => {
        const done = !!s.hajjCheck[step.id];
        return (
          <Card key={step.id}>
            <Row><H>{i + 1}. {step.title}</H>{done ? <Badge label="DONE" /> : null}</Row>
            <P>{step.body}</P>
            <Btn ghost label={done ? 'Mark not done' : 'Mark done'} onPress={() => update({ hajjCheck: { ...s.hajjCheck, [step.id]: !done } })} />
          </Card>
        );
      })}
      {counter('Tawaf circuits', s.tawafCount, n => update({ tawafCount: n }))}
      {counter("Sa'i lengths", s.saiCount, n => update({ saiCount: n }))}
      <Card>
        <H>Duas for the journey</H>
        <P>Talbiyah, travel duas and the duas of tawaf are in the Hisn al-Muslim library (official source, credited).</P>
        <Btn ghost label="Open Athkar / Hisn" onPress={() => go('Athkar')} />
      </Card>
      <Muted>Original explanatory summary for orientation only — rites differ by school and circumstance. Follow your group scholar and official Saudi guidance; scholarly review required before release. Sources: Quran 2:196–203, Sahih Muslim (Hajj of the Prophet ﷺ), Hisn al-Muslim.</Muted>
    </Screen>
  );
}

// ---------------------------------------------------------------- Offline packs
export function Offline() {
  const { s, update } = useApp();
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [cacheBytes, setCacheBytes] = useState(0);
  const [msg, setMsg] = useState('');
  const [cacheGroups, setCacheGroups] = useState<Record<string, { count: number; bytes: number }>>({});
  const [importText, setImportText] = useState('');
  const refresh = async () => {
    const out: Record<string, number> = {};
    for (const [k, uri] of Object.entries(s.downloads)) {
      try { const info = await FileSystem.getInfoAsync(uri); out[k] = info.exists && 'size' in info ? (info.size || 0) : 0; }
      catch { out[k] = 0; }
    }
    setSizes(out);
    try {
      const keys = await AsyncStorage.getAllKeys();
      const pairs = await AsyncStorage.multiGet(keys.filter(k => k !== 'athar-golden'));
      setCacheBytes(pairs.reduce((a, [, v]) => a + (v ? v.length : 0), 0));
      const groups: Record<string, { count: number; bytes: number }> = {};
      for (const [k, v] of pairs) {
        const g = k.includes('hisn') ? 'Hisn chapters' : k.includes('mushaf') || k.includes('qf') ? 'Mushaf / Quran Foundation' : k.includes('asma') ? '99 Names' : 'Other content';
        groups[g] = groups[g] || { count: 0, bytes: 0 };
        groups[g].count += 1; groups[g].bytes += v ? v.length : 0;
      }
      setCacheGroups(groups);
    } catch { setCacheBytes(0); }
  };
  useEffect(() => { refresh(); }, [s.downloads]);
  const fmt = (b: number) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
  const total = Object.values(sizes).reduce((a, b) => a + b, 0);
  const removeOne = async (key: string) => {
    try { await FileSystem.deleteAsync(s.downloads[key], { idempotent: true }); } catch {}
    const next = { ...s.downloads }; delete next[key];
    update({ downloads: next }); setMsg('Download removed from this device.');
  };
  const clearCache = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      await AsyncStorage.multiRemove(keys.filter(k => k !== 'athar-golden'));
      setMsg('Content cache cleared. Your bookmarks, plans and counts are kept.');
      refresh();
    } catch { setMsg('Could not clear cache on this platform.'); }
  };
  return (
    <Screen title="Offline Packs" sub="Downloaded surah audio and content cache on this device — you control both">
      <Card>
        <H>Downloaded audio</H>
        <P>{Object.keys(s.downloads).length} file(s) · {fmt(total)} total{Platform.OS === 'web' ? ' (downloads need the mobile app)' : ''}</P>
        {Object.keys(s.downloads).length === 0 && <Muted>Nothing downloaded yet. Audio tab → Download stores a surah MP3 here for offline listening.</Muted>}
        {Object.entries(s.downloads).map(([k]) => (
          <Row key={k}><P>{k.replace('surah:', 'Surah ')} · {fmt(sizes[k] || 0)}</P><Btn ghost label="Delete" onPress={() => removeOne(k)} /></Row>
        ))}
      </Card>
      <Card>
        <H>Content cache</H>
        <P>Translations, tafsir, Hisn chapters and catalogues cached for offline reopening: {fmt(cacheBytes)}.</P>
        <Btn ghost label="Clear content cache" onPress={clearCache} />
        <Muted>Clearing never touches your bookmarks, khatmah, counters or settings. Cached sacred content expires automatically (≤6 days) per source terms.</Muted>
      </Card>
      <Card>
        <H>Downloaded translation Mushafs</H>
        <P>{Object.keys(s.downloadedTranslations || {}).length} book(s) · {Object.values(s.downloadedTranslations || {}).reduce((a, x) => a + (x.sizeMB || 0), 0).toFixed(1)} MB</P>
        {Object.entries(s.downloadedTranslations || {}).map(([id, x]) => (
          <Row key={id}><P style={{ flex: 1 }}>Translation book #{id} · {x.sizeMB} MB</P>
            <Btn ghost label="Remove" onPress={async () => {
              try { await FileSystem.deleteAsync(x.uri, { idempotent: true }); } catch {}
              const next = { ...s.downloadedTranslations }; delete next[Number(id)];
              update({ downloadedTranslations: next }); setMsg('Translation book removed from this device.');
            }} /></Row>
        ))}
        {Object.keys(s.downloadedTranslations || {}).length === 0 && <Muted>None yet — Mushaf Library → Translations → + Add → Download.</Muted>}
      </Card>
      <Card>
        <H>Cache by source</H>
        {Object.entries(cacheGroups).map(([g, x]) => <P key={g}>{g}: {x.count} item(s) · {fmt(x.bytes)}</P>)}
        {Object.keys(cacheGroups).length === 0 && <Muted>No content cache yet.</Muted>}
        <Muted>Selective clearing: use Clear content cache above; your own data is never in these groups.</Muted>
      </Card>
      <Card>
        <H>Backup your data</H>
        <P>Export bookmarks, notes, plans, counters and settings as JSON (downloaded file paths excluded). Import restores them on another device.</P>
        {!!s.backupAt && <Muted>Last export: {s.backupAt}</Muted>}
        <Row>
          <Btn ghost label="Export backup (share)" onPress={() => {
            const { downloads, downloadedTranslations, ...rest } = s as any;
            update({ backupAt: new Date().toISOString().slice(0, 10) });
            Share.share({ message: JSON.stringify({ app: 'Quran Tayiba', version: 12, state: rest }) }).catch(() => {});
          }} />
        </Row>
        <TextInput value={importText} onChangeText={setImportText} multiline placeholder="Paste a Quran Tayiba backup JSON to import…"
          accessibilityLabel="Import backup JSON" style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 72 }} />
        <Btn ghost label="Import backup" onPress={() => {
          try {
            const j = JSON.parse(importText);
            if (j.app !== 'Quran Tayiba' || !j.state || typeof j.state !== 'object') throw new Error('bad');
            const { downloads, downloadedTranslations, ...rest } = j.state;
            update(rest); setImportText(''); setMsg('Backup imported. Downloaded files stay on the device they were downloaded to.');
          } catch { setMsg('That is not a valid Quran Tayiba backup — nothing was changed.'); }
        }} />
      </Card>
      {!!msg && <Card><P>{msg}</P></Card>}
    </Screen>
  );
}

// ---------------------------------------------------------------- Widgets / Watch
export function Widgets() {
  return (
    <Screen title="Widgets, Watch & Shortcuts" sub="Groundwork is in the project; native targets need a development build">
      <Card>
        <H>What is ready</H>
        <P>• Deep links: athar://surah/112, athar://prayer, athar://khatmah, athar://athkar, athar://learn — open the right screen from shortcuts, QR codes and (on iOS) Spotlight-style search once indexed in a dev build.</P>
        <P>• Expo config plugin (plugins/withAtharWidgets.js) + EAS profiles (eas.json) for iOS WidgetKit and Android app-widget targets: prayer times + khatmah progress.</P>
        <P>• Native scaffolding in native-widgets/ (Swift WidgetKit, Kotlin AppWidget, Watch notes) — original code, ready to wire to the shared prayer/khatmah data.</P>
      </Card>
      <Card>
        <H>Honest limits</H>
        <P>Widgets and Watch cannot run in Expo Go. They need an EAS development build plus your Apple Developer and Google Play accounts, and on-device verification. Nothing here is claimed working until that build is tested on hardware.</P>
      </Card>
    </Screen>
  );
}
