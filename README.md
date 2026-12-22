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

## Milestones

| Tag | Milestone | Status |
|-----|-----------|--------|
| `assignment-1` | Static CampusStore home shell | Done |
| `assignment-2` | Controlled search + reusable category grid | Done |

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
