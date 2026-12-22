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
