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
| Mushaf page reader (King Fahd pages, line-by-line) | partial | Phase 6: real 604-page Madani reader (`Mushaf.tsx`+`services/mushaf.ts`) rendering line-by-line Uthmani text in Noto Naskh from Quran Foundation page/line layout data (display-in-app, credited, ≤6-day cache, never bundled). RTL paging, thumbnail scrubber + drag slider, jump surah/juz/page, juz/hizb/rub markers, surah header+basmala, night/page colours, two-page spread ≥700px, continuous scroll mode, tap-ayah bookmark/note. No page images — King Fahd Complex licence still needed for facsimile pages |
| Riwayat: Hafs / Warsh / Qaloon (+Fahd, Indo-Pak) | partial | Phase 6: Hafs Madani page reader real (above). QUL 2026-12-16: bundled Madani DK V1 (604pp) + Indo-Pak 15 (610pp) page layouts offline (DigitalKhatt MIT text, OFL fonts via QUL CDN); real Warsh (6,213 ayat) + Qaloon (6,214) Unicode text readers bundled (Madani counting, search/jump) — text only, QUL has no Warsh/Qaloon page layout. Never Hafs text shown as another riwayah. Licence ledger QUL-CREDITS.md; device/scholarly check pending |
| Flowing text reader, 114 surahs | done | `Reader` — Uthmani via AlQuran Cloud, search, resume position. 2026-12-16 (local, unmerged): continuous full-Quran reading is now the Reader default — scrolling appends the next surah (header band) through 114, audio/focus cross surah boundaries, single-surah kept as persisted "Continuous Quran" toggle. Offline pack still needed; device scroll/audio pass pending |
| Translation alongside (70+ in Golden) | partial | Phase 2: 124 translation editions live via AlQuran Cloud, selectable in Books → Translations and used in reader (streamed, translator credited; not bundled). Golden 160 needs per-title licences/offline packs |
| Tafsir (60+ books) | partial | Phase 2: 20 Quran Foundation + 6 AlQuran Cloud tafsirs live per-ayah in Ayah details, selectable in Books → Tafsir. Golden 82 needs per-title licences + offline packs |
| Word meanings / i'rab / morphology / rhetoric / asbab | partial | Word-by-word live (Quran Foundation). 2026-12-16 morphology live: QuranMorph CC BY 4.0 (SinaLab, verified live; lemma+POS 77,429 words) as download-on-request pack, per-word in Ayah details, lemma occurrences, computed root matching (labelled heuristic — dataset has no roots), 10 original grammar lessons. I'rab Partial: no syntax in dataset, no parse invented. QAC GPL/MASAQ CC BY-NC unused; asbab/balaghah still no wired open dataset; scholarly proofread pending |
| Mutashabihat (similar verses) | partial | Phase 5: computed on-device from Uthmani text (normalised token+bigram Jaccard/containment) in Ayah details, tap to open, % similarity. Validated 55:13 refrain=100%, 94:5→94:6 top, 2:255→3:2 top-3. Labelled computed; scholarly review pending |
| Tajweed colour text, enlarged mode | partial | Phase 6: tajweed colour layer live in Mushaf reader from Quran Foundation tajweed markup (rule-coloured segments, enlarged ×1.25 when on, night variants). Flowing reader tajweed + scholarly colour-standard review pending |
| Topic colours | partial | Phase 5: 338 QSAC topics (CC BY 4.0) via islamic.app API, Athar domain colour palette, topic pages with ayahs. LLM-assisted annotation + human review per QSAC; scholarly review pending. Reader inline topic colouring not yet |
| Night mode / page colours | partial | Phase 6: Mushaf page backgrounds cream/white/sepia/night + dedicated night toggle persisted; 16 design packs incl. dark. True-night app-wide tokens from blueprint §2.8 still pending |
| Bookmarks + notes, iCloud sync | partial | Phase 6: per-ayah notes editor in flowing reader + Mushaf reader (persisted on-device), bookmarks persist, readingSync position model (updatedAt/surah/ayah/page) ready; sync itself needs backend/iCloud entitlement (dev build) |
| Search (surah / text / topics) | partial | Phase 5: Search screen with Surah / Text / Topics modes — text via Quran Foundation search API, topics via QSAC/islamic.app, results open Ayah details. Offline FTS still pending |
| Audio: 200+ reciters, stream/download | partial | Phase 2: 190 audio editions live (32 verse-by-verse + 152 full-surah + 6 translated), categories Murattal/Mujawwad/Learning/Translated where metadata verifies, selectable reciter, full-surah stream + real MP3 download to device. Recordings streamed/credited, never bundled; 200+ offline catalogue needs per-reciter rights |
| Verse sync highlight + repeat ayah/passage/hizb/juz | partial | Playing ayah highlighted, auto-advance; Phase 2 repeat ayah ×3/×5 and loop passage in reader. Hizb/juz repeat ranges not yet |
| Playlists / reading lists | done | Phase 2: create/delete playlists, add ayahs from reader, remove items, sequential playlist player with selected reciter, persisted |
| Share ayah image/text/video | partial | Text + image card (Phase 2). Phase 5 Verse video screen: animated card + recitation playback, card PNG and recitation MP3 export separately in Expo Go. Single MP4 mux needs native encoder dev build (ffmpeg-kit retired) — scaffold native-video/, unverified + audio-export rights |
| Prayer times + adhan notifications | partial | Phase 3: live Aladhan times + local notification scheduling for next 7 days (expo-notifications, system default sound — no licensed adhan recording bundled; Expo Go limits labelled). Offline calculation + device test pending |
| Monthly timetable printable/shareable | done | Phase 3: month view (Gregorian + Hijri + Fajr–Isha, today highlighted) with share-as-text table (`Tools.tsx Timetable`) |
| Qibla compass | done* | Live location bearing + magnetometer heading (`Prayer.tsx Qibla`). *Needs real-device calibration test; web/simulator shows bearing only |
| Qibla map + nearby mosques | partial | Phase 3: nearby mosques live from OpenStreetMap/Overpass (ODbL attribution in-app, distance-sorted, directions link, manual-location fallback). Map view + production-scale places provider still needed; public Overpass fair-use limits labelled |
| Morning/evening adhkar + counter + audio | partial | Phase 3: full Hisn al-Muslim — all 132 chapters live from official hisnmuslim.com API (Arabic Noto Naskh, transliteration, translation, repeat counts, per-item audio, favourites, counter with progress, 6-day device cache, credited, not bundled). Per-entry grading is not supplied by the API (seed sets keep grading); scholarly proofread before release |
| Digital tasbeeh, goals, streaks | done | Phrases, targets 33/99/100, rounds, lifetime totals persist, haptics. No streak-shame by design |
| Hadith books | partial | Phase 5: 10 collections live (Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Muwatta, Nawawi/Qudsi/Dehlawi 40s) via fawazahmed0/hadith-api CDN (Unlicense project, streamed not bundled): books/chapters, Arabic+English, full-text search, favourites, share, grades only where dataset supplies (Sunan/Muwatta; none invented for Bukhari/Muslim). English translators unnamed — rights check + proofread before store; Golden 32 books needs more corpora. Seed selection kept |
| 99 Names | done | Phase 3: all 99 live from Aladhan (Arabic, transliteration, English meaning), search + favourites, credited |
| Hijri calendar | done | Phase 3: month view with holidays + Gregorian↔Hijri converter (Aladhan), moon-sighting-may-differ note |
| Khatmah plans 3d–1mo, reminders | partial | Phase 3: presets 3/5/7(Sahabah)/10/14/15/21/29/30 + custom 3–60, start-page resume, daily wird pages + juz ranges (604pp), catch-up/extend, history, daily local reminder. Group khatmah + dua al-khatm next |
| Reading/adhkar statistics, achievements | done | Phase 3: dated activity log credited only on real completion/taps (ATH-05 honest crediting), today + last-7-days, streaks, milestones, lifetime totals (`Tools.tsx Statistics`) |
| Qaida Noorania / kids alphabet | partial | Phase 4: 8 original Athar Qaida lessons (letters→harakat→joining→tanween→madd→sukoon→shadda→first tajweed) with examples, quizzes, progress; Kids alphabet cards (28 letters+words), letter quiz with stars, dot-tracing, short-surah memorisation doors, parent gate. No copied book text/artwork; letter audio + teacher/scholarly review pending |
| Hajj & Umrah guide | partial | Phase 4: step-by-step Umrah (5) + Hajj (4) rites, persisted checklist, Tawaf/Sa'i counters, duas via Hisn library, sources cited + scholarly-caution note. Original explanatory text; scholar review before release |
| Zakat calculator | done | 2.5% with debts; nisab live gold price + scholarly edge cases pending |
| Ramadan fast tracker | partial | Make-up fasts in Tracker; Ramadan hub is labelled placeholder |
| Widgets / Watch / TV / Spotlight | placeholder | Phase 4 groundwork: deep links athar://surah/112 · prayer · khatmah · athkar · learn (wired in App.tsx), Expo config plugin + EAS profiles + original WidgetKit/Android-widget/Watch scaffolding in native-widgets/. UNVERIFIED: needs EAS dev build + Apple/Google accounts + hardware test; cannot run in Expo Go |
| 27 languages | partial | Phase 6: 12 languages (English + ar/ur/id/tr/fr/ms/bn/hi/fa/ru/es), 48 core UI keys, compiler-enforced complete core packs, computed coverage % in Settings, RTL ar/ur/fa. Machine-assisted, pending native-speaker review; most in-app content still English; remaining 15 Golden languages pending |
| Free, no ads | done | No ads, no tracking, guest-first, on-device storage |
| Books library (tafsir 82 / translations 160 in-app) | partial | Phase 2: Books screen in Quran tab — Quran editions / Tafsir / Translations / Hadith / Linguistics with live counts (124 translations, 26 tafsirs), search, selection wired to reader. Phase 5 hadith collections live (see Hadith row); Golden-scale counts = licensed |
| Muslim Tools hub | done | Phase 3: Tools hub (doors from Home/Prayer/Me) — Athkar, Khatmah, Tasbih, Qibla & Mosques, Timetable, Statistics, 99 Names, Hijri, Zakat, Ramadan; due-now azkar by clock |
| Notifications hadith feed | placeholder | Needs corpus + notification scheduling |
| Offline pack manager | partial | Phase 4: Offline screen lists downloaded surah MP3s with real file sizes + delete, content-cache size + clear (keeps user data). Translation/tafsir offline packs still licence-bound |
| Fajr alarm | partial | Prayer notification scheduling is real (Phase 3, default sound); wake-challenge design screen remains placeholder, device test needed |

**Counts (40 rows): done 12 · partial 25 · placeholder 3 · licensed 0.** (Phase 6 delta: Mushaf page reader licensed → partial via QF line-layout text rendering (no page images); tajweed colours, page colours/night, notes editor, 12-language core packs landed within partial. Phase 5 delta: mutashabihat + topic colours placeholder → partial (computed/QSAC); hadith/search/share strengthened within partial. Phase 4 delta: Qaida/kids + Hajj/Umrah placeholder → partial with original content; offline pack manager row added partial; Arabic/Urdu/Indonesian i18n + deep links + widget scaffolding landed but widgets stay placeholder until dev-build/hardware verification. Phase 3: Tools hub done; timetable/99 Names/Hijri/statistics → done.)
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
| 99 Names | done | Phase 3: all 99 live from Aladhan (Arabic, transliteration, English meaning), search + favourites, credited |
| Hadith with grading | partial | Was 3 seed hadith; Phase 5: 10 live collections, grades where dataset supplies them |
| Tasbih/istighfar | real | + targets/haptics/lifetime totals added |
| Personal duas / loved ones / custom azkar | real | Persisted; "encrypted" claim removed (plain AsyncStorage) |
| Prayer/Qibla modes | placeholder→done* | Was static Dubai bearing + emoji; now live location + magnetometer |
| Offline pack manager | partial | Phase 4: Offline screen lists downloaded surah MP3s with real file sizes + delete, content-cache size + clear (keeps user data). Translation/tafsir offline packs still licence-bound |
| Fajr alarm | partial | Prayer notification scheduling is real (Phase 3, default sound); wake-challenge design screen remains placeholder, device test needed |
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
5. **Hadith English translations** (translators unnamed in hadith-api dataset — per-translation rights check), **Hisn per-entry grading, 99 Names meanings,
   Rabbana 40, adhkar audio, adhan recordings** — proofread, sourced editions.
6. **Fonts** — DONE Phase 2: **Noto Naskh Arabic** bundled via
   `@expo-google-fonts/noto-naskh-arabic` (SIL OFL 1.1, verified in package
   LICENSE_FONT) and wired to all vowelled Arabic (`Ar` component, word-by-word).
   ATH-01 lesson: Amiri-first renders cascading/detached marks. Arabic shaping
   at max size still needs a real-device check.
7. **Places/maps** for mosques + Qibla map; **letter audio** recording for
   Qaida/kids (original lessons written Phase 4, teacher review pending);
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

## Phase 2 verification (2026-12-15)

- Live APIs: AlQuran Cloud editions 200 (331 total; 124 translation, 6 tafsir,
  190 audio), audio CDN per-ayah + full-surah MP3 HEAD 200; Quran.com v4
  translations 126, tafsirs 20, recitations 12, word-by-word 1:1, tafsir
  by-ayah — all 200. Terms checked: AlQuran Cloud free API/CDN, Quran text
  free unmodified with credit, translations/recitations credited and not
  bundled; Quran Foundation display-in-app, no redistribution, cache ≤1 week
  (catalogue cache capped at 6 days).
- `tsc --noEmit` pass. `expo export` web + Android bundled; Noto Naskh Arabic
  TTFs present in export assets.
- Not verified: real device (Expo Go) — image-card capture/share sheet,
  MP3 download + offline playback, playlist queue, Arabic shaping at max size.

## Phase 3 verification (2026-12-15)

- **Merge check:** Amer reported Phase 2 PR #1 merged, but GitHub shows PR #1
  still **open** and `main` at `d63ea73` (initial import); Phase 2 commit
  `99af933` exists only on `phase2-books-audio`. Phase 3 is therefore stacked
  on the Phase 2 branch; merging PR #1 first will shrink the Phase 3 diff.
- Live APIs (status + counts only): hisnmuslim.com index 200 — **132 chapters**;
  chapter 27 (morning/evening) 200 — 24 items with Arabic/transliteration/
  translation/repeat/audio; Aladhan asmaAlHusna 200 — 99 names;
  calendarByCity Dubai Dec 2026 200 — 31 days; gToHCalendar 200 — 31 days;
  gToH 15-12-2026 → 6 Rajab 1448. Overpass mosques around Dubai: first query
  502 (public instance busy — handled in-app with a retry message), retry 200.
- Licence notes: hisnmuslim.com is the official Hisn al-Muslim site; the book
  is distributed free with no formal open licence, so content is displayed/
  streamed in-app with credit, cached ≤6 days, never bundled; per-entry
  grading is not in the API and is labelled as such (seed sets keep grading;
  athar-web `hisn-data.js` provenance was checked — Arabic-only, "verified
  texts" note, no translation/grading — and was not reused). OSM data ODbL
  with in-app attribution; Overpass public fair-use limits labelled.
- `tsc --noEmit` pass. `expo export` web bundled (1.08 MB JS) + Android
  bundled (2.15 MB Hermes).
- Not verified: real device (Expo Go) — notification delivery/permission
  flow, Hisn audio playback, mosque location permission, Arabic shaping.

## Phase 5 verification (2026-12-15)

- Merge state: PR #1/#2/#3 still OPEN, main = initial import d63ea73;
  Phase 5 stacked on phase4-education-widgets (de5b9f0). Merge order
  PR #1 → PR #2 → PR #3 → PR #4.
- Live APIs: hadith-api editions/info/section (eng+ara Bukhari §1, grades
  sampled in Tirmidhi/Abu Dawud/Nasa'i/Ibn Majah/Malik) 200; islamic.app
  topics search + topic ayahs 200 (338 topics, QSAC CC BY 4.0 per docs);
  Quran Foundation text search 200; AlQuran Cloud full Uthmani 200 (2.1 MB).
- Mutashabihat algorithm validated offline against the live text:
  55:13 → refrain verses 1.000; 94:5 → 94:6 (0.617) top; 2:255 → 42:4,
  3:2, 20:110 top matches.
- Licence checks: hadith-api Unlicense (translation caveat above);
  sunnah.com API key-gated + no whole-book copying (not used); QAC GPL
  verbatim-only; MASAQ data_licence CC BY-NC 3.0 (Mendeley API);
  QuranMorph CC BY 4.0 download-form only; asbab CC BY 4.0 SQLite;
  balaghah no verified open dataset; ffmpeg-kit retired 2025.
- Typecheck + web/Android bundles: see PR. Real-device pass still needed
  (hadith search payload, similarity compute time, video card capture).

## Phase 7 — Quran Tayiba master-plan alignment (2026-12-15)
Plan: quran-tayiba-all-features-master-plan__1.md is canonical (superset of
the 33.2k-word file: adds §18 iMuslim360 batch logic + §19 dated schedule;
registry identical). Product renamed Quran Tayiba in UI/app.json; repo,
scheme and bundle ids unchanged. RN remains the labelled preview per plan;
no native codebases started.
144 registry in src/data/registry.ts (generated from plan §2) + Directory
search/filter (placement/status) with honest doors: 13 Live · 73 Partial ·
50 Planned (status door only) · 8 Gated (absent from production nav) ·
23 Refused (plan §14, listed, never built). 104 open a real screen.
New/upgraded: Ramadan mode (Hijri countdown estimate, suhoor/iftar, fasting
log), Friday rhythm (Jumu'ah/Kahf/Mulk), daily-ayah archive (14 days),
Islamic events (next-occurrence estimates, moon-sighting caveat), Halal
Nearby (OSM diet:halal, claim-labelled, no certification claim),
Foundations/Learn pathways + Seerah/kids original outlines (review pending),
Sadaqa hub honest no-custody labelling. vercel.json SPA rewrite added
(fixes deep-path 404).
Remaining by wave: Wave 0/1 hardening + device proof + licences (KFGQPC,
page images, catalogues) + named scholarly reviewer; R+1 corpora depth
(tafsir/i'rab licensed, tracker/stats depth, group khatmah accounts);
R+2 editions/languages depth, ASR spike verdict; R+3 native shell
(widgets/Watch/closed-app adhan/AR/TV); R+4 gated AI/community/live Q&A
only if gates pass. Gated: Guide, Dreams, Community, Imam Live, AI hifz,
recitation coach, teacher sharing, AI assistant.
Mushaf Library (Amer instruction): all 51 Way2Quran editions listed
(7 Mushafs/18 Qira'at/26 translations, sizes shown), search/section filter,
favourites, last-opened, web in-app PDF embed, native external open,
download-to-device via PDF link. NOT bundled (8.74 GB); streamed from
media.way2quran.com, credited Way2Quran; redistribution licence NOT
verified — personal/reference streaming only. Translation Mushafs
selectable as preferred translation edition (persisted), distinguished
from ayah-by-ayah text translations. Registry: Mushaf Warsh/Qaloon/
Indo-Pak remain Partial (PDF editions now reachable; licensed text/page
data still pending), E-library Partial.
Mushaf Library design (Amer, supersedes stream-all): 25 Arabic editions
included by default, read immediately (streamed/cached, labelled);
26 translation books NOT included — ADD (+) shows Download with size;
only on Download does the book download into the app (progress, cancel,
delete, persisted, storage-used list), then offline-readable and
selectable as translation. Undownloaded translations not readable/
selectable (viewer redirects to library).

## Phase 8 — next feasible tranche (2026-12-15)
Desk clock/Prayer Focus + prayer end times, share cards (greeting/wird/
gift booklet text; counts hidden), hifz spaced review + manual mistake
log + tadabbur prompt, private journal/dua wall/pray-for-someone,
focus timer, simple mode, voice search (web speech where available,
labelled), error-report share, missed-rakah outline (review pending),
moments duas via Hisn, reading reminders via notification settings,
scroll-to-read via Mushaf scroll mode, transliteration via ayah detail.
Registry after Phase 8: see Directory counts (Planned reduced; gated and
refused unchanged). Remaining: licensed corpora/editions, accounts/sync,
native shell (R+3), gated AI/community/live (R+4), device proof.

## Phase 9 — next master-plan tranche (2026-12-15)
Registry: **13 Live · 103 Partial · 20 Planned · 8 Gated · 23 Refused** (10 Planned→Partial).
Implemented (local-first, no licences/gates/accounts): Family Circle (local members/wird check-ins, no chat/accounts), Schools (teacher local class/lesson ticks, no child accounts/analytics), Root Galaxy (curated 20 roots, review pending; morphology dataset still R+2 licensed), Tafseer Library (live Quran Foundation + AlQuran Cloud catalogues, selection wires to ayah detail), Tasbih Notes (private), Prayer Timetable PDF (web print-to-PDF; native text share labelled), Masjid Mode (manual/foreground, khutbah notes, no background location), Legacy Letters (private on-device, export; no vault/custody), Touch Cloth (optional reverence aid, not a ruling), Share Privacy (hide-counts default on, enforced on wird cards).
Remaining Planned (20): 3D island, group khatmah, Visual Quran, QuranTV, Qaloon/Nurani editions, topic colour-coding, linguistics depth, ney/oud, special Fajr adhan, 33-language/Bangla/Bahasa depth, engagement pool, car/TV/widgets native shell, Majlis QR, widget designer, Hijri icon. Gated/refused untouched.

## Phase 10 — feasible remainder (2026-12-15)
Registry: **13 Live · 118 Partial · 5 Planned · 8 Gated · 23 Refused** (15 Planned→Partial).
Implemented honestly: Topic Colour-Coding (QSAC domain palette legend/toggle; inline reader colouring pending), Group Khatmah (local circle, round-robin ajza; synced gated), Majlis QR (code + QR invite image via api.qrserver.com link-only; live attendance gated), Visual Quran (look previews; no licensed artwork), 33-language framework + Bangla/Bahasa depth screens (12 core packs, coverage shown, 21 planned, native review pending), Widget Designer + favourite rotation + Hijri icon previews (native widgets/icon need dev build/entitlements), Engagement & Gift Pool (private ledger, amount-hidden cards, no custody/commission), Ney/oud + Special Fajr adhan (preference only — no recording until licence verified), Car mode (parked-only preview) + TV app (10-foot preview; native shells R+3).
Remaining Planned (5): 3D island journey, QuranTV/Live, Qaloon riwayah, Nurani edition, linguistics i'rab/morphology — licensed/native/gated. Gated/refused untouched.

## Phase 11 — deepen Partial → Live (2026-12-15)
Registry: **61 Live · 70 Partial · 5 Planned · 8 Gated · 23 Refused**
(48 Partial→Live; gated/refused/planned untouched). Promotion rule: only
features whose scoped behaviour is complete in RN/web without licences,
accounts, native shell or gates — persistence, search, share, reminders,
history, settings wiring and accessibility labels added where missing.
Evidence per feature is in its registry note (Directory). Groups promoted:
Friday rhythm + Kahf reminder + events + archive; playlists/repeat;
statistics/reading stats/progress calendar; prayer-qada tracker (dated
history); journal/dua wall/pray-for-someone/loved-ones files; tasbih
notes, legacy letters, touch cloth, share privacy/wird/greeting cards;
masjid mode, family circle, schools, group khatmah (all local-first);
hifz spaced review (doubling intervals), mistake log, tadabbur;
desk clock/prayer end times, focus mode, simple mode, error reports,
onboarding, daily plan, blessed times, istighfar journey; themes
(20 packs) + counter styles; sadaqa hub/giving ledger (no custody);
universal search (+recent/bookmarks/notes), hidden/peeking verses,
scroll-to-read, moments duas, reading reminders, transliteration,
word-by-word. Honest limits kept in-app: reminder *scheduling* is
device-only (web saves preference, labelled); synced family/school/group
features remain gated; legacy letters have no vault/custody claim.
Remaining Partial (70) blockers, grouped: (1) licensed corpora/editions/
audio — Mushaf Hafs/Warsh/Fahd/Indo-Pak page editions, catalogue ops,
tafseer/translations depth, adhan/muezzin/ney-oud/Fajr recordings,
hadith translation rights, ruqyah/calm audio, gift-booklet/timetable
native PDF, verse-video MP4; (2) scholarly/native-speaker/safeguarding
review — seerah, kids, pathways, Hajj, missed-rakah, mutashabihat,
topic colours, languages (33/Bangla/Bahasa/EN-AR-UR depth), root galaxy
morphology; (3) native shell/dev build — widgets/Live Activities/Watch/
TV/car/Hijri icon/favourite rotation/AR-satellite-3D-blind Qibla,
Spotlight OS, voice search depth; (4) accounts/sync/moderation —
ethical donations vetted links, engagement pool, Majlis live, companion
studio; (5) data/provider depth — halal/mosque finder, nearby mosques,
offline packs/offline-first, surah/offline audio catalogue rights,
Ramadan/Imsakiyah depth, E-library, Academy/Qaida audio, ayah-for-my-heart
corpus, visual Quran artwork, customisable toolbar, flowing/tajweed/
line-by-line reader depth, Hisn grading. Real-device pass still pending
for the whole app (notifications, compass, audio, Arabic shaping).

## Phase 12 — continue deepening Partial (2026-12-15)
Registry: **82 Live · 49 Partial · 5 Planned · 8 Gated · 23 Refused**
(21 Partial→Live; gated/refused/planned untouched). Same promotion rule:
only scoped behaviour complete in RN/web without licences, accounts,
native shell or scholarly approval; evidence in each registry note.
Promoted: Ramadan mode + Imsakiyah (30-day suhoor/iftar table from
Aladhan calendars, per-day fasting toggles, taraweeh/last-ten checklist,
share; moon-sighting caveat); Halal food finder + Halal restaurants
(OSM kind/claim/radius/search/sort/saved/directions, claim-labelled, no
certification claim); Nearby mosques + Mosque finder (radius to 10 km,
search/sort/saved, hours/wheelchair tags, directions/share); E-library
+ Catalogue + Tafseer 13 (shelves, saved, recently shelved, language
filter, pagination, live API-computed counts); Academy hub (progress +
practice doors); Customisable toolbar + Flowing reader (ayah/flowing/
focus modes, action toggles, translation toggle, line height);
Visual Quran original looks applied in Reader; Calm breathing timer
(4 patterns, cycles, session log, sleep/anxiety/grief doors, no audio
claimed); Ayah for my heart (mood refs, text fetched live/credited,
save/share); Offline packs (audio + translation inventory, cache by
source, backup export/import JSON); Surah audio offline + Offline
audio (download queue/cancel, downloaded-only, remove, offline play);
Fajr alarm challenges (accessible equivalents + local reminder, system
sound); Blind Qibla (turn guidance + vibration) + 3D globe Qibla
(computed orthographic projection/arc).
Deepened without promotion: Hisn organisation (categories, sort,
recent, completion dates — grading/licence still block), Qaida practice
(flashcards + mixed quiz score — letter audio/teacher review block),
Satellite Qibla map (external OSM/Google satellite — AR/native block),
Offline-first (backup/cache depth — first-load streaming remains),
Mosque guide (visiting guide — review block).
Remaining Partial (49) blockers, refined: (1) licensed corpora/
editions/audio — Mushaf Hafs/Warsh/Fahd/Indo-Pak/line-by-line page
editions, 200/60/70 catalogue ops, adhan/muezzin/ney-oud/Fajr
recordings, hadith translation rights, ruqyah audio, timetable/gift
native PDF, verse-video MP4, Hisn grading/licence; (2) scholarly/
native-speaker/safeguarding review — seerah (routes+collections), kids
stories, pathways, Qaida audio, Hajj, missed-rakah, mutashabihat,
topic colours, tajweed reader depth, root morphology, mosque guide,
languages (33/Bangla/Bahasa/EN-AR-UR depth); (3) native shell/dev
build — widgets/Live Activities/Watch/TV/car/Hijri icon/favourite
rotation/widget designer, AR Qibla, satellite map embed, Spotlight OS,
voice search depth; (4) accounts/sync/moderation — ethical donations
vetted links, engagement pool, Majlis live, companion studio;
(5) provider/data — offline-first full corpus, certified halal
provenance. Real-device pass still pending app-wide.

## Phase 13 — continue deepening Partial + decision brief (2026-12-15)
Registry: **86 Live · 45 Partial · 5 Planned · 8 Gated · 23 Refused**
(4 Partial→Live; gated/refused/planned untouched). Same promotion rule:
only scoped behaviour complete in RN/web without licences, accounts,
native shell or scholarly approval; evidence in each registry note.
Promoted: Voice search (web speech where supported + typed commands
everywhere, parser for surah/mushaf/qibla/prayer/athkar/hadith/khatmah/
Friday/search, persisted history; native ASR labelled dev-build),
Mutashabihat (computed finder + threshold + saved pairs/share + recall
quiz/score), Majlis QR gather (local complete: code/QR/agenda/check-ins/
share; synced live gated), Companion studio (local goal/check-in/weekly
summary; no AI companion, sync needs accounts).
Deepened without promotion: Charity Check due-diligence (ethical
donations/gift pool), Your Audio user-import web (adhan/muezzin/ney-oud/
Fajr/ruqyah), Offline Planner budget/readiness, Language Requests (+21),
Root Lab (48 roots/favourites/quiz), Tajweed Lab rule cards, Study
Progress (seerah/kids/pathways/Hajj/missed-rakah/mosque guide), Widget
Export config JSON + deep-link tests (widgets/Watch/TV/car/Hijri icon/
Spotlight), Video Studio web WebM export (real video file; native MP4
pending), Catalogue Health live counts vs 200/60/70, Mushaf Editions
comparison, Print Studio web print/PDF (timetable/gift booklet), AR
Qibla web camera overlay + computed bearing, Hadith Study rotation,
Hisn Plan, Qaida Report parent summary, Topic Lab live QSAC search.
New Phase 13 hub + Home tile; deep links athar://majlis/CODE and
athar://voice added.

### Licence / review decision brief for Amer (Phase 13)
Also in-app: Phase 13 → Decision Brief (tick when decided/assigned,
shareable). Remaining Partial/Planned cannot finish in code alone:
1. **Mushaf page images** — Amer → King Fahd Complex/publishers:
   written licence per edition (Hafs/Warsh/Qaloon/Indo-Pak/Fahd), and
   confirm Way2Quran redistribution permission before store release
   (currently streamed/credited, licence unverified). Blocks Mushaf
   editions, line-by-line, Qaloon/Nurani.
2. **Catalogue licences** — Amer → publishers/reciter estates: per-title
   stream/download/bundle terms to reach 200 reciters / 60 tafsir /
   70 translations; current catalogues stream credited (cache ≤6 days).
3. **Audio recordings** — Amer → muezzins/labels or commission originals:
   adhan, muezzin library, ney/oud, special Fajr adhan, ruqyah.
   Until then system sound + user-imported audio only.
4. **Hadith English rights** — identify translators/rights holders per
   collection in hadith-api dataset or replace with licensed translation
   before commercial/store release.
5. **Hisn grading/licence** — scholarly reviewer supplies/approves a
   grading source; API has none and none is invented.
6. **Morphology route (Amer decision)** — Quranic Arabic Corpus (GPL,
   verbatim-only) vs MASAQ (CC BY-NC 3.0) vs QuranMorph (CC BY 4.0,
   form-only). Blocks linguistics i'rab/morphology + full Root Galaxy.
7. **Named scholarly reviewer** — Amer appoints; sign-off queue: seerah,
   pathways, Hajj/Umrah, missed-rakah, mutashabihat presentation, topic
   colours, tajweed, mosque guide, calculators, kids content.
8. **Native-speaker reviewers** — 12 live packs first (ar/ur/bn/id/ms),
   then 21 planned; Bangla/Bahasa/EN-AR-UR body depth. No unreviewed
   machine translation of sacred content.
9. **Safeguarding lead/policy** — kids stories, Qaida audio, schools,
   and any future synced family/group/majlis. No child profiles/chat/
   analytics (refused).
10. **Apple/Google developer accounts + EAS dev build** — Amer enrols;
    verifies widgets/Live Activities/Watch/TV/car, dynamic Hijri icon,
    Spotlight, AR Qibla, closed-app adhan, native PDF, single-MP4
    verse video, document-picker audio import.
11. **Accounts/sync/moderation backend** — Amer product/budget decision
    for vetted donation links, gift pool, majlis live, companion sync,
    bookmark sync. No custody of funds, no unmoderated features.
12. **Places provider + certified halal data** — OSM/Overpass stays
    claim-labelled until a production provider/certifier feed exists.
13. **Real-device pass** — 13 phases never on a phone; Expo Go first,
    then dev build (notifications, compass, Arabic shaping, downloads,
    share, paging, RTL, deep links, camera/mic permissions).
Remaining Partial (45) blockers are exactly the groups above; remaining
Planned (5): 3D island, QuranTV/Live, Qaloon, Nurani, linguistics.
(Qaloon moved Planned→Partial by the QUL integration below.)

## Expo SDK 58 upgrade (2026-12-15)

Upgraded SDK 52 → **SDK 58** (expo ~58.1.3, React Native 0.88.2, React
19.3.0) so the current App Store / Google Play Expo Go — which only opens
the latest SDK — can run the app on a physical iPhone/Android for the
real-device pass. All Expo packages pinned to SDK 58 bundled versions.
Breaking changes handled: `expo-av` (removed from Expo Go in SDK 55)
replaced by `expo-audio` via `src/services/audio.ts` (same play/stop/
unload/on-finish behaviour at the 5 call sites: reader, audio catalogue,
playlists, Hisn, verse card); `expo-file-system` legacy API now imported
from `expo-file-system/legacy` (root export is the new File/Directory API
and legacy names throw); React 19 / RN 0.88 type fixes (Linking handler,
ScrollView/ViewShot refs, FlatList header). Verified: typecheck pass,
web export (title "Quran Tayiba", markers present), Android Hermes
bundle pass. Not yet verified on a real device — that is the next step.

## QUL / DigitalKhatt integration (2026-12-16)

Registry: **86 Live · 46 Partial · 4 Planned · 8 Gated · 23 Refused**
(Qaloon riwayah Planned→Partial; no other status change — Mushaf
Hafs/Warsh/Fahd/Indo-Pak/line-by-line stay Partial pending licence
confirmation, device pass and scholarly spot-check).

Shipped in the Mushaf screen as edition chips: Hafs Madani (streamed
Quran Foundation, unchanged), **Madani DK V1** (604pp/15-line bundled
offline), **Indo-Pak 15** (610pp/15-line bundled offline), **Warsh
text** (6,213 ayat) and **Qaloon text** (6,214 ayat) real Unicode
ayah readers with surah browse, ayah/surah:ayah jump and Arabic
search (Madani counting, labelled). Arabic packs bundled by default
(~6.6 MB with fonts); translation books remain download-on-request.
No KFGQPC page (glyph) fonts bundled.

Provenance (full ledger: `QUL-CREDITS.md`): QUL file downloads are
sign-in gated and its Qaloon script is unpublished (404; absent from
the 29-script catalogue), so fonts came from QUL's public CDN
(DigitalKhatt Old Madina + IndoPak, SIL OFL 1.1), page text/line
breaks from DigitalKhatt's MIT repository (upstream of QUL's Digital
Khatt resources), and Warsh/Qaloon text from the fonts.quran.ws QPC
script bundles (source: quranpedia.mushaf#4/#7). QUL layout bundling
relies on the maintainer statement (issue #596: layouts free for
personal/commercial bundling); QUL per-resource licence tabs still
say "not yet confirmed" for layouts, scripts and fonts, and Warsh/
Qaloon text licence is not yet confirmed — confirmations addressed
to Tayiba are still needed before store/commercial release, and the
packs should be diffed against Amer's qul-bundle/QUL-account
downloads when available. Nurani: not on QUL, still Planned.


## QUL catalogue downloads (2026-12-16)

Registry unchanged: **86 Live · 46 Partial · 4 Planned · 8 Gated ·
23 Refused** (200/60/70 catalogue ops and Offline-first stay Partial —
per-title licence confirmation and QUL file access are still outstanding;
no status was inflated).

New QUL Catalogue screen (Quran tab door, Books/Audio doors,
`athar://qul`): browser for QUL's published catalogue — **214
translations · 114 tafsir · 133 recitations** — with search, language
filter, seed snapshot of the first public page per category
(2026-12-16, 24+24+24 titles) and Refresh that re-reads QUL's public
category pages and merges every resource link it can parse (cached
≤6 days; web cross-origin reads may be blocked, then the seed stays and
is labelled). Amer's design holds: Arabic Mushafs bundled by default;
nothing here is included until **＋ Add → Download**.

Download manager: progress (percent/MB), cancel, persisted pack state,
storage total, remove. Packs are stored on-device only (native app
documents; web browser storage, labelled). Reader and Ayah details read
downloaded translation/tafsir packs offline first, streamed sources as
fallback; recitation packs are on-device manifests wired to the matched
edition (select reciter, play, per-surah audio downloads in Audio).

Honest limits, labelled in-app: **QUL file downloads are sign-in gated**
and are not bypassed. A pack therefore downloads the same title from a
credited public API (AlQuran Cloud full-edition JSON, or Quran
Foundation full translation) only when a live title match is verified
against that API's edition list with language/style checks; QF tafsir
matches are stream/select only (no full-pack endpoint); QUL word-timing
segments are not included. Titles with no verified match stay Add doors
to their QUL page. Per-title licence ledger in-app (shareable) and in
`QUL-CREDITS.md`: every title is "Not yet confirmed on QUL — per-title
terms apply" until a confirmation is recorded; rights remain the
translator/author/reciter's. Verified: typecheck, web + Android
bundles, live edition counts and pack endpoints (6,236 ayat).
Unverified: real-device pack download/storage, QUL page-refresh parsing
on device, scholarly spot-check of matched titles.


## Morphology + linguistics (2026-12-16)

Registry **86 Live · 47 Partial · 3 Planned · 8 Gated · 23 Refused**
(Linguistics i'rab/morphology Planned -> Partial; remaining Planned:
3D island journey, QuranTV/Live, Nurani edition).

Licence verified live 2026-12-16: SinaLab resources page lists Quran
Morphology (CC-BY-4.0); paper Akra, Hammouda & Jarrar 2025,
arXiv:2506.18148 — 77,429 tokens manually lemmatized + POS-tagged
(SAMA/Qabas tagset). Authors' download is form-gated
(sina.birzeit.edu/quran), so the pack fetches their verbatim CC BY
distribution from its public mirror (taziksh/quran-frequencies, pinned
commit 079cdc7; 31.8 MB CSV) only when the user taps Add -> Download,
parses it into a compact on-device index (progress/cancel/remove,
storage shown), and attributes QuranMorph wherever shown. Nothing
bundled. Column names are matched by pattern and row/ayah counts
validated (>=70k words, >=6k ayat) before saving, so a format change
fails loudly instead of misaligning words.

Shipped: per-word lemma + POS (Arabic tag + English label) in Ayah
details and a Morphology screen (`athar://morphology`, Books ->
Linguistics door); any-ayah word analysis; lemma search with every
occurrence (tap -> Ayah details); root explorer over 52 curated roots
plus free root letters, matching root consonants inside lemmas
on-device — **computed heuristic, labelled**, because QuranMorph
annotates no roots; 10 original grammar lessons (review pending).
**I'rab is Partial, named in-app**: the dataset has no syntax and no
per-word parse is invented; a licensed syntax corpus + scholarly
proofread remain Decision Brief items. QAC (GPL verbatim-only) and
MASAQ (CC BY-NC) remain unused.


## Hisn OpenDua + hadith rights (2026-12-16)

Registry unchanged: **86 Live · 47 Partial · 3 Planned · 8 Gated ·
23 Refused** (Hisn and Hadith stay Partial — grading source/proofread
and hadith English licence remain outstanding; no inflation).

**Hisn:** OpenDua licence verified live 2026-12-16
(opendua.hdfund.org/developers): independently authored English,
transliteration, editorial metadata, dataset structure **and recitation**
licensed **CC BY 4.0** with attribution + reciter credit; no ownership
claim over underlying religious texts. Dataset v0.0.5 (267 entries,
132 chapters, reciter Muhammad Jumah) integrated as an Add -> Download
pack (single 746 KB catalogue JSON, validated 132/267 before saving,
progress/cancel/remove, on-device storage, offline chapters/counter/
audio, Hisn source number per entry, attribution in Athkar + chapter).
Official hisnmuslim.com API remains only as a labelled streamed fallback
(no published licence, cache <=6 days, never bundled) until the pack is
downloaded. **Honest limit:** OpenDua v0.0.5 reference fields are empty
and it carries no per-entry authenticity grading — grading is never
shown or inferred from a source number; scholarly reviewer must approve
a grading source (grader + work per entry) and proofread.

**Hadith rights audit (2026-12-16):** hadith-api (Unlicense compilation
of sunnah.com editions) English identified per collection — Bukhari:
Muhammad Muhsin Khan (Darussalam); Muslim: Abdul Hamid Siddiqui;
Abu Dawud: Yaser Qadhi / Nasiruddin al-Khattab (Darussalam 2008);
Tirmidhi: Darussalam edition, translator to confirm; Nasa'i + Ibn Majah:
Nasiruddin al-Khattab (Darussalam 2007); Muwatta/Nawawi/Qudsi/Dehlawi:
unnamed in dataset. **No collection has a verified open English
licence and no complete openly-licensed alternative was found**, so
English is restricted in-app: Arabic + reference + named-scholar grades
by default; English (and English search) only behind an explicit
rights-notice toggle, streamed never bundled, excluded from shares
unless shown (then translator credited). In-app shareable rights ledger
+ `HISN-HADITH-CREDITS.md`. Store release needs written terms
(Decision Brief A6) or a licensed/commissioned translation. Grades are
shown only where the dataset supplies them, always with the grader's
name; Bukhari/Muslim carry none and none is invented.
