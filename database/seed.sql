-- CampusStore seed data (A7). Run after schema.sql.
-- Safe to re-run: a category or product is only inserted if it does not exist yet, so running it twice does not duplicate rows.
-- Images are temporary placehold.co PNG placeholders (HTTPS) until real photos exist.

-- 1) Categories. If you already added 'Stationery' by hand in Table Editor, it is skipped here.
-- NOT EXISTS (instead of ON CONFLICT) skips existing names *before* inserting, so no identity
-- values are used up. ORDER BY keeps the listed order, so a fresh project gets ids 1-6 as listed.
INSERT INTO public.category (name, image)
SELECT v.name, v.image
FROM (VALUES
 (1, 'Stationery', 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Stationery'),
 (2, 'Snacks', 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Snacks'),
 (3, 'Study Gear', 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Study+Gear'),
 (4, 'Bottles', 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Bottles'),
 (5, 'Room Essentials', 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Room'),
 (6, 'Lab Supplies', 'https://placehold.co/300x300/475569/FFFFFF/png?text=Lab')
) AS v(position, name, image)
WHERE NOT EXISTS (SELECT 1 FROM public.category AS c WHERE c.name = v.name)
ORDER BY v.position;

-- 2) Products. category_id is looked up from the category name, never assumed to be 1, 2, 3 ...
INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT v.name, c.id, v.quantity, v.price, v.image
FROM (VALUES
 (1, 'Stationery', 'Spiral Notebook', 'A5, 200 pages', 50, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Spiral+Notebook'),
 (2, 'Stationery', 'Blue Gel Pen', '1 pen', 30, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Blue+Gel+Pen'),
 (3, 'Stationery', 'Highlighter Set', '4 colours', 90, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Highlighter+Set'),
 (4, 'Snacks', 'Masala Peanuts', '150 g', 25, 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Masala+Peanuts'),
 (5, 'Snacks', 'Oat Cookies', '200 g', 80, 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Oat+Cookies'),
 (6, 'Snacks', 'Instant Noodles Cup', '70 g', 45, 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Instant+Noodles+Cup'),
 (7, 'Snacks', 'Protein Energy Bar', '40 g', 40, 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Protein+Energy+Bar'),
 (8, 'Study Gear', 'Spiral Notebook', 'A4, 300 pages', 95, 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Spiral+Notebook'),
 (9, 'Study Gear', 'Scientific Calculator', '1 unit', 650, 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Scientific+Calculator'),
 (10, 'Study Gear', 'Sticky Notes Cube', '400 sheets', 120, 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Sticky+Notes+Cube'),
 (11, 'Bottles', 'Steel Water Bottle', '750 ml', 349, 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Steel+Water+Bottle'),
 (12, 'Bottles', 'Insulated Flask', '500 ml', 599, 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Insulated+Flask'),
 (13, 'Room Essentials', 'Laundry Bag', '1 bag', 199, 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Laundry+Bag'),
 (14, 'Room Essentials', 'Extension Board', '4 sockets', 399, 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Extension+Board'),
 (15, 'Room Essentials', 'Clothes Hangers', 'Pack of 6', 120, 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Clothes+Hangers')
) AS v(position, category_name, name, quantity, price, image)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p WHERE p.name = v.name AND p.category_id = c.id
)
ORDER BY v.position;

-- 3) Check: expect 6 categories and 15 products
--    (Stationery 3, Snacks 4, Study Gear 3, Bottles 2, Room Essentials 3, Lab Supplies 0).
SELECT id, name FROM public.category ORDER BY id;
SELECT COUNT(*) AS total_products FROM public.products;
