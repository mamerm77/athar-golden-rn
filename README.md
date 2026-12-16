# ATHAR — React Native (Expo + TypeScript)

Golden-Quran-parity Athar for iOS + Android, built to the design language in
Amer's blueprint (5 tabs Home·Quran·Dhikr·Prayer·Me; emerald/sand/cream/gold;
mihrab arch; gold frame; sequence-first; honest placeholders). Original
branding/assets only — no Golden Quran code, artwork or page images.

**See `PARITY.md`** for the feature-by-feature status vs Golden Quran, the
scaffold claim audit, and content-licensing needs.

## Run it (Expo Go)

Expo SDK 58 (React Native 0.88) — use the current Expo Go from the
App Store / Google Play; older Expo Go builds will refuse this project.
Node 22.13+ (or 24.3+) required.

```bash
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app (iPhone Camera app, or Expo Go
on Android). Phone and computer must be on the same Wi-Fi. Press `i` / `a` /
`w` in the terminal for iOS simulator / Android emulator / web.

```bash
npm run typecheck   # tsc --noEmit — passing
```

## What works today

- Home: live next prayer + countdown + Hijri (Aladhan), continue reading,
  today's khatmah wird, due-now azkar, daily ayah.
- Quran: 114-surah search, flowing reader (Uthmani + selectable translation +
  selectable reciter per-ayah audio, auto-advance, repeat ayah/passage),
  bookmarks, hifz marking, hide-verses, Arabic font size in bundled
  Noto Naskh Arabic (OFL). Mushaf: real 604-page Madani page reader
  (Phase 6) rendering line-by-line text from Quran Foundation layout data —
  RTL paging, thumbnail scrubber, jump surah/juz/page, hizb/rub markers,
  tajweed colours, night/page colours, two-page spread, scroll mode,
  tap-ayah bookmark/note. No page images (King Fahd licence not held).
  Bundled QUL/DigitalKhatt editions (offline): Madani DK V1 (604pp) +
  Indo-Pak 15 (610pp) page layouts, Warsh + Qaloon real ayah text
  readers (search/jump, Madani counting) — credits/licences in
  QUL-CREDITS.md.
- Languages (Phase 6): 12 core UI packs (en/ar/ur/id/tr/fr/ms/bn/hi/fa/ru/es,
  48 keys, RTL ar/ur/fa, computed coverage in Settings; machine-assisted,
  pending native review; Golden has 27).
- Books (Quran tab): live library — Quran editions, 26 tafsirs, 124
  translations (AlQuran Cloud + Quran Foundation, licence labelled), Hadith
  collections (Phase 5) and Linguistics with named licence blockers.
- Audio (Quran tab): 190 reciter editions by category, full-surah streaming
  and MP3 download to device, playlists (create/add/remove/play).
- Ayah details: translation, tafsir, word-by-word meanings, computed
  mutashabihat (similar verses, validated), share text/image card, Verse
  video animated card + recitation (MP4 mux = dev-build scaffold).
- Dhikr: azkar seed sets with sourced items + **full Hisn al-Muslim library**
  (all 132 chapters live from the official hisnmuslim.com API: Arabic,
  transliteration, translation, repeat counts, per-item audio, favourites,
  counter with progress), tasbih with targets/daily goal/lifetime totals,
  99 Names with meanings (Aladhan, live), seed hadith with grading,
  personal duas/loved ones/custom azkar.
- Tools hub (doors from Home/Prayer/Me): Athkar, Khatmah (presets incl.
  Sahabah 7, custom plans, wird pages+juz, catch-up, history, daily
  reminder), Tasbih, Qibla & Mosques (OpenStreetMap/Overpass, ODbL),
  monthly prayer timetable (shareable, adhan notification scheduling),
  Statistics (dated activity, streaks, milestones — credited only on real
  completion), 99 Names, Hijri calendar + converter, Zakat, Ramadan.
- Prayer: live times with next-prayer highlight, Qibla live location bearing +
  compass heading (device), tracker/qada/fasting, zakat calculator,
  sadaqa ledger.
- Me → Look & Feel: 16 design packs (Golden main), persisted. Settings:
  language preference, prayer city/method. Feature Index is internal QA only.
- Learn (Phase 4): 8 original Qaida lessons with quizzes/progress, Kids
  alphabet cards + letter quiz + dot-tracing + short surahs + parent gate,
  Hajj & Umrah step guide with checklist and Tawaf/Sa'i counters.
- Languages (Phase 4): Arabic core UI with RTL, Urdu + Indonesian partial
  core packs (labelled), i18n structure for more packs.
- Offline Packs (Phase 4): downloaded audio sizes/delete + content-cache
  clear. Deep links athar://surah/112, athar://prayer, athar://khatmah…
- Widgets/Watch groundwork (Phase 4): config plugin, EAS profiles and
  native scaffolding in native-widgets/ — needs a dev build + developer
  accounts, unverified in Expo Go (see PARITY.md).
- Hadith (Phase 5): 10 collections live via hadith-api CDN (Unlicense
  project, streamed) — books/chapters, Arabic+English, search, favourites,
  grades where supplied. Search & Topics (Phase 5): Surah/Text/Topics modes,
  338 QSAC topics (CC BY 4.0) with domain colours.
- Everything persists on-device (AsyncStorage). No account, no ads, no tracking.

## Honest placeholders (labelled in-app)

Mushaf page images, Golden-scale catalogues (82 tafsir / 160 translations /
200+ reciters offline), grammar/morphology (QAC GPL verbatim-only; MASAQ
CC BY-NC; QuranMorph CC BY download-form), rhetoric/asbab datasets,
single-MP4 verse video (native encoder dev build), Hisn per-entry grading (not in the official
API), licensed adhan recordings (notifications use the system sound),
Fajr wake-challenge, Ramadan hub, widgets/Watch (scaffolded, dev-build pending), halal data, Qaida letter
audio, group khatmah.
Sacred content must be licensed/proofread and scholarly-reviewed before
release (see PARITY.md).
