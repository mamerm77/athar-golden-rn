// Phase 4 i18n structure. Arabic (AR) covers core chrome/screens and flips
// layout RTL; Urdu (UR) and Indonesian (ID) are partial core packs, labelled
// as such in Settings. Adding a language = adding one pack here; missing keys
// fall back to English, never to a blank label. Golden ships 27 languages —
// each further pack needs native-speaker review before release.
export type Lang = 'en' | 'ar' | 'ur' | 'id';
export const LANGS: { code: Lang; label: string; coverage: string }[] = [
  { code: 'en', label: 'English', coverage: 'full (source)' },
  { code: 'ar', label: 'العربية', coverage: 'core screens, RTL' },
  { code: 'ur', label: 'اردو', coverage: 'partial core pack, RTL' },
  { code: 'id', label: 'Bahasa Indonesia', coverage: 'partial core pack' },
];
export const isRTL = (l: Lang) => l === 'ar' || l === 'ur';

const en = {
  Home: 'Home', Quran: 'Quran', Dhikr: 'Dhikr', Prayer: 'Prayer', Me: 'Me',
  tagline: 'أثر — your day, in sequence', continueReading: 'Continue reading',
  resume: 'Resume in Quran', todayWird: "Today's wird", dailyAyah: 'Daily Ayah',
  today: 'Today', tools: 'Tools', learn: 'Learn', settings: 'Settings',
  language: 'Language', nextPrayer: 'NEXT PRAYER', openReader: 'Open in reader',
  khatmahPlan: 'Khatmah plan', markWird: 'Mark wird done',
};
const ar: typeof en = {
  Home: 'الرئيسية', Quran: 'القرآن', Dhikr: 'الذكر', Prayer: 'الصلاة', Me: 'حسابي',
  tagline: 'أثر — يومك بترتيب', continueReading: 'تابع القراءة',
  resume: 'المتابعة في القرآن', todayWird: 'ورد اليوم', dailyAyah: 'آية اليوم',
  today: 'اليوم', tools: 'الأدوات', learn: 'التعلّم', settings: 'الإعدادات',
  language: 'اللغة', nextPrayer: 'الصلاة القادمة', openReader: 'افتح في القارئ',
  khatmahPlan: 'خطة الختمة', markWird: 'تم إنجاز الورد',
};
const ur: Partial<typeof en> = {
  Home: 'ہوم', Quran: 'قرآن', Dhikr: 'ذکر', Prayer: 'نماز', Me: 'میں',
  continueReading: 'پڑھنا جاری رکھیں', todayWird: 'آج کا وظیفہ', dailyAyah: 'آج کی آیت',
  today: 'آج', tools: 'اوزار', learn: 'سیکھیں', settings: 'ترتیبات', language: 'زبان',
  nextPrayer: 'اگلی نماز',
};
const id: Partial<typeof en> = {
  Home: 'Beranda', Quran: 'Quran', Dhikr: 'Dzikir', Prayer: 'Sholat', Me: 'Saya',
  continueReading: 'Lanjutkan membaca', todayWird: 'Wirid hari ini', dailyAyah: 'Ayat hari ini',
  today: 'Hari ini', tools: 'Alat', learn: 'Belajar', settings: 'Pengaturan', language: 'Bahasa',
  nextPrayer: 'SHOLAT BERIKUTNYA',
};
const PACKS: Record<Lang, Partial<typeof en>> = { en, ar, ur, id };
export type StringKey = keyof typeof en;
export const t = (lang: Lang, key: StringKey): string => PACKS[lang]?.[key] || en[key];
