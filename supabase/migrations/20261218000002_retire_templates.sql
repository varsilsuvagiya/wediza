-- Retire the Kesariya, Gulbahar, Shwet, Noor and Mahal templates.
-- Rows stay (projects and past previews reference them); they are archived so no admin picks them
-- for new projects. The app renders any project that still points at one with the Rajwada design.
update public.templates set status = 'archived' where key in ('kesariya', 'gulbahar', 'shwet', 'noor', 'mahal') and status <> 'archived';
update public.templates set status = 'archived' where key in ('terra', 'sage', 'mono', 'minimal', 'glasshouse', 'lavender') and status <> 'archived';
