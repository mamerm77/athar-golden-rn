import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/store/AppContext';
import Home from './src/screens/Home';
import { Quran, Reader, Deck } from './src/screens/Quran';
import { Mushaf } from './src/screens/Mushaf';
import { Books, AudioCatalogue, Playlists, AyahDetail } from './src/screens/Library';
import { useFonts, NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic';
import { Dhikr, AzkarSet, Tasbih, Rabbana, Hadith, Personal } from './src/screens/Dhikr';
import { Tools, Athkar, HisnChapter, Khatmah, Timetable, Mosques, Statistics, Names99, Hijri } from './src/screens/Tools';
import { Prayer, Qibla, Fajr, Ramadan } from './src/screens/Prayer';
import { Me, Tracker, Zakat, Calm, Foundations, Sadaqa, Settings } from './src/screens/Me';
import Designs from './src/screens/Designs';
import { Learn, Qaida, QaidaLesson, Kids, Hajj, Offline, Widgets } from './src/screens/Education';
import { HadithLibrary, HadithCollection, HadithSection, QuranSearch, TopicDetail, VerseVideo } from './src/screens/Phase5';
import { t, isRTL, StringKey } from './src/i18n';
import { Index, Feature } from './src/screens/FeatureIndex';
import { Directory, FeatureDoor, Friday, Archive, Events, Nearby, RamadanMode, Pathways } from './src/screens/Tayiba';
import { MushafLibrary, PdfViewer } from './src/screens/MushafLibrary';
import { DeskClock, ShareCards, HifzReview, Journal, FocusMode, MoreTools } from './src/screens/Phase8';
import { Phase9Hub, FamilyCircle, Schools, RootGalaxy, TafsirLibrary, TasbihNotes, TimetablePdf, MasjidMode, LegacyLetters, TouchCloth, SharePrivacy } from './src/screens/Phase9';
import { Phase10Hub, TopicColours, GroupKhatmah, MajlisQR, VisualQuran, LanguageDepth, WidgetDesigner, GiftPool, CalmSounds, CarTv } from './src/screens/Phase10';
import { Phase12Hub } from './src/screens/Phase12';
import { QulCatalogue } from './src/screens/QulCatalogue';
import { Morphology } from './src/screens/Morphology';
import { loadDigitalKhattFonts } from './src/services/dkFonts';
import { Phase13Hub, DecisionBrief, VoiceCommands, MutashabihatLab, MajlisStudio, CompanionStudio, CharityCheck, UserAudio, OfflinePlanner, LanguageRequests, RootLab, TajweedLab, StudyProgress, WidgetExport, VideoStudio, CatalogueHealth, MushafEditions, PrintStudio, ArQibla, HadithStudy, HisnPlan, QaidaReport, TopicLab } from './src/screens/Phase13';

// Blueprint §3.1: five tabs, forever. Designs lives in Me → Look & Feel;
// the Feature Index is an internal QA route, never shipped navigation.
const TABS = ['Home', 'Quran', 'Dhikr', 'Prayer', 'Me'];

function Shell() {
  const { route, go, theme, tab, setTab, s } = useApp();
  // Phase 4 deep links (Spotlight/shortcut groundwork): athar://surah/112,
  // athar://prayer, athar://khatmah, athar://athkar, athar://learn, athar://qibla
  useEffect(() => {
    const handle = (url: string | null | undefined) => {
      if (!url) return;
      const m = url.replace(/^athar(golden)?:\/\//, '').split(/[/?#]/).filter(Boolean);
      const [head, arg] = m;
      if (head === 'surah' && arg) { setTab('Quran'); go('Reader', { surah: Number(arg) || 1 }); }
      else if (head === 'prayer') { setTab('Prayer'); go('Prayer'); }
      else if (head === 'qibla') { setTab('Prayer'); go('Qibla'); }
      else if (head === 'khatmah') { setTab('Me'); go('Khatmah'); }
      else if (head === 'athkar') { setTab('Dhikr'); go('Athkar'); }
      else if (head === 'learn') { setTab('Me'); go('Learn'); }
      else if (head === 'hajj') { setTab('Me'); go('Hajj'); }
      else if (head === 'hadith') { setTab('Dhikr'); go('Hadith'); }
      else if (head === 'search') { setTab('Quran'); go('Search'); }
      else if (head === 'majlis') { setTab('Me'); go('MajlisStudio'); }
      else if (head === 'voice') { setTab('Quran'); go('VoiceCommands'); }
      else if (head === 'qul') { setTab('Quran'); go('QulCatalogue'); }
      else if (head === 'morphology') { setTab('Quran'); go('Morphology'); }
    };
    Linking.getInitialURL().then(handle).catch(() => {});
    const sub = Linking.addEventListener('url', e => handle(e.url));
    return () => sub.remove();
  }, []);
  const screen = () => {
    switch (route.name) {
      case 'Quran': return <Quran />;
      case 'Reader': return <Reader params={route.params} />;
      case 'Mushaf': return <Mushaf params={route.params} />;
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
      case 'Hadith': return <HadithLibrary />;
      case 'HadithSeed': return <Hadith />;
      case 'HadithCollection': return <HadithCollection params={route.params} />;
      case 'HadithSection': return <HadithSection params={route.params} />;
      case 'Search': return <QuranSearch />;
      case 'TopicDetail': return <TopicDetail params={route.params} />;
      case 'VerseVideo': return <VerseVideo params={route.params} />;
      case 'Personal': return <Personal />;
      case 'Prayer': return <Prayer />;
      case 'Qibla': return <Qibla />;
      case 'Fajr': return <Fajr />;
      case 'Ramadan': return <RamadanMode />;
      case 'Me': return <Me />;
      case 'Tracker': return <Tracker />;
      case 'Khatmah': return <Khatmah />;
      case 'Zakat': return <Zakat />;
      case 'Calm': return <Calm />;
      case 'Foundations': return <Pathways />;
      case 'Sadaqa': return <Sadaqa />;
      case 'Settings': return <Settings />;
      case 'Learn': return <Learn />;
      case 'Qaida': return <Qaida params={route.params} />;
      case 'QaidaLesson': return <QaidaLesson params={route.params} />;
      case 'Kids': return <Kids />;
      case 'Hajj': return <Hajj />;
      case 'Offline': return <Offline />;
      case 'Widgets': return <Widgets />;
      case 'Designs': return <Designs />; // reached via Me → Look & Feel only
      case 'Index': return <Index />; // internal QA only
      case 'Feature': return <Feature params={route.params} />;
      case 'Directory': return <Directory />;
      case 'FeatureDoor': return <FeatureDoor params={route.params} />;
      case 'Friday': return <Friday />;
      case 'Archive': return <Archive />;
      case 'Events': return <Events />;
      case 'Nearby': return <Nearby />;
      case 'MushafLibrary': return <MushafLibrary />;
      case 'PdfViewer': return <PdfViewer params={route.params} />;
      case 'DeskClock': return <DeskClock />;
      case 'ShareCards': return <ShareCards />;
      case 'HifzReview': return <HifzReview />;
      case 'Journal': return <Journal />;
      case 'FocusMode': return <FocusMode />;
      case 'MoreTools': return <MoreTools />;
      case 'Phase9': return <Phase9Hub />;
      case 'FamilyCircle': return <FamilyCircle />;
      case 'Schools': return <Schools />;
      case 'RootGalaxy': return <RootGalaxy />;
      case 'TafsirLibrary': return <TafsirLibrary />;
      case 'TasbihNotes': return <TasbihNotes />;
      case 'TimetablePdf': return <TimetablePdf />;
      case 'MasjidMode': return <MasjidMode />;
      case 'LegacyLetters': return <LegacyLetters />;
      case 'TouchCloth': return <TouchCloth />;
      case 'SharePrivacy': return <SharePrivacy />;
      case 'Phase10': return <Phase10Hub />;
      case 'TopicColours': return <TopicColours />;
      case 'GroupKhatmah': return <GroupKhatmah />;
      case 'MajlisQR': return <MajlisQR />;
      case 'VisualQuran': return <VisualQuran />;
      case 'LanguageDepth': return <LanguageDepth />;
      case 'WidgetDesigner': return <WidgetDesigner />;
      case 'GiftPool': return <GiftPool />;
      case 'CalmSounds': return <CalmSounds />;
      case 'CarTv': return <CarTv />;
      case 'Phase12': return <Phase12Hub />;
      case 'QulCatalogue': return <QulCatalogue />;
      case 'Morphology': return <Morphology params={route.params} />;
      case 'Phase13': return <Phase13Hub />;
      case 'DecisionBrief': return <DecisionBrief />;
      case 'VoiceCommands': return <VoiceCommands />;
      case 'MutashabihatLab': return <MutashabihatLab />;
      case 'MajlisStudio': return <MajlisStudio />;
      case 'CompanionStudio': return <CompanionStudio />;
      case 'CharityCheck': return <CharityCheck />;
      case 'UserAudio': return <UserAudio />;
      case 'OfflinePlanner': return <OfflinePlanner />;
      case 'LanguageRequests': return <LanguageRequests />;
      case 'RootLab': return <RootLab />;
      case 'TajweedLab': return <TajweedLab />;
      case 'StudyProgress': return <StudyProgress />;
      case 'WidgetExport': return <WidgetExport />;
      case 'VideoStudio': return <VideoStudio />;
      case 'CatalogueHealth': return <CatalogueHealth />;
      case 'MushafEditions': return <MushafEditions />;
      case 'PrintStudio': return <PrintStudio />;
      case 'ArQibla': return <ArQibla />;
      case 'HadithStudy': return <HadithStudy />;
      case 'HisnPlan': return <HisnPlan />;
      case 'QaidaReport': return <QaidaReport />;
      case 'TopicLab': return <TopicLab />;
      default: return <Home />;
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {screen()}
      <View
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: isRTL(s.language) ? 'row-reverse' : 'row',
          backgroundColor: theme.deep, paddingTop: 8, paddingBottom: 22,
          borderTopWidth: 1, borderTopColor: theme.gold,
        }}>
        {TABS.map(name => {
          const selected = tab === name;
          return (
            <TouchableOpacity
              key={name}
              accessibilityRole="tab"
              accessibilityLabel={t(s.language, name as StringKey)}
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
                {t(s.language, name as StringKey)}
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
  // DigitalKhatt Old Madina + IndoPak (SIL OFL 1.1, via QUL CDN) for the
  // bundled Madani DK V1 / Indo-Pak 15 page layouts — see QUL-CREDITS.md.
  useFonts({
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_700Bold,
  });
  useEffect(() => { loadDigitalKhattFonts(); }, []);
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
