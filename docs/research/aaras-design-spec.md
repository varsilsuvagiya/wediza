# Aaras: design plan for a Jain wedding template

**Status: built, approved and added to the public list on 28 December 2026.** The database row is not added yet. Key `aaras` (આરસ, marble). The name is a proposal.

## 1. Idea
The invitation as the carved white marble of a derasar: ivory stone, fine lattice (jali), a saffron-and-gold thread of light. Calm and bright, the opposite of the dark enamel of Meenakari.

## 2. Care for Jain custom
- No Tirthankara image or idol anywhere. A wedding page is scrolled, closed and forwarded; sacred images do not belong on it.
- Symbols used: kalash, lotus, lamp, toran, shikhar outline, swastik, the eight ashtamangal (section dividers).
- Blessing is the project's own field. The sample couple shows the Navkar Mantra in full:
  णमो अरिहंताणं । णमो सिद्धाणं । णमो आयरियाणं । णमो उवज्झायाणं । णमो लोए सव्वसाहूणं ॥
  The engine already offers a Jain verse ("Mangalam Bhagwan Veero").
- Rituals differ by sect (Shwetambar, Digambar) and family. Names, order and meaning stay editable; nothing is fixed in the design.
- **To be checked by the owner or a Jain elder before launch:** the symbols, the blessing text, and the sample ritual names.

## 3. Palette and type
| Use | Colour |
|---|---|
| Page (marble) | #f6f1e8 |
| Stone shadow | #d9cfbf |
| Saffron (kesar) | #c2661a, text on marble #8f4710 |
| Gold | #a8843f |
| Maroon (names) | #6e1f2a |
| Body text | #3b322a |

Fonts from those already in the project: Marcellus or Cormorant (headings), Lora (body), Rasa (Gujarati), Tiro Devanagari (Hindi). Text contrast at least 4.5:1.

## 4. Opening: the temple doors of light
Closed pair of carved marble jali doors, a small lamp in front. A tap: the lamp lights, warm light comes through the lattice, the doors swing inward, flower petals fall, the first screen settles. About 3.5 s, "Skip" at any time, plain fade for "reduce motion". Only position and transparency animate (cheap phones).

## 5. First screen
Toran at the top, scalloped marble arch with two slender pillars, kalash at the crown, "With the blessings of our elders", both names, date, place, lotus pool at the foot. The full Navkar Mantra appears in the invitation section; the sketch shows its first line on the first screen only, to be decided.

## 6. Sections
All 16 sections of the engine, among them: first screen, invitation (blessing), couple, countdown, celebrations, rituals, story, gallery, venue, travel, what to wear, family, reply form, contact and closing. Sections without data stay hidden. Celebration cards are marble tablets; a celebration may carry its own note, for example the meal time before sunset (chauvihar).

## 7. Art
All drawn by our own scripts, as for Meenakari: jali panel, doors, arch, pillars, toran, lamp, kalash, lotus, petals, ashtamangal line icons. AVIF with WebP. Target: under 500 KB for the first phone view.

## 8. Files and changes
Same pattern as Meenakari: new folder `src/templates/sections/aaras/`, `public/templates/aaras/`, `scripts/render/aaras/`, `tests/unit/aaras.test.tsx`, an insert file for one database row (written, not run). A few added lines in the same shared files as before, including two display names in `design-editor.tsx`. In the public list since 28 December 2026. Kankotri Studio, database structure, publishing and existing templates stay untouched.

## 9. Judged by
Names, date and place on the first screen at all sizes; contrast 4.5:1; smallest text 12 px; touch targets 44 px; no sideways scroll; three languages; long names; missing data; existing templates unchanged.

## Sources for the customs
https://www.cs.colostate.edu/%7emalaiya/jainmarriage.html and https://culturalindia.net/weddings/regional-weddings/jain-wedding.html. No source was found for rules on card imagery; section 2 is a cautious choice of ours.
