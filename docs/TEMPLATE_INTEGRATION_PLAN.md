# Integrating the Dil Se Invite wedding demos into Wediza

Status: proposal for review. Written 2026-12-03. **Scope: wedding templates only** (owner decision: other occasions are not required).
Source reviewed: `E:\laragon\www\dilse-template` (offline mirror of dilseinvite.in/demo/*). Of its 69 demos, 35 are weddings and are in scope; 34 are out of scope. Target: this repo (Next.js 16, template engine in `src/templates`).

## 0. Summary

- **Blocker first: provenance.** The mirror is a scrape of a third-party commercial site. Read section 1 before writing any port.
- **Scope is 35 wedding templates, of which 1 is ported as an interpretation** (`kavya-madhav` is Wediza's Vrindavan, but 71% to 98% of its pixels differ from the source, see section 2a). So 34 new templates, or 35 if exact look-alike is required. Not 69.
- **Measured before starting: a Wediza port does not look like its source.** If the goal is "looks exactly like the Dilse template", the current approach does not deliver it and the plan needs a per-template pixel gate (section 2a).
- **Wedding-only removes the hardest part.** No `occasion`/`honoree` model, no per-occasion forms, no non-couple copy. All 35 are couple-based and fit Wediza's existing `WeddingData` (events, families, story milestones, travel, gallery, rituals, RSVP, music).
- **Do not embed the static demos. Port them.** Embedding breaks i18n (en/gu/hi), ISR, the Kankotri PDF flow, design mixing, watermarking and the CSP.
- **Do not hand-port 34 times the way the last templates were ported.** Kesar alone was 38 files and +1,325 lines; it touched four shared enums and about eight shared files. Build a thin registry-driven template module first (about 4 to 6 days), then port in waves.
- Reuse is real: all 35 share one content skeleton, the opening gestures collapse into about seven primitives, and the tradition-specific content (xorai, boliyan, mangalashtak, wazwan, and so on) maps onto Wediza's existing `rituals` field.

Rough effort (one developer with AI assistance, **unvalidated until the pilot wave measures it**): foundation 4 to 6 days, then about 70 working days of porting. About 15 weeks in series; waves can run in parallel git worktrees after the foundation merges.

## 1. Provenance and licensing (decide before porting)

What the repo shows:

- Every mirrored page has `canonical`, `og:url`, JSON-LD `creator` and a visible "Dil Se Invite · Demo" badge pointing at dilseinvite.in. `EXTRACTION_REPORT.md` lists each template's source URL on that domain.
- Artwork is theirs. The 7 illustrated templates (wave W4) hold 509 of the 848 assets across the 35 weddings (35 to 76 raster files each). That is where the exposure is largest.
- Wediza's own `docs/ARCHITECTURE.md` section 12b says benchmark sites are reference only: "will not copy its copy text, template names, artwork, branding or layouts". The repo also ships anti-copy measures for its own designs (commit 75bce6e, `X-Robots-Tag: noai, noimageai`).
- Commits 83199f5 and cb9e2b5 (Vrindavan) already used this source ("original lettering erased from the artwork", "match source art"). Those assets are in `public/templates/vrindavan`. Same exposure applies to them.

I cannot tell from the repo whether Wediza owns or is licensed to use this material. If it does, everything below applies as written. If it does not, the architecture work in sections 5 to 7 is still worth doing, but the art and copy have to change:

1. Get a written licence or ownership confirmation, or
2. Use the 35 only as a **catalogue and mechanics reference** (traditions, gesture ideas, content structure) and produce original art, names and copy, or
3. Keep the already-ported Vrindavan art out of production until 1 or 2 is settled.

This is a business/legal call, not legal advice. Ask before Wave 1 starts.

## 2. What the 35 wedding templates are

| Fact | Number |
|---|---|
| Wedding templates in scope | 35 (Assamese 2, Bengali 3, Christian 3, Gujarati 2, Islamic 3, Kashmiri 1, Marathi 2, Punjabi 3, Signature originals 6, South Indian 3, Uncategorized 7) |
| Out of scope | 34 (Annaprashan 3, Anniversary 5, Baby Shower 5, Birthday 5, Corporate 1, Engagement 5, Farewell 1, Festivals 5, Griha Pravesh 3, Raksha Bandhan 1) |
| Already done | 1 (`kavya-madhav` = Vrindavan) |
| By tier (my sizing, below) | A 2, B 25, C 8 |
| Language | all are `en-IN` only. Wediza needs en, gu, hi |
| Runtime | static HTML + shared `DSIKit` (`kit.js` 44 KB, `wed.js` 31 KB, `open.js` 19 KB, `kit.css` 18 KB) |
| Per-template payload | one HTML file of about 40 to 99 KB, about 27 KB of inline CSS on average (max 59 KB) |
| Assets | 848 files in total; 509 of them in the 7 illustrated templates |
| Fonts | 40 distinct families across the 35 (Wediza's `fontKeys` has 39) |

**Content is already data-driven.** Each page declares `window.WEDDING = {...}` bound with `data-t` attributes. For the 35 weddings:

- Core keys in all: `basics, seo, countdown, events, rsvp, music, sections, arrange` (`gate` is missing only in `ananya-vihaan`, `hero` only in the two format parodies). `story`, `gallery` in all 35; `families` in 31; `travel` in 25.
- 57 other keys beyond those, **53 used by exactly one template**. They are tradition-specific content, for example `xorai` (Assamese), `drishti` (Bengali), `raas` (Gujarati), `shayari` and `nikah` (Islamic), `wazwan` (Kashmiri), `mangalashtak` (Marathi), `boliyan` and `laavan` (Punjabi), `sadhya`, `muhurtham`, `talambralu` (South Indian). Most are "kicker + title + lead + list of items", i.e. what Wediza's `rituals` already holds (`title`, `native`, `text`).
- The 7 illustrated templates add only art/photo config (`invite`, `couple`, `look`).
- Exceptions: `kabir-riya` (film poster, 11 bespoke keys) and `rohan-ishita` (newspaper, 13 bespoke keys) are format parodies with their own layouts.

**Each template's identity is its opening gesture plus its art.** Gestures (my regex grouping, approximate): drag / pull 10, tap-N 8, press-and-hold 5, swipe / circle 4, connect-dots 3, film / auto 3, rub-to-reveal 2.

**Sizing tiers** (from `assetCount` and number of bespoke keys):

- **A (2)**: CSS/SVG-drawn art, 7 to 11 assets. Theme + one gate + shared sections.
- **B (25)**: 12 to 17 assets, or heavy bespoke layout. Theme + gate + one or two custom sections.
- **C (8)**: 35 to 76 raster assets, full illustrated scenes (one is Vrindavan, done). About 2 MB of WebP each, using Vrindavan as the yardstick.

## 2a. Fidelity check: does a Wediza port look like the source? (measured 2026-12-03)

Test: the one template already ported from this source, `kavya-madhav` (source) vs Wediza `/demo/vrindavan` (port), same browser, 390x844 and 1440x900, reduced motion, Wediza's sample watermark hidden. Source served from the offline mirror, port from a throwaway `next dev` on port 3100.

| Check | Differing pixels |
|---|---|
| Opening screen, mobile | 97.8% |
| Opening screen, desktop | 97.9% |
| First screen after skipping the opening, mobile | 82.3% |
| First screen after skipping the opening, desktop | 70.9% |
| Dilse's own pass threshold for its mirror vs the live site | 8% or less (the mirror scored 0.00% on all 69) |

What differs:

- **Opening:** source is a lake scene with a "tap the glowing notes on the flute" gesture. Port is a red peacock envelope with a wax seal.
- **Hero:** source has Radha-Krishna painting with an arched title panel and lotus divider. Port opens on painted Pichwai event cards instead.
- **Invitation, countdown, families:** source uses lotus-arch frames, a flower swing (jhula) over the lake for the countdown, and arched family panels. Port uses a framed card, a scratch-to-reveal card and a different card art set.
- **Sections:** source shows bride and groom portraits in arch frames; the port has `couple` and `story` switched off in its default config.
- **Length:** source page is 13,964 px tall on mobile, port is 8,124 px.

**Conclusion: the existing port is a reinterpretation in the same family of artwork, not a visual copy.** Nothing in the engine or the plan guarantees "looks exactly like the source". Exact fidelity is possible, but it has to be a stated goal with its own pixel-diff gate per template (reuse the dilse `validate.ts` approach, threshold 8%), and it costs more than the estimates in section 9, which assume an interpretation. I have not measured how much more.

Consequences for this plan:

- `kavya-madhav` is **not** "done" if exact fidelity is the goal; treat it as the first redo and the calibration case.
- Fidelity makes section 1 (licensing) more important, not less: an exact copy of layout and art is the strongest form of copying.
- Comparison images: `C:\Users\DREAMW~1\AppData\Local\Temp\claude\66d8c6958ccd050a\9a49d551-ba66-4884-9ed0-7320c299d6f5\scratchpad\cmp-mobile-gate.png` and `cmp-mobile-full-1.png` to `cmp-mobile-full-8.png` in the same folder (source left, port right).

## 3. What Wediza gives us to build on

- Engine: `TemplateConfig` (palette, typography, radius, background, motion, sections) + `Overrides` + `ResolvedConfig`, rendered by `WeddingSite` in `src/templates/engine/render.tsx`. Sections fall back to a base variant, so a template only writes what it designs itself.
- Reusable: countdown clock, scratch card (+ confetti), gallery, real RSVP with server actions, ICS calendar (`lib/calendar.ts`), music + share controls, photo treatments, watermark, storybook layout, per-locale strings, `safeUrl`, section nav.
- Content fields that already match the sources: `events` (with `dressCode`, `program`, `colors`), `families`, `storyMilestones`, `travel`, `gallery` (with alt), `rituals`, `blessing`, `blessedBy`, `grandparents`, `rsvp`, `music`.
- Kankotri PDF flow (gu/hi/en) with an optional per-template `KankotriStyle`. Applies to every template in scope.
- Per-template pattern that already works: folder with `theme.ts`, `registry.ts`, `sections.tsx`, `intro.tsx`, `mock.tsx`, `strings.ts`, CSS, assets, unit test, migration row.

## 4. Gaps between the two (and the change each needs)

| Area | Dilse | Wediza today | Change |
|---|---|---|---|
| Template identity | folder of HTML | closed enums: `variantKeys`, `themeKeys`, `motion.intro` (26 values), `fontKeys` (39) in `engine/types.ts` | derive enums from a registry; stop editing `types.ts` per template |
| Wiring per template | none | edits `types.ts`, `render.tsx`, `intro.tsx`, `themes/index.ts`, `globals.css`, `design-editor.tsx`, `invitation-mock.tsx`, 3 message files, a migration, seed, tests | one `TemplateModule` export + registry entry |
| Tradition content | 53 one-off keys | `rituals` (max 14, `title`/`native`/`text`) | map onto `rituals`; add optional `items` to a ritual only if the Phase 0 audit needs it |
| Interactive bits (tap the xorai, swipe shayari, boliyan reveal) | per-template JS | none | template-owned section component; content stays in `rituals` |
| Openings | per-template JS/CSS | 26 bespoke intros in `intro.tsx` (336 lines) + per-template `intro.tsx` | 7 gesture primitives, per template only art and copy |
| i18n | English only | en/gu/hi, `strings.ts` per template (131 lines for Kesar) | at most about 8 strings per template, shared wedding dictionary |
| Regional scripts | Assamese, Bengali, Urdu, Devanagari, Gurmukhi, Tamil, Telugu, Malayalam as decoration | en/gu/hi fonts only | decorative `native` text with the right font; RTL handling for Urdu |
| CSS | inline per page | 17 template CSS files `@import`ed into one `globals.css` | per-template scoped CSS loaded only on routes that render it (check Next 16 docs first) |
| Fonts | 40 Google families | 39, self-hosted (commit 5863252) | map to existing where close, add the rest as self-hosted subsets, at most 3 families per template |
| RSVP, share, calendar, music | client JS in kit | server actions, `lib/calendar.ts`, `SiteControls` | drop kit versions, use Wediza's |
| DB | none | one migration per template | single sync script that upserts `templates` rows from the registry |
| Thumbnails | screenshots | hand-written `mock.tsx` per template | generate from a Playwright render of sample data |
| Tests | offline validation + screenshot diff | one unit test per template | one contract suite that loops over the registry |

No data-model change is needed for weddings. `WeddingData` stays as it is; new fields, if any, are optional so published snapshots keep parsing.

## 5. Approach options

| Option | Cost | Verdict |
|---|---|---|
| A. Embed static demo in an iframe, inject `window.WEDDING` | very low | **Reject.** No gu/hi, no SSR/ISR, CSP `frame-src 'self'` and `connect-src 'self'` fight the kit, no design mixing, no watermark, no Kankotri link, English-only RSVP, brand badge baked in. |
| B. Hand-port each as today | about 1,000 to 1,300 lines each, about 8 shared-file edits each | Works for a handful, not 34. Enum and CSS-bundle growth alone will hurt. |
| C. Registry + gesture primitives + reuse of existing sections, then port each as a thin module | foundation first, then small modules | **Recommended.** |

## 6. Target architecture (option C)

### 6.1 TemplateModule and registry

```ts
// src/templates/registry/types.ts (sketch)
export type TemplateModule = {
  key: string;                         // kebab-case, unique
  meta: { name: string; style: string; tradition?: string; tier: "A" | "B" | "C" };
  theme: TemplateConfig;               // palette, typography, radius, background, layout
  gate: GateSpec;                      // primitive + art + copy, or a custom component
  sections?: TemplateSections;         // only sections this template designs itself
  strings?: Record<SiteLocale, TemplateStrings>; // <= about 8 strings
  sample: Partial<WeddingData>;        // demo content for this tradition
  kankotri?: KankotriStyle;
};
```

`themeKeys`, `variantKeys`, the intro list and the design-editor options are **derived** from the registry, so `types.ts`, `render.tsx`, `intro.tsx`, `themes/index.ts` and `design-editor.tsx` stop changing per template. Stored configs in `template_versions` keep validating because the derived enum is a superset of today's.

### 6.2 Content mapping (no new data model)

| Dilse key | Wediza field |
|---|---|
| `basics.groom / bride / date / city` | `groom.name`, `bride.name`, `date`, `city` |
| `events[]` (`name, day, time, venue, address, map, dress, note, start, end`) | `events[]` (`name, startsAt, endsAt, venue, address, mapsUrl, dressCode, description`) |
| `families` (left/right family, blessing) | `families[]`, `blessing`, `blessedBy` |
| `story.timeline[]` | `storyMilestones[]` |
| `travel.items[]` (emoji icon) | `travel[]` (`TravelIcon` enum) |
| `gallery.items[]` (`image, caption`) | `gallery[]` (`url, alt`) |
| `rsvp`, `music` | `rsvp`, `music` (Wediza server actions; drop kit RSVP JS) |
| `gate.*`, `hero.*`, `finale.*` | template `strings` + `gate` spec |
| tradition keys (`xorai`, `boliyan`, `mangalashtak`, `wazwan`, ...) | `rituals[]`, shown by a template-owned section |
| `invite`, `couple`, `look` (illustrated templates) | template art config, bundled assets |

Only `kabir-riya` and `rohan-ishita` need typed `extras` for their format-parody content. Recommend deferring them (section 10), which avoids `extras` entirely.

### 6.3 Gate primitives

`tap-N` (8), `drag/pull` (10), `press-and-hold` (5), `swipe/circle` (4), `rub-to-reveal` (2, reuse `ScratchCard`), `connect-dots` (3), `film/auto` (3). `swipe/circle` and `rub-to-reveal` can share one pointer-tracking core. A template supplies art (SVG/CSS), target count or direction, hint copy and done state. Every gate must: be keyboard-operable, have a visible Skip, respect `prefers-reduced-motion`, finish in 4 s or less after the last gesture, and remember completion (existing `storageKey`). Use pointer events and `touch-action` so iOS Safari does not scroll while dragging.

### 6.4 Strings and languages

Three layers: (1) shared wedding UI strings in `messages/*.json`; (2) at most about 8 per-template strings (gate kicker, hint, done); (3) customer content as `L10n`. Roughly 34 x 8 x 2 = about 544 gu/hi strings need human review, so budget translation time. Regional scripts appear in the sources as decorative text; keep them as a decorative `native` field unless you decide to add locales (open decision). Urdu verses in `faizan-sana` need `dir="rtl"` and an Urdu font.

### 6.5 CSS, fonts, assets

- Move template CSS out of `globals.css`. Scope each file under `[data-template="<key>"]`. Import it from the template module so it loads only where rendered. 34 more files at about 25 KB would otherwise add roughly 0.9 MB of CSS to every page, marketing included. **Read `node_modules/next/dist/docs/` on CSS imports and Cache Components before doing this** (AGENTS.md: this Next version differs from training data).
- Fonts: 40 families across the set against 39 existing keys. Map where the look is close; add the rest as self-hosted subset WOFF2 (the repo already forbids Google Fonts fetches). Confirm Gujarati/Devanagari fallbacks.
- Assets: A and B tiers need little. The 6 new C-tier templates are about 2 MB WebP each (`public/templates` is 25 MB for 12 templates today). Add `scripts/optimize-template-assets.mjs` using the existing `sharp`. Lazy-load below the fold. Consider moving C-tier assets to the storage bucket/CDN.

### 6.6 Database and catalogue

- One script upserts `templates` rows (name, description, price, category links) from the registry; stop writing a migration per template. `template_versions` are already created lazily (`ensureTemplateVersion`).
- Add tradition categories (ARCHITECTURE 12b already plans nav by tradition). New templates seed as `draft` until reviewed.
- Price by tier (A/B/C) as a starting point; owner decides.

## 7. Consistency contract (every ported template must pass)

Design: tokens come only from `theme`; no hard-coded colours outside the template's CSS; at most 3 font families; contrast 4.5:1 for body text; touch targets 44 px or more; no layout shift from late fonts or images.
Function: gu/hi/en labels present; gate skippable and keyboard operable; reduced motion respected; music starts only after a tap; RSVP, calendar and share use Wediza's code; user URLs through `safeUrl`; no `dangerouslySetInnerHTML` for user content; watermark and photo treatment work; empty optional sections render nothing; sample data only, no hard-coded names; Kankotri style provided or explicitly skipped.
Brand: no Dil Se Invite badge, credit line, names or marks anywhere.

Enforce with one parametrised suite over the registry: config parses; renders en/gu/hi from sample data; every section is defined or falls back; gate completes via Skip and via keyboard; axe-core clean; no requests to external hosts; Playwright screenshots at 390x844 and 1440x900 against stored baselines. The dilse repo's `src/lib/extraction/validate.ts` (pixel diff against the original) can be reused for fidelity checks during the port, if section 1 is cleared.

## 8. The 35 weddings, one by one

Working keys only; rename before shipping so no source brand names carry over. "Tradition block" is the template's non-core content key (excluding story, families, gallery, travel); these map to `rituals`. Waves are defined in section 9.

| # | Source slug | Source name | Tradition | Tier | Opening | Tradition block | Working key | Wave | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | arko-paromita | Shubho Bibaho · Alpona | Bengali | B | connect-dots | drishti, images | `alpona` | W1 pilot |  |
| 2 | meet-riddhi | Kankotri | Gujarati | B | press-and-hold | invocation, prasange | `kankotri` | W1 pilot | Core market: gu copy review and Kankotri style. |
| 3 | aditya-sanika | Antarpat · Shubh Mangal | Marathi | A | drag / pull | mangalashtak | `antarpat` | W1 pilot |  |
| 4 | pranjal-nitumoni | Biya · Gamosa | Assamese | B | drag / pull | xorai | `gamosa` | W2 |  |
| 5 | rituraj-barnali | Tezpur Mist | Assamese | B | rub-to-reveal | theday, images | `juron` | W2 |  |
| 6 | ritwik-anwesha | Chithi · Letters | Bengali | B | tap-N | poem, chithi | `rabindra` | W2 |  |
| 7 | shourya-trina | Gaye Holud | Bengali | B | rub-to-reveal | handwall | `holud` | W2 |  |
| 8 | joshua-rebecca | Sacred Vows | Christian | B | press-and-hold | order, vows | `sacred-vows` | W2 | `cathedral` is already a wediza key; compare with the existing template before porting. Likely overlaps existing Cathedral. |
| 9 | nathan-elena | Ever After | Christian | B | drag / pull | images, itinerary, details | `everafter` | W2 |  |
| 10 | ryan-sofia | Roce · Susegad | Christian | B | swipe / circle | roce, menu, images | `roce` | W2 |  |
| 11 | dhruv-khushi | Garba Nights | Gujarati | B | tap-N | raas | `garba` | W2 | Core market: gu copy review and Kankotri style. |
| 12 | faizan-sana | Mehfil-e-Nikah | Islamic | B | press-and-hold | shayari | `mehfil` | W2 | Urdu verses: needs RTL text and an Urdu font. |
| 13 | hamza-aisha | Dawat · Ivory & Rose | Islamic | B | tap-N | images, invite, nikah | `dawat-ivory` | W2 | `ivory` is already a wediza key; compare with the existing template before porting. |
| 14 | imran-zoya | Noor · Nikah | Islamic | B | drag / pull | bismillah, nikah | `nikah` | W2 |  |
| 15 | zubair-iqra | Chinar | Kashmiri | B | tap-N | wanwun, wazwan | `chinar` | W2 |  |
| 16 | omkar-mrunal | Paithani | Marathi | B | swipe / circle | rituals | `paithani` | W2 |  |
| 17 | arshdeep-manreet | Jago Aaya | Punjabi | B | tap-N | boliyan | `jago` | W2 |  |
| 18 | gurpreet-simran | Dhol Baaje | Punjabi | B | tap-N | meter | `dhol` | W2 |  |
| 19 | harman-jasleen | Anand Karaj · Phulkari | Punjabi | B | drag / pull | laavan | `phulkari` | W2 |  |
| 20 | adithyan-meenakshi | Kasavu | South Indian | B | tap-N | sadhya | `kasavu` | W2 | Compare with existing `dakshin` first. |
| 21 | karthik-deepa | Thirumanam · Kolam | South Indian | B | connect-dots | muhurtham | `kolam` | W2 | Compare with existing `dakshin` first. |
| 22 | vamsi-sahiti | Talambralu | South Indian | B | press-and-hold | talambralu, images | `talambralu` | W2 | Compare with existing `dakshin` first. |
| 23 | aarav-diya | Written in the Stars | Signature originals | A | connect-dots | kundli | `stars` | W3 |  |
| 24 | ananya-vihaan | Do Dhaage · Two Threads | Signature originals | B | film / auto | threads, knot, phere | `threads` | W3 |  |
| 25 | arjun-meera | The Royal Palace | Signature originals | B | drag / pull | style, images | `royal` | W3 | Audio-led opening; Google Maps embed in source (not allowed by our CSP, use link). |
| 26 | kabir-riya | Filmy Forever | Signature originals | B | film / auto | poster, certificate, credits, trailer +5 | `filmy` | W3 | Format parody (film poster / newspaper): layout is bespoke. Candidate to defer. |
| 27 | rohan-ishita | The Shaadi Times | Signature originals | B | film / auto | paper, ticker, lead, market +7 | `times` | W3 | Format parody (film poster / newspaper): layout is bespoke. Candidate to defer. |
| 28 | nandini-yash | Rang Mahal · Palace of Lamps | Signature originals | C | drag / pull | art config (invite, couple, look) | `rangmahal` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 29 | gauri-abhimanyu | Haveli Gramophone | Uncategorized | C | drag / pull | art config (invite, couple, look) | `haveli` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 30 | inaaya-rehan | Jannat Bagh · Garden of Fountains | Uncategorized | C | swipe / circle | art config (invite, couple, look) | `jannat-bagh` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 31 | janvi-raghav | Ayodhya · Siya Ram | Uncategorized | C | swipe / circle | art config (invite, couple, look) | `ayodhya` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 32 | krupa-devang | Safed Rann · White Desert of Kutch | Uncategorized | C | drag / pull | art config (invite, couple, look) | `safed-rann` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 33 | meher-rudra | Sheesh Mahal · Palace of Mirrors | Uncategorized | C | press-and-hold | art config (invite, couple, look) | `sheesh-mahal` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 34 | myra-advait | The Velvet Box | Uncategorized | C | drag / pull | art config (invite, couple, look) | `velvet-box` | W4 | Raster illustrated scenes; art must be licensed or recreated. |
| 35 | kavya-madhav | Vrindavan · Pastel Raas | Uncategorized | C | tap-N | art config (invite, couple, look) | `vrindavan` | done* | Ported as `vrindavan` (83199f5, cb9e2b5) but only as a reinterpretation: 71% to 98% of pixels differ from the source (section 2a). "Done" only if look-alike is not required. |

Counts by wave: W1 pilot = 3, W2 = 19, W3 = 5, W4 = 7, done = 1 (total 35).

## 9. Step-by-step plan

### Phase 0: prerequisites (1 to 2 days)

1. Settle section 1 (licence/ownership). Output: written decision.
2. Read the relevant guides in `node_modules/next/dist/docs/` (CSS imports, Cache Components, dynamic imports) as AGENTS.md requires.
3. Audit the 57 tradition-specific keys against `rituals`: does it hold them, or does a ritual need optional `items`/`time`? Output: field spec.
4. Decide the open questions in section 10.

### Phase 1: foundation, no new templates (4 to 6 days)

Exit: existing 27 designs render identically; `typecheck`, `lint`, `npm test` green.

1. `TemplateModule` type + registry; derive enums; move Dakshin, Vrindavan and Kesar onto it as proof, the rest later.
2. Move template CSS imports out of `globals.css`, scoped and per-route.
3. Gate primitives, extracted from the existing intros where possible.
4. Contract test suite over the registry.
5. Admin design-editor and marketing mock derived from the registry; thumbnail generator.
6. Template sync script replacing per-template migrations.
7. Asset optimisation script and font mapping table.

### Phase 2: pilot wave W1 (3 templates, about 4 days)

`meet-riddhi` (B, Gujarati, core market, press-and-hold, Kankotri style and gu copy), `aditya-sanika` (A, Marathi, drag/pull), `arko-paromita` (B, Bengali, connect-dots). Three different gestures and three different traditions. **Measure** lines of code, files touched and days per template. Re-plan estimates and fix foundation gaps before scaling.

### Phase 3: wave W2, regional weddings (19 templates)

Gujarati, Punjabi, Marathi, Bengali, South Indian, Assamese, Kashmiri, Islamic, Christian. Check overlap with existing `dakshin` and `cathedral` first and skip or merge duplicates. gu/hi copy review per template. Gujarati first (core market).

### Phase 4: wave W3, signature originals (5 templates)

`aarav-diya`, `ananya-vihaan`, `arjun-meera`, `kabir-riya`, `rohan-ishita`. The last two are format parodies and are the costliest per template; do them last or defer.

### Phase 5: wave W4, illustrated C-tier (7 new templates)

`nandini-yash` and the six illustrated "uncategorized" ones. Needs the art decision from section 1; asset budget about 2 MB each; consider CDN. `kavya-madhav` is Vrindavan, an interpretation (section 2a): redo it here if exact fidelity is required.

### Phase 6: catalogue and launch

Tradition filters on `/designs`, per-template detail page with phone-frame demo, tier pricing, SEO pages, Lighthouse check, QA on real iOS and Android devices (gestures), then flip templates from `draft` to `active` in batches.

### Estimates (rough, unvalidated)

| Wave | Templates | Per template | Total |
|---|---|---|---|
| Foundation | n/a | n/a | 4 to 6 days |
| W1 pilot | 3 | about 1.3 days | about 4 days |
| W2 | 19 | about 1.5 days | about 29 days |
| W3 | 5 | about 0.75 to 3 days | about 10 days |
| W4 | 7 | about 4 days | about 28 days |
| **Total** | 34 new | | **about 71 days of porting + foundation** |

These estimates assume an interpretation of each source (the Vrindavan level of fidelity), not an exact visual copy. Exact fidelity is unmeasured and will be higher.

Parallel worktrees can cut calendar time once Phase 1 is merged. Project rule: never use port 3000 or `.next` for checks; test builds go to `.next-test` on port 3100.

## 10. Risks and open decisions

Decided: only wedding templates are in scope (34 non-wedding templates dropped: Annaprashan 3, Anniversary 5, Baby Shower 5, Birthday 5, Corporate 1, Engagement 5, Farewell 1, Festivals 5, Griha Pravesh 3, Raksha Bandhan 1).

Decisions still needed from the owner:

1. Licence/ownership of the source material (section 1). Blocks everything.
2. Locales: stay at en/gu/hi (recommended) or add Bengali, Marathi, Punjabi, Tamil, Telugu, Malayalam.
3. Fidelity target: pixel-match the sources, or "inspired by" with original art. Measured on Vrindavan (section 2a): the current approach gives an interpretation, 71% to 98% of pixels differ. Exact match needs its own per-template pixel gate and more time than estimated here. This also drives licensing.
4. Defer `kabir-riya` and `rohan-ishita` (format parodies)? Recommended: yes, until the rest ship.
5. Pricing per tier.

Risks:

- Licensing/IP (section 1), largest for the 7 illustrated templates.
- Gesture handling on iOS Safari and low-end Android (pointer events, `touch-action`, canvas effects in some openings).
- gu/hi translation volume and quality (about 544 strings).
- Bundle size if CSS stays global.
- Overlap with existing designs (Cathedral, Dakshin) may shrink the real count.
- Snapshot compatibility: published sites pin `published_snapshot`, so any new `WeddingData` field must be optional.
- C-tier art volume and storage cost.
