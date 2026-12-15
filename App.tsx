import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/store/AppContext';
import Home from './src/screens/Home';
import { Quran, Reader, Mushaf, Deck } from './src/screens/Quran';
import { Books, AudioCatalogue, Playlists, AyahDetail } from './src/screens/Library';
import { useFonts, NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic';
import { Dhikr, AzkarSet, Tasbih, Rabbana, Hadith, Personal } from './src/screens/Dhikr';
import { Tools, Athkar, HisnChapter, Khatmah, Timetable, Mosques, Statistics, Names99, Hijri } from './src/screens/Tools';
import { Prayer, Qibla, Fajr, Ramadan } from './src/screens/Prayer';
import { Me, Tracker, Zakat, Calm, Foundations, Sadaqa, Settings } from './src/screens/Me';
import Designs from './src/screens/Designs';
import { Index, Feature } from './src/screens/FeatureIndex';

// Blueprint §3.1: five tabs, forever. Designs lives in Me → Look & Feel;
// the Feature Index is an internal QA route, never shipped navigation.
const TABS = ['Home', 'Quran', 'Dhikr', 'Prayer', 'Me'];

function Shell() {
  const { route, go, theme, tab, setTab } = useApp();
  const screen = () => {
    switch (route.name) {
      case 'Quran': return <Quran />;
      case 'Reader': return <Reader params={route.params} />;
      case 'Mushaf': return <Mushaf />;
      case 'Deck': return <Deck />;
      case 'Books':
      case 'Catalogue': return <Books />; // canonical home: Quran tab
      case 'Audio': return <AudioCatalogue />;
      case 'Playlists': return <Playlists />;
      case 'AyahDetail': return <AyahDetail params={route.params} />;
      case 'Dhikr': return <Dhikr />;
      case 'AzkarSet': return <AzkarSet params={route.params} />;
      case 'Tasbih': return <Tasbih />;
      case 'Rabbana': return <Rabbana />;
      case 'Names': return <Names99 />;
      case 'Tools': return <Tools />;
      case 'Athkar': return <Athkar />;
      case 'HisnChapter': return <HisnChapter params={route.params} />;
      case 'Timetable': return <Timetable />;
      case 'Mosques': return <Mosques />;
      case 'Statistics': return <Statistics />;
      case 'Hijri': return <Hijri />;
      case 'Hadith': return <Hadith />;
      case 'Personal': return <Personal />;
      case 'Prayer': return <Prayer />;
      case 'Qibla': return <Qibla />;
      case 'Fajr': return <Fajr />;
      case 'Ramadan': return <Ramadan />;
      case 'Me': return <Me />;
      case 'Tracker': return <Tracker />;
      case 'Khatmah': return <Khatmah />;
      case 'Zakat': return <Zakat />;
      case 'Calm': return <Calm />;
      case 'Foundations': return <Foundations />;
      case 'Sadaqa': return <Sadaqa />;
      case 'Settings': return <Settings />;
      case 'Designs': return <Designs />; // reached via Me → Look & Feel only
      case 'Index': return <Index />; // internal QA only
      case 'Feature': return <Feature params={route.params} />;
      default: return <Home />;
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {screen()}
      <View
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row',
          backgroundColor: theme.deep, paddingTop: 8, paddingBottom: 22,
          borderTopWidth: 1, borderTopColor: theme.gold,
        }}>
        {TABS.map(name => {
          const selected = tab === name;
          return (
            <TouchableOpacity
              key={name}
              accessibilityRole="tab"
              accessibilityLabel={name}
              accessibilityState={{ selected }}
              style={{ flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center' }}
              onPress={() => { setTab(name); go(name); }}>
              <View
                style={{
                  width: 30, height: 30, borderRadius: 15, borderWidth: 1.5,
                  borderColor: selected ? theme.gold : 'rgba(255,255,255,0.45)',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                <Text style={{ color: selected ? theme.gold : '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                  {name.charAt(0)}
                </Text>
              </View>
              <Text style={{ color: selected ? theme.gold : '#FFFFFF', fontSize: 11.5, fontWeight: '700', marginTop: 3 }}>
                {name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
export default function App() {
  // Bundled Noto Naskh Arabic (SIL OFL 1.1) for vowelled text — ATH-01 lesson.
  useFonts({ NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold });
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
