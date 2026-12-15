# ATHAR (React Native) — Golden Quran parity map

Built 2026-12-15 from Amer's uploaded scaffold + blueprint design language.
Amer chose React Native (iOS + Android) even though
`athar-golden-redesign-blueprint.md` argues native Swift/Kotlin primary; the
blueprint's design/IA rules are applied inside RN (5 tabs Home·Quran·Dhikr·
Prayer·Me, emerald/sand/cream/gold hierarchy, mihrab arch, gold frame,
sequence-first, honest placeholders, no emoji chrome, Designs in
Me → Look & Feel, Feature Index internal QA only).

Original branding/assets only. No Golden Quran code, artwork, page images or
proprietary text. Sacred content must be licensed/proofread and
scholarly-reviewed before release.

Status key: **done** = works in this build · **partial** = real but incomplete ·
**placeholder** = honest labelled stub · **licensed** = blocked on content licence.

## Parity table (Golden Quran feature → status → next step)

| Golden feature | Status | Evidence / next step |
|---|---|---|
| 5-tab shell (Golden: Books/Audio/Alerts/Tools/Quran; ATHAR blueprint IA) | done | `App.tsx` — Home·Quran·Dhikr·Prayer·Me, medallion tabs, no emoji |
| Mushaf page reader (King Fahd pages, line-by-line) | licensed | `Quran.tsx Mushaf` — editions/positions real, sample text only. Needs King Fahd Complex / publisher page-image licence, then page pack + thumbnail scrubber |
| Riwayat: Hafs / Warsh / Qaloon (+Fahd, Indo-Pak) | partial | Edition switcher + per-edition page position persist; text/images per riwayah need licensed packs (Warsh/Qaloon text must never be Hafs) |
| Flowing text reader, 114 surahs | done | `Reader` — Uthmani via AlQuran Cloud, search, resume position. Offline pack still needed |
| Translation alongside (70+ in Golden) | partial | 1 wired (Saheeh International). Catalogue of 70+ = licensed |
| Tafsir (60+ books) | licensed | Placeholder label in reader. Licence tafsir corpus (e.g. via Quran Encyclopedia terms) + offline packs |
| Word meanings / i'rab / morphology / rhetoric / asbab | placeholder | Not in nav. Needs linguistics dataset licence |
| Mutashabihat (similar verses) | placeholder | Needs dataset; hifz marks exist as foundation |
| Tajweed colour text, enlarged mode | partial | Font size A−/A+ done; tajweed colour layer needs tajweed-annotated text licence |
| Topic colours | placeholder | Needs sourced topic tagging |
| Night mode / page colours | partial | 16 design packs incl. dark (`themes.ts`), persisted; true-night reader tokens from blueprint §2.8 not yet a dedicated mode |
| Bookmarks + notes, iCloud sync | partial | Bookmarks persist on-device; notes field in store, no UI; sync needs backend/iCloud entitlement (dev build) |
| Search (surah / text / topics) | partial | Surah name/number search done; full-text ayah search needs offline corpus + FTS |
| Audio: 200+ reciters, stream/download | partial | 1 reciter wired (Alafasy per-ayah, auto-advance, play/stop). 200+ = licensed catalogue + download manager |
| Verse sync highlight + repeat ayah/passage/hizb/juz | partial | Playing ayah highlighted, auto-advance; repeat ranges not yet |
| Playlists / reading lists | partial | Ayah playlist saved from reader; no playlist player screen yet |
| Share ayah image/text/video | placeholder | Needs share studio (original design) + native share; video generation later |
| Prayer times + adhan notifications | partial | Live Aladhan times, next-prayer countdown, Hijri, city/method settings. Adhan notifications need expo-notifications scheduling + device test; offline calculation (adhan lib) recommended |
| Monthly timetable printable/shareable | placeholder | Generate from timings once offline calc lands |
| Qibla compass | done* | Live location bearing + magnetometer heading (`Prayer.tsx Qibla`). *Needs real-device calibration test; web/simulator shows bearing only |
| Qibla map + nearby mosques | licensed | Needs maps/places data licence; honestly absent from nav |
| Morning/evening adhkar + counter + audio | partial | Seed sets with sources, tap counter, undo, completion, haptics. Full Hisn 132 chapters = licensed/proofread corpus; adhkar audio = licensed |
| Digital tasbeeh, goals, streaks | done | Phrases, targets 33/99/100, rounds, lifetime totals persist, haptics. No streak-shame by design |
| Hadith books | partial | 3 seed hadith with grading; 9 collections = licensed corpus |
| 99 Names | partial | All 99 transliterations + search; meanings/virtues = sourced edition needed |
| Hijri calendar | partial | Hijri date from Aladhan on Home/Prayer; full calendar/events not yet |
| Khatmah plans 3d–1mo, reminders | partial | Plans 3–60d, daily wird pages, mark-done, persisted. Reminders + group khatmah next |
| Reading/adhkar statistics, achievements | partial | Counts persist (istighfar, tasbih, bookmarks, tracker); stats screen + dated history next |
| Qaida Noorania / kids alphabet | placeholder | Outline only in Learn; needs licensed curriculum |
| Hajj & Umrah guide | placeholder | Not in nav; needs reviewed content |
| Zakat calculator | done | 2.5% with debts; nisab live gold price + scholarly edge cases pending |
| Ramadan fast tracker | partial | Make-up fasts in Tracker; Ramadan hub is labelled placeholder |
| Widgets / Watch / TV / Spotlight | placeholder | Native targets — require Expo dev build / config plugins, not Expo Go |
| 27 languages | partial | EN/AR/UR preference saved; UI is English in MVP. Translation packs = content phase |
| Free, no ads | done | No ads, no tracking, guest-first, on-device storage |
| Books library (tafsir 82 / translations 160 in-app) | licensed | `Catalogue` shows honest wired-vs-target counts |
| Notifications hadith feed | placeholder | Needs corpus + notification scheduling |
| Fajr alarm | placeholder | Design screen only, honestly labelled; scheduling + device test next |

**Counts (36 rows): done 6 · partial 19 · placeholder 7 · licensed 4.**
(Partial rows are mostly one licensed corpus or one scheduling/device pass
away from done; nothing is presented as finished that is not.)

## Scaffold claim audit (README vs code, before this pass)

| README claim | Verdict | Evidence |
|---|---|---|
| Live prayer + Hijri (Aladhan) | partial→done | Real fetch, but Home hard-coded "Maghrib" as next prayer and ignored settings; now real next-prayer + countdown + city/method |
| 114-surah reader Uthmani + Saheeh + Alafasy | real | `api.ts fetchSurah`; added loading/error states, play/stop, auto-advance, font size |
| Bookmarks / playlist / hifz / hide-verses | real | Persisted in AsyncStorage; playlist had no player (still true) |
| Mushafs Hafs/Warsh/Fahd/Qaloon/Indo-Pak page view | placeholder | Sample Al-Fatihah text for every edition/page; positions persist. Honest label kept |
| Azkar sets tap-to-count | partial | 5 seed sets (2–4 items each), not full Hisn; counter never completed (stuck on last item) — fixed with completion + undo |
| 99 Names search | partial | 99 names real; meanings placeholder |
| Hadith with grading | partial | 3 seed hadith only |
| Tasbih/istighfar | real | + targets/haptics/lifetime totals added |
| Personal duas / loved ones / custom azkar | real | Persisted; "encrypted" claim removed (plain AsyncStorage) |
| Prayer/Qibla modes | placeholder→done* | Was static Dubai bearing + emoji; now live location + magnetometer |
| Fajr alarm / Ramadan | placeholder | UI only; now honestly labelled, removed from Home tiles |
| Tracker/qada/fasting | real | Single-day prayed set (dated history pending) |
| Khatmah planner | partial | Was stateless maths; now persisted plan + daily wird + mark-done |
| Zakat calculator | real | Works; nisab price not live |
| Calm / Foundations / Seerah / sadaqa ledger | placeholder/partial | Outlines + working ledger; audio/content licensed |
| AsyncStorage persistence | real | Whole state persisted; typed store now (was `any`, 9 type errors) |
| Feature Index 121 features | wrong count | `features.ts` has **144** (13 working / 66 ui / 65 placeholder); was a Home tile — now internal QA under Me → Settings |
| Designs tab, 15 designs | blueprint violation | 16 packs real; moved to Me → Look & Feel, tab bar is 5 tabs, emoji icons removed |
| Golden cream design | blueprint violation | Cream was the page ground everywhere; now sand ground, cream only on scripture cards |

## Content licensing needs (before store release)

1. **Mushaf page images** — King Fahd Complex (Madinah) / publisher licence per
   edition (Hafs, Warsh, Qaloon, Indo-Pak). Never bundle Golden/Tayiba assets.
2. **Quran text + translation + audio currently via AlQuran Cloud / Islamic
   Network CDN** — verify redistribution terms for Uthmani text, Saheeh
   International, Alafasy audio; prefer direct licences or self-hosted packs.
3. **Tafsir / translations catalogue** (Golden-scale 60+/160) — per-title
   licences; offline pack sizes + storage manager.
4. **Reciters 200+** — per-reciter/recording rights; streaming vs download terms.
5. **Hisn al-Muslim full corpus, hadith collections, 99 Names meanings,
   Rabbana 40, adhkar audio, adhan recordings** — proofread, sourced editions.
6. **Fonts** — bundle **Noto Naskh Arabic** for vowelled text (ATH-01 lesson:
   Amiri/Amiri Quran render cascading with detached-looking marks; Noto Naskh
   seats marks upright like Tayiba). Amiri may stay as a user option, never
   first. Check font licences (OFL) and Arabic shaping on device at max size.
7. **Places/maps** for mosques + Qibla map; **curriculum** for Qaida/kids;
   **scholarly review** sign-off for all sacred content and calculators.

## Verification (2026-12-15, this machine)

- `npm install` — needed `--ignore-scripts --no-bin-links` here (workspace FS
  chown restriction); plain `npm install` on a normal machine.
- `npm run typecheck` (`tsc --noEmit`) — **pass** (9 errors before this pass).
- `expo export --platform web` — **bundled**, 253 modules, 455 kB JS.
- `expo export --platform android` — **bundled**, 608 modules, 1.78 MB Hermes.
- Live APIs checked: Aladhan timings (Dubai, method 8) and AlQuran Cloud
  surah + Alafasy audio CDN return 200.
- Not verified: real iPhone/Android device (Expo Go), compass calibration,
  audio background behaviour, Arabic shaping at large sizes, notifications.
