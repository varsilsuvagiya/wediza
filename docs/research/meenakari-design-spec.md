# Meenakari: design specification

One new, original, premium Hindu wedding template for Wediza. Written, approved and built on 25 December 2026. Covers Stage 3 (architecture) and Stage 4 (design).

Sections 1 to 14 are the approved text. Only statuses, file sizes and file lists were brought up to date. **Section 15 lists what was decided or changed while building, and what was measured.**

Since 28 December 2026 the design is in the public list of the code (not committed, not deployed). It opens at `/demo/meenakari`.

Research behind it: [inviteutsav-hindu-analysis.md](inviteutsav-hindu-analysis.md).

| | |
|---|---|
| Name | Meenakari (મીનાકારી, मीनाकारी) |
| Template key | `meenakari` |
| Idea | The invitation is a piece of bridal jewellery in enamel, gold, pearls and stones |
| Languages | English, Gujarati, Hindi |
| Status | All 16 sections, the opening and all art are built |

**Status words:** "drawn first" pieces were finished pictures in `concept/` before the approval. "Built from words" pieces were only described before the approval and use the same parts.

---

## 1. The idea

The guest stands before an enamel doorway. Strings of pearls hang in it, as they hang before a groom's face. Behind them glows dark garnet. In front hangs a plaque with Ganesh above it, the two names and the date.

The guest taps. The lamp between the two peacocks lights. Its warm light fills the doorway, the pearls part, and the names stand in an ivory chamber. The picture never changes: the doorway of the opening *is* the first screen of the page.

After that, every section wears one piece of jewellery: a necklace holds the prayer, pendant frames hold the couple, an armlet carries the date, drops count the days, enamel tiles show the events. At the end the peacocks and the lit lamp return.

| Opening | First screen | Gujarati |
|---|---|---|
| ![Opening](concept/01-gate-phone.webp) | ![First screen](concept/04-hero-phone.webp) | ![Gujarati](concept/05-hero-phone-gujarati.webp) |

![Opening on a desktop](concept/08-gate-desktop-1440x1000.webp)

![First screen on a desktop](concept/09-hero-desktop-1440x1000.webp)

All pictures:

| File in `concept/` | What it shows |
|---|---|
| `01`, `02` | Opening on a phone, English and Gujarati |
| `03` | Six moments of the opening |
| `04`, `05` | First screen on a phone, English and Gujarati |
| `06`, `07` | The phone page in one piece, and folded for a quick look |
| `08`, `09` | Opening and first screen on a desktop, 1440 x 1000 |
| `10`, `11` | First screen on a laptop, 1366 x 768, and on a tablet, 768 x 1024 |
| `12`, `13` | Seven phone sizes, landscape tablet and Full HD |
| `14`, `15` | Events on a desktop, and the event pictures |
| `16`, `17` | All jewellery parts, and the couple without photographs |
| `18` | Opening on six other screens |
| `19` | Gujarati and Hindi on phone and laptop |
| `20` | Phone held sideways |
| `21` | Very long names in three languages |

The names, venue and dates are the sample couple of the existing demos. The photographs are Wediza's existing demo photographs.

---

## 2. Palette

| Role | Colour | Used for |
|---|---|---|
| Peacock enamel | `#04282B`, `#073C3E`, `#0C5150`, `#0F5F5E` | Wall, gallery and rituals ground |
| Garnet enamel | `#5C0F22`, `#6D1229`, `#84193A`, `#A3234A` | Veil, date, family and closing ground |
| Champagne gold | Brown to pale, in relief | Rims, frames, buttons |
| Ivory | `#FBF3E2` to `#FDF7EA` | Chamber and light sections |
| Pearl | `#FFF4E2` | Pearls and light text |
| Lotus pink, leaf green, teal `#137F86`, ruby, emerald | Small areas | Flowers, stones, drops |

The brief suggested deep emerald, warm ivory, champagne gold, traditional maroon and soft floral accents. All five are here. Emerald is moved towards peacock and maroon towards garnet, because plain green and maroon grounds are what the references use most.

Measured contrast of every text colour (4.5 is the comfortable minimum for reading text):

| Text | Colour | On | Contrast |
|---|---|---|---|
| Names | `#6B1428` | Ivory | 11.2 |
| Headings | `#0C4643` | Ivory | 10.0 |
| Body | `#3B2A1D` | Ivory | 12.8 |
| Secondary | `#6B5745` | Ivory | 6.4 |
| Small line above names | `#8A5C16` | Ivory | 5.4 |
| Gold text | `#94641D` | Ivory | 4.8 |
| Names | `#FFF6E4` | Garnet | 9.0 |
| Body | `#F6DFC0` | Garnet | 7.4 |
| Light gold | `#F3D9A0` | Garnet | 7.0 |
| Heading | `#FFF3DC` | Peacock | 8.3 |
| Body | `#E9DCC0` | Peacock | 6.7 |
| Button text | `#4D0C1D` | Gold | 6.5 |
| Button text | `#FFF3DC` | Garnet button | 5.5 |
| Label in a drop | `#5B3B1E` | Ivory | 7.5 |

---

## 3. Typography

All fonts are already in the project and already loaded on wedding sites. Nothing new is installed. No existing template uses this combination.

| Job | Font | Phone | Desktop (1440) |
|---|---|---|---|
| Names on the first screen | Pinyon Script, with a 0.45 px outline in its own colour so thin strokes stay readable | 63 px | 93 to 102 px, on one line |
| Names on the opening plaque | Pinyon Script | 44 px | 65 to 72 px, on one line |
| Section headings | Gilda Display | 34 px | 56 px |
| Event and milestone titles | Gilda Display | 25 px | 28 px |
| Body | Lora | 16.5 px, line height 1.68 | 18 px |
| Facts such as date and time | Lora 600 | 14.5 to 15.5 px | 16 px |
| Small line above the names | Lora 600, capitals, spaced | 12 px | 14 px |
| Gujarati, all text | Rasa 400 to 600 | Names 60 px | Names 93 to 102 px |
| Hindi, all text | Tiro Devanagari | Names 50 px | Names 77 to 86 px |

- Script is used for names only.
- Gujarati and Hindi never use capitals or letter spacing. Their small lines are set at 15 px or more, because these scripts need more height.
- Gujarati and Hindi pages use their own digits (૧૮, १८), with the helper that the printed kankotri already uses. The existing website templates print 18. This is one line in the new template and easy to change.
- No text on the page is smaller than 12 px.
- **Long names shrink to fit.** The size is calculated on the server from a table of letter widths, so nothing jumps while the page loads. Dharmishtha and Ghanshyamsinh become 45 px high on a 390 px phone and 48 px on a laptop. The Gujarati ધર્મિષ્ઠાબેન and ઘનશ્યામસિંહ keep the full 60 px on the phone and get 66 px on the laptop. The lower limit is 36 px. A name that would need less breaks onto two lines.

---

## 4. The opening: the pearl veil

![Six moments of the opening](concept/03-opening-storyboard.webp)

**What the guest sees first:** 25 pearl strings on a phone and 49 on a desktop, the Ganesh pendant, the garnet plaque with "॥ શ્રી ગણેશાય નમઃ ॥" (or "Shree Ganeshay Namah"), the names, the date, and one gold button. On phones and upright tablets the plaque is tall. On landscape screens it is wide, with both names on one line.

| Time after the tap | What happens |
|---|---|
| 0 ms | The couple's song starts, if they chose one |
| 0 to 300 | The words on the plaque fade |
| 200 to 1,500 | The plaque rises 26 px and fades |
| 250 to 700 | The three flames of the lamp light |
| 500 to 3,000 | Warm light grows out of the lamp and turns the garnet hall into the ivory chamber |
| 460 to 4,600 | The strings part from the centre outwards, swing up to 9 degrees and come to rest behind the columns |
| 2,100 to 3,600 | Names, date and city appear |
| 3,000 | The guest can scroll |
| 4,600 | The veil is removed. Nothing visible changes |

| Case | Behaviour |
|---|---|
| Skip | Appears at the top right as soon as the opening runs, 44 px touch area. Leads to the page in 0.4 s. A tap anywhere or the Escape key does the same. Before the tap nothing covers the picture |
| Guest comes back in the same browser session | No opening. This is how all Wediza openings work today |
| Guest comes back another day | The opening plays again |
| "Reduce motion" is on | One soft fade of 0.35 s |
| JavaScript is off | The page is shown at once |
| Slow connection | Colour, words and button appear first. The art follows. The button works at any moment |

**How it is built:** as a new opening inside the existing opening system, so it appears in the existing editor and can be switched off per project. Only position and transparency are animated, which phones can do smoothly. The light is a ready-made soft picture that grows.

---

## 5. Art list

All art is drawn by our own code: shape, relief, light and shadow are calculated. There are no licences to check and any size can be produced again. The source is in `scripts/render/meenakari/`. One command (`node scripts/render/meenakari/build.mjs`) draws everything in about three minutes; names behind the command draw only those pieces. `concept/meenakari-art-source.zip` is the older version behind the concept pictures.

| Piece | Used in | WebP | AVIF | Status |
|---|---|---|---|---|
| Doorway, phone, 2x / 3x | Opening, first screen | 177 / 313 KB | 104 / 175 KB | Drawn first |
| Peacocks, lamp, lotus, phone, 2x / 3x | Opening, first screen, closing | 103 / 188 KB | 63 / 113 KB | Drawn first |
| Doorway, desktop, 1.25x / 2x | Opening, first screen | 235 / 460 KB | 139 / 254 KB | Drawn first |
| Peacocks, lamp, lotus, desktop, 1.25x / 2x | Opening, first screen, closing | 124 / 250 KB | 74 / 146 KB | Drawn first |
| Jewelled belt in garnet and in peacock, repeats sideways | First screen, closing | 17 KB each | 9 KB each | Drawn first |
| Side niche with kalash and lotus | Wide screens | 55 KB | 32 KB | Drawn first |
| Garnet hall, phone / desktop | Opening | 52 / 75 KB | 50 / 67 KB | Drawn first |
| Name plaque, tall, 2x / 3x | Opening on phones | 67 / 109 KB | 35 / 56 KB | Drawn first |
| Name plaque, wide, 1.5x / 2.5x | Opening on landscape screens | 69 / 126 KB | 36 / 66 KB | Drawn first |
| Three pearl strings | Opening, closing | 105 KB | 53 KB | Drawn first |
| Flame | Lamp | 2 KB | 2 KB | Drawn first |
| Three-strand necklace, 2x / 3x | Invitation | 68 / 113 KB | 35 / 55 KB | Drawn first |
| Bride's frame, groom's frame, 2x / 3x | Couple | 42 / 83 KB each | 20 / 35 KB each | Drawn first |
| The same frames filled with enamel, for couples without photographs | Couple | 53 / 108 KB each | 29 / 57 KB each | Drawn first |
| Armlet, 2x / 3x | Date | 37 / 63 KB | 19 / 31 KB | Drawn first |
| Two countdown drops, pearl swag for phone / desktop | Date, events | 44, 23 / 58 KB | 21, 13 / 33 KB | Drawn first |
| Seven event pictures: turmeric bowl, mehndi hand, dandiya, dhol, mandap with fire, garlands, diya on lotus, 2x / 3x | Events | 19 to 22 / 31 to 37 KB each | 11 to 12 / 18 to 21 KB each | Drawn first |
| Empty event tile for the family's own photograph | Events | 12 / 19 KB | 5 / 7 KB | Built from words |
| Gallery frames, large 2x / 3x, small | Gallery, story, family | 60 / 101, 50 KB | 26 / 42, 22 KB | Drawn first |
| Ganesh medallion | Reply form | 46 KB | 25 KB | Drawn first |
| Pearl rail, two hems, divider, wall, lattice and two grounds | Everywhere | 1 to 18 KB each | 1 to 16 KB each | Drawn first |
| Map frame (jharokha), 2x / 3x | Venue | 104 / 198 KB | 54 / 95 KB | Built from words |
| Gold setting for colour stones | Dress code | 17 KB | 8 KB | Built from words |
| Enamel coins in peacock, garnet and gold | Rituals, travel, contact, music, share | 19 to 22 KB each | 11 to 13 KB each | Built from words |
| Pearl line with ruby and emerald | Story | 3, 11, 11 KB | 3, 7, 7 KB | Built from words |
| Line drawings as SVG: mandala, lotus, paisley border | Quiet watermark behind the prayer and the reply form, welcome note | 13, 3, 2 KB | | Built from words |
| Small preview for the list of designs | Admin | 85 KB | 59 KB | Built from words |

155 files, 7.4 MB on disk. A guest never loads all of them: one format, one size and one screen shape are chosen.

- Browsers get AVIF where they support it and WebP otherwise.
- Opening and first screen on a phone: 360 KB (2x) or 480 KB (3x) as AVIF, 600 or 820 KB as WebP.
- The references use 1.4 to 7.3 MB for the whole page.
- Art below the first screen loads only when it comes near. Every picture has a fixed size, so nothing jumps.
- The richly lit pieces are pictures, because thousands of highlights and shadows would make an SVG larger and slower than a picture. Line drawings and icons are SVG. No emoji are used.

---

## 6. First screen

Layers, back to front: enamel wall (repeats) · side niches (wide screens) · ivory chamber · words · doorway · jewelled belt (repeats) · peacocks, lamp and lotus · flames.

The doorway hangs from the top of the screen and the belt lies at the bottom. The columns run down behind the belt. On a shorter or taller screen only the visible length of the columns changes, so the arch and the birds never change shape. The size of the words follows the size of the doorway. The words are centred in the free space between pendant and lamp. If a line is missing, the rest is centred again.

`u` is one design pixel.

| Screen | Rule | Checked at |
|---|---|---|
| Phone, upright | Doorway fills the width, `u` = width / 390. Height = full screen, at least 790 `u`, at most 1,000 `u`. Names 52 to 63 `u` | 320 x 568, 344 x 882, 360 x 640, 360 x 800, 375 x 667, 375 x 812, 390 x 844, 412 x 915, 430 x 932 |
| Tablet, upright | Phone doorway scaled by the height, enamel wall and kalash niches at both sides | 540 x 720, 600 x 960, 768 x 1024, 820 x 1180 |
| Landscape | Wide doorway 1,126 `u`, `u` from the height and the width. Names on one line, 90 to 102 `u`. Wide plaque. Niches when each side has more than 84 px | 1024 x 768, 1280 x 720, 1280 x 800, 1280 x 1024, 1366 x 768, 1440 x 900, 1440 x 1000, 1536 x 864, 1920 x 1080, 2560 x 1440 |
| Phone held sideways | Landscape doorway. The small lines and the divider are left out, so names, date, place and button fit without scrolling | 844 x 390, 932 x 430 |

**Measured:** these 25 sizes in three languages, opening and first screen, once with the sample couple and once with very long names. That is 300 still pictures. A script measured the distance between words and ornament.

| | Smallest value found |
|---|---|
| Words to ornament on the first screen | 6 px |
| Gold button to lamp in the opening | 15 px |
| Text size | 12 px |

One compromise remains: on 320 x 568, 360 x 640 and 375 x 667 the belt lies just below the fold. Names, date, place and button are always visible.

![Seven phone sizes](concept/12-hero-small-phones.webp)

---

## 7. Sections

This order is not used by any existing template. The admin can change it, switch sections off, or mix them into another design with the existing editor.

| # | Section | Engine key | Ground | Jewellery | Status |
|---|---|---|---|---|---|
| 1 | First screen | `hero` | Enamel doorway | Everything | Drawn first |
| 2 | Prayer and invitation | `invitation` | Ivory | Three-strand necklace | Drawn first |
| 3 | Bride and groom | `couple` | Ivory | Pendant frames | Drawn first |
| 4 | Date and countdown | `countdown` | Garnet | Armlet and drops | Drawn first |
| 5 | Celebrations | `timeline` | Ivory | Enamel tiles | Drawn first |
| 6 | Rituals | `rituals` | Peacock | Enamel coins | Built from words |
| 7 | Our story | `story` | Ivory | Pearl line with stones | Built from words |
| 8 | Gallery | `gallery` | Peacock | Pendant frames | Drawn first |
| 9 | Venue and map | `venue` | Ivory | Jharokha frame | Built from words |
| 10 | Travel | `travel` | Ivory | Coins | Built from words |
| 11 | What to wear | `dresscode` | Ivory | Set stones | Built from words |
| 12 | Family | `family` | Garnet | Pearl lines | Built from words |
| 13 | Reply form | `rsvp` | Ivory | Ganesh medallion | Drawn first |
| 14 | Contact | `contact` | Ivory | Gold coins | Built from words |
| 15 | Closing | `footer` | Garnet | Pearl strings, peacocks, lit lamp | Drawn first |
| 16 | Welcome note | `welcome` | Ivory | Lotus divider | Built from words, off by default |

### What each section shows

**1. First screen.** Ganesh pendant, "Together with their families", names, lotus divider, weekday and date, venue and city. All readable without a tap.

**2. Prayer and invitation.** The necklace hangs from behind the belt. Below it, over a faint mandala line drawing: the shloka, "with the blessings of", grandparents, then the formal invitation.

**3. Bride and groom.** Bride's frame with a lotus crest, groom's frame with a peacock-feather crest, on alternating sides. Name, "daughter of" or "son of", parents. On a desktop they stand side by side.

**4. Date and countdown.** Weekday and time, day, month and year on three plates. Four drops hang on a pearl swag and count days, hours, minutes and seconds. A gold button adds the wedding to the calendar.

**5. Celebrations.** On a phone one row per event, about 180 px high: enamel tile, name, day and time, place, dress, directions. Four to five fit on a screen. On a desktop up to five tiles hang from one pearl swag. If the couple uploaded a photograph for an event, it takes the place of the picture inside the same tile.

**6. Rituals.** A coin with a number, the title, its original name and one or two lines. Two columns on a desktop. After six, the rest open with "Show all".

**7. Our story.** Stones on a pearl line mark each milestone: date, title, text, up to two photographs in small frames. On a desktop the milestones alternate left and right. If there is only one text, it stands beside a large frame with the main photograph.

**8. Gallery.** One large frame, then two small ones, repeating. Tap to enlarge, swipe to move. The couple's main photograph comes first.

**9. Venue.** Name, address, directions. The map loads inside the jharokha frame only after a tap, as in existing templates.

**10. Travel.** Icon, title and text, in two columns on a desktop.

**11. What to wear.** For each event the dress and its colours. Each colour is a stone in a gold setting with its name below.

**12. Family.** Each group with its title and names, bride's and groom's side next to each other on a desktop.

**13. Reply form.** Name, yes or no, number of guests, celebrations as buttons, phone, message. It uses the existing reply action without any change. States: sending, thank you, error, closed after the deadline, not yet published.

**14. Contact.** Name, role, call and WhatsApp.

**15. Closing.** Pearl strings at both sides, closing line, names, hashtag, the two peacocks and the lamp, belt, "Invitation by Wediza".

### Where the content comes from, and what happens when it is missing

Nothing is written into the template. All content comes from the existing project data.

| Section | Data used | When it is missing |
|---|---|---|
| First screen | Names, date, venue name, city | No date or place: the line is left out and the text is centred again |
| Invitation | Prayer, blessed-by line, grandparents, invitation text, parents | Each line is optional. Without an invitation text, the welcome text or a polite standard sentence in the guest's language is used |
| Couple | Names, parents, photographs | No photograph: enamel frame with a lotus and the initial. No parents: the line is left out |
| Countdown | Wedding ceremony start, or the wedding date | No date: section hidden. No time: only the weekday. After the wedding: "Just married" instead of the drops |
| Celebrations | Events with place, map link, dress, text, photograph, programme, colours | No events: hidden. Unknown kind of event: diya on a lotus. No map link: directions are searched by address, or the button is left out |
| Rituals | Up to 14 | Hidden |
| Story | Up to 8 milestones with 2 photographs, or one text | Hidden |
| Gallery | Main photograph, up to 24 photographs with captions | Hidden. One photograph: one large frame |
| Venue | Name, address, map link | Falls back to the place of the wedding ceremony, otherwise hidden |
| Travel | Up to 6 | Hidden |
| What to wear | Dress and colours of the events | Hidden |
| Family | Up to 4 groups of 30 names | Hidden |
| Reply form | Switched on, deadline, events | Switched off: hidden. No events: the form without that question |
| Contact | Up to 4 | Hidden |
| Closing | Closing text, hashtag, names | Standard closing line, no hashtag |

**Lines in the concept pictures that have no data field today.** They will not appear in real invitations unless noted:

- "Ahmedabad" and "Vadodara" under the couple. There is no field for each person's town.
- "Hasta Melap at the auspicious hour". It becomes "The ceremony begins at …", from the event time.
- "Five gatherings over three days". It becomes a neutral standard sentence.

The groom's name comes first, as in all Wediza templates today, unless the data says that the bride comes first. The pictures show the bride first.

### How sections join

- A dark section starts with a pearl rail and ends with a cusped hem whose drops hang over the next section. There are no plain straight joins.
- Joins are decided by the neighbour. If the admin changes the order or a section is hidden, two dark sections in a row still meet cleanly.
- Space above and below a section: 56 px on a phone, 110 px on a desktop.

---

## 8. Motion on the page

| Element | Movement | Time |
|---|---|---|
| Text and frames | Rise 28 px and appear, once, neighbours 0.12 s apart | 1.0 s, soft end |
| Necklace, countdown drops, hanging tiles | One gentle swing of up to 4 degrees that dies out | 1.6 s |
| Armlet | Centre plate first, then the side plates slide out from behind it | 1.1 s |
| Flames | Slow irregular flicker | 1.9 to 2.6 s, only while visible |
| Buttons | Light moves across the gold, 2 px lift | 0.3 s |

- Nothing falls or flies over the text. No petals.
- No parallax and no scroll that is held back.
- With "reduce motion" on, everything is in place at once and the flames stand still. Position never depends on animation code.
- No new animation library. The project already has what is needed.

---

## 9. How the existing engine works

The brief uses some names that differ from the code. This is where each part really is:

| In the brief | In this project |
|---|---|
| Theme registry | `src/templates/themes/index.ts`: the configuration and the name of every template. The keys are listed in `src/templates/engine/types.ts` |
| Modules registry | `extraVariants` in `src/templates/engine/render.tsx`. Every template folder in `src/templates/sections/` hands over its sections through its own `registry.ts` |
| Intros registry | `templateIntros` in `src/templates/sections/intro.tsx` |
| Mocks registry | `src/components/marketing/invitation-mock.tsx` for the small previews, `src/templates/sample.ts` for the sample couples |
| Registry-lite | Does not exist under this name. `themes/index.ts` comes closest: configuration only, no section code |
| `template_versions.config` | Exists. A stored copy of a template's configuration |
| Design Studio, Website Editor, Kankotri Studio | The project pages `design`, `site` and `kankotri` in the admin |

The way of a template through the system:

1. **Registered** in code: key, configuration, sections, opening. There is no upload and no plug-in.
2. **Previewed** at `/demo/<key>` with a sample couple. This needs no database row.
3. **Edited** on the design page of a project. Only the differences from the template are stored.
4. **Saved** as a new revision in `customization_configs`, tied to a row in `template_versions`. The first save creates that row from the code, but only if the template already has a row in `templates`.
5. **Shown to the customer** at `/p/<token>`, from a frozen copy of the data.
6. **Published** as a frozen copy in `weddings.published_snapshot` and shown at `/w/<slug>`.

Reused without any change: section order and switches, language bar, reply action, calendar file, picture viewer, map after a tap, countdown clock, date and digit helpers, "reduce motion" handling. Details of all existing templates are in [reference-notes/wediza-catalogue.md](reference-notes/wediza-catalogue.md).

---

## 10. What the existing editor can change

No editor file needs new functions.

| In the existing editor | Effect in Meenakari |
|---|---|
| Sections: order, on or off | Works fully |
| Section design from another template | Works both ways. Every Meenakari section carries its own styles |
| Colours | Page, cards, body text, secondary text, names and buttons, gold labels, lines. **The enamel art and the headings keep their colours**, because they belong to the pictures. With a dark page colour the ivory sections turn dark, and headings and gold text turn light |
| Fonts and text size | Work. The names still shrink to fit |
| Opening | Can be switched off or replaced by another opening |
| Languages | English, Gujarati, Hindi |
| Pattern, frame, corner radius | Pattern and frame are drawn by the engine over the page, so "none" is recommended. Radius applies to fields and cards |

Music, share and the language switch work as in other templates. Music and share become two gold coins at the lower right.

---

## 11. Files

### New files

| File | Purpose |
|---|---|
| `src/templates/sections/meenakari/theme.ts` | Colours, fonts, section order |
| `src/templates/sections/meenakari/registry.ts` | Connects the sections to the engine |
| `src/templates/sections/meenakari/sections.tsx` | The 16 sections |
| `src/templates/sections/meenakari/intro.tsx` | The pearl veil |
| `src/templates/sections/meenakari/parts.tsx`, `art.ts`, `chrome.tsx` | Doorway, frames, coins, joins between sections, list of art files, and everything that reacts to a tap: gallery, form, countdown, music, share |
| `src/templates/sections/meenakari/dates.ts`, `fit.ts` | Dates in three languages, and the width of names, dates and places |
| `src/templates/sections/meenakari/strings.ts` | Fixed words in three languages |
| `src/templates/sections/meenakari/mock.tsx` | Small preview for the design list |
| `src/templates/sections/meenakari/meenakari.css` | Styles, all under one prefix |
| `public/templates/meenakari/*` | Art |
| `scripts/render/meenakari/*.mjs` | Art source, 19 files |
| `tests/unit/meenakari.test.tsx` | 52 tests: data, empty data, order, languages, names, files, styles |
| `docs/research/meenakari-template-row.sql` | One row for the template list. **Written, not run** |

### Existing files: lines are only added

| File | What is added |
|---|---|
| `src/templates/engine/types.ts` (lines 16, 20, 86) | The key in three lists: section designs, templates, openings |
| `src/templates/engine/render.tsx` (near 46 and 121) | One import and one line |
| `src/templates/themes/index.ts` (near 22, 34, 131) | One import and two lines |
| `src/templates/sections/intro.tsx` (near 37, 67, 121) | One import, one line, and the duration of the new opening |
| `src/templates/sample.ts` (near 651 and 751) | Sample couple for the demo |
| `src/app/globals.css` (near 33) | One style import |
| `src/components/admin/design-editor.tsx` (lines 16 and 34) | Two display names |
| `src/components/marketing/invitation-mock.tsx` (lines 26, 29, 36) | Preview entry for the admin list. Since 28 December 2026 the key is also first in the public list |

Added on 28 December 2026, after the owner approved it: the key in the public list, and its name and description in `messages/en.json`, `gu.json` and `hi.json`.

No other file is touched. No package is installed. No API, authentication, publishing, database schema, Design Studio, Kankotri Studio or Website Editor logic changes.

Line numbers refer to commit `b9ce3f7`.

---

## 12. Decisions of the owner

All approved on 25 December 2026, with these conditions: only the two display names in the editor, the insert file is written but not run, the design stays hidden, Kankotri Studio stays untouched.

1. **Two display names in `design-editor.tsx`.** The project does not compile without them, because this file must name every template and every opening. Design Studio imports this file, so Meenakari will also appear in its lists. No behaviour changes.
2. **One row in the `templates` table.** The demo page works without it. An admin cannot save or publish a project with the design until the row exists. A small insert file will be written but **not run**. It must not be applied with `npm run db:push`, because that would also apply two migrations that are waiting for approval and reset package prices.
3. **Public or hidden.** If the key is added to the public list, the design appears on the home page and on the designs page with the next deploy. Recommended: hidden first, visible only at `/demo/meenakari`, and public after your visual approval.
4. **Kankotri.** Kankotri Studio is not touched. The printed kankotri uses the existing general layout with this template's colours and fonts. A matching printed cover would be a separate later task.
5. **Name.** "Meenakari" is a proposal.

---

## 13. Risks and dependencies

| Risk | What will be done |
|---|---|
| Smoothness of the pearl veil on cheap phones is not proven. Only still pictures exist | Animate position and transparency only. Fewer strings on weak phones. Measure on a slowed-down browser, then on a real phone with your help |
| Eight sections are described, not drawn. One of them is off by default | They use the drawn parts. Each will be shown in screenshots before the final report |
| Long addresses, many events, long family lists | Tested with the fullest realistic project and with the emptiest one, on all screen sizes |
| The concept pictures are pages made for this purpose, not the engine | The build is compared with them picture by picture (section 14) |
| Art files are cached for seven days | A changed picture gets a new file name |
| If the code is rolled back after a project was published with this design, that site stops working | Do not roll back past this template once a project uses it |
| The browser cannot show AVIF | WebP is always delivered as well |
| Save and publish cannot be tested against production | Tested against a throwaway local database, if that works. Otherwise reported as not tested |

Dependencies: none outside the project. No AI image service, no bought art, no new font, no new library.

---

## 14. How the result will be judged

The brief asks for the visual quality of the references and also for original work. The new design therefore cannot be a pixel copy of a reference. It is judged in two ways.

**Against the approved concept, pixel by pixel.** Opening and first screen at 390 x 844 and 1440 x 1000 are laid over the concept pictures. Visible differences are corrected.

**Against the references, side by side,** at 1440, 1366, 768, 390 and 375 px:

| Check | Target |
|---|---|
| Names, full date and place on the first screen | Yes, at all 25 sizes of section 6 |
| Text contrast | At least 4.5:1 |
| Smallest text | 12 px |
| Touch targets | At least 44 px |
| Sideways scrolling | None |
| Text touching ornament | None, also with the longest names |
| Tap to settled first screen | About 4.6 s, Skip at any time |
| Phone page length | 11 to 13 screens with all sections |
| Art for the first phone view | Under 700 KB |
| Layout jumps while loading | None |
| Missing data | No empty frame, heading or gap in any section |
| Existing templates | Unchanged. Compared before and after |

Functional and technical checks: type check, lint, unit tests, test build in `.next-test`, all sections with full, partial and minimal data, section order from the editor, three languages, reduced motion, reply form in preview mode.

---

## 15. As built

Built on 25 December 2026, last checks on 28 December 2026. Unless noted otherwise, the numbers come from the production build, opened in Chromium on a Windows PC.

To look at it, run `npm run dev` and open `http://localhost:3001/demo/meenakari?lang=en`, `?lang=gu` or `?lang=hi`.

![Phone: opening and first screen in three languages](built/01-phone-opening-and-first-screen.webp)

![Desktop: opening and first screen](built/06-desktop-opening-and-first-screen.webp)

| File in `built/` | What it shows |
|---|---|
| `01`, `02` | Phone: opening and first screen in three languages, and the opening in ten moments |
| `03`, `04`, `05` | Phone: the whole page in English, Gujarati and Hindi |
| `06`, `07` | Desktop: opening and first screen, and the opening in six moments |
| `08`, `09` | Desktop: the whole page in English and Gujarati |
| `10`, `11` | Tablet, and the first screen at eight other sizes |
| `12`, `13` | Approved concept, built page and the difference between them, on phone and desktop |
| `14`, `15` | Very long names, and a project with only two names |
| `16`, `17` | Other colours and fonts, and the design inside Design Studio |
| `18` | The welcome note, which is switched off by default |

The side-by-side pictures with the references are in `screenshots/_compare/`. They show other companies' work. Git ignores them, and they must not be published.

### Against the approved concept

Built page and concept picture were laid over each other. The table gives the share of pixels that differ clearly (by more than 40 of 255), from the best to the worst of the three languages.

| Screen | Opening | First screen |
|---|---|---|
| 360 x 640 | 0.8 to 1.9 % | 0.2 to 1.7 % |
| 375 x 812 | 1.7 to 2.4 % | 0.3 to 1.7 % |
| 390 x 844 | 1.1 to 1.9 % | 0.3 to 1.4 % |
| 540 x 720 | 3.2 to 3.9 % | 2.8 to 3.2 % |
| 768 x 1024 | 1.6 to 2.1 % | 0.5 to 1.2 % |
| 844 x 390 | 3.7 to 4.3 % | 3.3 to 3.8 % |
| 1366 x 768 | 5.2 to 5.6 % | 4.3 to 5.2 % |
| 1440 x 900 | 3.8 to 4.3 % | 2.9 to 3.9 % |
| 1440 x 1000 | 3.5 to 4.0 % | 2.6 to 3.6 % |
| 1920 x 1080 | 6.2 to 6.6 % | 5.3 to 6.1 % |

What differs are thin edges of ornaments, because the browser scales the pictures slightly differently, and a few pearl strings that sit one pixel further left or right. No piece is missing, moved or simplified. On large screens more edges are visible, so the share is higher.

![Phone: approved concept, built page and difference](built/12-concept-and-built-phone.webp)

### Decided or changed while building

| Topic | What was done |
|---|---|
| Date or place missing | On landscape screens the names move up by one line for each missing line, so they never touch the peacocks. The lotus divider always closes the group |
| Long place | At most two lines. If it is longer, the town is left out first, then the text ends with "…" |
| Lotus divider on the first screen | Left out where the place needs two lines or the names more than two, and the screen has no room for both |
| Names | More room around "&" for letters with long tails. A larger text size in the editor enlarges the names only as far as the doorway allows |
| Dark page colours | A veil in the page colour lies over the ivory lattice, so the pattern stays quiet |
| Couple | If a short text about a person exists, it appears below the name |
| Gallery | Sets of three. One or two leftover pictures get large frames |
| Family | Three groups in a row on a desktop. On a tablet an odd group takes the full width |
| Small buttons | Drawn 36 px high, but they react on 44 px |
| Event details on a phone | When a guest opens them, the picture stays beside the name |
| Keyboard | After a photograph is closed, the focus returns to it |
| Reply form | The old error message disappears as soon as the guest sends again |
| Loading order | Strings and belt first, garnet hall later. The peacocks at the end of the page load only when the guest comes near |
| Fewer strings on weak phones | Not needed. The opening stays smooth with all strings |

### Measured against section 14

| Check | Target | Result |
|---|---|---|
| Names, full date and place on the first screen | At all 25 sizes | Yes, in three languages, with normal and with very long names (300 screens) |
| Text contrast | 4.5:1 | 4.56:1 or more, measured against the real pixels behind every text |
| Smallest text | 12 px | 12 px |
| Touch targets | 44 px | 44 px or more |
| Sideways scrolling | None | None (112 kinds of projects in three languages on six screens, 2,016 pages) |
| Text touching ornament | None | None with the design's own fonts, also with very long names, missing lines and the largest text size. With a typewriter font on a 320 px phone, the line above the names comes about 3 px into the bells |
| Tap to settled first screen | About 4.6 s | 4.7 s. The guest can scroll after 3.0 s and skip after 0.7 s |
| Phone page length | 11 to 13 screens | **15 screens.** See below |
| Art for the first phone view | Under 700 KB | 360 KB on a usual phone, 480 KB on a very sharp screen. Without AVIF 600 and **820 KB** |
| Layout jumps | None | 0.004 on a slow connection. Up to 0.1 counts as good |
| Missing data | No empty frame, heading or gap | None found |
| Existing templates | Unchanged | The page code of 37 designs in three languages, of 26 public previews and of 3 editor pages is identical before and after (140 of 140). All older style rules are still there, with the same values and in the same order |
| Other browser engines | Not set | WebKit (Safari's engine) and Firefox show the same page. 448 pages in each: no layout problem. All 31 behaviour tests pass in WebKit and 30 in Firefox; there the test without JavaScript could not run |

### Speed

Simulated slow 4G (1.6 Mbit/s) with a processor four times slower than the test PC, 390 x 844:

| | Meenakari | Palace | Dakshin | Velvet Box |
|---|---|---|---|---|
| Largest picture is visible | 3.7 s | 2.7 s | 2.3 s | 7.3 s |
| Page has finished loading | 6.5 s | 5.8 s | 7.0 s | 20.5 s |
| Downloaded before scrolling | 1.4 MB | 1.4 MB | 1.4 MB | 3.4 MB |

Text and button of the opening can be used after 2.3 s. The opening runs at 59 to 60 pictures per second and scrolling at 60, also with a processor six times slower. These are simulations. A real cheap phone still has to confirm them.

### Remaining differences

- **The phone page is 15 screens long, not 11 to 13.** The concept drew nine sections. Six more, filled with the full sample content, make the page longer. For comparison: Dakshin has 11, Palace 12, Filmy 13 and Velvet Box 18 screens. Switching off travel or rituals in the editor shortens it.
- Venue, dress and colour names are stored in one language, so they appear unchanged on Gujarati and Hindi pages. The prayer appears in the script in which it was typed. This is how the project data works today.
- As announced in section 7: no town below the couple, and neutral sentences instead of "Hasta Melap at the auspicious hour" and "Five gatherings over three days".
- During the last 0.4 s of the opening, shadows are slightly darker, because two layers lie over each other.
- On very small phones (320 x 568, 360 x 640, 375 x 667) the jewelled belt lies just below the first screen, as in the concept.

### Not tested

| What | Why |
|---|---|
| Saving and publishing a real project with this design, and with it `/p/<token>`, `/w/<slug>`, the picture for shared links and a stored reply | This needs the row in `templates`. The insert file was not run anywhere. The editor and the reply form were tested with stand-ins that store nothing |
| The kankotri as a finished PDF | The print page with this design's colours and fonts was checked in all five formats. The PDF itself is created by the live service |
| Real phones, and Safari on a real iPhone or Mac | Only browser engines on a Windows PC were available. The WebKit version for Windows draws without the graphics card: the opening ran at about 15 pictures per second on a desktop size, Palace at about 17. This says little about a real device |
| The couple's song on an iPhone | It starts with the tap on the button, as iPhones require. Not tried on a device |
| The page on Vercel | Nothing was deployed |

### What became of the risks in section 13

| Risk | Result |
|---|---|
| Smoothness of the pearl veil | Smooth in the simulation. A real phone is still open |
| Sections that were only described | All built and shown in `03` to `05`, `08`, `09` and `18` |
| Long and missing content | 112 kinds of projects tested, from two names only to the fullest one |
| Concept pictures were not made with the engine | Compared picture by picture, see above |
| Pictures are cached for seven days | Unchanged. A changed picture needs a new file name |
| Going back to older code | Unchanged. Do not go back past this template once a project uses it |
| Browsers without AVIF | WebP is delivered, checked in WebKit |
| Save and publish | Not tested, see above |

### Seen in existing code, not changed

- Without JavaScript, every demo page tried (Palace, Dakshin, Rajwada, Meenakari) shows only the loading picture, because Wediza delivers its pages in parts. The line "JavaScript is off" in section 4 is therefore true for the design itself, but not for the finished page.
- Design Studio does not store the choices "Header menu" and "Layout". This is the same for every design.
- Sections of some older designs, for example Palace and Filmy, lose their styles when another design borrows them.
- The Hindi font Hind draws the digits like Latin ones.
- `next build` stops on this PC, because `.next/types` still names an admin page that no longer exists. `npm run typecheck` should renew that folder. Vercel starts without it and is not affected.
- The build prints a warning about `src/lib/print-art.ts`, line 20. It was there before.

### Next steps

1. Look at the demo page on a real phone and on a desktop, and approve the look or list changes.
2. Run `docs/research/meenakari-template-row.sql` on the staging database first. Then save, preview and publish one test project.
3. To make the design public, add its key to the list in `src/components/marketing/invitation-mock.tsx` (line 28) and its name and description to the three files in `messages/`.
4. Nothing is committed yet.
