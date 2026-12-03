-- Development seed data. Safe to re-run (upserts on unique keys).
-- Prices are starting points for local development; adjust in the admin dashboard.

insert into public.studio_settings (id, monthly_slots, whatsapp_number, contact_email)
values (true, 12, null, null)
on conflict (id) do nothing;

insert into public.packages (slug, name, description, price_paise, advance_percent, deliverables, revisions_included, hosting_days, features, sort_order) values
  ('digital-website', 'Digital Wedding Website',
   'A hand-crafted invitation website with every function, venue maps, RSVP and music.',
   349900, 50, '{website,qr}', 2, null,
   '["All functions on one page", "Map for every venue", "RSVP with guest list", "Countdown & gallery", "One song", "QR code & WhatsApp link"]', 1),
  ('kankotri-website', 'Kankotri + Website',
   'Traditional print-ready Kankotri PDF in Gujarati, Hindi or English, paired with the website.',
   599900, 50, '{website,pdf,qr}', 2, null,
   '["Everything in Digital Website", "Print-ready Kankotri PDF", "Gujarati / Hindi / English", "Ganesh invocation & shloka"]', 2),
  ('premium-animated', 'Premium Website + PDF + Animation',
   'Animated opening experience, website and Kankotri, designed as one set.',
   999900, 50, '{website,pdf,animation,qr}', 3, null,
   '["Everything in Kankotri + Website", "Animated invitation opening", "Guest-personalised links", "Priority first draft (48h)"]', 3),
  ('luxury-custom', 'Luxury Custom Invitation',
   'Designed from scratch around your story, palette and family traditions. Quoted per project.',
   2499900, 50, '{website,pdf,animation,qr}', 5, null,
   '["Original design from scratch", "Custom illustrations", "Unlimited events", "Dedicated designer"]', 4)
on conflict (slug) do update set name = excluded.name, description = excluded.description,
  price_paise = excluded.price_paise, deliverables = excluded.deliverables, features = excluded.features;

insert into public.addons (slug, name, description, price_paise, sort_order) values
  ('kankotri-pdf', 'Kankotri PDF', 'Print-ready PDF version of your invitation.', 99900, 1),
  ('other-side-invite', 'Invitation for the other family', 'Same design re-worded from the other family''s side.', 149900, 2),
  ('event-link', 'Separate event link', 'A standalone link for one function (e.g. reception only).', 99900, 3),
  ('guest-links', 'Guest-personalised links', 'Each guest gets a link showing only their functions, with RSVP tracking.', 299900, 4),
  ('save-the-date', 'Save the Date', 'A matching save-the-date page and image.', 99900, 5),
  ('social-images', 'WhatsApp & Instagram images', 'Square and story images in your invitation design.', 49900, 6),
  ('extra-revisions', 'Two extra revision rounds', 'Two more rounds of changes.', 59900, 7)
on conflict (slug) do update set name = excluded.name, price_paise = excluded.price_paise;

insert into public.template_categories (slug, name, kind, sort_order) values
  ('royal', 'Royal', 'style', 1), ('traditional', 'Traditional', 'style', 2),
  ('floral', 'Floral', 'style', 3), ('minimal', 'Minimal', 'style', 4),
  ('luxury', 'Luxury', 'style', 5), ('cinematic', 'Cinematic', 'style', 6),
  ('gujarati', 'Gujarati', 'tradition', 10), ('hindu', 'Hindu', 'tradition', 11),
  ('jain', 'Jain', 'tradition', 12), ('marwari', 'Marwari', 'tradition', 13),
  ('wedding', 'Wedding', 'occasion', 20), ('engagement', 'Engagement', 'occasion', 21)
on conflict (slug) do update set name = excluded.name, kind = excluded.kind;

-- Template rows. Their versioned configs are created in Phase 6 (template engine).
insert into public.templates (key, name, description, base_price_paise, status, sort_order) values
  ('filmy', 'Filmy Forever', 'Filmy Forever: the wedding as a Bollywood blockbuster in velvet red and gold, a film-leader countdown that parts the curtains, a poster, a certificate of love with a slamming stamp, rolling credits, clapperboard scenes, an original soundtrack of the events and a box office where guests book their seats.', 549900, 'draft', 21),
  ('safedrann', 'Safed Rann · White Desert of Kutch', 'Safed Rann · White Desert of Kutch: a full-moon Gujarati wedding on the white salt of Kutch, an opening where the guest drags the moon into the sky and taps the bhunga''s door to step inside, the date under white salt, a camel that walks in and kneels, events in lamp-lit niches and a reply that is signed, slipped into a potli and carried across the Rann by camel.', 549900, 'draft', 20),
  ('sheeshmahal', 'Sheesh Mahal · Palace of Mirrors', 'Sheesh Mahal · Palace of Mirrors: a painted palace of a thousand mirrors on night blue, an opening where the guest presses and holds one candle to light the whole hall, live mirror glints that follow the pointer or the tilt of the phone, events in mirror niches, photos in mosaic jharokhas and a diya lit by every reply.', 549900, 'draft', 19),
  ('velvetbox', 'The Velvet Box', 'The Velvet Box: a photoreal luxury unboxing in emerald velvet and champagne gold, an opening where the guest pulls the satin bow and lifts the lid, the date under gift wrap with a cracking wax seal, events as gilded cards and replies signed with a fountain pen.', 549900, 'draft', 18),
  ('ayodhya', 'Ayodhya · Siya Ram', 'Ayodhya · Siya Ram: a painted Ram Mandir in pink sandstone and saffron, an aarti-thali opening that swings the temple doors open on a golden sanctum, the date under kumkum, events under carved temple arches and a Deepotsav finale where Ayodhya lights up with diyas.', 549900, 'draft', 17),
  ('jannatbagh', 'Jannat Bagh', 'Jannat Bagh: a white-marble Mughal garden of roses, cypress and running water, a brass fountain-wheel opening that fills the channel and wakes the garden, the date under rose petals, events under marble arches and a night garden that lights up lantern by lantern.', 549900, 'draft', 16),
  ('haveli', 'Haveli Gramophone', 'Haveli Gramophone: a 1940s royal haveli in sepia, a drop-the-needle gramophone opening, the date under postage stamps, railway-ticket events, a film-reel gallery and replies sent as telegrams.', 549900, 'draft', 15),
  ('times', 'The Shaadi Times', 'The Shaadi Times: the invitation as the front page of a newspaper, a spinning EXTRA! EXTRA! opening, a live news ticker, events as classified ads, a word jumble and letters to the editor that stop the press.', 549900, 'draft', 14),
  ('garba', 'Garba Nights', 'Garba Nights: a Gujarati wedding in nine nights of colour, a dandiya game opening, a circle of dancing guests, bandhani dots and chaniya-choli event cards.', 549900, 'draft', 13),
  ('palace', 'Royal Palace', 'Royal Palace: a lake-palace invitation opened through arched palace doors, the date under gold leaf, gilded photo frames and four looks from one layout.', 549900, 'draft', 12),
  ('kesar', 'Kesar', 'Kesar: painted courtyard with a Ganesh blessing, sage envelope sealed in ivory wax, rose script names and an illustrated couple for every celebration.', 549900, 'draft', 11),
  ('vrindavan', 'Vrindavan', 'Vrindavan: Pichwai paintings on cream paper, red peacock envelope sealed in ivory wax, marigolds and painted event cards.', 549900, 'draft', 10),
  ('dakshin', 'Dakshin', 'Dakshin: South Indian heritage, maroon envelope opening sealed in ivory wax, watercolour florals, temple bells, Sanskrit blessing and illustrated event cards.', 549900, 'draft', 9),
  ('cathedral', 'Cathedral', 'Cathedral: black and white editorial, black envelope opening sealed in gold, monochrome photography, script names, polaroid gallery and a hushed countdown.', 549900, 'draft', 8),
  ('bellissimo', 'Bellissimo', 'Bellissimo: navy and gold romance, wax-sealed envelope opening, lilac paper with gold foil, floral linework, love story timeline and a scratch-to-reveal date.', 549900, 'draft', 7),
  ('andaaz', 'Andaaz', 'Andaaz: warm ivory invitation, carved doorway details, antique gold and a family led wedding layout.', 449900, 'draft', 6),
  ('midnight', 'Midnight Royale', 'Midnight Royale (royal-003): celestial night sky, astrolabe gold rings, moon phases and constellations, champagne gold on navy.', 599900, 'draft', 0),
  ('ivory', 'Ivory Dynasty', 'Ivory Dynasty (royal-004): cotton paper, embossed borders and fine gold foil, editorial asymmetric layouts, folding card opening.', 599900, 'draft', 0),
  ('sage', 'Sage & Silk', 'Sage & Silk (minimal-004): quiet organic luxury, ivory silk and handmade paper, sage satin ribbon opening, embossed initials, botanical linework.', 649900, 'draft', 0),
  ('mono', 'Monochrome Love', 'Monochrome Love (minimal-003): cinematic black-and-white luxury editorial, wedding-film title opening, film-strip story, contact-sheet gallery, admin photo treatments.', 649900, 'draft', 0),
  ('terra', 'Terra Modern', 'Terra Modern (minimal-002): architectural organic luxury, sunlit sandstone arch, terracotta and limestone surfaces, moving sunlight and shadows.', 649900, 'draft', 0),
  ('minimal', 'The Minimal Edit', 'The Minimal Edit (minimal-001): Swiss editorial wedding publication, oversized serif names, monochrome photography, typographic reveal opening, luxury programme.', 599900, 'draft', 0),
  ('lavender', 'Lavender Dreams', 'Lavender Dreams (floral-005): twilight lavender estate, moonrise and fireflies over the fields, winding-path love story, moonlit finale.', 699900, 'draft', 0),
  ('glasshouse', 'Garden Romance', 'Garden Romance (floral-004): secret botanical glasshouse, glass doors opening onto a sunlit garden, winding-path love story, golden-hour finale.', 699900, 'draft', 0),
  ('peony', 'Blush Bloom', 'Blush Bloom (floral-003): cinematic 3D blooming peony opening, golden-hour peony garden, love story in chapters, final bloom.', 699900, 'draft', 0),
  ('orchid', 'Orchid Elegance', 'Orchid Elegance (floral-002): white Phalaenopsis orchids on pearl paper, side-opening envelope, editorial botanical layout, champagne gold.', 449900, 'draft', 0),
  ('rose', 'Rose Garden', 'Rose Garden (floral-001): romantic watercolour roses on warm ivory, rose-sealed envelope opening, love-story vine, garden event cards.', 449900, 'draft', 0),
  ('velvet', 'Velvet Maharaja', 'Velvet Maharaja (royal-005): heirloom velvet box opening, burgundy velvet and parchment, engraved gold linework, cameo portraits.', 599900, 'draft', 0),
  ('emerald', 'Emerald Mahal', 'Emerald Mahal (royal-002): Mughal arched doors opening, ivory marble with emerald and gold inlay, arched portraits, events in a royal garden grid.', 599900, 'draft', 0),
  ('patola', 'Patola', 'Woven heritage: loom opening, Patola border bands, names in an ikat diamond, silk-swatch functions on a thread, diamond photo lattice and tassels.', 499900, 'draft', 0),
  ('toran', 'Toran', 'Marigold heritage: invite-and-seal opening, monogram wreath, story thread, rich event cards and rituals explained.', 499900, 'draft', 0),
  ('mahal', 'Mahal', 'Storybook palace: wax-seal opening, pages turned like a book over a lakeside palace scene.', 549900, 'draft', 0),
  ('rajwada', 'Rajwada', 'Royal Indian: palace arches, deep maroon and antique gold, ceremonial pacing.', 449900, 'draft', 1),
  ('kesariya', 'Kesariya', 'Traditional Gujarati: saffron and green, bandhani patterns, Ganesh invocation.', 349900, 'draft', 2),
  ('gulbahar', 'Gulbahar', 'Elegant floral: watercolour blooms, blush and sage, soft serif type.', 349900, 'draft', 3),
  ('shwet', 'Shwet', 'Modern minimal: ivory, ink and one accent, editorial grid, generous whitespace.', 299900, 'draft', 4),
  ('noor', 'Noor', 'Luxury cinematic: midnight and champagne, full-bleed imagery, title-card reveals.', 599900, 'draft', 5)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on (t.key, c.slug) in (
  ('midnight', 'royal'), ('midnight', 'luxury'), ('midnight', 'wedding'),
  ('andaaz', 'traditional'), ('andaaz', 'wedding'),
  ('bellissimo', 'luxury'), ('bellissimo', 'floral'), ('bellissimo', 'wedding'),
  ('filmy', 'cinematic'), ('filmy', 'wedding'),
  ('safedrann', 'traditional'), ('safedrann', 'gujarati'), ('safedrann', 'hindu'), ('safedrann', 'wedding'),
  ('sheeshmahal', 'royal'), ('sheeshmahal', 'cinematic'), ('sheeshmahal', 'wedding'),
  ('velvetbox', 'luxury'), ('velvetbox', 'cinematic'), ('velvetbox', 'wedding'),
  ('ayodhya', 'royal'), ('ayodhya', 'traditional'), ('ayodhya', 'hindu'), ('ayodhya', 'wedding'),
  ('jannatbagh', 'royal'), ('jannatbagh', 'floral'), ('jannatbagh', 'luxury'), ('jannatbagh', 'wedding'),
  ('haveli', 'royal'), ('haveli', 'luxury'), ('haveli', 'marwari'), ('haveli', 'wedding'),
  ('times', 'cinematic'), ('times', 'wedding'),
  ('garba', 'traditional'), ('garba', 'gujarati'), ('garba', 'hindu'), ('garba', 'wedding'),
  ('palace', 'royal'), ('palace', 'luxury'), ('palace', 'wedding'),
  ('kesar', 'traditional'), ('kesar', 'floral'), ('kesar', 'hindu'), ('kesar', 'wedding'),
  ('vrindavan', 'traditional'), ('vrindavan', 'gujarati'), ('vrindavan', 'hindu'), ('vrindavan', 'wedding'),
  ('dakshin', 'traditional'), ('dakshin', 'floral'), ('dakshin', 'hindu'), ('dakshin', 'wedding'),
  ('cathedral', 'minimal'), ('cathedral', 'luxury'), ('cathedral', 'cinematic'), ('cathedral', 'wedding'),
  ('ivory', 'royal'), ('ivory', 'luxury'), ('ivory', 'wedding'),
  ('sage', 'minimal'), ('sage', 'luxury'), ('sage', 'wedding'),
  ('mono', 'minimal'), ('mono', 'luxury'), ('mono', 'wedding'),
  ('terra', 'minimal'), ('terra', 'luxury'), ('terra', 'wedding'),
  ('minimal', 'minimal'), ('minimal', 'luxury'), ('minimal', 'wedding'),
  ('lavender', 'floral'), ('lavender', 'luxury'), ('lavender', 'wedding'),
  ('glasshouse', 'floral'), ('glasshouse', 'luxury'), ('glasshouse', 'wedding'),
  ('peony', 'floral'), ('peony', 'luxury'), ('peony', 'wedding'),
  ('orchid', 'floral'), ('orchid', 'wedding'), ('orchid', 'engagement'),
  ('rose', 'floral'), ('rose', 'wedding'), ('rose', 'engagement'),
  ('velvet', 'royal'), ('velvet', 'luxury'), ('velvet', 'wedding'),
  ('emerald', 'royal'), ('emerald', 'luxury'), ('emerald', 'hindu'), ('emerald', 'wedding'),
  ('patola', 'traditional'), ('patola', 'gujarati'), ('patola', 'hindu'), ('patola', 'wedding'),
  ('toran', 'traditional'), ('toran', 'gujarati'), ('toran', 'hindu'), ('toran', 'wedding'),
  ('mahal', 'royal'), ('mahal', 'luxury'), ('mahal', 'marwari'), ('mahal', 'wedding'),
  ('rajwada', 'royal'), ('rajwada', 'marwari'), ('rajwada', 'wedding'),
  ('kesariya', 'traditional'), ('kesariya', 'gujarati'), ('kesariya', 'jain'), ('kesariya', 'wedding'),
  ('gulbahar', 'floral'), ('gulbahar', 'wedding'), ('gulbahar', 'engagement'),
  ('shwet', 'minimal'), ('shwet', 'wedding'), ('shwet', 'engagement'),
  ('noor', 'luxury'), ('noor', 'cinematic'), ('noor', 'wedding')
)
on conflict do nothing;
