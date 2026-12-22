-- A6 controlled constraint tests. Everything runs inside a transaction that is
-- rolled back, so no test rows are left behind. Run in the SQL Editor after schema.sql.
-- Each DO block catches the expected error and prints PASS (or raises FAIL).

BEGIN;

-- Test category with a fixed id far from real data, so the category id sequence is not used up
-- (seed.sql then still gives the real categories ids 1, 2, 3 ... in a fresh project).
INSERT INTO public.category (id, name, image)
VALUES (900001, 'Constraint Test', 'https://placehold.co/300x300/png?text=Test');

DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('Bad price', (SELECT id FROM public.category WHERE name = 'Constraint Test'), '1 unit', -5, 'https://x.test/a.png');
  RAISE EXCEPTION 'FAIL: negative price was accepted';
EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS: negative price rejected (check_violation)';
END $$;

DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('Orphan', 999999, '1 unit', 10, 'https://x.test/a.png');
  RAISE EXCEPTION 'FAIL: invalid category_id was accepted';
EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'PASS: invalid category reference rejected (foreign_key_violation)';
END $$;

DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES (NULL, (SELECT id FROM public.category WHERE name = 'Constraint Test'), '1 unit', 10, 'https://x.test/a.png');
  RAISE EXCEPTION 'FAIL: NULL name was accepted';
EXCEPTION WHEN not_null_violation THEN RAISE NOTICE 'PASS: NULL product name rejected (not_null_violation)';
END $$;

DO $$ BEGIN
  INSERT INTO public.category (id, name, image) VALUES (900002, 'Constraint Test', 'https://x.test/b.png');
  RAISE EXCEPTION 'FAIL: duplicate category name was accepted';
EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'PASS: duplicate category name rejected (unique_violation)';
END $$;

DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image, stock)
  VALUES ('Bad stock', (SELECT id FROM public.category WHERE name = 'Constraint Test'), '1 unit', 10, 'https://x.test/a.png', -1);
  RAISE EXCEPTION 'FAIL: negative stock was accepted';
EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS: negative stock rejected (check_violation)';
END $$;

-- A new product receives a generated id (identity column).
INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES ('Linked product', 900001, '1 unit', 10, 'https://x.test/a.png')
RETURNING id, name, category_id, created_at;

-- A referenced category cannot be deleted.

DO $$ BEGIN
  DELETE FROM public.category WHERE name = 'Constraint Test';
  RAISE EXCEPTION 'FAIL: referenced category was deleted';
EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'PASS: deleting a category with products rejected (foreign_key_violation)';
END $$;

-- RLS status: both should be true.
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

ROLLBACK;
