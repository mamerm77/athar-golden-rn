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
- Quran: 114-surah search, flowing reader (Uthmani + Saheeh International +
  Alafasy per-ayah audio with auto-advance), bookmarks, playlist, hifz
  marking, hide-verses, Arabic font size. Mushaf editions switcher with
  per-edition page position (page images need a licence — labelled).
- Dhikr: azkar seed sets with sourced items, tap counter with undo/completion
  and haptics, tasbih with targets and lifetime totals, 99 Names search,
  seed hadith with grading, personal duas/loved ones/custom azkar.
- Prayer: live times with next-prayer highlight, Qibla live location bearing +
  compass heading (device), tracker/qada/fasting, khatmah planner with daily
  wird, zakat calculator, sadaqa ledger.
- Me → Look & Feel: 16 design packs (Golden main), persisted. Settings:
  language preference, prayer city/method. Feature Index is internal QA only.
- Everything persists on-device (AsyncStorage). No account, no ads, no tracking.

## Honest placeholders (labelled in-app)

Mushaf page images, tafsir/translations/reciters catalogues, full Hisn corpus,
Fajr alarm scheduling, Ramadan hub, widgets/Watch, mosques/halal data,
Qaida/kids curriculum. Sacred content must be licensed/proofread and
scholarly-reviewed before release. Bundle Noto Naskh Arabic for vowelled text
before release (see PARITY.md).
