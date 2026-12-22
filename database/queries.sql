-- CampusStore SQL exercises (A7). Read-only except the one targeted UPDATE at the end.

-- 1. All categories and all products
SELECT id, name, image FROM public.category ORDER BY id;
SELECT id, name, category_id, quantity, price FROM public.products ORDER BY id;

-- 2. Products in one selected category (resolved by name, not by a guessed id)
SELECT p.id, p.name, p.quantity, p.price
FROM public.products AS p
WHERE p.category_id = (SELECT id FROM public.category WHERE name = 'Snacks')
ORDER BY p.id;

-- 3. Case-insensitive partial name search
SELECT id, name, price FROM public.products WHERE name ILIKE '%NOTE%' ORDER BY id;

-- 4a. Products priced below ₹100
SELECT id, name, price FROM public.products WHERE price < 100 ORDER BY price ASC, id;

-- 4b. All products sorted by ascending price
SELECT id, name, price FROM public.products ORDER BY price ASC, id;

-- 5. Products joined to their category names
SELECT p.id, p.name AS product, c.name AS category, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.id, p.id;

-- 6. Product count per category, including categories with no products (LEFT JOIN)
SELECT c.id, c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 7. Targeted update of ONE product's image, then verify.
--    The WHERE clause matches by name AND category, so only that single row changes.
SELECT id, name, image FROM public.products
WHERE name = 'Steel Water Bottle'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles');

UPDATE public.products
SET image = 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Steel+Bottle+750ml'
WHERE name = 'Steel Water Bottle'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles')
RETURNING id, name, image;

-- Verify: only that row has the new image
SELECT id, name, image FROM public.products WHERE image LIKE '%Steel+Bottle+750ml%';
