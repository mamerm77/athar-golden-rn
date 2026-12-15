import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Tile } from '../components/ui';
import { AZKAR_SETS, RABBANA, NAMES, HADITH } from '../data/content';
import { useApp, todayKey } from '../store/AppContext';

export function Dhikr() {
  const { go } = useApp();
  const hour = new Date().getHours();
  const due = hour < 12 ? AZKAR_SETS[0] : hour < 19 ? AZKAR_SETS[1] : AZKAR_SETS[3];
  return (
    <Screen title="Dhikr & Dua" sub="Due now first, then the library">
      <Card>
        <H>Due now: {due.title}</H>
        <Muted>{due.when} · {due.items.length} items in this seed set (full Hisn corpus needs licensed/proofread text)</Muted>
        <Btn label="Begin" onPress={() => go('AzkarSet', { id: due.id })} />
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Tasbih" route="Tasbih" />
        <Tile label="Rabbana" route="Rabbana" />
        <Tile label="99 Names" route="Names" />
        <Tile label="Hadith" route="Hadith" />
        <Tile label="Ruqyah" route="AzkarSet" params={{ id: 'ruqyah' }} />
        <Tile label="My Duas" route="Personal" />
      </View>
      {AZKAR_SETS.map(set => (
        <TouchableOpacity key={set.id} onPress={() => go('AzkarSet', { id: set.id })} accessibilityRole="button" accessibilityLabel={set.title}>
          <Card>
            <H>{set.title}</H>
            <Muted>{set.when} · {set.items.length} items · tap card to count</Muted>
          </Card>
        </TouchableOpacity>
      ))}
      <Card>
        <H>Hisn al-Muslim — full library</H>
        <Muted>All chapters live from the official hisnmuslim.com API (Arabic, transliteration, translation, repeat counts, audio), cached on device. Seed sets above keep per-item grading; the API does not supply grading.</Muted>
        <Btn label="Open Athkar library" onPress={() => go('Athkar')} />
      </Card>
    </Screen>
  );
}

export function AzkarSet({ params }: any) {
  const { logActivity } = useApp();
  const set = AZKAR_SETS.find(x => x.id === params?.id) || AZKAR_SETS[0];
  const [i, setI] = useState(0);
  const [c, setC] = useState(0);
  const [credited, setCredited] = useState(false);
  const done = i >= set.items.length;
  const item = set.items[Math.min(i, set.items.length - 1)];
  const tap = () => {
    if (done) return;
    const n = c + 1;
    if (n >= item.count) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setC(0);
      if (i + 1 >= set.items.length && !credited) {
        setCredited(true);
        logActivity({ adhkar: set.items.reduce((a, x) => a + x.count, 0) });
      }
      setI(i + 1);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setC(n);
    }
  };
  const undo = () => {
    if (c > 0) setC(c - 1);
    else if (i > 0) { setI(i - 1); setC(set.items[i - 1].count - 1); }
  };
  return (
    <Screen title={set.title} sub={done ? 'Complete' : `${set.when} · ${i + 1} of ${set.items.length} · tap card to count`}>
      {done ? (
        <Card>
          <H>Complete — may Allah accept it</H>
          <Btn label="Start again" onPress={() => { setI(0); setC(0); setCredited(false); }} />
        </Card>
      ) : (
        <TouchableOpacity onPress={tap} accessibilityRole="button" accessibilityLabel={`Count. ${item.count - c} remaining`}>
          <ScriptureCard style={{ minHeight: 300, justifyContent: 'center' }}>
            <Ar size={30}>{item.ar}</Ar>
            <P>{item.tr}</P>
            <Muted>Source: {item.src}</Muted>
            <Text style={{ fontSize: 52, fontWeight: '800', textAlign: 'center', marginTop: 12 }}>{item.count - c}</Text>
            <Muted>remaining of {item.count}</Muted>
          </ScriptureCard>
        </TouchableOpacity>
      )}
      <Row>
        <Btn ghost label="Undo" onPress={undo} />
        <Btn ghost label="Reset set" onPress={() => { setI(0); setC(0); }} />
      </Row>
    </Screen>
  );
}

const TASBIH_PHRASES = [
  { label: 'Astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ' },
  { label: 'SubhanAllah', ar: 'سُبْحَانَ اللَّهِ' },
  { label: 'Alhamdulillah', ar: 'الْحَمْدُ لِلَّهِ' },
  { label: 'Allahu Akbar', ar: 'اللَّهُ أَكْبَرُ' },
];
export function Tasbih() {
  const { s, update, logActivity } = useApp();
  const [c, setC] = useState(0);
  const [phrase, setPhrase] = useState(TASBIH_PHRASES[0]);
  const [target, setTarget] = useState(33);
  const tap = () => {
    const n = c + 1;
    setC(n);
    update({
      tasbihTotal: s.tasbihTotal + 1,
      ...(phrase.label === 'Astaghfirullah' ? { istighfar: s.istighfar + 1 } : {}),
    });
    logActivity({ tasbih: 1 });
    if (n % target === 0) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  return (
    <Screen title="Tasbih" sub="Tap the card · haptic at target · counts persist">
      <Row>
        {TASBIH_PHRASES.map(p => (
          <Btn key={p.label} ghost={phrase.label !== p.label} label={p.label} onPress={() => { setPhrase(p); setC(0); }} />
        ))}
      </Row>
      <Row>
        {[33, 99, 100].map(t => (
          <Btn key={t} ghost={target !== t} label={`Target ${t}`} onPress={() => setTarget(t)} />
        ))}
      </Row>
      <Card>
        <H>Daily goal: {s.tasbihGoal}</H>
        <P>Today: {(s.activity[todayKey()]?.tasbih || 0)} counted{((s.activity[todayKey()]?.tasbih || 0) >= s.tasbihGoal) ? ' · goal reached, alhamdulillah' : ''}</P>
        <Row>
          {[33, 100, 300, 1000].map(g => (
            <Btn key={g} ghost={s.tasbihGoal !== g} label={`Goal ${g}`} onPress={() => update({ tasbihGoal: g })} />
          ))}
        </Row>
        <Muted>Streaks and milestones live in Me → Statistics. No streak-shame: missed days are met with mercy.</Muted>
      </Card>
      <TouchableOpacity onPress={tap} accessibilityRole="button" accessibilityLabel={`Count ${phrase.label}. Current ${c}`}>
        <ScriptureCard style={{ minHeight: 280, justifyContent: 'center', alignItems: 'center' }}>
          <Ar size={36}>{phrase.ar}</Ar>
          <Text style={{ fontSize: 72, fontWeight: '800' }}>{c}</Text>
          <P>{phrase.label} · round {Math.floor(c / target) + 1} · {c % target}/{target}</P>
          <Muted>Lifetime istighfar {s.istighfar.toLocaleString()} · all tasbih {s.tasbihTotal.toLocaleString()}</Muted>
        </ScriptureCard>
      </TouchableOpacity>
      <Row>
        <Btn ghost label="Undo" onPress={() => setC(Math.max(0, c - 1))} />
        <Btn ghost label="Reset session" onPress={() => setC(0)} />
      </Row>
    </Screen>
  );
}

export function Rabbana() {
  return (
    <Screen title="40 Rabbana Duas" sub="Quranic Rabbana supplications">
      {RABBANA.slice(0, 10).map(d => (
        <ScriptureCard key={d.n}>
          <Ar>{d.ar}</Ar>
          <P>{d.tr}</P>
          <Muted>{d.src}</Muted>
        </ScriptureCard>
      ))}
      <Muted>Showing 10 of 40 — the full corpus is a licensed/proofread placeholder; entries repeat 2:201 until sourced.</Muted>
    </Screen>
  );
}

export function Names() {
  const [q, setQ] = useState('');
  const list = NAMES.map((name, i) => ({ name, n: i + 1 })).filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="99 Names of Allah" sub="Transliteration list · meanings need a sourced edition">
      <TextInput
        value={q} onChangeText={setQ} placeholder="Search name…" accessibilityLabel="Search name"
        style={{ borderWidth: 1, borderRadius: 14, padding: 14, minHeight: 52 }}
      />
      {list.map(x => (
        <Card key={x.name}>
          <H>{x.n}. {x.name}</H>
          <Muted>Meaning & virtue — licensed sourced placeholder</Muted>
        </Card>
      ))}
    </Screen>
  );
}

export function Hadith() {
  return (
    <Screen title="Hadith" sub="Seed selection with grading · 9 collections need licensed corpus">
      {HADITH.map((h, i) => (
        <Card key={i}>
          <P>{h.text}</P>
          <Muted>{h.src}</Muted>
        </Card>
      ))}
    </Screen>
  );
}

export function Personal() {
  const { s, update, theme } = useApp();
  const [t, setT] = useState('');
  const add = (field: 'personalDuas' | 'lovedOnes' | 'customAzkar') => {
    if (!t.trim()) return;
    update({ [field]: [...s[field], t.trim()] } as any);
    setT('');
  };
  return (
    <Screen title="My Duas & Loved Ones" sub="Stored on this device only">
      <TextInput
        value={t} onChangeText={setT} placeholder="Write a personal dua / loved one name…"
        accessibilityLabel="Personal dua text"
        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 14, color: theme.text, minHeight: 52 }}
      />
      <Row>
        <Btn label="Add dua" onPress={() => add('personalDuas')} />
        <Btn ghost label="Add loved one" onPress={() => add('lovedOnes')} />
        <Btn ghost label="Add custom dhikr" onPress={() => add('customAzkar')} />
      </Row>
      <H>Personal duas</H>
      {s.personalDuas.map((d, i) => <Card key={i}><P>{d}</P></Card>)}
      <H>Loved ones</H>
      {s.lovedOnes.map((d, i) => <Card key={i}><P>{d}</P></Card>)}
      <H>Custom azkar</H>
      {s.customAzkar.map((d, i) => <Card key={i}><P>{d}</P></Card>)}
    </Screen>
  );
}
