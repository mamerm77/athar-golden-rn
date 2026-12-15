import React, { useEffect, useState } from 'react';
import { Text, View, TextInput, Linking, Vibration, Platform } from 'react-native';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { Screen, Card, ArchHero, H, P, Muted, Btn, Row, Tile, Badge } from '../components/ui';
import { fetchPrayer, nextPrayer, formatCountdown, PRAYER_ORDER, qiblaBearing, distanceToKaabaKm, PrayerData } from '../services/api';
import { useApp, todayKey } from '../store/AppContext';
import { scheduleFajrReminder } from '../services/tools';

const FALLBACK = { Fajr: '05:33', Sunrise: '06:53', Dhuhr: '12:16', Asr: '15:14', Maghrib: '17:34', Isha: '18:54' };

export function Prayer() {
  const { s, theme } = useApp();
  const [d, setD] = useState<PrayerData | null>(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    fetchPrayer(s.city, s.country, s.prayerMethod).then(setD).catch(() => setError(true));
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, [s.city, s.country, s.prayerMethod]);
  const t = d?.timings || FALLBACK;
  const next = nextPrayer(t, now);
  return (
    <Screen title="Prayer" sub={`${s.city}, ${s.country} · Aladhan method ${s.prayerMethod} · change in Me → Settings`}>
      <ArchHero>
        <Badge label="NEXT PRAYER" />
        <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 10 }}>{next.name} {next.time}</Text>
        <Text style={{ color: theme.gold, fontSize: 17, fontWeight: '700', marginTop: 4 }}>
          {formatCountdown(next.inMinutes)}{next.tomorrow ? ' (tomorrow)' : ''}
        </Text>
        {!!d?.date?.hijri && (
          <Text style={{ color: '#E8E3D0', marginTop: 8 }}>
            {d.date.hijri.day} {d.date.hijri.month.en} {d.date.hijri.year} AH
          </Text>
        )}
      </ArchHero>
      {error && <Muted>Offline — showing example Dubai times. Live times need a connection until offline calculation lands.</Muted>}
      {PRAYER_ORDER.map(k => (
        <Card key={k} style={k === next.name ? { borderColor: theme.gold, borderWidth: 2 } : undefined}>
          <Row>
            <Text style={{ fontWeight: '800', fontSize: 18, color: theme.text }}>{k}</Text>
            {k === next.name && <Badge label="NEXT" />}
            <Text style={{ marginLeft: 'auto', fontSize: 18, color: theme.text }}>{(t[k] || '').slice(0, 5)}</Text>
          </Row>
        </Card>
      ))}
      <Card>
        <H>Forbidden prayer windows</H>
        <P>After Fajr until shortly after sunrise · at zenith · after Asr until Maghrib. Sourced explainer with exceptions — scholarly review before release.</P>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Tile label="Qibla" route="Qibla" />
        <Tile label="Mosques" route="Mosques" />
        <Tile label="Timetable" route="Timetable" />
        <Tile label="Tools" route="Tools" />
        <Tile label="Fajr Alarm" route="Fajr" />
        <Tile label="Ramadan" route="Ramadan" />
        <Tile label="Tracker" route="Tracker" />
      </View>
      <Muted>Nearby mosques: OpenStreetMap data (ODbL) via Overpass — see Mosques. Halal finder still needs a places licence.</Muted>
    </Screen>
  );
}

export function Qibla() {
  const { s, update, theme } = useApp();
  const [bearing, setBearing] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState('Tap “Use my location” for a live bearing. Dubai example: 258° · 1,631 km.');

  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    Magnetometer.isAvailableAsync()
      .then(available => {
        if (!available) return;
        Magnetometer.setUpdateInterval(200);
        sub = Magnetometer.addListener(({ x, y }) => {
          let h = Math.atan2(y, x) * (180 / Math.PI);
          h = (h + 360) % 360;
          setHeading(Math.round(h));
        });
      })
      .catch(() => {});
    return () => sub?.remove();
  }, []);

  const locate = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setStatus('Location permission denied — showing the Dubai example bearing only.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = pos.coords;
      update({ qiblaLat: latitude, qiblaLon: longitude });
      setBearing(Math.round(qiblaBearing(latitude, longitude)));
      setDistance(distanceToKaabaKm(latitude, longitude));
      setStatus('Live bearing from your location. Location stays on this device.');
    } catch {
      setStatus('Could not get location — showing the Dubai example bearing only.');
    }
  };

  const target = bearing ?? 258;
  const turn = heading === null ? null : ((target - heading + 540) % 360) - 180;
  return (
    <Screen title="Qibla" sub="Compass bearing to the Kaaba">
      <ArchHero>
        <Badge label={bearing === null ? 'EXAMPLE · DUBAI' : 'YOUR LOCATION'} />
        <Text style={{ color: '#fff', fontSize: 56, fontWeight: '800', marginTop: 12 }}>{target}°</Text>
        <Text style={{ color: '#E8E3D0' }}>{(distance ?? 1631).toLocaleString()} km to the Kaaba</Text>
        {heading !== null && turn !== null ? (
          <Text style={{ color: theme.gold, fontSize: 17, fontWeight: '700', marginTop: 10 }}>
            Heading {heading}° · turn {turn > 0 ? `right ${Math.abs(turn)}°` : turn < 0 ? `left ${Math.abs(turn)}°` : '— facing Qibla'}
          </Text>
        ) : (
          <Text style={{ color: 'rgba(255,255,255,0.75)', marginTop: 10 }}>
            Compass heading unavailable here (web/simulator) — bearing above is still exact.
          </Text>
        )}
      </ArchHero>
      <Btn label="Use my location" onPress={locate} />
      <Row>
        {['Compass', 'Globe', 'Map', 'Blind'].map(m => (
          <Btn key={m} ghost={s.qiblaMode !== m} label={m} onPress={() => update({ qiblaMode: m })} />
        ))}
      </Row>
      {s.qiblaMode === 'Globe' && (() => {
        // Orthographic projection centred on the user: Kaaba dot + great-circle arc points.
        const lat0 = (s.qiblaLat * Math.PI) / 180, lon0 = (s.qiblaLon * Math.PI) / 180;
        const proj = (lat: number, lon: number) => {
          const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
          const x = Math.cos(la) * Math.sin(lo - lon0);
          const y = Math.cos(lat0) * Math.sin(la) - Math.sin(lat0) * Math.cos(la) * Math.cos(lo - lon0);
          const visible = Math.sin(lat0) * Math.sin(la) + Math.cos(lat0) * Math.cos(la) * Math.cos(lo - lon0) > 0;
          return { x, y, visible };
        };
        const k = proj(21.4225, 39.8262);
        const arc = Array.from({ length: 13 }, (_, i) => {
          const f = i / 12;
          return proj(s.qiblaLat + (21.4225 - s.qiblaLat) * f, s.qiblaLon + (39.8262 - s.qiblaLon) * f);
        }).filter(pt => pt.visible);
        const R = 110;
        return (
          <Card>
            <H>Globe view (computed)</H>
            <View style={{ width: R * 2, height: R * 2, borderRadius: R, borderWidth: 2, borderColor: theme.gold, alignSelf: 'center', backgroundColor: theme.surface }}>
              {arc.map((pt, i) => (
                <View key={i} style={{ position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: theme.primary, left: R + pt.x * R - 3, top: R - pt.y * R - 3 }} />
              ))}
              <View style={{ position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: theme.gold, left: R - 7, top: R - 7 }} />
              {k.visible && <View style={{ position: 'absolute', width: 16, height: 16, borderRadius: 3, backgroundColor: theme.deep, left: R + k.x * R - 8, top: R - k.y * R - 8 }} />}
            </View>
            <Muted>Centre dot = you ({s.qiblaLat.toFixed(2)}, {s.qiblaLon.toFixed(2)}); dark square = Kaaba{k.visible ? '' : ' (over the horizon from here — follow the bearing)'}; arc = shortest path. Computed on device, no map artwork copied.</Muted>
          </Card>
        );
      })()}
      {s.qiblaMode === 'Map' && (
        <Card>
          <H>Satellite / map view</H>
          <P>Open your position and the Kaaba direction in a map app. Bearing from here: {target}°.</P>
          <Row>
            <Btn ghost label="OpenStreetMap" onPress={() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${s.qiblaLat}&mlon=${s.qiblaLon}#map=15/${s.qiblaLat}/${s.qiblaLon}`).catch(() => {})} />
            <Btn ghost label="Google satellite" onPress={() => Linking.openURL(`https://www.google.com/maps/@${s.qiblaLat},${s.qiblaLon},17z/data=!3m1!1e3`).catch(() => {})} />
            <Btn ghost label="Directions to Kaaba" onPress={() => Linking.openURL('https://www.google.com/maps/dir/?api=1&destination=21.4225,39.8262').catch(() => {})} />
          </Row>
          <Muted>Map imagery belongs to its provider and opens externally; nothing is bundled. AR overlay needs a camera/dev build — not claimed.</Muted>
        </Card>
      )}
      {s.qiblaMode === 'Blind' && (
        <Card>
          <H>Blind / low-vision guidance</H>
          <P style={{ fontSize: 26, fontWeight: '800' }}>
            {turn === null ? `Face ${target} degrees` : Math.abs(turn) <= 5 ? 'Facing Qibla' : `Turn ${turn > 0 ? 'right' : 'left'} ${Math.abs(turn)} degrees`}
          </P>
          <P>Qibla is {target}° ({['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(target / 45) % 8]}), {(distance ?? 1631).toLocaleString()} km away.</P>
          <Row>
            <Btn ghost label="Vibrate guidance" onPress={() => { if (Platform.OS !== 'web') Vibration.vibrate(turn !== null && Math.abs(turn) <= 5 ? [0, 400] : [0, 120, 120, 120]); }} />
            <Btn ghost label="Large bearing" onPress={() => update({ qiblaMode: 'Compass' })} />
          </Row>
          <Muted>Long vibration = aligned; three short pulses = keep turning. Works with your screen reader — every control is labelled. Compass calibration still applies.</Muted>
        </Card>
      )}
      <Muted>{status} Magnetometer headings need calibration away from metal; verify with a known landmark.</Muted>
    </Screen>
  );
}

export function Fajr() {
  const { s, update } = useApp();
  const [taps, setTaps] = useState(0);
  const [typed, setTyped] = useState('');
  const [holdMsg, setHoldMsg] = useState('');
  const [msg, setMsg] = useState('');
  const [fajrTime, setFajrTime] = useState('');
  useEffect(() => { fetchPrayer(s.city, s.country, s.prayerMethod).then(d => setFajrTime((d.timings.Fajr || '').slice(0, 5))).catch(() => {}); }, [s.city, s.country, s.prayerMethod]);
  const challenge = s.fajrChallenge || 'Dhikr tap';
  const complete = (how: string) => {
    update({ fajrLog: [`${todayKey()} ${how}`, ...(s.fajrLog || [])].slice(0, 30) });
    setMsg(`Challenge complete (${how}) — may Allah bless your Fajr. Logged privately.`);
    setTaps(0); setTyped('');
  };
  return (
    <Screen title="Fajr Alarm" sub="Honest labelling: a local reminder, not a system alarm, under iOS/Android limits">
      <Card>
        <H>Fajr reminder {fajrTime ? `· Fajr ${fajrTime} in ${s.city}` : ''}</H>
        <P>{s.fajrReminder ? 'On — next Fajr scheduled (system sound; no licensed adhan recording bundled).' : 'Off.'}</P>
        <Btn ghost={s.fajrReminder} label={s.fajrReminder ? 'Turn Fajr reminder off' : 'Turn Fajr reminder on'}
          onPress={async () => { const on = !s.fajrReminder; update({ fajrReminder: on }); setMsg(await scheduleFajrReminder(on, fajrTime, s.city)); }} />
        {!!msg && <Muted>{msg}</Muted>}
      </Card>
      <Row>
        {['Dhikr tap', 'Type phrase', 'Hold steady', 'None'].map(c => (
          <Btn key={c} ghost={challenge !== c} label={c} onPress={() => update({ fajrChallenge: c })} />
        ))}
      </Row>
      <Card>
        <H>Wake challenge: {challenge}</H>
        {challenge === 'Dhikr tap' && (<>
          <P>Tap 33 times with presence. {taps}/33</P>
          <Btn label={`Count (${taps}/33)`} onPress={() => { const n = taps + 1; if (n >= 33) complete('dhikr tap ×33'); else setTaps(n); }} />
        </>)}
        {challenge === 'Type phrase' && (<>
          <P>Type: Bismillah</P>
          <TextInput value={typed} onChangeText={setTyped} placeholder="Type the phrase…" accessibilityLabel="Type Bismillah"
            style={{ borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48 }} />
          <Btn label="Done" onPress={() => typed.trim().toLowerCase() === 'bismillah' ? complete('type phrase') : setMsg('Not yet — type “Bismillah”.')} />
        </>)}
        {challenge === 'Hold steady' && (<>
          <P>Press and hold the button, breathing slowly. Accessible alternative to maths/shake dismissal.</P>
          <Btn label="Hold here (long-press)" onPress={() => setHoldMsg('Keep holding… use a long press.')} />
          <View>
            <Text accessibilityRole="button" accessibilityLabel="Long press to complete hold challenge"
              onLongPress={() => complete('hold steady')} style={{ padding: 16, fontWeight: '800', textAlign: 'center' }}>
              Long-press this area to complete
            </Text>
          </View>
          {!!holdMsg && <Muted>{holdMsg}</Muted>}
        </>)}
        {challenge === 'None' && <P>No challenge — the reminder simply opens the app. <Text onPress={() => complete('no challenge')} style={{ fontWeight: '800' }}>Mark awake</Text></P>}
        <Muted>Every challenge has an accessible equivalent; maths-only and shake-only dismissal are refused (plan §14). Practice here any time — completion is logged privately, never as a streak.</Muted>
      </Card>
      {!!(s.fajrLog || []).length && <Card><H>Recent Fajr completions</H>{s.fajrLog.slice(0, 7).map((x, i) => <P key={i}>{x}</P>)}</Card>}
    </Screen>
  );
}

export function Ramadan() {
  return (
    <Screen title="Ramadan" sub="Countdown · suhoor/iftar · fasting tracker">
      <Card>
        <H>Ramadan hub — placeholder</H>
        <P>
          Suhoor/iftar come from the Prayer tab timings. Countdown, taraweeh tracker and
          last-ten-nights content land with the Hijri calendar pack. Make-up fasts are
          tracked today in Me → Tracker.
        </P>
      </Card>
    </Screen>
  );
}
