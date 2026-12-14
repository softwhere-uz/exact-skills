# Tests and drives: what is new (December 2026)

The full step table is Exact's `docs/recipes/tests.md` and `docs/contract-grammar.md` ("Authored tests"); this
lists what landed after 2026-12-05 (checked at expo/exact `7702c0266`).

## New test steps

```contract-test
test "the remove button says what it removes"
  expect name "remove" == "Remove item"      // the accessible name from tree --ax (aria-label, alt or content)

test "the live row answers before the window"
  hold source feedWindow                      // leading: armed before the first data load
  expect tree has "live-row"                  // feedWindow's resource stays pending in its placeholder
  release source feedWindow                   // publishes the kept result, as the reply would have landed
  expect tree has "window-list"
```

- `expect name` refuses `== ""` at parse time and fails on a blank observed name; `verify` reports exposed
  unnamed controls. On iOS a route heading shown as the bar's title is named by its words, not its `aria-label`.
- `hold source` reaches the moment between two sources answering, which `clock data` never shows (sources answer in
  no fixed order on a device). An `answer source` for the source also ends the hold. Native hosts.
- `clock data` lands replies and runs answer timers already due; future answer timers and app `after`/`every`
  timers stay pending (also the rule for the wait before a test's first step).

## Recipes worth having in every phone app

Each parses with `contract test` at `7702c0266` against an app with
`resource stations = stationList() as shape Stations else empty(count=0)`: a source is named by its function
(`stationList`), not by the resource. Sources and fetches answer in no fixed order on a device; these reach the
orders `clock data` never shows.

```contract-test
test "availability before the station list still draws the list's skeleton"
  hold source stationList                    // every resource reading it stays pending
  expect tree has "list-skeleton"
  release source stationList
  expect tree has "station-list"

test "a relaunch shows saved data while the catalog request is out"
  hold fetch "https://api.example.com/catalog"   // a URL prefix, in quotes
  expect tree has "saved-banner"
  release fetch "https://api.example.com/catalog"

test "the station sheet survives backgrounding"   // Android APK and iOS
  tap "station-row-0"
  background 1000
  expect tree has "station-sheet"

test "a form above the keyboard keeps Save reachable"
  keyboard height 280                        // a synthetic overlap; pin it before typing in the form
  type "car-name" "Model 3"
  tap "car-save"
  keyboard height clear

test "icon-only map controls are named"
  expect name "locate" == "Show my location"
```

- Give every icon-only button an `expect name`: a missing or stale `aria-label` fails here, not in a TalkBack session.
- An indeterminate `progress` keeps the web's `clock settle` from settling; step with `clock +1` past it.
- `rotate landscapeLeft` then `expect` the same screen catches restore bugs the way `background` does.

## Android APK drives and tests

- `rotate portrait|landscapeLeft|…` sets Android's user rotation, waits for the app's turn, and restores the old
  angle and auto-rotate when the drive ends.
- `background 1000` presses Home, waits from the activity's stop, then resumes the same task.
- The APK runs at the device's size and skips tests that set `size`.
- Film (`screenshot … over … every …`) is still refused on Android: `adb shell screenrecord`.

## Running

- `bun exact.mjs test web --jobs <n>` (or `EXACT_TEST_JOBS`): parallel web workers, default min(CPUs, 4).
  `--no-cache` (or `EXACT_NO_CACHE=1`) rebuilds and re-runs instead of reusing cached results.
- `verify android` matches `verify ios` now: light/dark checks, `tree --ax`, the largest text size and a scroll
  probe. `--rescroll` measures scrolling again, `--strict` exits 1 on any counted problem, `--json` for tools.
- Accept a verify finding per node in `app.json`:
  `"verify": {"accept": [{"finding": "contrast", "node": "<testId>", "why": "…"}]}`.
