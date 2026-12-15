import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { Screen, Card, ArchHero, H, P, Muted, Btn, Row, Tile, Badge } from '../components/ui';
import { fetchPrayer, nextPrayer, formatCountdown, PRAYER_ORDER, qiblaBearing, distanceToKaabaKm, PrayerData } from '../services/api';
import { useApp } from '../store/AppContext';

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
  const { theme } = useApp();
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
      <Muted>{status} Magnetometer headings need calibration away from metal; verify with a known landmark. Map/AR modes need a maps licence.</Muted>
    </Screen>
  );
}

export function Fajr() {
  const [challenge, setChallenge] = useState('Dhikr tap');
  return (
    <Screen title="Fajr Alarm" sub="Honest labelling: a reminder, not a system alarm, under iOS limits">
      <Row>
        {['Dhikr tap', 'Daily ayah', 'Type phrase', 'None'].map(c => (
          <Btn key={c} ghost={challenge !== c} label={c} onPress={() => setChallenge(c)} />
        ))}
      </Row>
      <Card>
        <H>Wake challenge: {challenge}</H>
        <P>
          Scheduling is not wired yet — this screen is the design placeholder. It needs
          expo-notifications scheduling + permission flow, tested on a real device.
        </P>
      </Card>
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
