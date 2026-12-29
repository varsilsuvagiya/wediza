# Gharcholu: design plan for a Hindu Gujarati wedding template

**Status: built on 28 December 2026, published to the public list on 29 December 2026. The database row is not added.** Key `gharcholu` (ઘરચોળું, the bridal silk).

## 1. Idea
The invitation as one bridal sari: ivory silk, vermilion silk with a grid of gold zari, and the pallu as the finale. No current design uses the gharchola.

## 2. Care for custom
- Sources differ on when the gharchola is worn: during the ceremony, often over the head, or after it. The panetar is the usual wedding sari. The design therefore makes no claim about the ritual in its own text.
- The blessing and any deity stay the project's own fields. No deity is part of the background art.
- **To be checked by a family elder before launch:** the sample ritual names and their order, and the motifs.

## 3. Palette and type
| Use | Colour |
|---|---|
| Ivory panetar silk (reading pages) | #fbf4e6 |
| Vermilion silk | #be1e1a |
| Zari gold | #d8a73e (large text or lines), #f6dc9a (text on vermilion) |
| Green border | #1f7a4d |
| Rani pink (small accents) | #c8246a |
| Body text on ivory | #2a0e0c |

Fonts from those already in the project: Rasa (Gujarati, chosen first), Noto Serif Display (Latin headings), Lora (body), Tiro Devanagari (Hindi). Text contrast at least 4.5:1.

## 4. Opening: the tied cloth
A bunched vermilion cloth, tied all over. The guest pulls it (drag down) or taps the button. The ties pop open row by row, leaving small light dots, the gold grid appears, and the middle squares join into the name panel. About 3.5 s, "Skip" at any time, plain fade for "reduce motion". The design makes no sound of its own. Only position and transparency animate.

## 5. First screen
Vermilion silk, gold grid with one motif in each square (lotus, peacock, elephant, kalash, dancer), ivory name panel in the middle with blessing, both names, date and place. Green and gold border at the foot.

## 6. Page, in a changed order
First screen, welcome, rituals, invitation, celebrations, couple, countdown, gallery, story, family, venue, travel, what to wear, reply form, contact, closing (the pallu). The colour moves from ivory (pithi) through vermilion (hasta melap) to gold (reception). The rituals lead the page. Sections without data stay hidden.

## 7. Art
Drawn by our own scripts: silk weave and fold shading, zari grid, motifs, border, pallu, tie dots, event icons. AVIF with WebP, under 500 KB for the first phone view. The silk must look like cloth; if flat colour is all the scripts can give, it is not good enough.

## 8. Files and changes
Same pattern as Aaras: `src/templates/sections/gharcholu/`, `public/templates/gharcholu/`, `scripts/render/gharcholu/`, `tests/unit/gharcholu.test.tsx`, an insert file for one database row (written, not run), and a few added lines in the same shared files, including two display names in `design-editor.tsx`. Added to the public list on 29 December 2026. Kankotri Studio, database structure, publishing and existing templates stay untouched.

## 9. Not Patola
No loom, no pixel motifs, no "two threads" story, no knot-tying game.

## 10. Judged by
Names, date and place on the first screen at all sizes; contrast 4.5:1; smallest text 12 px; touch targets 44 px; no sideways scroll; three languages; long names; missing data; existing templates unchanged.

## Sources for the custom
https://vajiramandravi.com/current-affairs/gharcholas-saree/ , https://www.utsavpedia.com/?p=6292 , https://www.perniaspopupshop.com/wedding-encyclopedia/gujarat/wedding . Mostly shop and blog pages: treat as indicative.
