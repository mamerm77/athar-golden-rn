# QUL / DigitalKhatt credits & licence ledger

Integrated 2026-12-16. Credit in-app: "Quranic Universal Library (QUL,
qul.tarteel.ai) by Tarteel" plus per-resource labels in the Mushaf screen.

## What shipped (bundled Arabic, included by default)

| Pack | File | Size | Pages/ayat | Source actually downloaded from |
|---|---|---|---|---|
| Madani DK V1 page text/lines | `src/data/qul/madina-dk-v1.json` | 1.5 MB | 604 pp, 9,046 lines, 6,236 ayah markers | DigitalKhatt/digitalkhatt-js `quran_text_old_madinah.ts` (MIT), commit `6bc2c40` |
| Indo-Pak 15 page text/lines | `src/data/qul/indopak-dk-15.json` | 1.4 MB | 610 pp, 9,131 lines, 114 surah headers | DigitalKhatt/digitalkhatt-js `quran_text_indopak_15.ts` (MIT), commit `6bc2c40` |
| Warsh ayah text | `src/data/qul/warsh.json` | 1.5 MB | 6,213 ayat, 114 surahs, Madani counting | fonts.quran.ws QPC Warsh bundle (source field: `quranpedia.mushaf#4`) |
| Qaloon ayah text | `src/data/qul/qaloon.json` | 1.4 MB | 6,214 ayat, 114 surahs, Madani counting | fonts.quran.ws QPC Qaloun bundle (source field: `quranpedia.mushaf#7`) |
| DigitalKhatt Old Madina font | `assets/fonts/DigitalKhattQuranicV1.otf` | 442 KB | — | QUL CDN `static-cdn.tarteel.ai/qul/fonts/dk/DigitalKhattQuranicV1.otf` |
| DigitalKhatt IndoPak font | `assets/fonts/DigitalKhattIndoPak.otf` | 484 KB | — | QUL CDN `static-cdn.tarteel.ai/qul/fonts/dk/DigitalKhattIndoPak.otf` |

Total added ≈ 6.6 MB. Translation books are unchanged: download-on-request
only in the Mushaf Library (Amer's design). No KFGQPC page fonts
(QPC V1/V2/V4 glyph fonts) are bundled.

## Why not the QUL download buttons directly?

Checked 2026-12-16: QUL resource pages are public, but every file
download (`/resources/…/download/<id>`) redirects to QUL sign-in — an
account is required. No QUL credentials were available to this work, and
Amer's local `qul-bundle` folder is on his PC. So:

- **Fonts** were downloaded from QUL's public CDN URLs published in the
  QUL font docs (same files the download button serves).
- **DigitalKhatt text/layout** was taken from DigitalKhatt's own MIT
  repository — the upstream source of QUL's Digital Khatt script/layout
  resources. Licence is cleaner than QUL's "not yet confirmed" tabs.
- **Warsh/Qaloon text** was taken from the fonts.quran.ws mirror of the
  QPC Warsh/Qaloun ayah scripts. QUL lists Warsh ayah + word-by-word;
  its Qaloon script is **not in the published catalogue** (absent from
  the 29-script list; the docs-tag link returns 404), contrary to the
  2026-12-15 report which read the docs tag list as published.

**Follow-up (Amer):** when the qul-bundle listing/files or a QUL account
download are available, diff these packs against the QUL exports
(Warsh ayah JSON 372.2 KB, DK V2 script, IndoPak 15 layout SQLite
98.1 KB, DK layout SQLite 97.2 KB as labelled on QUL) and swap in the
QUL files if they differ. Until then the provenance above is the truth
and is what the in-app labels say.

## Per-title licence ledger

| Resource (QUL name) | QUL licence tab (2026-12-16) | Terms relied on | Ship mode |
|---|---|---|---|
| Mushaf layouts (all 12, incl. Digital Khatt V2-print + IndoPak 15 Qudratullah) | "Not yet confirmed — treat as all rights reserved" | QUL maintainer statement (GitHub issue #596): all layouts free for personal + commercial use, bundling/offline/modification allowed, attribution optional. **Not a formal deed** — get confirmation addressed to Tayiba. | Bundled line data (via DigitalKhatt MIT text, see below) |
| Digital Khatt script/text (V1/V2/IndoPak) | "Not yet confirmed" | DigitalKhatt/digitalkhatt-js root licence: **MIT**, © 2020–present DigitalKhatt contributors. Covers the text files used. | Bundled |
| Digital Khatt V1 font (Old Madina) | "Not yet confirmed" | Font name table + DigitalKhatt repo: **SIL OFL 1.1**. Licence text shipped at `assets/fonts/OFL-DigitalKhatt.txt`. | Bundled |
| Digital Khatt IndoPak font | "Not yet confirmed" | **SIL OFL 1.1** (as above). | Bundled |
| Quran Script (Warsh) ayah-by-ayah | "Not yet confirmed — treat as all rights reserved, check with publisher" | Mirror states "Free for Islamic use"; bundle source `quranpedia.mushaf#4`. QPC/KFGQPC origin, no written grant held. **Ledger: not yet confirmed — confirm before store/commercial release.** | Bundled text reader, labelled; registry stays Partial |
| Quran Script (Qaloon) ayah-by-ayah | Not published on QUL at check date | Mirror states "Free for Islamic use"; bundle source `quranpedia.mushaf#7`. **Ledger: not yet confirmed — same as Warsh.** | Bundled text reader, labelled; registry Planned→Partial |
| QPC V1/V2/V4 page (glyph) fonts | Not confirmed; KFGQPC EULA narrower | **Not used, not bundled.** KFGQPC enquiry still needed for facsimile pages. | — |
| Nurani edition | Not on QUL | No source found. | Still Planned, nothing faked |

## Honest limits

- Madani DK V1 is the **1405H/V1 line layout** in DigitalKhatt Old
  Madina, not the 1421H/V2 print and not a King Fahd facsimile. The
  streamed Hafs Madani reader (Quran Foundation) remains the V2-layout
  reader. A DK V2/New Madina pack can be added the same way.
- Indo-Pak pagination is the 610-page 15-line layout; line breaks are
  DigitalKhatt's typesetting of that layout, scholarly/device check
  still pending.
- Warsh/Qaloon are **text readers** (Madani ayah counting; numbers
  differ from Hafs — e.g. Al-Baqara 285, Kursi at 2:254 in this
  counting). QUL has no Warsh/Qaloon page layout or page font route
  we may bundle, so no page-accurate claim is made.
- All four packs need the real-device pass (Arabic shaping in
  DigitalKhatt fonts on iOS/Android) and scholarly spot-check before
  any registry promotion to Live.


## QUL catalogue downloads ledger (2026-12-16)

Catalogue metadata is public on qul.tarteel.ai (214 translations,
114 tafsir, 133 recitations; seed snapshot = first public page per
category, 24 titles each, checked 2026-12-16; in-app Refresh re-reads
the public category pages). **QUL file downloads require a QUL
account sign-in** and are not bypassed. Downloadable packs therefore
fetch the same title from AlQuran Cloud or Quran Foundation after a
live title/language/style match against that API's edition list, and
are stored on the user's device only — never bundled, hosted or
redistributed by Tayiba. Unmatched titles cannot be downloaded in-app
yet and link to their QUL page.

Per-title ledger rule: every catalogue title starts as
**"Not yet confirmed on QUL — per-title terms apply"**, rights holder =
the named translator/author/reciter, attribution =
"<title> — via QUL (qul.tarteel.ai); rights remain the
author's/publisher's." The in-app ledger (QUL Catalogue → Licence
ledger / Share licence ledger) generates the row for every listed
title with its QUL URL, match source and pack state. A title may move
to a confirmed status only when its QUL licence tab, the rights
holder, or Amer's qul-bundle/QUL-account download records the terms —
record that confirmation here with date and source before any
store/commercial release. AlQuran Cloud terms: credit translator/
reciter, stream/download for personal use, reciters may ask removal
in commercial products. Quran Foundation terms: display in-app, no
redistribution as data, cache ≤1 week (packs are the user's on-device
copy; re-check before release).
