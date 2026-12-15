# ATHAR — React Native (Expo + TypeScript)

Golden-Quran-parity Athar for iOS + Android, built to the design language in
Amer's blueprint (5 tabs Home·Quran·Dhikr·Prayer·Me; emerald/sand/cream/gold;
mihrab arch; gold frame; sequence-first; honest placeholders). Original
branding/assets only — no Golden Quran code, artwork or page images.

**See `PARITY.md`** for the feature-by-feature status vs Golden Quran, the
scaffold claim audit, and content-licensing needs.

## Run it (Expo Go)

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
  Noto Naskh Arabic (OFL). Mushaf editions switcher with per-edition page
  position (page images need a licence — labelled).
- Books (Quran tab): live library — Quran editions, 26 tafsirs, 124
  translations (AlQuran Cloud + Quran Foundation, licence labelled), Hadith
  and Linguistics sections with honest placeholders.
- Audio (Quran tab): 190 reciter editions by category, full-surah streaming
  and MP3 download to device, playlists (create/add/remove/play).
- Ayah details: translation, tafsir, word-by-word meanings, share as text or
  gold-frame image card.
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
- Everything persists on-device (AsyncStorage). No account, no ads, no tracking.

## Honest placeholders (labelled in-app)

Mushaf page images, Golden-scale catalogues (82 tafsir / 160 translations /
200+ reciters offline), hadith collections, grammar/morphology/rhetoric,
mutashabihat, verse-to-video, Hisn per-entry grading (not in the official
API), licensed adhan recordings (notifications use the system sound),
Fajr wake-challenge, Ramadan hub, widgets/Watch, halal data, Qaida/kids
curriculum, group khatmah.
Sacred content must be licensed/proofread and scholarly-reviewed before
release (see PARITY.md).
