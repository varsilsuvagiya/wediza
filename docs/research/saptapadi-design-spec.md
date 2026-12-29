# Saptapadi: design spec

**Status: built on 29 December 2026, look not yet approved. Hidden from the public list; the database row is not added.** Key `saptapadi` (સપ્તપદી, the seven steps).

## Idea
The invitation as the moment of the seven steps: a mandap at night, lit by the sacred fire. Deep plum, brass, saffron flame and ivory panels. Original Wediza design and art; no deity is drawn.

## Opening
Closed: night sky, names on an ivory arch, the unlit altar and seven dim heaps of rice. The guest taps "Open the invitation": the flame rises, the heaps light one by one with sparks, and the first screen shows behind. Skip, Escape and reduced motion are supported. No sound of its own.

## First screen
Canopy and mango-leaf toran, brass pillars with marigold garlands, an ivory arch with the family's blessing, names, date and place, the fire below and the seven heaps before it.

## Page
First screen, welcome, invitation, the seven steps, celebrations, couple, countdown, gallery, story, family, venue, travel, what to wear, reply form, contact, closing. The steps, countdown, gallery, family, reply form and closing stand under the night sky; the rest on ivory. Sections without data stay hidden.

## The seven steps
They are the project's rituals, so a family can change every word in the existing editor. With exactly seven entries the section is headed "The seven steps"; otherwise it takes the usual rituals heading, shows seven and keeps the rest closed. The sample vows (nourishment, strength, prosperity, happiness, family, seasons, friendship) are a common modern wording and differ between families and priests.

## Files
`src/templates/sections/saptapadi/`, `public/templates/saptapadi/`, `scripts/render/saptapadi/` (uses the drawing helpers of `scripts/render/aaras/`), `tests/unit/saptapadi.test.tsx`, `docs/research/saptapadi-template-row.sql` (written, not run), and a few added lines in the same shared files as earlier designs, including two display names in `design-editor.tsx`. Kankotri Studio, database structure, publishing and existing templates stay untouched.
