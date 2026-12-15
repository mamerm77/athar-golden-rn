import React, { useState } from 'react';
import { Image, Share, Text, TextInput, View } from 'react-native';
import { Screen, Card, H, P, Muted, Btn, Row, Tile, ScriptureCard } from '../components/ui';
import { useApp, todayKey } from '../store/AppContext';
import { topicColour } from '../services/phase5';
import { LANGS } from '../i18n';

// Phase 10 — feasible remainder of the master plan, honestly labelled.
// Local-first only: no accounts, no custody of funds, no licensed audio or
// editions claimed. Native-shell items (widgets/TV/car/Hijri icon) are
// in-app previews until an EAS dev build + store entitlements land.

const input = { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 } as const;

export function Phase10Hub() {
  return (
    <Screen title="Plan — Phase 10" sub="Feasible remainder · previews labelled, nothing faked">
      <Row>
        <Tile label="Topic Colours" route="TopicColours" />
        <Tile label="Group Khatmah" route="GroupKhatmah" />
        <Tile label="Majlis QR" route="MajlisQR" />
        <Tile label="Visual Quran" route="VisualQuran" />
        <Tile label="Languages" route="LanguageDepth" />
        <Tile label="Widget Designer" route="WidgetDesigner" />
        <Tile label="Gift Pool" route="GiftPool" />
        <Tile label="Calm Sounds" route="CalmSounds" />
        <Tile label="Car & TV" route="CarTv" />
      </Row>
      <Muted>Still Planned: 3D island journey, QuranTV/Live, Qaloon + Nurani licensed editions, linguistics i‘rab/morphology dataset. Gated and Refused items remain untouched.</Muted>
    </Screen>
  );
}

const DOMAINS = ['Faith', 'Worship', 'Character', 'Family', 'Society', 'History', 'Hereafter', 'Mercy', 'Knowledge', 'Patience'];

export function TopicColours() {
  const { s, update, go } = useApp();
  return (
    <Screen title="Topic Colour-Coding" sub="338 QSAC topics (CC BY 4.0) · domain palette">
      <Card>
        <P>{s.topicColours
          ? 'On: topic results and topic pages show their domain colour dot.'
          : 'Off: topic colours hidden in your preference (search still works).'}</P>
        <Btn label={s.topicColours ? 'Turn topic colours off' : 'Turn topic colours on'}
          onPress={() => update({ topicColours: !s.topicColours })} />
        <Btn ghost label="Search topics" onPress={() => go('Search')} />
      </Card>
      <Card>
        <H>Domain legend</H>
        {DOMAINS.map(d => (
          <Row key={d}>
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: s.topicColours ? topicColour(d) : '#999', marginRight: 8 }} />
            <P>{d}</P>
          </Row>
        ))}
        <Muted>Colours are an Athar palette over QSAC domains (LLM-assisted annotation, human review per QSAC; scholarly review pending). Inline colouring inside the flowing reader is still pending — not claimed.</Muted>
      </Card>
    </Screen>
  );
}

export function GroupKhatmah() {
  const { s, update } = useApp();
  const [name, setName] = useState('');
  const members = s.groupMembers;
  const juzFor = (i: number) => Array.from({ length: 30 }, (_, j) => j + 1).filter(j => members.length && (j - 1) % members.length === i);
  const doneCount = Object.values(s.groupDone).filter(Boolean).length;
  return (
    <Screen title="Group Khatmah" sub="Local circle · 30 ajza shared out · no accounts">
      <Card>
        <H>{members.length ? `${doneCount} of 30 ajza marked read (${Math.round(doneCount / 30 * 100)}%)` : 'Add readers to share the 30 ajza'}</H>
        {doneCount === 30 && <P>Group khatmah complete — alhamdulillah. Start a new round when you are ready; dua al-khatm is in Hisn al-Muslim chapters.</P>}
        {members.map((n, i) => (
          <Card key={n}>
            <Row><P style={{ flex: 1, fontWeight: '800' }}>{n}</P>
              <Btn ghost label="Remove" onPress={() => update({ groupMembers: members.filter(x => x !== n) })} /></Row>
            <Row>
              {juzFor(i).map(j => (
                <Btn key={j} ghost={!s.groupDone[j]} label={`${s.groupDone[j] ? '✓ ' : ''}Juz ${j}`}
                  onPress={() => update({ groupDone: { ...s.groupDone, [j]: !s.groupDone[j] } })} />
              ))}
            </Row>
          </Card>
        ))}
        <TextInput value={name} onChangeText={setName} placeholder="Reader name" accessibilityLabel="Reader name" style={input} />
        <Btn label="Add reader" onPress={() => { const n = name.trim(); if (n && !members.includes(n)) update({ groupMembers: [...members, n] }); setName(''); }} />
        {!!members.length && (
          <Btn ghost label="Share assignments" onPress={() => Share.share({
            message: 'Group Khatmah assignments:\n' + members.map((n, i) => `${n}: Juz ${juzFor(i).join(', ')}`).join('\n') + '\n— via Quran Tayiba',
          }).catch(() => {})} />
        )}
        <Row>
          {!!members.length && <Btn ghost label="Share progress" onPress={() => Share.share({ message: s.hideCounts ? 'Our group khatmah is under way — may Allah accept it. — via Quran Tayiba' : `Group Khatmah: ${doneCount}/30 ajza read. — via Quran Tayiba` }).catch(() => {})} />}
          {doneCount > 0 && <Btn ghost label="New round (reset ticks)" onPress={() => update({ groupDone: {} })} />}
        </Row>
        <Muted>Assignments are round-robin and kept on this device. Synced group khatmah needs accounts + moderation/safeguarding — gated, not claimed. Counts/totals are never shared beyond what you send above.</Muted>
      </Card>
    </Screen>
  );
}

export function MajlisQR() {
  const { s, update } = useApp();
  const [name, setName] = useState('');
  const [join, setJoin] = useState('');
  const create = () => {
    const n = name.trim() || 'Majlis';
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    update({ majlis: [{ name: n, code, at: todayKey() }, ...s.majlis] });
    setName('');
  };
  return (
    <Screen title="Majlis QR Gather" sub="Create a gathering code · share by QR or text">
      <Card>
        <TextInput value={name} onChangeText={setName} placeholder="Majlis name (e.g. Friday halaqa)" accessibilityLabel="Majlis name" style={input} />
        <Btn label="Create majlis" onPress={create} />
      </Card>
      {s.majlis.map(m => {
        const link = `athar://majlis/${m.code}`;
        return (
          <Card key={m.code}>
            <H>{m.name}</H>
            <P>Code: {m.code} · created {m.at}</P>
            <Image
              accessibilityLabel={`QR code for majlis ${m.name}`}
              source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(link)}` }}
              style={{ width: 220, height: 220, alignSelf: 'center', marginVertical: 10 }} />
            <Row>
              <Btn ghost label="Share invitation" onPress={() => Share.share({ message: `Assalamu alaikum — join our majlis “${m.name}” in Quran Tayiba with code ${m.code} (${link})` }).catch(() => {})} />
              <Btn ghost label="Remove" onPress={() => update({ majlis: s.majlis.filter(x => x.code !== m.code) })} />
            </Row>
          </Card>
        );
      })}
      <Card>
        <H>Join with a code</H>
        <TextInput value={join} onChangeText={setJoin} placeholder="Enter code" accessibilityLabel="Majlis code" autoCapitalize="characters" style={input} />
        <Btn label="Save majlis" onPress={() => {
          const c = join.trim().toUpperCase();
          if (c && !s.majlis.some(m => m.code === c)) update({ majlis: [{ name: 'Joined majlis', code: c, at: todayKey() }, ...s.majlis] });
          setJoin('');
        }} />
        <Muted>QR image is generated by api.qrserver.com from the invite link only (no personal data). Live attendance/chat needs accounts + moderation — gated. Offline QR generation is pending a bundled encoder.</Muted>
      </Card>
    </Screen>
  );
}

export function VisualQuran() {
  const { s, update, go, theme } = useApp();
  const modes = [
    { id: 'classic', label: 'Classic gold frame', note: 'Cream scripture card, gold rule' },
    { id: 'night', label: 'Night reading', note: 'Dark ground, soft contrast' },
    { id: 'large', label: 'Large type', note: 'Bigger Arabic for study' },
    { id: 'minimal', label: 'Minimal', note: 'No ornament, text first' },
  ];
  return (
    <Screen title="Visual Quran" sub="Reading looks · preview, then open the Mushaf">
      <ScriptureCard style={s.visualMode === 'night' ? { backgroundColor: '#101820' } : undefined}>
        <Text style={{ fontSize: s.visualMode === 'large' ? 30 : 22, lineHeight: s.visualMode === 'large' ? 52 : 40, textAlign: 'center', color: s.visualMode === 'night' ? '#F3E9CF' : theme.text }}>
          بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
        </Text>
        <Muted>Applied in the surah Reader (night ground, large type, minimal hides translation). The Mushaf reader keeps its own page colours/night/tajweed settings.</Muted>
      </ScriptureCard>
      {modes.map(m => (
        <Card key={m.id}>
          <P style={{ fontWeight: '800' }}>{m.label}{s.visualMode === m.id ? '  ✓ selected' : ''}</P>
          <Muted>{m.note}</Muted>
          <Btn ghost={s.visualMode === m.id} label={s.visualMode === m.id ? 'Selected — applied in Reader' : 'Apply this look'}
            onPress={() => update({ visualMode: m.id })} />
        </Card>
      ))}
      <Row>
        <Btn label="Open Reader" onPress={() => go('Reader', { surah: s.lastReadSurah })} /><Btn ghost label="Open Mushaf" onPress={() => go('Mushaf')} />
        <Btn ghost label="Design packs" onPress={() => go('Designs')} />
      </Row>
      <Muted>Licensed illustrated/visual editions are not bundled — no artwork is copied from reviewed apps (plan §14).</Muted>
    </Screen>
  );
}

export function LanguageDepth() {
  const { s, update, go } = useApp();
  const remaining = ['Deutsch', 'Português', 'Italiano', 'Nederlands', 'Polski', 'Українська', '中文', '日本語', '한국어', 'ไทย', 'Tiếng Việt', 'Kiswahili', 'Hausa', 'Yorùbá', 'አማርኛ', 'සිංහල', 'नेपाली', 'ਪੰਜਾਬੀ', 'ગુજરાતી', 'தமிழ்', 'తెలుగు'];
  return (
    <Screen title="Languages" sub={`33-language framework · ${LANGS.length} core packs live`}>
      <Card>
        <H>Available now (core UI pack)</H>
        {LANGS.map(l => (
          <Row key={l.code}>
            <P style={{ flex: 1 }}>{l.label} · {l.coverage}% core keys{l.rtl ? ' · RTL' : ''}{s.language === l.code ? '  ✓' : ''}</P>
            <Btn ghost label="Use" onPress={() => update({ language: l.code })} />
          </Row>
        ))}
        <Muted>Coverage = core UI strings only; most body content is still English. Packs are machine-assisted, pending native-speaker review — especially religious terminology.</Muted>
      </Card>
      <Card>
        <H>Bangla & Bahasa depth</H>
        <P>বাংলা (Bangla), Bahasa Indonesia and Bahasa Melayu core packs are live above. Depth — full body content, translation/tafsir packs and native review — is licensed/review work, not claimed as done.</P>
        <Row>
          <Btn ghost label="Use বাংলা" onPress={() => update({ language: 'bn' })} />
          <Btn ghost label="Use Bahasa Indonesia" onPress={() => update({ language: 'id' })} />
          <Btn ghost label="Use Bahasa Melayu" onPress={() => update({ language: 'ms' })} />
        </Row>
      </Card>
      <Card>
        <H>Remaining to 33 (planned)</H>
        <P>{remaining.join(' · ')}</P>
        <Muted>Each needs a reviewed core pack + RTL/layout QA where applicable. No unreviewed machine translation of sacred content (plan §14).</Muted>
        <Btn ghost label="Settings" onPress={() => go('Settings')} />
      </Card>
    </Screen>
  );
}

export function WidgetDesigner() {
  const { s, update, theme } = useApp();
  const styles = ['Emerald', 'Sand', 'Night', 'Gold frame'];
  const contents = ['Next prayer', 'Daily ayah', 'Khatmah wird', 'Dhikr goal'];
  const favs = ['Al-Kahf (Friday)', 'Ayat al-Kursi', 'Morning azkar', 'Daily ayah'];
  const bg = s.widgetStyle === 'Night' ? '#101820' : s.widgetStyle === 'Sand' ? '#EFE3C8' : s.widgetStyle === 'Gold frame' ? '#FBF3DC' : theme.deep;
  const fg = s.widgetStyle === 'Emerald' || s.widgetStyle === 'Night' ? '#FFFFFF' : theme.deep;
  return (
    <Screen title="Widget Designer" sub="Preview only · native widgets need a dev build">
      <View style={{ backgroundColor: bg, borderColor: theme.gold, borderWidth: 2, borderRadius: 24, padding: 20, marginVertical: 10 }}>
        <Text style={{ color: fg, fontWeight: '800', fontSize: 18 }}>{s.widgetContent}</Text>
        <Text style={{ color: fg, marginTop: 6 }}>Quran Tayiba · {s.widgetStyle}</Text>
        <Text style={{ color: fg, marginTop: 6 }}>Hijri icon preview: {new Date().toLocaleDateString('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
      </View>
      <Card>
        <H>Style</H>
        <Row>{styles.map(st => <Btn key={st} ghost={s.widgetStyle !== st} label={st} onPress={() => update({ widgetStyle: st })} />)}</Row>
        <H>Content</H>
        <Row>{contents.map(c => <Btn key={c} ghost={s.widgetContent !== c} label={c} onPress={() => update({ widgetContent: c })} />)}</Row>
        <H>Favourite widget rotation</H>
        {favs.map(f => (
          <Row key={f}>
            <P style={{ flex: 1 }}>{s.widgetFavs.includes(f) ? '✓' : '○'} {f}</P>
            <Btn ghost label={s.widgetFavs.includes(f) ? 'Remove' : 'Add'}
              onPress={() => update({ widgetFavs: s.widgetFavs.includes(f) ? s.widgetFavs.filter(x => x !== f) : [...s.widgetFavs, f] })} />
          </Row>
        ))}
        <Muted>Design, rotation list and Hijri-date icon are previewed and saved here. Real home-screen widgets, favourite rotation and a dynamic Hijri app icon need WidgetKit/Android widgets + store entitlements in an EAS dev build — scaffold exists in native-widgets/, unverified on hardware.</Muted>
      </Card>
    </Screen>
  );
}

export function GiftPool() {
  const { s, update, go } = useApp();
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const total = s.giftPool.reduce((a, g) => a + g.amount, 0);
  return (
    <Screen title="Engagement & Gift Pool" sub="Private intentions ledger · no custody, no payments">
      <Card>
        <H>Planned giving (your notes only)</H>
        {s.giftPool.map((g, i) => (
          <Row key={i}>
            <P style={{ flex: 1 }}>{g.label} — {g.amount}</P>
            <Btn ghost label="Share gift card" onPress={() => Share.share({ message: `A gift of charity has been planned in your name — may Allah accept it. (No amount shown.) — via Quran Tayiba` }).catch(() => {})} />
            <Btn ghost label="Remove" onPress={() => update({ giftPool: s.giftPool.filter((_, j) => j !== i) })} />
          </Row>
        ))}
        {!!s.giftPool.length && <Muted>Total planned in your notes: {total}. This is a personal ledger, not a balance held anywhere.</Muted>}
        <TextInput value={label} onChangeText={setLabel} placeholder="Cause / recipient (your words)" accessibilityLabel="Gift label" style={input} />
        <TextInput value={amount} onChangeText={setAmount} placeholder="Amount (your currency)" accessibilityLabel="Gift amount" keyboardType="numeric" style={input} />
        <Btn label="Add to pool notes" onPress={() => {
          const a = Number(amount);
          if (label.trim() && a > 0) { update({ giftPool: [...s.giftPool, { label: label.trim(), amount: a }] }); setLabel(''); setAmount(''); }
        }} />
        <Btn ghost label="Sadaqa hub" onPress={() => go('Sadaqa')} />
        <Muted>Quran Tayiba never holds charity funds and takes no commission (plan §14 refusals). Giving happens directly with vetted charities; engagement rewards/leaderboards are refused by design.</Muted>
      </Card>
    </Screen>
  );
}

export function CalmSounds() {
  const { s, update, go } = useApp();
  const choices = [
    { id: 'silent', label: 'Silent / vibrate', note: 'Default. No recording needed.' },
    { id: 'system', label: 'System sound', note: 'Uses your device notification sound for prayer alerts.' },
    { id: 'ney-oud', label: 'Ney / oud ambience', note: 'Licence pending — no recording bundled or streamed yet.' },
    { id: 'fajr-adhan', label: 'Special Fajr adhan', note: 'Licensed recording pending — not faked with another voice.' },
  ];
  return (
    <Screen title="Calm Sounds & Fajr Adhan" sub="Preference saved · recordings licence-pending">
      {choices.map(c => (
        <Card key={c.id}>
          <P style={{ fontWeight: '800' }}>{c.label}{s.soundChoice === c.id ? '  ✓ preferred' : ''}</P>
          <Muted>{c.note}</Muted>
          <Btn ghost={s.soundChoice === c.id} label={s.soundChoice === c.id ? 'Preferred' : 'Prefer this'}
            onPress={() => update({ soundChoice: c.id })} />
        </Card>
      ))}
      <Row>
        <Btn ghost label="Fajr alarm" onPress={() => go('Fajr')} />
        <Btn ghost label="Calm" onPress={() => go('Calm')} />
        <Btn ghost label="Prayer alerts" onPress={() => go('Prayer')} />
      </Row>
      <Muted>No ney/oud or adhan audio is bundled until a recording licence is verified; choosing those records your preference only and alerts keep the system sound. Nothing here plays a substitute recording under a licensed name.</Muted>
    </Screen>
  );
}

export function CarTv() {
  const { go } = useApp();
  return (
    <Screen title="Car & TV Preview" sub="Large-type layouts · native shells pending">
      <Card>
        <H>Car mode (parked only)</H>
        <P>Large targets for prayer and adhkar when parked. Never use while driving — voice-first car integration (CarPlay/Android Auto) needs native entitlements and a dev build.</P>
        <Row>
          <Btn label="Prayer" onPress={() => go('Prayer')} />
          <Btn ghost label="Athkar" onPress={() => go('Athkar')} />
          <Btn ghost label="Qibla" onPress={() => go('Qibla')} />
        </Row>
      </Card>
      <Card>
        <H>TV app (10-foot preview)</H>
        <P>Big-type reading and audio for the living room. A real tvOS/Android TV app needs the native shell (plan R+3); this preview opens the same content large.</P>
        <Row>
          <Btn label="Open Mushaf" onPress={() => go('Mushaf')} />
          <Btn ghost label="Audio catalogue" onPress={() => go('Audio')} />
          <Btn ghost label="Desk clock" onPress={() => go('DeskClock')} />
        </Row>
      </Card>
      <Muted>Capability honesty (plan §14): no promise of car/TV delivery the platform cannot yet provide.</Muted>
    </Screen>
  );
}
