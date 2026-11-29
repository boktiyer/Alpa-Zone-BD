-- =====================================================================
-- Alpa Zone BD — new sections (sub-categories)
--   Men's Clothing   → Watch (ঘড়ি), Panjabi (পাঞ্জাবি)
--   Women's Clothing → Saree (শাড়ি), Bag (ব্যাগ)
-- Run in Supabase → SQL Editor. Safe to re-run.
-- Until a section has a product, the site shows it as "Coming soon"
-- (শীঘ্রই আসছে); the badge disappears by itself once a product is added.
-- Rename, reorder or hide them later from Admin → Categories.
-- =====================================================================

insert into public.categories (parent_id, name_en, name_bn, slug, sort_order, is_active)
select p.id, s.name_en, s.name_bn, s.slug, s.sort_order, true
from (values
  ('mens-clothing',   'Panjabi', 'পাঞ্জাবি', 'mens-panjabi',  1),
  ('mens-clothing',   'Watch',   'ঘড়ি',      'mens-watch',    2),
  ('womens-clothing', 'Saree',   'শাড়ি',     'womens-saree',  1),
  ('womens-clothing', 'Bag',     'ব্যাগ',     'womens-bag',    2)
) as s (parent_slug, name_en, name_bn, slug, sort_order)
join public.categories p on p.slug = s.parent_slug
-- Panjabi and Saree may already exist from the first setup: make sure they
-- sit under the right collection and are switched on.
on conflict (slug) do update
  set parent_id = excluded.parent_id,
      is_active = true;

-- Check: should list the four sections with their collection.
select c.name_bn, c.slug, p.name_bn as collection, c.is_active
from public.categories c
join public.categories p on p.id = c.parent_id
where c.slug in ('mens-panjabi', 'mens-watch', 'womens-saree', 'womens-bag')
order by p.slug, c.sort_order;
