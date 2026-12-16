import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemePack, themeById } from '../theme/themes';

export type Route = { name: string; params?: any };
export type State = {
  themeId: string; bookmarks: string[]; notes: Record<string, string>;
  marks: Record<string, string>; prayed: Record<string, boolean>;
  qada: Record<string, number>; fasts: number; istighfar: number;
  personalDuas: string[]; customAzkar: string[]; lovedOnes: string[];
  ledger: { label: string; amount: number }[];
  lastRead: string; lastReadSurah: number; lastReadAyah: number;
  playlist: string[]; mushafPositions: Record<string, number>; journal: string[];
  language: 'en' | 'ar' | 'ur' | 'id' | 'tr' | 'fr' | 'ms' | 'bn' | 'hi' | 'fa' | 'ru' | 'es'; city: string; country: string; prayerMethod: number;
  readerFontSize: number; khatmahDays: number; khatmahStartPage: number;
  khatmahDoneOn: string; tasbihTotal: number;
  // Phase 2: Books + Audio selections. Edition identifiers are AlQuran Cloud
  // ids; tafsirSource is 'alquran:<id>' or 'qf:<id>' (Quran Foundation).
  translationEdition: string; translationName: string;
  tafsirSource: string; tafsirName: string;
  reciterEdition: string; reciterName: string;
  playlists: { id: string; name: string; items: string[] }[];
  downloads: Record<string, string>; // 'surah:<edition>:<n>' -> local file uri
  repeatAyah: number; // 1 = once; 0 = loop passage
  // Phase 3: Tools / Khatmah / Athkar. Activity is credited only on real
  // completion/taps (ATH-05 honest crediting — never on screen open).
  favHisn: number[]; // Hisn chapter ids
  favNames: number[];
  activity: Record<string, { adhkar: number; tasbih: number; pages: number; verses: number; prayers: number }>;
  khatmah: { days: number; startPage: number; startDate: string; done: string[]; history: { days: number; finishedOn: string }[] } | null;
  tasbihGoal: number;
  khatmahHistory: { days: number; finishedOn: string }[];
  notif: { adhan: boolean; khatmah: boolean; hour: number; minute: number };
  // Phase 4: education progress (credited only on real completion/quiz answers)
  qaidaDone: string[]; kidsStars: number;
  hajjCheck: Record<string, boolean>; tawafCount: number; saiCount: number;
  favHadith: string[]; // Phase 5: 'collection:number'
  // Mushaf page reader (Hafs Madani). mushafPage 0 = unset (fall back to
  // mushafPositions.hafs); mushafNight mirrors mushafBg === 'night'.
  mushafPage: number;
  mushafBg: 'cream' | 'white' | 'sepia' | 'night';
  mushafNight: boolean;
  mushafTajweed: boolean;
  mushafMode: 'page' | 'scroll';
  // Sync-ready reading position model (no backend yet): last writer wins by
  // updatedAt when a sync service lands.
  readingSync: { updatedAt: number; surah: number; ayah: number; page: number } | null;
  fastingLog: Record<string, boolean>; pathwayDone: string[]; // Phase 7 Tayiba
  favMushafs: number[]; lastMushaf: number; prefTranslationMushaf: string;
  downloadedTranslations: Record<number, { uri: string; sizeMB: number; at: number }>;
  mistakeLog: string[]; simpleMode: boolean; // Phase 8
  // Phase 9: local family/schools, notes, letters, masjid, share privacy
  familyMembers: string[]; familyCheckins: Record<string, boolean>;
  classStudents: string[]; classDone: Record<string, boolean>;
  tasbihNotes: string[]; khutbahNotes: string[];
  legacyLetters: { to: string; body: string; at: string }[];
  masjidCheck: Record<string, boolean>; hideCounts: boolean;
  // Phase 10: topic colours, group khatmah, majlis, visual, widgets, gifts, sounds
  topicColours: boolean; groupMembers: string[]; groupDone: Record<number, boolean>;
  majlis: { name: string; code: string; at: string }[]; visualMode: string;
  widgetStyle: string; widgetContent: string; widgetFavs: string[];
  giftPool: { label: string; amount: number }[]; soundChoice: string;
  // Phase 11: deepen Partial -> Live (all local-first, persisted)
  onboarded: boolean; counterStyle: string;
  fridayCheck: Record<string, boolean>; fridayReminder: boolean; fridayReminderHour: number;
  eventReminders: string[]; archiveCache: Record<string, { ar: string; en: string; ref: string; surah: number; ayah: number }>;
  prayedHistory: Record<string, Record<string, boolean>>; qadaLog: string[];
  journalDone: string[]; duaDone: Record<string, string>;
  hifzDue: Record<string, { due: string; interval: number; reps: number }>;
  mistakeDone: string[]; tadabburLog: string[];
  clock24: boolean; clockSeconds: boolean; focusLog: string[]; focusPreset: number;
  errorReports: { at: string; category: string; body: string }[];
  masjidSessions: string[]; touchClothPref: boolean; touchClothLast: string;
  playlistRepeat: number; // 1 once, 2/3 repeat queue, 0 loop until stopped
  recentSearches: string[];
  // Phase 12: deepen Partial (all local-first, persisted)
  readerMode: 'ayah' | 'flowing' | 'focus'; readerToolbar: string[];
  // Continuous full-Quran reading is the Reader default (Amer, 2026-12-16):
  // scrolling appends the next surah through 114. Off = single surah only.
  // Persisted state saved before this field existed merges over init, so it
  // defaults to true.
  continuousReader: boolean;
  showTranslation: boolean; readerLineHeight: number;
  favPlaces: string[]; favBooks: string[]; recentBooks: string[];
  bookShelves: Record<string, string>;
  qaidaPractice: { correct: number; total: number; last: string };
  hisnRecent: number[]; hisnDoneDates: Record<string, string>;
  ramadanCheck: Record<string, boolean>;
  calmLog: string[]; deckFav: string[]; deckMood: string;
  fajrChallenge: string; fajrLog: string[]; fajrReminder: boolean;
  qiblaLat: number; qiblaLon: number; qiblaMode: string;
  backupAt: string;
  // Phase 13: deepen Partial + decision brief (local-first, persisted)
  decisionCheck: Record<string, boolean>;
  voiceHistory: string[];
  mutashabihatSaved: string[]; mutashabihatScore: { correct: number; total: number };
  majlisCheckins: Record<string, string[]>; majlisAgenda: Record<string, string>;
  charityName: string; charityChecks: Record<string, boolean>;
  companionGoal: string; companionLog: string[];
  userAudioName: string; offlineBudgetMB: number;
  languageRequests: string[]; rootFav: string[]; studyDone: string[];
  // QUL catalogue downloads: packs on-device only, selected pack slugs
  qulPacks: Record<string, import('../services/qulCatalogue').QulPackMeta>;
  qulTranslation: string; qulTafsir: string; qulRecitation: string;
};
const init: State = {
  themeId: 'golden', bookmarks: [], notes: {}, marks: {}, prayed: {},
  qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 }, fasts: 0, istighfar: 0,
  personalDuas: [], customAzkar: [], lovedOnes: [], ledger: [],
  lastRead: 'Al-Faatiha 1:1', lastReadSurah: 1, lastReadAyah: 1, playlist: [],
  mushafPositions: { hafs: 1, warsh: 1, fahd: 1, qaloon: 1, indopak: 1 }, journal: [],
  language: 'en', city: 'Dubai', country: 'United Arab Emirates', prayerMethod: 8,
  readerFontSize: 28, khatmahDays: 30, khatmahStartPage: 1, khatmahDoneOn: '', tasbihTotal: 0,
  translationEdition: 'en.sahih', translationName: 'Saheeh International',
  tafsirSource: 'qf:169', tafsirName: 'Ibn Kathir (Abridged)',
  reciterEdition: 'ar.alafasy', reciterName: 'Mishary Rashid Alafasy',
  playlists: [], downloads: {}, repeatAyah: 1,
  favHisn: [], favNames: [], activity: {}, khatmah: null, tasbihGoal: 100, khatmahHistory: [],
  notif: { adhan: false, khatmah: false, hour: 6, minute: 0 },
  qaidaDone: [], kidsStars: 0, hajjCheck: {}, tawafCount: 0, saiCount: 0, favHadith: [],
  mushafPage: 0, mushafBg: 'cream', mushafNight: false, mushafTajweed: false,
  mushafMode: 'page', readingSync: null, fastingLog: {}, pathwayDone: [], favMushafs: [], lastMushaf: 0, prefTranslationMushaf: '', downloadedTranslations: {}, mistakeLog: [], simpleMode: false,
  familyMembers: [], familyCheckins: {}, classStudents: [], classDone: {},
  tasbihNotes: [], khutbahNotes: [], legacyLetters: [], masjidCheck: {}, hideCounts: true,
  topicColours: true, groupMembers: [], groupDone: {}, majlis: [], visualMode: 'classic',
  widgetStyle: 'Emerald', widgetContent: 'Next prayer', widgetFavs: [], giftPool: [], soundChoice: 'system',
  onboarded: false, counterStyle: 'medallion', fridayCheck: {}, fridayReminder: false, fridayReminderHour: 9,
  eventReminders: [], archiveCache: {}, prayedHistory: {}, qadaLog: [], journalDone: [], duaDone: {},
  hifzDue: {}, mistakeDone: [], tadabburLog: [], clock24: false, clockSeconds: true,
  focusLog: [], focusPreset: 10, errorReports: [], masjidSessions: [],
  touchClothPref: false, touchClothLast: '', playlistRepeat: 1, recentSearches: [],
  readerMode: 'ayah', readerToolbar: ['play', 'bookmark', 'details', 'note', 'playlist'],
  continuousReader: true,
  showTranslation: true, readerLineHeight: 2.1,
  favPlaces: [], favBooks: [], recentBooks: [], bookShelves: {},
  qaidaPractice: { correct: 0, total: 0, last: '' },
  hisnRecent: [], hisnDoneDates: {}, ramadanCheck: {},
  calmLog: [], deckFav: [], deckMood: 'Hardship',
  fajrChallenge: 'Dhikr tap', fajrLog: [], fajrReminder: false,
  qiblaLat: 25.2048, qiblaLon: 55.2708, qiblaMode: 'Compass',
  backupAt: '',
  decisionCheck: {}, voiceHistory: [],
  mutashabihatSaved: [], mutashabihatScore: { correct: 0, total: 0 },
  majlisCheckins: {}, majlisAgenda: {},
  charityName: '', charityChecks: {},
  companionGoal: '', companionLog: [],
  userAudioName: '', offlineBudgetMB: 500,
  languageRequests: [], rootFav: [], studyDone: [],
  qulPacks: {}, qulTranslation: '', qulTafsir: '', qulRecitation: '',
};
export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
type CtxValue = {
  s: State; update: (p: Partial<State>) => void; theme: ThemePack;
  logActivity: (patch: Partial<State['activity'][string]>) => void;
  route: Route; go: (name: string, params?: any) => void;
  tab: string; setTab: (t: string) => void;
};
const Ctx = createContext<CtxValue | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(init);
  const [route, setRoute] = useState<Route>({ name: 'Home' });
  const [tab, setTab] = useState('Home');
  useEffect(() => {
    AsyncStorage.getItem('athar-golden')
      .then(v => { if (v) setS({ ...init, ...JSON.parse(v) }); })
      .catch(() => {});
  }, []);
  const update = (p: Partial<State>) =>
    setS(prev => {
      const n = { ...prev, ...p };
      AsyncStorage.setItem('athar-golden', JSON.stringify(n)).catch(() => {});
      return n;
    });
  const go = (name: string, params?: any) => setRoute({ name, params });
  const logActivity = (patch: Partial<State['activity'][string]>) =>
    setS(prev => {
      const k = todayKey();
      const cur = prev.activity[k] || { adhkar: 0, tasbih: 0, pages: 0, verses: 0, prayers: 0 };
      const next = { ...cur };
      (Object.keys(patch) as (keyof typeof cur)[]).forEach(key => { next[key] += patch[key] || 0; });
      const n = { ...prev, activity: { ...prev.activity, [k]: next } };
      AsyncStorage.setItem('athar-golden', JSON.stringify(n)).catch(() => {});
      return n;
    });
  return (
    <Ctx.Provider value={{ s, update, theme: themeById(s.themeId), route, go, tab, setTab, logActivity }}>
      {children}
    </Ctx.Provider>
  );
}
export const useApp = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp outside AppProvider');
  return ctx;
};
