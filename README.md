# CampusStore (React Native course assignments)

CampusStore is a campus-essentials app for students: stationery, snacks, study gear, bottles and hostel-room essentials. It is built as **one Expo app** across 20 milestones (A1 to A20). Each milestone is a commit on `main` with an annotated tag `assignment-N`.

**Student:** Anisha Singhal ([@anisha-singhal](https://github.com/anisha-singhal))

## Stack

Expo SDK 58, React Native 0.88, TypeScript, Expo Router (file-based routes in `src/app/`), `StyleSheet` only (no UI libraries).

## Run it

```bash
npm install
npx expo start          # press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
npx tsc --noEmit        # type check
```

## Supabase setup (needed from A9 onwards)

1. Create your own Supabase project (a development project, not production).
2. SQL Editor, in this order, each file once:
   1. [`database/schema.sql`](database/schema.sql): tables, constraints, RLS on
   2. [`database/seed.sql`](database/seed.sql): 6 categories, 15 products (safe to re-run)
   3. [`database/permissions.sql`](database/permissions.sql): read-only grants + SELECT policies
   4. Optional checks: [`database/constraint-tests.sql`](database/constraint-tests.sql) (rolled back), [`database/verify-permissions.sql`](database/verify-permissions.sql), [`database/queries.sql`](database/queries.sql)
3. `cp .env.example .env` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. Use the **publishable** key from Project Settings → API Keys. Never use the secret/service-role key or the DB password.
4. `npx expo start -c`. The `-c` clears the cache so the new env values are picked up.

Without `.env` the app still opens and shows "Supabase is not configured…".

## Milestones

| Tag | Milestone | Status |
|-----|-----------|--------|
| `assignment-1` | Static CampusStore home shell | Done |
| `assignment-2` | Controlled search + reusable category grid | Done |
| `assignment-3` | Stack + Tabs + dynamic category route | Done |
| `assignment-4` | Typed products + filtering + reusable ProductCard | Done |
| `assignment-5` | FlatList catalogue + empty / not-found states | Done |
| `assignment-6` | Supabase relational schema | Code done; hosted-project run pending |
| `assignment-7` | Seed campus catalogue + SQL exercises | Code done; hosted-project run pending |
| `assignment-8` | Read-only Data API + Postman checks | Code done; hosted-project run pending |
| `assignment-9` | Expo SDK + live Home categories | Done (tested on local Supabase); hosted-project run pending |
| `assignment-10` | Live category products + robust grid | Done (tested on local Supabase); hosted-project run pending |
| `assignment-11` | Shared cart foundation (Context) | Done |
| `assignment-12` | ADD becomes a quantity selector | Done |
| `assignment-13` | Floating cart summary | Done |
| `assignment-14` | Interactive cart screen | Done |
| `assignment-15` | Hardened shopping flow | Done |
| `assignment-16` | Signup / sign-in form | Done (keyboard behaviour still to check on a phone) |
| `assignment-17` | Form connected to Supabase Auth | Done (tested on local Supabase); hosted-project run pending |
| `assignment-18` | Protected profile screen | Done (tested on local Supabase); hosted-project run pending |
| `assignment-19` | Session persistence + logout | Done on web (local Supabase); native restart test pending |
| `assignment-20` | Integrated milestone, QA, docs | Done on web (local Supabase); hosted project, phone run and demo video pending |

---

## A1: Static home shell

**What I built:** `src/app/index.tsx` is the Home screen. It uses only Class 1 primitives: `SafeAreaView`, `View`, `Text`, `TextInput`, `ScrollView` and `StyleSheet.create`.

- Header: app name, tagline "Ready for your next class", campus location. The top row uses `flexDirection: 'row'` with `justifyContent: 'space-between'` (brand on the left, badge on the right).
- Search: a `TextInput` with a placeholder. It is uncontrolled for now (state comes in A2).
- `ScrollView` with the "Shop by Category" title and intro text. No cards yet.
- Every piece of text is inside `<Text>`; no raw strings inside `<View>`.

Template change: on web, the Expo template's tab bar floated over the top of the screen, so `src/components/app-tabs.web.tsx` now puts it at the bottom and shows "CampusStore". `app.json` uses `"web.output": "single"` because the app is mobile-first and web is only used for quick checks.

**How to test**

| Case | Steps | Result |
|------|-------|--------|
| Home opens | `npx expo start`, open the app | Header, search and category section visible |
| Small phone | Web at 320×568 | Text wraps and stays readable ([screenshot](docs/evidence/a01/home-small-phone.png)) |
| Type check | `npx tsc --noEmit` | Passes |

Evidence: [home.png](docs/evidence/a01/home.png), [home-small-phone.png](docs/evidence/a01/home-small-phone.png) (Expo web, headless Chrome, 390×844 and 320×568).

---

## A2: Controlled search and data-driven categories

**What I built**

- `searchQuery` state with `useState`. The `TextInput` is *controlled*: `value={searchQuery}` and `onChangeText={setSearchQuery}`, so React state is the single source of truth for the text.
- The clear button (✕) only renders when `searchQuery.length > 0`. "Searching for: …" only renders when `searchQuery.trim()` is not empty. No filtering yet.
- `src/data/categories.ts` exports the `Category` type (`{ id: string; name: string; image: string }`) and six campus categories. Lab Supplies is intentionally empty (used later to test the empty state).
- `src/components/CategoryCard.tsx` takes `category: Category` and `onPress: (category: Category) => void`. It is a `Pressable` with an accessible label, an `Image` and the name.
- Home renders the grid with `categories.map(...)`, using `key={category.id}` (a stable ID, not the array index). The grid is three columns: `flexDirection: 'row'` + `flexWrap: 'wrap'` and each cell is `33.333%` wide.
- Tapping a card shows an alert with that category's name. `src/utils/alert.ts` calls `Alert.alert` on phones; on web it uses `window.alert`, because React Native Web's `Alert.alert` does nothing.

Images are temporary placehold.co PNGs (no real product photos yet).

**How to test**

| Case | Steps | Observed |
|------|-------|----------|
| Controlled input | Type `  gel pen ` | "Searching for: gel pen" appears, ✕ appears |
| Clear | Tap ✕ | Input empties, preview and ✕ disappear |
| Spaces only | Type three spaces | No preview (trim) |
| Data-driven grid | Open Home | 6 cards from the array, image + name |
| Alert per card | Tap Stationery, Bottles, Lab Supplies | Each alert names the tapped category |
| A1 intact | Open Home | Header, location, intro text unchanged |

Evidence: [home-grid.png](docs/evidence/a02/home-grid.png), [search-preview.png](docs/evidence/a02/search-preview.png), [test-log.txt](docs/evidence/a02/test-log.txt) (automated run on Expo web; on web the alert is the browser dialog, which the log records).

---

## A3: Category navigation

**What I built**

```text
src/app/
  _layout.tsx          root Stack (the (tabs) group has no extra header)
  (tabs)/
    _layout.tsx        template tab navigator (AppTabs: NativeTabs on phones)
    index.tsx          Home  -> /
    explore.tsx        Explore -> /explore
  category/
    [id].tsx           one dynamic screen for every category -> /category/1, /category/2, ...
```

- `(tabs)` is a route group: the brackets keep it out of the URL. `[id]` is a variable URL segment.
- Home: `router.push({ pathname: '/category/[id]', params: { id: category.id } })` runs inside the card's press callback, replacing the A2 alert.
- Category screen: `useLocalSearchParams<{ id: string }>()` reads the ID, and `categories.find(item => item.id === id)` looks it up. The header title is `category?.name ?? 'Category'`. Optional chaining handles `undefined` and `??` supplies the fallback.
- Unknown IDs (e.g. `/category/999`) show "Category not found" instead of crashing.
- The category screen sits in the root Stack, so it has a Back arrow and no tab bar. Home and Explore stay in the tabs.

**How to test**

| Case | Steps | Observed |
|------|-------|----------|
| Every category routes | Tap each of the 6 cards | URL `/category/1` … `/category/6`, header and "Category ID: n" match; Back returns to Home each time |
| Invalid ID | Open `/category/999` | Header "Category", body "Category not found / No category exists with ID: 999" |
| Tabs preserved | Tap Explore, then Home | Both tabs work; search preview still works |

Evidence: [category-stationery.png](docs/evidence/a03/category-stationery.png), [category-not-found.png](docs/evidence/a03/category-not-found.png), [explore-tab.png](docs/evidence/a03/explore-tab.png), [test-log.txt](docs/evidence/a03/test-log.txt).

---

## A4: Product data and reusable cards

**What I built**

- `src/data/products.ts` exports the `Product` type `{ id, categoryId, name, price, quantity, image }` and 15 campus products. `price` is a `number` (the ₹ sign is added only in the UI). `quantity` is the pack size text, e.g. "750 ml".
- `product.categoryId` points to `category.id`. That is the one-to-many link: one category has many products. Counts: Stationery 3, Snacks 4, Study Gear 3, Bottles 2, Room Essentials 3, Lab Supplies 0.
- Two products are both called "Spiral Notebook" (A5 in Stationery, A4 in Study Gear). They have different IDs, which matters for the cart later.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`. It shows the image, name (max 2 lines), pack size, ₹ price and an ADD button.
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the cards with `ScrollView` + `map` (`key={product.id}`).
- ADD shows a product-specific "coming soon" alert. There is no cart state.

**How to test**

| Case | Steps | Observed |
|------|-------|----------|
| Only relevant items | Open each of the 6 categories | The ADD buttons on each screen are exactly that category's products (checked against `products.ts`) |
| No wrong category | Same run | No product appears under another category |
| ADD alert | Tap ADD on Oat Cookies, then Masala Peanuts | "Cart for Oat Cookies is coming soon!", then "…Masala Peanuts…" |
| Unknown category | `/category/999` | "Category not found" still shown |

Evidence: [category-snacks.png](docs/evidence/a04/category-snacks.png), [test-log.txt](docs/evidence/a04/test-log.txt).

---

## A5: Complete browsing experience (end of Set 1)

**What I built**

- The category screen now uses a two-column `FlatList`:
  - `data`: the filtered products
  - `renderItem={({ item }) => ...}`: receives `{ item }` and returns one card
  - `keyExtractor`: returns the product's stable `id`
  - `numColumns={2}` with `columnWrapperStyle` for the gap between the two columns
  - `ListHeaderComponent`: the category title and product count
  - `ListEmptyComponent`: "Nothing here yet" for a real category with zero products (Lab Supplies)
- Odd product counts: each cell is `flex: 1`, so a lone last card would stretch to full width. When the count is odd I add one `null` cell to the end of the list. It renders as an empty half-width cell and is not included in the count. It is UI only, not a product.
- An unknown ID returns a separate "Category not found" view (🧭 icon, the bad ID and a Go to Home button that calls `router.replace('/')`). It is different from the empty-category view.
- ADD still only shows the product-specific alert.

**Navigation flow**

```text
(tabs) Home  --tap category card-->  category/[id]  --Back-->  Home
   |                                   |-- valid, has products -> 2-column FlatList
   |                                   |-- valid, 0 products   -> ListEmptyComponent
   |                                   `-- unknown id          -> Category not found -> Go to Home
(tabs) Explore
```

**Folder tree (end of Set 1)**

```text
src/
  app/
    _layout.tsx            root Stack
    (tabs)/_layout.tsx     tabs
    (tabs)/index.tsx       Home
    (tabs)/explore.tsx     Explore (template screen)
    category/[id].tsx      dynamic category screen
  components/
    CategoryCard.tsx
    ProductCard.tsx
  data/
    categories.ts          Category type + 6 categories
    products.ts            Product type + 15 products
  utils/
    alert.ts               Alert.alert on phones, window.alert on web
```

**TypeScript models**

```ts
type Category = { id: string; name: string; image: string };
type Product  = { id: string; categoryId: string; name: string; price: number; quantity: string; image: string };
```

**Test scenarios**

| Case | Steps | Observed |
|------|-------|----------|
| Routing for every category | Type "calculator" in search, open each of the 6 categories, press Back each time | Each screen lists exactly its products; the search preview is still there after every Back |
| Two per row, odd count | Stationery, Study Gear, Room Essentials (3 each) | The ADD buttons' right edges measure `[178, 363, 178]` px: the third card is the same width as the first |
| Valid empty vs invalid | `/category/6` vs `/category/999` | "Nothing here yet" vs "Category not found" (different screens) |
| Go to Home | Press it on the not-found view | Lands on `/` |
| ADD | Protein Energy Bar | "Cart for Protein Energy Bar is coming soon!" |
| Tabs | Explore, then Home | Both work |
| Small phone | 320×568 | Cards stay readable |

Evidence: [category-odd-count.png](docs/evidence/a05/category-odd-count.png), [category-empty.png](docs/evidence/a05/category-empty.png), [category-not-found.png](docs/evidence/a05/category-not-found.png), [category-small-phone.png](docs/evidence/a05/category-small-phone.png), [home.png](docs/evidence/a05/home.png), [test-log.txt](docs/evidence/a05/test-log.txt).

Housekeeping: removed `AGENTS.md` from the Expo template and ignored editor tool config files in `.gitignore`.

---

## A6: CampusStore database schema

**What I built**

- [`database/schema.sql`](database/schema.sql) creates two tables:
  - `public.category`: `id` (bigint identity primary key), `name` (unique, not null), `image` (not null), `created_at` (default `now()`).
  - `public.products`: `id` (identity PK), `name`, `category_id` (not null FK → `category.id`), `quantity` (pack size text), `price numeric(10,2)` with `CHECK (price >= 0)`, `image`, optional `stock` (default 0, `>= 0`), `is_available` (default true), `created_at`.
- Relationship: **one category has many products, and each product belongs to exactly one category** (`products.category_id → category.id`). The FK uses `ON DELETE RESTRICT`, so a category that still has products cannot be deleted. Orphaned products are impossible.
- `price` is `numeric` because it is a money amount we do maths with. `quantity` is text like "750 ml", and it is not the same thing as `stock`.
- RLS is enabled on both tables, with no policies yet. Client roles therefore see nothing, and there are no write policies at all. Read-only policies come in A8.
- [`database/constraint-tests.sql`](database/constraint-tests.sql) is a controlled test inside `BEGIN … ROLLBACK`. It leaves no rows behind and does not use up category IDs.
- The app is unchanged: it still uses the local arrays from A5.

```text
category (1) ────< products (many)
  id PK               id PK
  name UNIQUE         category_id FK -> category.id  (ON DELETE RESTRICT)
  image               name, quantity, price >= 0, image, stock >= 0, is_available
```

**Verification so far:** I ran `schema.sql` and `constraint-tests.sql` on a local Supabase stack (`supabase start` in Docker), not on my hosted project. Output: [constraint-tests-output.txt](docs/evidence/a06/constraint-tests-output.txt).

| Case | Observed on local stack |
|------|-------------------------|
| Generated ID | New product row got an identity `id` |
| Negative price | Rejected (`check_violation`) |
| Invalid `category_id` | Rejected (`foreign_key_violation`) |
| NULL required field | Rejected (`not_null_violation`) |
| Duplicate category name | Rejected (`unique_violation`) |
| Negative stock | Rejected (`check_violation`) |
| Delete category that has products | Rejected (`foreign_key_violation`) |
| RLS enabled | `rowsecurity = t` on both tables |

**Still to do on my own Supabase project (needed for submission):**

1. Create a new Supabase project (free tier) at supabase.com → New project. Keep the database password private and never put it in this repo.
2. Look around Table Editor, SQL Editor and Project Settings → Data API.
3. SQL Editor → paste `database/schema.sql` → Run (once only).
4. SQL Editor → paste `database/constraint-tests.sql` → Run. Check the six `PASS` notices and `rowsecurity = true`.
5. Screenshot the two tables in Table Editor (RLS badge visible) and the PASS output into `docs/evidence/a06/`.

---

## A7: Seed and query the campus catalogue

**What I built**

- [`database/seed.sql`](database/seed.sql) adds 6 categories and 15 products, the same campus catalogue as the app's arrays.
  - Counts: Stationery 3, Snacks 4, Study Gear 3, Bottles 2, Room Essentials 3, Lab Supplies 0. Three categories have an odd count (3), for testing the grid later.
  - Each product's `category_id` is looked up by joining on the category **name**. IDs are never hard-coded.
  - The seed is re-runnable without duplicates: every insert is `INSERT … SELECT … WHERE NOT EXISTS`.
  - I used `NOT EXISTS` instead of `ON CONFLICT DO NOTHING` because I tried `ON CONFLICT` first and found that a skipped conflicting row still uses up an identity value: Snacks became id 3 instead of 2. `NOT EXISTS` filters rows out before any ID is taken. `ORDER BY position` keeps the listed order, so a fresh project gets ids 1–6.
  - Images are HTTPS placehold.co PNGs, marked as temporary placeholders.
- [`database/queries.sql`](database/queries.sql) answers the exercises:
  - all categories and all products
  - products in one category, resolved by name
  - case-insensitive `ILIKE` search
  - products under ₹100, and all products sorted by price
  - a `JOIN` to category names
  - `LEFT JOIN … GROUP BY` counts, which keeps Lab Supplies with 0
  - one targeted `UPDATE … WHERE name = … AND category_id = … RETURNING` followed by a verify `SELECT`

**Verification so far (local Supabase stack in Docker, not my hosted project):** [seed-output.txt](docs/evidence/a07/seed-output.txt), [query-results.txt](docs/evidence/a07/query-results.txt)

| Case | Observed on local stack |
|------|-------------------------|
| Manual insert + batch, no duplicates | Inserted "Stationery" by hand first, then ran `seed.sql` twice: still 6 categories / 15 products, ids 1–6 |
| Every product has a valid category | `JOIN` returns all 15 products |
| Odd-count category | Stationery, Study Gear, Room Essentials = 3 |
| `ILIKE '%NOTE%'` | Spiral Notebook ×2, Sticky Notes Cube |
| Price < 100, ascending | 8 rows, ₹25 → ₹95 |
| Count per category | 3, 4, 3, 2, 3, **0** (Lab Supplies kept by LEFT JOIN) |
| Targeted update | `UPDATE 1`; only Steel Water Bottle has the new image |

**Still to do on my own Supabase project:**

1. Table Editor → `category` → Insert row: name `Stationery`, image `https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Stationery` (leave `id` and `created_at` empty). Screenshot it. This is the "manual insertion".
2. SQL Editor → run `database/seed.sql`. The output should show 6 categories with ids 1–6 and 15 products. If your ids differ, write them down; A9 depends on them.
3. SQL Editor → run `database/queries.sql` one block at a time. Screenshot the results (no keys on screen) into `docs/evidence/a07/`.

---

## A8: Secure, read-only Data API

**Keys.** The app may only contain the **project URL** and the **publishable key** (`sb_publishable_…`, or the legacy anon key). These are public by design. They identify the project but do not grant special access: every request with them runs as the `anon` role and is still limited by grants and RLS. The **database password** and the **secret / service-role key** bypass those limits. Anything inside a mobile app can be extracted, so these two must never go in the app, this repo, Postman exports or screenshots.

**Three separate layers** (see [`database/permissions.sql`](database/permissions.sql)):

1. **Table exposure** (Data API settings): can the REST API reach `public.category` / `public.products` at all?
2. **Operation privileges** (`GRANT`/`REVOKE`): may this role try a SELECT, INSERT, UPDATE or DELETE? Here `anon` and `authenticated` get `SELECT` only. Everything else is revoked; Supabase grants it all by default.
3. **Row policies** (RLS): of the rows an allowed SELECT touches, which are visible? Categories: all of them. Products: only rows with `is_available = true`. There are no write policies.

[`database/verify-permissions.sql`](database/verify-permissions.sql) inspects RLS, policies and `has_table_privilege` for both roles. [`postman/CampusStore.postman_collection.json`](postman/CampusStore.postman_collection.json) holds the API requests. Its `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` variables are empty; fill them in a Postman *environment*, never in the exported file.

**Verification so far (local Supabase stack in Docker, not my hosted project).** I sent the collection's requests with `curl` and redacted the key: [api-test-output.txt](docs/evidence/a08/api-test-output.txt), [verify-permissions-output.txt](docs/evidence/a08/verify-permissions-output.txt).

| Case | Observed on local stack |
|------|-------------------------|
| GET all categories / products | 200, 6 and 15 rows |
| GET `category_id=eq.2` | 200, only the 4 Snacks |
| GET `price=lt.100&order=price.asc` | 200, 8 rows, ₹25 → ₹95 |
| No-op PATCH of a price as guest | **401** `permission denied for table products` |
| Guest POST / DELETE | **401** permission denied |
| Product 1 afterwards | Unchanged (₹50) |
| `is_available = false` on Oat Cookies | Disappears from public GET; back after restoring |
| Privileges | `anon` and `authenticated`: read = t, insert/update/delete = f on both tables |
| Policies | One SELECT policy per table; re-running `permissions.sql` does not duplicate them |

**Still to do on my own Supabase project:**

1. Project Settings → Data API: make sure the `public` schema is exposed and `category`/`products` are reachable.
2. SQL Editor → run `database/permissions.sql`, then `database/verify-permissions.sql`. Screenshot the results.
3. Postman → Import `postman/CampusStore.postman_collection.json` → create an environment with `SUPABASE_URL` (`https://<ref>.supabase.co`) and `SUPABASE_PUBLISHABLE_KEY` → run the GETs. Set `CATEGORY_ID` to a real id.
4. Run the PATCH request and expect 401/403. Then GET again to show the price is unchanged.
5. Table Editor → set one product's `is_available` to false → GET shows it gone → set it back to true.
6. Save redacted screenshots (cover the `apikey` value) in `docs/evidence/a08/`.

---

## A9: Connect Expo and load live categories

**What I built**

- Installed `@supabase/supabase-js` and `react-native-url-polyfill` with `npx expo install`. The polyfill adds the `URL` API that supabase-js needs on React Native.
- [`utils/supabase.ts`](utils/supabase.ts) creates the client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. If either is missing it exports `null`, so the app shows a readable error instead of crashing.
  - `EXPO_PUBLIC_` variables are inlined into the app bundle. That is fine for the URL and publishable key, which are public, and is exactly why a secret key must never use this prefix.
- [`.env.example`](.env.example) has empty placeholders. `.env` and `.env.*` are git-ignored; only `.env.example` is committed.
- `Category` moved to `src/types/category.ts`.
- Home fetches with `useEffect(..., [])`, i.e. once per mount: `supabase.from('category').select('id,name,image').order('id')`.
  - The numeric database `id` is converted with `String(row.id)` so it works as a route param.
  - An `active` flag, set to `false` in the effect cleanup, stops a late response from updating an unmounted screen.
- Home shows distinct states: **loading**, **request error**, **missing configuration** and **empty catalogue**. The grid is built only from fetched data; there is no fallback to the local array.
- **Intermediate limitation (A9 only):** the category screen still uses the local `src/data/categories.ts` / `products.ts`. Their ids (1–6) match a fresh project seeded with `database/seed.sql`. If your database ids differ, the category screen will not match until A10, which removes the local data.

**Test results (Expo web + headless Chrome against a local Supabase stack in Docker):** [test-log.txt](docs/evidence/a09/test-log.txt), [missing-config-log.txt](docs/evidence/a09/missing-config-log.txt)

| Case | How | Observed |
|------|-----|----------|
| Live categories | Open Home | 6 cards from the database |
| DB edit without a source change | `UPDATE category SET name='Water Bottles' …`, reload Home | Card shows "Water Bottles" ([screenshot](docs/evidence/a09/home-after-db-edit.png)); reverted afterwards |
| Request failure | Browser blocks `/rest/v1/*` | "Could not load categories: TypeError: Failed to fetch", 0 cards ([screenshot](docs/evidence/a09/home-request-error.png)) |
| Empty catalogue | Category SELECT policy temporarily `USING (false)` | "No categories yet." ([screenshot](docs/evidence/a09/home-empty.png)); policy restored |
| Missing config | Dev server started with no env file | "Supabase is not configured…", search preview still works ([screenshot](docs/evidence/a09/home-missing-config.png)) |
| Regression | Search, clear, open Bottles, Back, tab switch | All work; Bottles shows its products |
| Secrets | `git status` / grep | No `.env`; no keys in the repo |

**Still to do with my own project:** `cp .env.example .env`, then fill in the project URL and **publishable** key (Project Settings → API Keys). Run `npx expo start -c`, open Home on a phone, and record the 30–60 s demo. Edit a category name in Table Editor and reopen Home.

---

## A10: Live product catalogue (end of Set 2)

**What I built**

- `Product` moved to `src/types/product.ts` with `category_id` (renamed from `categoryId` to match the database column). `src/data/` is deleted, so nothing in the app reads local catalogue arrays any more.
- `src/app/category/[id].tsx` loads its own data with `useEffect(..., [id])`. It runs again whenever the route id changes:
  - `Promise.all` runs two independent queries in parallel:
    - `category … .eq('id', id).maybeSingle()`: one row or `null`, never an array
    - `products … .eq('category_id', id)`: filtered **on the server**, not with a local `filter`
  - Before each load it resets `category`, `products` and `error`, so the previous category never flashes. An `active` flag ignores responses that arrive after cleanup.
  - IDs are converted with `String(...)` and price with `Number(...)` (numeric columns can arrive as strings).
  - Non-numeric ids (e.g. `/category/abc`) go straight to "not found" without a request, because a `bigint` column can never match them.
- Five distinct UI states: **loading** (spinner), **request error** ("Something went wrong" + message), **not found** (🧭 + Go to Home), **valid but empty** (📦 "Nothing here yet"), and the product grid.
- The grid is the same two-column `FlatList` as A5. For an odd count, a `null` layout cell keeps the last card half width. It is never a database row, and the header count uses the real product count.
- ADD is still only a product-specific alert: no cart, no writes.

**Architecture**

```text
Supabase (Postgres + RLS, read-only for anon/authenticated)
   ^  HTTPS Data API, publishable key (utils/supabase.ts)
   |
Home  (tabs)/index.tsx      -- select category --> grid of CategoryCard
   |  router.push('/category/[id]', { id })
   v
Category  category/[id].tsx -- Promise.all(category maybeSingle, products eq category_id) --> FlatList of ProductCard
```

Schema: `category (1) ──< products (many)` via `products.category_id → category.id` (see A6).

**Known limitations:** images are external placehold.co URLs. With no network or if that host is down, the image box stays as an empty grey square (`backgroundColor` on the `Image`), but name, price and ADD still render. A failed Supabase request shows the error state; nothing is cached offline.

**Test results (Expo web + headless Chrome against a local Supabase stack in Docker):** [test-log.txt](docs/evidence/a10/test-log.txt)

| Case | How | Observed |
|------|-----|----------|
| Each category shows only its DB products | Compared each screen to a `psql` query of the same DB | All 6 match exactly |
| New product appears without a source edit | `INSERT` "Mini Stapler" into Stationery, reopen | 4 products incl. Mini Stapler ([screenshot](docs/evidence/a10/category-after-insert.png)); deleted afterwards |
| Price edit appears | `UPDATE price = 55`, reopen | ₹55 shown; reverted |
| Loading | REST responses delayed 3 s | "Loading products..." ([screenshot](docs/evidence/a10/category-loading.png)) |
| Request failure ≠ empty ≠ not found | Block `/rest/v1/*` | "Something went wrong" ([screenshot](docs/evidence/a10/category-request-error.png)); no not-found / empty text |
| Valid empty | Lab Supplies | "Nothing here yet" ([screenshot](docs/evidence/a10/category-live-empty.png)) |
| Unknown numeric / non-numeric id | `/category/999`, `/category/abc` | "Category not found", no crash |
| Odd count | Stationery, Study Gear, Room Essentials | Left-column cards all the same width; header says 3 ([screenshot](docs/evidence/a10/category-live-odd.png)) |
| Switching + Back + ADD + tabs + search | Snacks → ADD → Back → Study Gear → Back → Explore → Home | Correct products each time (no stale Snacks), alert names the product, search preview kept |
| Type check / build | `npx tsc --noEmit`, `npx expo export --platform web` | Both pass |

**Still to do with my own project:** run the app against my hosted project on a phone (Expo Go). In Table Editor, insert a product and change a price, then reopen the category. Record the 30–60 s demo and add two screenshots to `docs/evidence/a10/`.

---

## A11: Shared cart foundation

**What I built**

- `src/types/cart.ts`: `CartItem = { product: Product; count: number }`. `count` is how many the shopper picked. `product.quantity` is the pack size ("750 ml"). They are different things.
- `src/context/CartContext.tsx`: a typed context, `CartProvider` and a `useCart()` hook. The hook throws a clear error if it is used outside the provider.
- `CartProvider` wraps the root `Stack` **once** in `src/app/_layout.tsx`. A provider inside a category screen would be destroyed, and the basket reset, on every navigation.
- `addToCart(product)` uses a functional update: `setCartItems(prev => addProduct(prev, product))`.
  - The logic is in [`src/context/cart-logic.ts`](src/context/cart-logic.ts) as pure functions. `find` checks whether the product is already there: if so, `map` returns a new array with that row's count + 1; if not, a new row is appended with `[...items, { product, count: 1 }]`. The old array is never mutated.
- Identity is the normalized `product.id` string, **not the name**. That is why the two "Spiral Notebook" products (ids 1 and 8) are separate rows.
- ADD now really adds to the cart (no more alert). Each card shows a temporary "In cart: n" and the category header shows a temporary "Cart rows: n". Both are for testing only; A12 replaces them.
- Catalogue loading is unchanged (still live from Supabase).

**Tests**

- Unit: `npm run test:cart` runs [`scripts/cart-logic.test.mjs`](scripts/cart-logic.test.mjs) with `node:assert`. It checks add twice → 1 row with count 2, that the old state is not mutated, same name with a different id → 2 rows, and unknown id → 0. Output: [cart-logic-test.txt](docs/evidence/a11/cart-logic-test.txt).
- App (Expo web + headless Chrome, catalogue from the local Supabase stack): [test-log.txt](docs/evidence/a11/test-log.txt)

| Acceptance case | Observed |
|-----------------|----------|
| ₹50 notebook added twice → one row, count 2 | Stationery counts `[2,0,0]`, Cart rows 1 ([screenshot](docs/evidence/a11/stationery-notebook-x2.png)) |
| Same display name, different id → two rows | Study Gear "Spiral Notebook" count 1, Cart rows 2 ([screenshot](docs/evidence/a11/studygear-other-notebook.png)) |
| Navigate across categories and back | Stationery still `[2,0,0]` |
| No context error, empty initial state | Initial rows 0 / counts 0; opened all 6 categories with no page errors |

---

## A12: ADD becomes a quantity selector

**What I built**

- `decrementQuantity(productId)` in the provider calls `decrementProduct`: `map` takes one off the matching row, then `filter(item => item.count > 0)` drops rows that reach 0. A row is never kept at zero. An unknown id matches nothing, so the array comes back with the same rows.
- `ProductCard` reads `getProductCount(product.id)` straight from context. It has no local count state, so every screen shows the same number.
  - When the count is 0 it shows **ADD**; otherwise it shows **− count +**.
  - The card now calls `addToCart` / `decrementQuantity` itself, so the `onAdd` prop is gone.
- Accessibility: labels "Add X", "Add one more X", "Remove one X" and "n X in cart"; `hitSlop` enlarges the small buttons. The stepper fits a 320 px-wide phone. The card itself is not pressable, so tapping the stepper never navigates.
- All updates are functional (`setCartItems(prev => …)`), so five fast taps are five separate updates and none are lost.
- The temporary A11 "In cart" / "Cart rows" text is removed.

**Tests:** `npm run test:cart` ([output](docs/evidence/a12/cart-logic-test.txt)) adds checks for: the full ADD → 2 → 1 → removed flow, an unknown-id decrement leaving the other rows unchanged, and five queued functional updates → 6. App run: [test-log.txt](docs/evidence/a12/test-log.txt)

| Acceptance case | Observed |
|-----------------|----------|
| ADD → 1 → + → 2 → − → 1 → − → ADD | Oat Cookies: `ADD, 1, 2, 1, ADD` |
| ADD then + five times quickly | Masala Peanuts = 6 ([screenshot](docs/evidence/a12/stepper-rapid-6.png)) |
| Decrement unknown id | Unit test: rows unchanged |
| Navigate away and back | Masala Peanuts still 6, Oat Cookies still ADD |
| Narrow card | 320 px wide: stepper fits ([screenshot](docs/evidence/a12/stepper-small-phone.png)) |

---

## A13: Floating cart summary

**What I built**

- `totalItems = cartItems.reduce((t, item) => t + item.count, 0)` and `totalAmount = cartItems.reduce((t, item) => t + item.product.price * item.count, 0)`. Both are recalculated from `cartItems` on every render inside the provider. There is no second `useState` for totals, so they can never disagree with the basket.
  - Two units of one product are **2 items but 1 row**.
- `src/components/FloatingCartBar.tsx` shows the item count, `₹{totalAmount.toFixed(2)}` and "View Cart ›". It returns `null` when the cart is empty and calls `router.push('/cart')` when tapped.
- The bar is mounted on Home and on the category screen. While it is visible, both lists add `FLOATING_CART_SPACE` bottom padding so the last product is never hidden under the bar. The bar sits inside the screen, above the bottom tabs.
- `src/app/cart.tsx` is a minimal placeholder route; A14 makes it the real cart.

**Tests:** unit test for the totals ([output](docs/evidence/a13/cart-logic-test.txt)). App runs: [test-log.txt](docs/evidence/a13/test-log.txt), [test-log-small-phone.txt](docs/evidence/a13/test-log-small-phone.txt)

| Acceptance case | Observed |
|-----------------|----------|
| 2 × ₹50 notebook + 1 × ₹30 pen | "3 items, ₹130.00" ([screenshot](docs/evidence/a13/bar-3-items-130.png)) |
| Decrease notebook once | "2 items, ₹80.00" |
| Same item added on two visits to its category | Bar updated after each add, on Home and on Stationery |
| Remove all units | Bar disappears |
| View Cart → Back | Opens `/cart`; Back keeps "2 items, ₹80.00" |
| Last item reachable (320×568) | After scrolling to the end, the last card's button bottom (457 px) is above the bar's top (496 px) ([screenshot](docs/evidence/a13/last-item-reachable-small-phone.png)) |

---

## A14: Interactive cart screen

**What I built**

- `src/app/cart.tsx` is a `FlatList` of cart rows with `keyExtractor={item => item.product.id}`, so there is exactly one row per product id.
- `src/components/CartRow.tsx` receives a `CartItem` plus `onIncrease` / `onDecrease` / `onRemove` callbacks. It shows the image, name, pack size, unit price, a − count + stepper, the line total (`price × count`) and a Remove button.
  - The row has no cart logic of its own. It calls the provider's `addToCart`, `decrementQuantity` and the new `removeFromCart(productId)` (`filter` drops that row only).
- **Clear cart** asks first. `confirmAlert` in `src/utils/alert.ts` uses `Alert.alert` with Cancel / Clear on phones and `window.confirm` on web. Only "Clear" calls `clearCart()`.
- The footer shows `totalItems` and `totalAmount` from the same provider as the product cards and the floating bar, so the three can never disagree.
- An empty cart shows 🛒 "Your cart is empty" and a **Start Shopping** button (goes back, or to Home if there is no history). There is no total and no checkout button.

**Tests:** unit ([output](docs/evidence/a14/cart-logic-test.txt)); app run [test-log.txt](docs/evidence/a14/test-log.txt)

| Acceptance case | Observed |
|-----------------|----------|
| ₹80 × 2 + ₹25 × 3 | 2 rows, line totals ₹160.00 and ₹75.00, footer "5 items, ₹235.00" ([screenshot](docs/evidence/a14/cart-235.png)) |
| +/− on the cart screen | 6 items ₹260.00 → back to 5 items ₹235.00 |
| Remove the ₹80 row | Only Masala Peanuts × 3 left, ₹75.00 |
| Cancel Clear Cart | Dialog shown, nothing changed (3 items, ₹75.00) |
| Confirm Clear Cart | Empty view, no footer, no checkout, floating bar hidden ([screenshot](docs/evidence/a14/cart-empty.png)) |
| Back to the catalogue | Cleared products show ADD again |
| Sync after Back | + on the cart screen → product card shows 2 and bar shows "2 items, ₹90.00" on the category and on Home |

---

## A15: Complete and harden the shopping flow (end of Set 3)

**Cart state**

```ts
// The only cart state in the app, in CartProvider (src/context/CartContext.tsx), mounted once above the Stack:
const [cartItems, setCartItems] = useState<CartItem[]>([]);
type CartItem = { product: Product; count: number };   // one row per product.id
```

- `count` = units the shopper selected (from the cart).
- `product.quantity` = the pack size printed on the product, e.g. "750 ml" (from the database).

The two are unrelated.

| Action | Contract |
|--------|----------|
| `addToCart(product)` | Row for `product.id` exists → count + 1 and store the latest `product`. Otherwise append `{ product, count: 1 }` |
| `decrementQuantity(id)` | count − 1; the row is removed at 0; unknown id → no change |
| `removeFromCart(id)` | Remove that row only |
| `clearCart()` | `[]`. The cart screen asks for confirmation first |
| `getProductCount(id)` | Count for that id, or 0 |
| `totalItems`, `totalAmount` | **Derived** with `reduce` from `cartItems` on every render, never stored |

Every update is a functional `setCartItems(prev => pureFunction(prev, …))` that returns a new array (see [`cart-logic.ts`](src/context/cart-logic.ts)).

**Why the cart resets after a cold restart:** `cartItems` lives only in React memory. Closing the app, or reloading the page on web, destroys the provider and creates it again with `[]`. Persisting the cart (AsyncStorage or a database) is out of scope for this set. Cart actions also never write to Supabase; the catalogue is read-only for clients (A8).

**Bug found and fixed (reproducible)**

| | |
|---|---|
| Steps | Add Spiral Notebook while it costs ₹55 → the price changes to ₹60 in the database → reopen Stationery (card now says ₹60) → press + |
| Expected | 2 × ₹60 = ₹120.00 |
| Before fix | **₹110.00** (2 × the stale ₹55). The cart kept the product object from the first ADD. [bug-before-fix.txt](docs/evidence/a15/bug-before-fix.txt) |
| Fix | `addProduct` now stores the product passed in (`{ product, count: item.count + 1 }`), which is the latest copy from the database |
| After fix | ₹120.00. [bug-after-fix.txt](docs/evidence/a15/bug-after-fix.txt), [screenshot](docs/evidence/a15/bug-after-fix.png); also a unit test in `scripts/cart-logic.test.mjs` |

A second small fix from the accessibility audit: the cart footer's screen-reader label said "1 items". It now uses the same singular/plural rule as the visible text.

**Accessibility / quality audit**

- Every visible button on Home, category and cart has an accessible label (automated check: 0 unlabelled `role="button"` elements).
- List keys: categories `category.id`, products `product.id` (+ one `layout-filler`), cart rows `product.id`.
- Safe area: the stack screens use `SafeAreaView` with bottom/left/right edges, and the lists reserve space for the floating bar.
- Money: totals are always shown as `₹x.toFixed(2)`. Odd (3) and even (2, 4) catalogues both keep equal-width cards (A10/A13 checks).

**Regression matrix** (Expo web + headless Chrome, catalogue from a local Supabase stack): [test-log.txt](docs/evidence/a15/test-log.txt)

| # | Case | Result |
|---|------|--------|
| 1 | Add 3 products from 3 categories (notebook ×2, cookies, flask), adjust with +/− | Pass |
| 2 | All four surfaces agree: card, bar on category, bar on Home, cart rows/footer = 4 items, ₹779.00 | Pass ([screenshot](docs/evidence/a15/flow-cart-3-products.png)) |
| 3 | Remove cookies on the cart screen → ₹699.00 everywhere; cookies card back to ADD | Pass |
| 4 | Clear cart → bar hidden; re-add after clear → 1 item ₹30.00 | Pass |
| 5 | Valid empty category with items in the cart → "Nothing here yet", bar still visible | Pass ([screenshot](docs/evidence/a15/empty-category-with-bar.png)) |
| 6 | Network failure on a category → "Something went wrong" (not the empty message); cart intact | Pass |
| 7 | Invalid category `/category/12345` → Category not found | Pass |
| 8 | Full reload (cold start) → cart empty, as documented | Pass |
| 9 | Catalogue rows unchanged by all cart actions (md5 of every row before/after) | Pass |
| 10 | Stale price after a DB price change | **Failed before fix, passes after** |
| 11 | `npx tsc --noEmit`, `npm run test:cart` | Pass ([tsc](docs/evidence/a15/tsc.txt), [unit](docs/evidence/a15/cart-logic-test.txt)) |

Not done here: a run on a physical phone / emulator (none on this machine). The final demo video must be recorded on a phone with Expo Go.

---

## A16: Signup / sign-in form

**What I built**

- `src/app/signup.tsx` has one screen and two modes (`'signup' | 'signin'`).
  - Signup: full name, email, password, confirm password. Sign-in: email, password.
- All inputs are controlled (`value` + `onChangeText`).
  - Passwords use `secureTextEntry`, which renders as `type="password"` on web.
  - Email uses `keyboardType="email-address"` with `autoCapitalize="none"`; the name uses `autoCapitalize="words"`.
- The form sits in a `KeyboardAvoidingView` (iOS padding) plus a `ScrollView` with `keyboardShouldPersistTaps="handled"`, so the submit button can be scrolled into view above the keyboard.
- Validation lives in [`src/utils/auth-validation.ts`](src/utils/auth-validation.ts) (`validateAuthForm(mode, form)`):
  - required fields depend on the mode
  - email must match `x@y.z`
  - signup passwords need at least 8 characters, and the confirmation must match
  - name and email are trimmed; **passwords are never trimmed or changed**
- Each error shows under its field with `accessibilityRole="alert"`, and the field border turns red.
- Switching modes clears the password, confirmation, errors and message.
- A valid form only shows a local message that says **"you are not signed in"**. Nothing is sent anywhere yet.
- Home's header button (👤, "Open account") opens `/signup`. "Back to shopping" goes back.

**Tests:** boundary cases in [`scripts/auth-validation.test.mjs`](scripts/auth-validation.test.mjs) (`npm run test:auth`):

- blank fields in both modes, and a name made only of spaces
- five malformed emails, and an email with spaces around it (trimmed, accepted)
- 7 vs 8 characters
- a confirmation with a trailing space, and a password with spaces (kept as typed)

Output: [auth-validation-test.txt](docs/evidence/a16/auth-validation-test.txt). App runs: [test-log.txt](docs/evidence/a16/test-log.txt), [test-log-small-phone.txt](docs/evidence/a16/test-log-small-phone.txt).

| Acceptance case | Observed |
|-----------------|----------|
| Blank / malformed email blocked | 4 errors on blank signup ([screenshot](docs/evidence/a16/signup-blank-errors.png)); `asha@college` → "Enter a valid email" |
| Short / mismatched signup passwords blocked | 7 chars → "Use at least 8 characters."; mismatch → "Passwords do not match." |
| Sign-in has no confirmation | Sign-in shows Email + Password only; no length rule |
| Mode switch clears password and errors; password masked | Password `""` after the switch, email kept, no errors; both password inputs are `type="password"` |
| Valid submission | Local message "…you are not signed in" ([screenshot](docs/evidence/a16/signup-valid-local-message.png)) |
| Small screen | On 320×568 the submit button scrolls fully into view |
| Keyboard covering submit | **Not checked yet.** There is no on-screen keyboard on web; check on a phone |

---

## A17: Connect the form to Supabase Auth

**What I built**

- The form reuses `utils/supabase.ts` (public URL + publishable key only). If the client is `null` the form shows the configuration error and sends nothing.
- Signup calls `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`. The name is saved as `user_metadata.full_name`.
- Sign-in calls `supabase.auth.signInWithPassword({ email, password })`.
- Passwords go only to Supabase Auth, which stores them hashed. The app never writes a password to its own tables or to logs.
- While a request is pending:
  - an `inFlight` **ref** blocks a second submit straight away (state would only update on the next render)
  - the button is disabled (`accessibilityState.busy`) and shows an `ActivityIndicator`
  - the mode switch is locked
- Errors are shown, never thrown:
  - Supabase error messages (e.g. "Invalid login credentials") are shown as they are
  - network failures (`isAuthRetryableFetchError`, plus a `catch` for anything thrown) show "Could not reach the server…"
- Passwords are cleared after a successful response.
- Only a response that **contains a `session`** counts as signed in, and then calls `router.replace('/profile')`. A user without a session (email confirmation on) gets "Check your email… You are not signed in yet." and stays on the form.
- `src/app/profile.tsx` is a placeholder until A18.

**Tests (Expo web + headless Chrome against a local Supabase stack, throwaway `@example.test` users):** [test-log.txt](docs/evidence/a17/test-log.txt), [test-log-no-session.txt](docs/evidence/a17/test-log-no-session.txt)

| Acceptance case | Observed |
|-----------------|----------|
| New account → valid session → profile | Lands on `/profile`; `auth.users` has the user with `full_name = Asha Rao` |
| Wrong password | "Invalid login credentials", stays on `/signup` ([screenshot](docs/evidence/a17/signin-wrong-password.png)) |
| Offline | Auth requests blocked → "Could not reach the server…", stays on `/signup` |
| Repeated presses while pending | Pressed Create account 4× / Sign in 3× with a 2 s / 1.5 s delay → exactly **1** `/auth/v1/signup` and **1** `/auth/v1/token` request; button disabled ([screenshot](docs/evidence/a17/signup-pending.png)) |
| Signup without a session | Local auth restarted with email confirmation on → "Check your email… not signed in", no stored session, no profile; sign-in → "Email not confirmed" ([screenshot](docs/evidence/a17/signup-no-session.png)) |
| No credentials in logs | All browser console lines checked: no token, no `access_token`, no test password |

**Still to do on my own project:**

1. Use a **separate development** project. For the classroom flow, turn off "Confirm email" (Authentication → Sign In / Providers → Email) to get immediate sessions. Never do this on a production project.
2. Sign up a test account in the app and screenshot it in Authentication → Users (hide the email if needed).
3. Re-run wrong password and airplane mode on the phone, and record the demo.

---

## A18: Protected profile screen

**What I built**

- Home's 👤 button now opens `/profile`. The profile screen decides where you go next.
- `src/app/profile.tsx`:
  1. Shows "Checking your account..." with a spinner and no private details.
  2. `supabase.auth.getSession()`: no session → `router.replace('/signup')`. `replace`, not `push`, so Back does not return to the guard.
  3. `supabase.auth.getUser()`: asks the Auth **server** who the session belongs to. A stored session alone is not proof that it is still valid.
  4. Shows initials, `user_metadata.full_name`, email and "Member since" (`created_at`). A missing name falls back to "CampusStore student" (initials then come from the email); a missing date shows "Unknown".
- Errors are kept apart:
  - missing client → config message + Retry
  - network failure → "Could not reach the server" + **Retry** (bumps `attempt`, which re-runs the effect)
  - invalid or expired session → "Please sign in again" + **Sign In**
- Each check starts with `setUser(null)`, so a previous user's details can never appear after a failure. The effect has an `active` cleanup flag.
- **Security note:** this guard is only user experience. Data protection is RLS on the database. `user_metadata` can be edited by the user, so it is used for display only and never for permissions.

**Tests (Expo web + headless Chrome, local Supabase stack, throwaway users):** [test-log.txt](docs/evidence/a18/test-log.txt)

| Acceptance case | Observed |
|-----------------|----------|
| Guest taps account | Redirected to `/signup`; a DOM observer confirmed the private text was **never** rendered, not even briefly |
| Signed-in user sees their own data | "Asha Rao", `asha.a17@example.test`, initials AR, "Member since 22 Dec 2026" ([screenshot](docs/evidence/a18/profile-asha.png)) |
| Missing metadata | User created without `full_name` → "CampusStore student", initials NA ([screenshot](docs/evidence/a18/profile-missing-metadata.png)) |
| Invalid session | User deleted on the server while signed in → "session … no longer valid", no email or name shown, Sign In → `/signup` ([screenshot](docs/evidence/a18/profile-invalid-session.png)) |
| Offline, then retry | Auth blocked → "Could not reach the server" + Retry, no details ([screenshot](docs/evidence/a18/profile-offline-retry.png)); unblocked → Retry → profile |

---

## A19: Session persistence and logout

**What I built**

- `utils/supabase.ts` now passes auth options:
  - phones: `storage: AsyncStorage` (installed with `npx expo install @react-native-async-storage/async-storage`)
  - web: the SDK's default `localStorage`
  - `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`

  The SDK alone reads and writes the session. The app never stores tokens, passwords or an "isLoggedIn" flag itself.
- `src/app/_layout.tsx`: on phones an `AppState` listener calls `startAutoRefresh()` when the app is active and `stopAutoRefresh()` when it goes to the background. The listener is removed in the effect cleanup.
- Profile:
  - The check now runs in `useFocusEffect`, so it re-runs every time the screen is focused (Back, deep link, tab switch), not only on first mount.
  - **Log out** calls `supabase.auth.signOut({ scope: 'local' })` (this device only). The button is disabled with a spinner while the request runs.
  - On success: `clearCart()`, `setUser(null)`, `router.replace('/signup')`.
  - On error: shows "Sign out did not complete: …" and stays on the page. It never claims success.
- Guest browsing is unchanged: the catalogue never needs a session.

**Session persistence vs cart persistence:** the **session** is persisted by supabase-js in AsyncStorage/localStorage, so you stay signed in after a restart. The **cart** is not persisted; it is React state and resets on restart (A15). The two are separate on purpose.

**Not production security:** storing the session in AsyncStorage (unencrypted) is the classroom setup. A production app would consider encrypted storage, server-side session revocation policy, device binding and so on. The real data protection remains RLS on the database.

**Observed SDK behaviour worth knowing:** with `scope: 'local'` the SDK removes the session from this device **before** it calls the server. When the server cannot be reached, `signOut` returns an error, and the app shows it and does not navigate. The device is already signed out, though, so reopening the profile redirects to sign-in.

**Tests (Expo web + headless Chrome, local Supabase stack, throwaway users):** [test-log.txt](docs/evidence/a19/test-log.txt)

| Acceptance case | Observed |
|-----------------|----------|
| Sign in, fully close and reopen, open profile | Left the app (`about:blank`), reloaded `/profile` → still "Asha Rao" ([screenshot](docs/evidence/a19/profile-after-restart.png)) |
| Sign out: redirect, basket cleared | Basket "2 items ₹105.00" → Log out (pressed 3× with a slow server → **1** logout request) → `/signup`, session entry removed, bar hidden, products show ADD |
| Back / deep link cannot show the old profile | Back: no profile details visible; `/profile` → `/signup`; the DOM observer saw no private text |
| Second account | Signed up "Meera Iyer" → profile shows only Meera; no Asha name or email ([screenshot](docs/evidence/a19/profile-second-account.png)) |
| Logout failure | Auth blocked → "Sign out did not complete: Failed to fetch", stays on profile ([screenshot](docs/evidence/a19/logout-failure.png)); guest catalogue still loads |
| Native restart / AsyncStorage / AppState | **Not tested here** (no simulator on this machine). Test on a phone: sign in, swipe the app away, reopen, open profile |

---

## A20: Integrated CampusStore milestone (end of Set 4)

### Navigation and state

```text
Root Stack  (CartProvider wraps everything, mounted once in src/app/_layout.tsx)
├── (tabs)
│   ├── Home  /            live categories · search preview · 👤 account · FloatingCartBar
│   └── Explore /explore
├── category/[id]          live products (Promise.all) · ProductCard steppers · FloatingCartBar
├── cart                   CartRow list · remove · clear (confirm) · footer totals
├── signup                 sign-up / sign-in form → Supabase Auth
└── profile                session guard → user details · Log out

State
- Catalogue: Supabase (read-only for clients), fetched per screen, never cached
- Cart:      CartProvider useState<CartItem[]>; totals derived; in memory only
- Session:   owned by supabase-js (AsyncStorage on phones, localStorage on web)
```

### Auth flow

```text
👤 Home ──> /profile ── getSession() ── none ──> replace('/signup')
                │                                   │ signUp / signInWithPassword
                │ session                            │  ├─ error ──────────> show message, stay
                v                                   │  ├─ user, no session ─> "confirm your email", stay
          getUser() (server)                         │  └─ session ────────> replace('/profile')
          ├─ ok ──────────> show name/email/initials/date · Log out
          ├─ network error ─> Retry (no details shown)
          └─ rejected ─────> signOut(local) to drop the dead session · Sign In
Log out ── signOut({ scope: 'local' }) ── ok ──> clearCart() · replace('/signup')
                                        └ error > show error, no success claimed
```

### Bugs found by the final regression and fixed (both reproduced first)

**1. Profile Retry button did nothing (introduced in A19).**

- **Problem:** in A19 the session check moved into `useFocusEffect(useCallback(() => { … }, [attempt, router]))`. `attempt` was listed as a dependency but never used inside the callback. The **React Compiler** (on in `app.json`) memoizes by what a function actually uses, so it dropped `attempt` and the callback never changed. Pressing Retry after an offline error sent no request. Evidence: [retry-bug-before.txt](docs/evidence/a20/retry-bug-before.txt) (`FAIL {"expect":"Asha Rao"}` after Retry); a debug run counted 0 auth requests after the press.
- **Change:** `useFocusEffect` now only bumps `attempt` on focus, and the check is a normal `useEffect(…, [attempt, router])`. The compiler does not rewrite `useEffect` dependencies.
- **Result:** the A18 suite passes again, including offline → Retry → profile ([a18](docs/evidence/a20/regression/a18.txt)).

**2. Dead session stuck on the device.**


- **Problem:** when the server rejected a stored session (here the user was deleted on the server), the profile showed "session expired". But the dead session stayed on the device, so every later tap on 👤 opened the same error page instead of the sign-in form. [issue-before.txt](docs/evidence/a20/issue-before.txt) shows the route stuck on `/profile` with 1 stale session entry left.
- **Change:** in that branch the profile now calls `supabase.auth.signOut({ scope: 'local' })` before showing the message. [issue-after.txt](docs/evidence/a20/issue-after.txt) shows 👤 now goes to `/signup` with 0 stale entries.

### Test matrix (final code)

All observed on Expo web in headless Chrome against a **local Supabase stack in Docker** (not my hosted project). Every log is in [`docs/evidence/a20/regression/`](docs/evidence/a20/regression/).

| Suite (rerun on final code) | What it covers | Result |
|------|----------------|--------|
| [a2final](docs/evidence/a20/regression/a2final.txt) | Search preview, clear, trim, category grid | 12 OK / 0 FAIL |
| [a9final](docs/evidence/a20/regression/a9final.txt) | Live categories, DB edit, request error, empty catalogue, navigation | 12 / 0 |
| [a10](docs/evidence/a20/regression/a10.txt) | Every category vs DB, insert/price edit, loading, error, empty, not-found, odd grid | 43 / 0 |
| [a12](docs/evidence/a20/regression/a12.txt) | ADD ↔ stepper, rapid taps | 9 / 0 |
| [a13](docs/evidence/a20/regression/a13.txt) | Floating bar totals, View Cart, Back | 8 / 0 |
| [a14](docs/evidence/a20/regression/a14.txt) | Cart rows, line totals, remove, clear (cancel/confirm), sync | 19 / 0 |
| [a15](docs/evidence/a20/regression/a15.txt) | 3-product flow, 4 surfaces agree, empty/network/invalid states, cold reset | 22 / 0 |
| [a16final](docs/evidence/a20/regression/a16final.txt) | Form validation, mode switch, masking | 14 / 0 |
| [a17](docs/evidence/a20/regression/a17.txt) | Signup → session → profile, wrong password, offline, duplicate submits, no tokens in console | 10 / 0 |
| [a18](docs/evidence/a20/regression/a18.txt) | Guest redirect (no flash), own data, offline → **Retry**, missing metadata, invalid session | 21 / 0 |
| [a19](docs/evidence/a20/regression/a19.txt) | Restart keeps session, logout clears basket, Back/deep link, second account, logout failure | 22 / 0 |
| [a20bug](docs/evidence/a20/regression/a20bug.txt), [a20flow](docs/evidence/a20/regression/a20flow.txt) | Stale-session fix, integrated flow | 3 / 0, 11 / 0 |
| [missing-config](docs/evidence/a20/regression/missing-config.txt) | No env file: Home, category, sign-in, profile all show the config message | 4 / 0 |

(The A2, A9 and A16 suites were adjusted for the final code. A2's category alert was replaced by navigation in A3. The new "Open account" button matched A9's card selector. A16's local-only success message was replaced by real auth in A17.)

| Area | Case | Result | Evidence |
|------|------|--------|----------|
| Integrated flow | Guest catalogue → basket (add, edit in cart) → sign in → profile → back to catalogue (basket kept) → keep shopping → log out (basket cleared) → profile protected | Pass | [test-log.txt](docs/evidence/a20/test-log.txt), screenshots `01`–`05` |
| Permissions | anon **and** authenticated: GET category/products 200; PATCH/POST/DELETE denied (401/403); product unchanged; grants read-only, RLS on | Pass | [api-roles-output.txt](docs/evidence/a20/api-roles-output.txt), [verify-permissions-output.txt](docs/evidence/a20/verify-permissions-output.txt) |
| Missing config | No env file → readable error on Home, nothing crashes | Pass (A9) | [missing-config-log.txt](docs/evidence/a09/missing-config-log.txt) |
| No-session signup | Email confirmation on → "confirm your email", no profile | Pass (A17) | [test-log-no-session.txt](docs/evidence/a17/test-log-no-session.txt) |
| Type check / build | `npx tsc --noEmit`, `npx expo export --platform web`, `npm run test:cart`, `npm run test:auth` | Pass | [checks.txt](docs/evidence/a20/checks.txt) |
| Phone / emulator | Run on a real device or emulator | **Not done**: no simulator or emulator on the machine used | — |

### Known limitations

- Every automated check above ran on **Expo web** against a **local** Supabase stack. Native-only behaviour still needs a phone run: AsyncStorage persistence, the AppState token refresh, keyboard avoidance, and native `Alert` dialogs (web uses `window.alert/confirm`).
- The cart lives in memory and resets on restart. There is no checkout, no orders and no payments (out of scope).
- Product images are temporary placehold.co URLs. Offline they show a grey box.
- Errors on Home and category screens have no Retry button. Leaving and reopening the screen retries.
- The classroom session storage (unencrypted AsyncStorage) is not a production security setup. Security comes from grants + RLS, not from the client route guard.

### What I still need to do before submitting (needs my own accounts)

1. Create my Supabase **development** project and run `database/schema.sql`, `seed.sql`, `permissions.sql` (see *Supabase setup* at the top). For the class flow, turn off email confirmation in that dev project only.
2. `cp .env.example .env`, fill in the URL + publishable key, then `npx expo start -c` and open the app in Expo Go on my phone.
3. Repeat the hosted-project steps listed under A6, A7 and A8 (Table Editor insert, SQL outputs, Postman requests with the key hidden).
4. On the phone: sign in, swipe the app away, reopen (session survives); check the keyboard never hides the submit button; check the Clear cart and logout dialogs.
5. Record the demos: 30–60 s per milestone where asked, and a 60–90 s final demo of the integrated flow. Add the screenshots to `docs/evidence/` with keys, tokens and emails hidden.
