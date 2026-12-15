// Core UI i18n. English is the source pack; every other pack below covers
// ALL core keys (enforced by `typeof en`), and any future partial pack still
// falls back to English per-key, never to a blank label.
//
// Honesty notes:
// - Coverage % in LANGS is computed from keys actually present in each pack
//   divided by the total core key count — it describes these core UI strings
//   only. Most in-app body content is still English.
// - Golden ships 27 languages; this file has 12 (English + 11 core packs).
// - Non-English packs are machine-assisted and PENDING native-speaker
//   review before release, especially religious terminology.
// - RTL languages: Arabic (ar), Urdu (ur), Persian (fa).
export type Lang =
  | 'en' | 'ar' | 'ur' | 'id' | 'tr' | 'fr'
  | 'ms' | 'bn' | 'hi' | 'fa' | 'ru' | 'es';

const en = {
  // Tabs / home
  Home: 'Home', Quran: 'Quran', Dhikr: 'Dhikr', Prayer: 'Prayer', Me: 'Me',
  tagline: 'أثر — your day, in sequence', continueReading: 'Continue reading',
  resume: 'Resume in Quran', todayWird: "Today's wird", dailyAyah: 'Daily Ayah',
  today: 'Today', nextPrayer: 'Next prayer',
  // Quran hub doors
  booksLibrary: 'Books library', audioReciters: 'Audio & reciters',
  mushafEditions: 'Mushaf editions', ayahDeck: 'Ayah Deck',
  searchTopics: 'Search & topics', hadithCollections: 'Hadith collections',
  // Reader actions / units
  openReader: 'Open in reader', bookmark: 'Bookmark', bookmarked: 'Bookmarked',
  note: 'Note', details: 'Details', play: 'Play', stopAudio: 'Stop audio',
  page: 'Page', juz: 'Juz', surah: 'Surah', ayah: 'Ayah',
  // Tools
  tools: 'Tools', learn: 'Learn', tracker: 'Worship tracker',
  khatmahPlan: 'Khatmah plan', markWird: 'Mark wird done', zakat: 'Zakat',
  sadaqa: 'Sadaqa', qibla: 'Qibla', statistics: 'Statistics',
  // Settings / general
  settings: 'Settings', language: 'Language', lookAndFeel: 'Look & feel',
  chooseDesign: 'Choose design', reader: 'Reader', privacy: 'Privacy',
  searchSurahPlaceholder: 'Search surah…', search: 'Search',
  loading: 'Loading…', continueLabel: 'Continue',
};
export type StringKey = keyof typeof en;

// --- Core packs: complete for all keys, pending native-speaker review ---

const ar: typeof en = {
  Home: 'الرئيسية', Quran: 'القرآن', Dhikr: 'الذكر', Prayer: 'الصلاة', Me: 'حسابي',
  tagline: 'أثر — يومك بترتيب', continueReading: 'تابع القراءة',
  resume: 'المتابعة في القرآن', todayWird: 'ورد اليوم', dailyAyah: 'آية اليوم',
  today: 'اليوم', nextPrayer: 'الصلاة القادمة',
  booksLibrary: 'مكتبة الكتب', audioReciters: 'الصوتيات والقرّاء',
  mushafEditions: 'طبعات المصحف', ayahDeck: 'بطاقات الآيات',
  searchTopics: 'البحث والموضوعات', hadithCollections: 'مجموعات الحديث',
  openReader: 'افتح في القارئ', bookmark: 'حفظ علامة', bookmarked: 'محفوظة',
  note: 'ملاحظة', details: 'التفاصيل', play: 'تشغيل', stopAudio: 'إيقاف الصوت',
  page: 'صفحة', juz: 'جزء', surah: 'سورة', ayah: 'آية',
  tools: 'الأدوات', learn: 'التعلّم', tracker: 'متابعة العبادة',
  khatmahPlan: 'خطة الختمة', markWird: 'تم إنجاز الورد', zakat: 'الزكاة',
  sadaqa: 'الصدقة', qibla: 'القبلة', statistics: 'الإحصاءات',
  settings: 'الإعدادات', language: 'اللغة', lookAndFeel: 'المظهر',
  chooseDesign: 'اختيار التصميم', reader: 'القارئ', privacy: 'الخصوصية',
  searchSurahPlaceholder: 'ابحث عن سورة…', search: 'بحث',
  loading: 'جارٍ التحميل…', continueLabel: 'متابعة',
};

const ur: typeof en = {
  Home: 'ہوم', Quran: 'قرآن', Dhikr: 'ذکر', Prayer: 'نماز', Me: 'میں',
  tagline: 'أثر — آپ کا دن، ترتیب سے', continueReading: 'پڑھنا جاری رکھیں',
  resume: 'قرآن میں جاری رکھیں', todayWird: 'آج کا وظیفہ', dailyAyah: 'آج کی آیت',
  today: 'آج', nextPrayer: 'اگلی نماز',
  booksLibrary: 'کتب خانہ', audioReciters: 'آڈیو اور قرّاء',
  mushafEditions: 'مصحف کے نسخے', ayahDeck: 'آیت کارڈز',
  searchTopics: 'تلاش اور موضوعات', hadithCollections: 'احادیث کے مجموعے',
  openReader: 'ریڈر میں کھولیں', bookmark: 'نشان لگائیں', bookmarked: 'نشان زدہ',
  note: 'نوٹ', details: 'تفصیلات', play: 'چلائیں', stopAudio: 'آڈیو بند کریں',
  page: 'صفحہ', juz: 'پارہ', surah: 'سورت', ayah: 'آیت',
  tools: 'اوزار', learn: 'سیکھیں', tracker: 'عبادت کا حساب',
  khatmahPlan: 'ختمِ قرآن کا منصوبہ', markWird: 'ورد مکمل ہو گیا', zakat: 'زکوٰۃ',
  sadaqa: 'صدقہ', qibla: 'قبلہ', statistics: 'اعداد و شمار',
  settings: 'ترتیبات', language: 'زبان', lookAndFeel: 'ظاہری شکل',
  chooseDesign: 'ڈیزائن منتخب کریں', reader: 'ریڈر', privacy: 'رازداری',
  searchSurahPlaceholder: 'سورت تلاش کریں…', search: 'تلاش',
  loading: 'لوڈ ہو رہا ہے…', continueLabel: 'جاری رکھیں',
};

const id: typeof en = {
  Home: 'Beranda', Quran: "Al-Qur'an", Dhikr: 'Dzikir', Prayer: 'Sholat', Me: 'Saya',
  tagline: 'أثر — harimu, berurutan', continueReading: 'Lanjutkan membaca',
  resume: "Lanjutkan di Al-Qur'an", todayWird: 'Wirid hari ini', dailyAyah: 'Ayat hari ini',
  today: 'Hari ini', nextPrayer: 'Sholat berikutnya',
  booksLibrary: 'Perpustakaan buku', audioReciters: 'Audio & qari',
  mushafEditions: 'Edisi mushaf', ayahDeck: 'Kartu ayat',
  searchTopics: 'Pencarian & topik', hadithCollections: 'Koleksi hadis',
  openReader: 'Buka di pembaca', bookmark: 'Tandai', bookmarked: 'Ditandai',
  note: 'Catatan', details: 'Detail', play: 'Putar', stopAudio: 'Hentikan audio',
  page: 'Halaman', juz: 'Juz', surah: 'Surah', ayah: 'Ayat',
  tools: 'Alat', learn: 'Belajar', tracker: 'Pelacak ibadah',
  khatmahPlan: 'Rencana khatam', markWird: 'Tandai wirid selesai', zakat: 'Zakat',
  sadaqa: 'Sedekah', qibla: 'Kiblat', statistics: 'Statistik',
  settings: 'Pengaturan', language: 'Bahasa', lookAndFeel: 'Tampilan',
  chooseDesign: 'Pilih desain', reader: 'Pembaca', privacy: 'Privasi',
  searchSurahPlaceholder: 'Cari surah…', search: 'Cari',
  loading: 'Memuat…', continueLabel: 'Lanjutkan',
};

const tr: typeof en = {
  Home: 'Ana Sayfa', Quran: "Kur'an", Dhikr: 'Zikir', Prayer: 'Namaz', Me: 'Ben',
  tagline: 'أثر — gününüz, sırasıyla', continueReading: 'Okumaya devam et',
  resume: "Kur'an'da devam et", todayWird: 'Bugünün virdi', dailyAyah: 'Günün ayeti',
  today: 'Bugün', nextPrayer: 'Sonraki namaz',
  booksLibrary: 'Kitaplık', audioReciters: 'Ses ve kâriler',
  mushafEditions: 'Mushaf baskıları', ayahDeck: 'Ayet kartları',
  searchTopics: 'Arama ve konular', hadithCollections: 'Hadis koleksiyonları',
  openReader: 'Okuyucuda aç', bookmark: 'İşaretle', bookmarked: 'İşaretlendi',
  note: 'Not', details: 'Ayrıntılar', play: 'Oynat', stopAudio: 'Sesi durdur',
  page: 'Sayfa', juz: 'Cüz', surah: 'Sure', ayah: 'Ayet',
  tools: 'Araçlar', learn: 'Öğren', tracker: 'İbadet takibi',
  khatmahPlan: 'Hatim planı', markWird: 'Virdi tamamlandı işaretle', zakat: 'Zekât',
  sadaqa: 'Sadaka', qibla: 'Kıble', statistics: 'İstatistikler',
  settings: 'Ayarlar', language: 'Dil', lookAndFeel: 'Görünüm',
  chooseDesign: 'Tasarım seç', reader: 'Okuyucu', privacy: 'Gizlilik',
  searchSurahPlaceholder: 'Sure ara…', search: 'Ara',
  loading: 'Yükleniyor…', continueLabel: 'Devam et',
};

const fr: typeof en = {
  Home: 'Accueil', Quran: 'Coran', Dhikr: 'Dhikr', Prayer: 'Prière', Me: 'Moi',
  tagline: 'أثر — votre journée, en ordre', continueReading: 'Continuer la lecture',
  resume: 'Reprendre dans le Coran', todayWird: 'Wird du jour', dailyAyah: 'Verset du jour',
  today: "Aujourd'hui", nextPrayer: 'Prochaine prière',
  booksLibrary: 'Bibliothèque', audioReciters: 'Audio et récitateurs',
  mushafEditions: 'Éditions du Mushaf', ayahDeck: 'Cartes de versets',
  searchTopics: 'Recherche et thèmes', hadithCollections: 'Recueils de hadiths',
  openReader: 'Ouvrir dans le lecteur', bookmark: 'Marquer', bookmarked: 'Marqué',
  note: 'Note', details: 'Détails', play: 'Lire', stopAudio: "Arrêter l'audio",
  page: 'Page', juz: "Juz'", surah: 'Sourate', ayah: 'Verset',
  tools: 'Outils', learn: 'Apprendre', tracker: "Suivi d'adoration",
  khatmahPlan: 'Plan de khatmah', markWird: 'Marquer le wird comme fait', zakat: 'Zakat',
  sadaqa: 'Sadaqa', qibla: 'Qibla', statistics: 'Statistiques',
  settings: 'Réglages', language: 'Langue', lookAndFeel: 'Apparence',
  chooseDesign: 'Choisir le design', reader: 'Lecteur', privacy: 'Confidentialité',
  searchSurahPlaceholder: 'Rechercher une sourate…', search: 'Rechercher',
  loading: 'Chargement…', continueLabel: 'Continuer',
};

const ms: typeof en = {
  Home: 'Laman Utama', Quran: 'Al-Quran', Dhikr: 'Zikir', Prayer: 'Solat', Me: 'Saya',
  tagline: 'أثر — hari anda, tersusun', continueReading: 'Teruskan membaca',
  resume: 'Sambung dalam Al-Quran', todayWird: 'Wirid hari ini', dailyAyah: 'Ayat hari ini',
  today: 'Hari ini', nextPrayer: 'Solat seterusnya',
  booksLibrary: 'Perpustakaan buku', audioReciters: 'Audio & qari',
  mushafEditions: 'Edisi mushaf', ayahDeck: 'Kad ayat',
  searchTopics: 'Carian & topik', hadithCollections: 'Koleksi hadis',
  openReader: 'Buka dalam pembaca', bookmark: 'Tandakan', bookmarked: 'Ditandakan',
  note: 'Nota', details: 'Butiran', play: 'Main', stopAudio: 'Hentikan audio',
  page: 'Halaman', juz: 'Juzuk', surah: 'Surah', ayah: 'Ayat',
  tools: 'Alatan', learn: 'Belajar', tracker: 'Penjejak ibadah',
  khatmahPlan: 'Pelan khatam', markWird: 'Tandakan wirid selesai', zakat: 'Zakat',
  sadaqa: 'Sedekah', qibla: 'Kiblat', statistics: 'Statistik',
  settings: 'Tetapan', language: 'Bahasa', lookAndFeel: 'Rupa & gaya',
  chooseDesign: 'Pilih reka bentuk', reader: 'Pembaca', privacy: 'Privasi',
  searchSurahPlaceholder: 'Cari surah…', search: 'Cari',
  loading: 'Memuatkan…', continueLabel: 'Teruskan',
};

const bn: typeof en = {
  Home: 'হোম', Quran: 'কুরআন', Dhikr: 'যিকির', Prayer: 'নামাজ', Me: 'আমি',
  tagline: 'أثر — আপনার দিন, ধারাবাহিকভাবে', continueReading: 'পড়া চালিয়ে যান',
  resume: 'কুরআনে চালিয়ে যান', todayWird: 'আজকের ওয়িরদ', dailyAyah: 'আজকের আয়াত',
  today: 'আজ', nextPrayer: 'পরবর্তী নামাজ',
  booksLibrary: 'বইয়ের লাইব্রেরি', audioReciters: 'অডিও ও ক্বারী',
  mushafEditions: 'মুসহাফ সংস্করণ', ayahDeck: 'আয়াত কার্ড',
  searchTopics: 'অনুসন্ধান ও বিষয়', hadithCollections: 'হাদিস সংকলন',
  openReader: 'রিডারে খুলুন', bookmark: 'চিহ্নিত করুন', bookmarked: 'চিহ্নিত',
  note: 'নোট', details: 'বিস্তারিত', play: 'চালান', stopAudio: 'অডিও বন্ধ করুন',
  page: 'পৃষ্ঠা', juz: 'পারা', surah: 'সূরা', ayah: 'আয়াত',
  tools: 'সরঞ্জাম', learn: 'শিখুন', tracker: 'ইবাদত ট্র্যাকার',
  khatmahPlan: 'খতমের পরিকল্পনা', markWird: 'ওয়িরদ সম্পন্ন চিহ্নিত করুন', zakat: 'যাকাত',
  sadaqa: 'সদকা', qibla: 'কিবলা', statistics: 'পরিসংখ্যান',
  settings: 'সেটিংস', language: 'ভাষা', lookAndFeel: 'চেহারা ও ধরন',
  chooseDesign: 'ডিজাইন বেছে নিন', reader: 'রিডার', privacy: 'গোপনীয়তা',
  searchSurahPlaceholder: 'সূরা খুঁজুন…', search: 'খুঁজুন',
  loading: 'লোড হচ্ছে…', continueLabel: 'চালিয়ে যান',
};

const hi: typeof en = {
  Home: 'होम', Quran: 'क़ुरआन', Dhikr: 'ज़िक्र', Prayer: 'नमाज़', Me: 'मैं',
  tagline: 'أثر — आपका दिन, क्रम से', continueReading: 'पढ़ना जारी रखें',
  resume: 'क़ुरआन में जारी रखें', todayWird: 'आज का विर्द', dailyAyah: 'आज की आयत',
  today: 'आज', nextPrayer: 'अगली नमाज़',
  booksLibrary: 'पुस्तकालय', audioReciters: 'ऑडियो और क़ारी',
  mushafEditions: 'मुसहफ़ संस्करण', ayahDeck: 'आयत कार्ड',
  searchTopics: 'खोज और विषय', hadithCollections: 'हदीस संग्रह',
  openReader: 'रीडर में खोलें', bookmark: 'चिह्नित करें', bookmarked: 'चिह्नित',
  note: 'नोट', details: 'विवरण', play: 'चलाएँ', stopAudio: 'ऑडियो बंद करें',
  page: 'पृष्ठ', juz: 'पारा', surah: 'सूरह', ayah: 'आयत',
  tools: 'उपकरण', learn: 'सीखें', tracker: 'इबादत ट्रैकर',
  khatmahPlan: 'ख़त्म की योजना', markWird: 'विर्द पूर्ण चिह्नित करें', zakat: 'ज़कात',
  sadaqa: 'सदक़ा', qibla: 'क़िबला', statistics: 'आँकड़े',
  settings: 'सेटिंग्स', language: 'भाषा', lookAndFeel: 'रूप-रंग',
  chooseDesign: 'डिज़ाइन चुनें', reader: 'रीडर', privacy: 'गोपनीयता',
  searchSurahPlaceholder: 'सूरह खोजें…', search: 'खोजें',
  loading: 'लोड हो रहा है…', continueLabel: 'जारी रखें',
};

const fa: typeof en = {
  Home: 'خانه', Quran: 'قرآن', Dhikr: 'ذکر', Prayer: 'نماز', Me: 'من',
  tagline: 'أثر — روز شما، به‌ترتیب', continueReading: 'ادامهٔ خواندن',
  resume: 'ادامه در قرآن', todayWird: 'ورد امروز', dailyAyah: 'آیهٔ امروز',
  today: 'امروز', nextPrayer: 'نماز بعدی',
  booksLibrary: 'کتابخانه', audioReciters: 'صوت و قاریان',
  mushafEditions: 'نسخه‌های مصحف', ayahDeck: 'کارت‌های آیه',
  searchTopics: 'جستجو و موضوعات', hadithCollections: 'مجموعه‌های حدیث',
  openReader: 'باز کردن در خواننده', bookmark: 'نشان‌گذاری', bookmarked: 'نشان‌گذاری‌شده',
  note: 'یادداشت', details: 'جزئیات', play: 'پخش', stopAudio: 'توقف صوت',
  page: 'صفحه', juz: 'جزء', surah: 'سوره', ayah: 'آیه',
  tools: 'ابزارها', learn: 'یادگیری', tracker: 'پیگیری عبادت',
  khatmahPlan: 'برنامهٔ ختم قرآن', markWird: 'ورد انجام شد', zakat: 'زکات',
  sadaqa: 'صدقه', qibla: 'قبله', statistics: 'آمار',
  settings: 'تنظیمات', language: 'زبان', lookAndFeel: 'ظاهر',
  chooseDesign: 'انتخاب طرح', reader: 'خواننده', privacy: 'حریم خصوصی',
  searchSurahPlaceholder: 'جستجوی سوره…', search: 'جستجو',
  loading: 'در حال بارگذاری…', continueLabel: 'ادامه',
};

const ru: typeof en = {
  Home: 'Главная', Quran: 'Коран', Dhikr: 'Зикр', Prayer: 'Намаз', Me: 'Я',
  tagline: 'أثر — ваш день по порядку', continueReading: 'Продолжить чтение',
  resume: 'Продолжить в Коране', todayWird: 'Вирд на сегодня', dailyAyah: 'Аят дня',
  today: 'Сегодня', nextPrayer: 'Следующий намаз',
  booksLibrary: 'Библиотека книг', audioReciters: 'Аудио и чтецы',
  mushafEditions: 'Издания мусхафа', ayahDeck: 'Карточки аятов',
  searchTopics: 'Поиск и темы', hadithCollections: 'Сборники хадисов',
  openReader: 'Открыть в читалке', bookmark: 'В закладки', bookmarked: 'В закладках',
  note: 'Заметка', details: 'Подробнее', play: 'Слушать', stopAudio: 'Остановить аудио',
  page: 'Страница', juz: 'Джуз', surah: 'Сура', ayah: 'Аят',
  tools: 'Инструменты', learn: 'Обучение', tracker: 'Трекер поклонения',
  khatmahPlan: 'План хатма', markWird: 'Отметить вирд выполненным', zakat: 'Закят',
  sadaqa: 'Садака', qibla: 'Кибла', statistics: 'Статистика',
  settings: 'Настройки', language: 'Язык', lookAndFeel: 'Внешний вид',
  chooseDesign: 'Выбрать дизайн', reader: 'Читалка', privacy: 'Конфиденциальность',
  searchSurahPlaceholder: 'Поиск суры…', search: 'Поиск',
  loading: 'Загрузка…', continueLabel: 'Продолжить',
};

const es: typeof en = {
  Home: 'Inicio', Quran: 'Corán', Dhikr: 'Dhikr', Prayer: 'Oración', Me: 'Yo',
  tagline: 'أثر — tu día, en orden', continueReading: 'Seguir leyendo',
  resume: 'Continuar en el Corán', todayWird: 'Wird de hoy', dailyAyah: 'Versículo del día',
  today: 'Hoy', nextPrayer: 'Próxima oración',
  booksLibrary: 'Biblioteca', audioReciters: 'Audio y recitadores',
  mushafEditions: 'Ediciones del Mushaf', ayahDeck: 'Tarjetas de versículos',
  searchTopics: 'Buscar y temas', hadithCollections: 'Colecciones de hadices',
  openReader: 'Abrir en el lector', bookmark: 'Marcar', bookmarked: 'Marcado',
  note: 'Nota', details: 'Detalles', play: 'Reproducir', stopAudio: 'Detener audio',
  page: 'Página', juz: 'Yuz', surah: 'Sura', ayah: 'Versículo',
  tools: 'Herramientas', learn: 'Aprender', tracker: 'Registro de adoración',
  khatmahPlan: 'Plan de jatmah', markWird: 'Marcar wird como hecho', zakat: 'Zakat',
  sadaqa: 'Sadaqa', qibla: 'Qibla', statistics: 'Estadísticas',
  settings: 'Ajustes', language: 'Idioma', lookAndFeel: 'Apariencia',
  chooseDesign: 'Elegir diseño', reader: 'Lector', privacy: 'Privacidad',
  searchSurahPlaceholder: 'Buscar sura…', search: 'Buscar',
  loading: 'Cargando…', continueLabel: 'Continuar',
};

const PACKS: Record<Lang, Partial<typeof en>> = {
  en, ar, ur, id, tr, fr, ms, bn, hi, fa, ru, es,
};

export const TOTAL_KEYS = Object.keys(en).length;

/** Computed coverage: non-empty keys present in the pack / total core keys. */
export const coverageOf = (lang: Lang): number => {
  const pack = PACKS[lang] ?? {};
  const present = (Object.keys(en) as StringKey[]).filter(k => !!pack[k]).length;
  return Math.round((present / TOTAL_KEYS) * 100);
};

export const isRTL = (l: Lang) => l === 'ar' || l === 'ur' || l === 'fa';

const LABELS: Record<Lang, string> = {
  en: 'English', ar: 'العربية', ur: 'اردو', id: 'Bahasa Indonesia',
  tr: 'Türkçe', fr: 'Français', ms: 'Bahasa Melayu', bn: 'বাংলা',
  hi: 'हिन्दी', fa: 'فارسی', ru: 'Русский', es: 'Español',
};

export const LANGS: { code: Lang; label: string; rtl: boolean; coverage: number }[] =
  (Object.keys(LABELS) as Lang[]).map(code => ({
    code,
    label: LABELS[code],
    rtl: isRTL(code),
    coverage: coverageOf(code),
  }));

/** Translate a core key; missing/empty entries fall back to English. */
export const t = (lang: Lang, key: StringKey): string => PACKS[lang]?.[key] || en[key];
