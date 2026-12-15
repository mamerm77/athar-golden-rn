
export const AZKAR_SETS = [
 {id:'morning',title:'Morning Azkar',when:'After Fajr',items:[
  {ar:'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ',tr:'We have entered the morning and the dominion belongs to Allah.',count:1,src:'Muslim 2723'},
  {ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'Glory and praise be to Allah.',count:100,src:'Muslim 2692'},
  {ar:'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا',tr:'O Allah, by You we enter morning and evening.',count:1,src:'At-Tirmidhi 3391'}]},
 {id:'evening',title:'Evening Azkar',when:'After Asr',items:[
  {ar:'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ',tr:'We have entered the evening and the dominion belongs to Allah.',count:1,src:'Muslim 2723'},
  {ar:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',tr:'I seek refuge in Allah’s perfect words from the evil of what He created.',count:3,src:'Muslim 2708'}]},
 {id:'after-salah',title:'Azkar After Salah',when:'After each prayer',items:[
  {ar:'أَسْتَغْفِرُ اللَّهَ',tr:'I seek Allah’s forgiveness.',count:3,src:'Muslim 591'},
  {ar:'سُبْحَانَ اللَّهِ',tr:'Glory be to Allah.',count:33,src:'Muslim 595'},
  {ar:'الْحَمْدُ لِلَّهِ',tr:'All praise is for Allah.',count:33,src:'Muslim 595'},
  {ar:'اللَّهُ أَكْبَرُ',tr:'Allah is the Greatest.',count:33,src:'Muslim 595'}]},
 {id:'sleep',title:'Before Sleeping',when:'At night',items:[
  {ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',tr:'In Your name, O Allah, I die and I live.',count:1,src:'Al-Bukhari 6324'},
  {ar:'آيَةُ الْكُرْسِيِّ — اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',tr:'Ayat al-Kursi (2:255) — recite full ayah in Quran tab.',count:1,src:'Quran 2:255'}]},
 {id:'ruqyah',title:'Ruqyah — Protection',when:'When needed, with care',items:[
  {ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ',tr:'In the name of Allah, with whose name nothing harms.',count:3,src:'Abu Dawud 5088'}]},
];
export const RABBANA = Array.from({length:40},(_,i)=>({n:i+1,ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',tr:'Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire.',src:'Quran 2:201 — Rabbana collection: licensed full 40-dua corpus placeholder, verify sources before release'}));
export const NAMES = 'Ar-Rahman Ar-Raheem Al-Malik Al-Quddus As-Salam Al-Mumin Al-Muhaymin Al-Aziz Al-Jabbar Al-Mutakabbir Al-Khaliq Al-Bari Al-Musawwir Al-Ghaffar Al-Qahhar Al-Wahhab Ar-Razzaq Al-Fattah Al-Alim Al-Qabid Al-Basit Al-Khafid Ar-Rafi Al-Muizz Al-Mudhill As-Sami Al-Basir Al-Hakam Al-Adl Al-Latif Al-Khabir Al-Halim Al-Azim Al-Ghafoor Ash-Shakoor Al-Ali Al-Kabeer Al-Hafeez Al-Muqeet Al-Haseeb Al-Jaleel Al-Kareem Ar-Raqeeb Al-Mujeeb Al-Wasi Al-Hakeem Al-Wadood Al-Majeed Al-Baith Ash-Shaheed Al-Haqq Al-Wakeel Al-Qawiyy Al-Mateen Al-Waliyy Al-Hameed Al-Muhsi Al-Mubdi Al-Mueed Al-Muhyi Al-Mumeet Al-Hayy Al-Qayyoom Al-Wajid Al-Maajid Al-Waahid As-Samad Al-Qaadir Al-Muqtadir Al-Muqaddim Al-Muakhkhir Al-Awwal Al-Aakhir Az-Zaahir Al-Baatin Al-Waali Al-Mutaali Al-Barr At-Tawwaab Al-Muntaqim Al-Afuww Ar-Raoof Maalik-ul-Mulk Dhul-Jalaali wal-Ikraam Al-Muqsit Al-Jaami Al-Ghaniyy Al-Mughni Al-Maani Ad-Daarr An-Naafi An-Noor Al-Haadi Al-Badee Al-Baaqi Al-Waarith Ar-Rasheed As-Saboor'.split(' ');
export const HADITH = [
 {text:'Actions are but by intentions, and every person shall have only that which he intended.',src:'Al-Bukhari 1 · Muslim 1907 — grading: Sahih'},
 {text:'The best among you are those who learn the Quran and teach it.',src:'Al-Bukhari 5027 — Sahih'},
 {text:'Make things easy and do not make them difficult; give glad tidings and do not repel people.',src:'Al-Bukhari 69 — Sahih'}];
export const FOUNDATIONS = ['5 Pillars of Islam','How to make Wudu — step by step','How to Pray — rakats Fard/Sunnah/Nafl/Witr','Six Kalimas with pronunciation','Ayat al-Kursi memorisation','99 Names — meanings and virtues','Qaida Noorania — letters to words','Kids: Arabic alphabet to full words'];
export const CALM = ['Breathing — 4-4-6 calm','Sleep wind-down adhkar','Rain / nature sounds (licensed audio placeholder)','Anxiety: duas and grounding','Grief: mercy, no streaks'];
export const SEERAH = ['Makkah: revelation begins','Migration to Madinah','Badr and Uhud — lessons','Treaty of Hudaybiyyah','Conquest of Makkah — mercy','Farewell Sermon'];
export const MUSHAFS = [
 {id:'hafs',name:'Mushaf Hafs',riwayah:"Hafs 'an 'Asim",pages:604,note:'ATHAR Mushaf — Madinah layout, licensed page images placeholder'},
 {id:'warsh',name:'Mushaf Warsh',riwayah:"Warsh 'an Nafi'",pages:604,note:'ATHAR Mushaf — Warsh edition, licensed page images placeholder'},
 {id:'fahd',name:'Mushaf Fahd',riwayah:'King Fahd Complex print',pages:604,note:'ATHAR Mushaf — Fahd Complex edition, licence verification required'},
 {id:'qaloon',name:'Mushaf Qaloon',riwayah:"Qaloon 'an Nafi'",pages:604,note:'Golden Quran delta — Qaloon edition placeholder'},
 {id:'indopak',name:'Mushaf Indo-Pak',riwayah:'Indo-Pak script',pages:604,note:'Tarteel / Dua & Azkar delta — Indo-Pak script placeholder'},
];
export const RECITERS = ['Mishary Rashid Alafasy','Abdul Rahman Al-Sudais','Saad Al-Ghamdi','Maher Al-Muaiqly','Abdul Basit Abdul Samad','Husary (Murattal)'];
export const TRANSLATIONS = ['Saheeh International (EN)','Pickthall (EN)','Urdu — Jalandhry','Urdu — Maududi','Indonesian','Bangla','Turkish','French'];
export const TAFSEERS = ['Ibn Kathir (abridged)','As-Saadi','Al-Jalalayn','Tafseer Muyassar'];
