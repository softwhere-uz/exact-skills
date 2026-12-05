# Changelog

## 0.1.2 (2026-12-06)

Gaps found while redesigning a real Exact app (two milestones) and building and publishing a batch of Exact
libraries with these skills. Every fact was checked against Exact main f66615646 (2026-12-05); each new snippet was
compiled with its `contract` CLI, and the seeded-test snippet was run with `bun exact.mjs test web`.

- **exact-device-loop:** Exact's `android`, `test android`, `verify android` and `agent android` from WSL against the
  Windows-native emulator **work** (replacing 0.1.1's "did not work, unverified since"): the adb server runs on
  Windows and WSL's Linux adb is its client (`ADB_SERVER_SOCKET`), with `ANDROID_SERIAL` and a ~6 GB AVD. A WSL-side
  adb server drops the emulator, which Exact reports as "the app exited"; never give Exact `adb.exe` (it hands adb
  Linux paths). Also: duplicate devices across two servers or a `connect` address (use the `emulator-NNNN` serial),
  emulators stalling on relaunch under host load, `android-ui.mjs` needing a Windows path for `ADB` under Windows
  node, a swipe from near the edge being Android's back gesture, no lock on the iPhone XCUITest runner between agents
  (check for a `dvt xcuitest` you didn't start), and the runner's ops (tap, multi-finger tap, drag/long press, tree,
  type, SpringBoard, orientation) with its session protocol.
- **exact-design:** tests in an app with a first-run screen start with `stored <state> <json>` (snippet); a pinned
  footer action stays an unfilled box of controls (a fill or caption draws `lower-list-beside-fixed`), or becomes a
  `toolbarPlacement="bottom"` toolbar; Android's app bar honours `background-color` and `color` but its title is fixed
  at title-large 22 sp regular (draw your own bar with `navigationBar="none"` if that matters); a table of
  `lower-header-item`, `lower-list-beside-fixed` and `lower-collection-template`, with severity and fix; a menu-only
  button gets no `:active` on iOS; a range input's action receives a number.
- **exact-motion:** press-feedback rows for menu-only buttons and sliders; on iOS an in-page sheet under a tab bar
  ends with a keyboard spacer of `keyboardHeight` minus the tab bar's height (the full height counts the bar twice).
- **exact-overview:** the two layout lints join the compiler-trap table.
- **exact-packages:** GPU surfaces (`gpu` block, `exact_gpu::Surface`) and `device_lost` now returning a bool
  (`false`: rebuilt from the factory; `true`: continue in place after dropping every device handle); `files` globs
  that ship Rust tests and the negated entries that exclude them (checked with `npm pack --dry-run`); passkey
  publishing with `--auth-type=web` (needs a pty to show the link, the link expires in about 90 s, a second publish
  may reuse the login, `latest` can lag a few minutes).
- **exact-perf:** emulator numbers taken while builds load the host are meaningless; measure on a quiet host or a
  phone.
- The `windows-emulator-from-wsl` eval case now grades the Windows adb server route.
- Plugin and marketplace version 0.1.2.

## 0.1.1 (2026-12-05)

Fixes for gaps found while redesigning a real Exact map app with these skills. Every snippet was compiled again
against Exact main 4197d3286.

- **Install:** README and `exact-overview` say to restart Claude Code after `/plugin install` or
  `claude plugin update`; skills installed mid-session are not listed by the Skill tool until then.
- **exact-design:** on iOS a sheet's first-child `header` with a heading and text becomes the sheet's navigation bar
  (title centred, other content pushed below), so a designed card header in a sheet is a `column`, not a `header`
  (SKILL.md §6, `references/layouts.md`, compiled in `examples/map`). A virtualized list holds exactly one direct keyed
  `for`; a second one is refused with `lower-collection-template` (SKILL.md §6 and layouts.md, with a snippet).
- **exact-motion:** the drag-to-snap sheet recipe caps its height with
  `max-height="calc(100% - var(--exact-safe-area-inset-top) - 12px)"` so its top stays on screen when the iOS keyboard
  opens, and puts `keyboardDismissMode="on-drag"` on its list.
- **exact-perf:** a `backdrop-filter` over a native map (Yandex MapKit and similar) only blurs once the map draws into
  a TextureView, and that mode alone measured about 81% janky pans on an Android emulator; `dumpsys gfxinfo` does not
  count a SurfaceView map's frames (with SurfaceFlinger `--latency` steps in `references/measuring.md`). expo/exact
  PR #3513 (stacked backdrop 2^n−1 blur) is recorded as merged on 2026-12-05.
- **exact-device-loop:** dismiss SpringBoard alerts ("Finish Setting Up iPhone", permission prompts) before the first
  iPhone screenshot; the status of Exact's `test android` / `agent android` from WSL against the Windows-native
  emulator (did not work as of 2026-12-05, unverified since) and the adb workaround.
- **Triggering:** `exact-polish-review` loads before searching for screenshot files, even when none are attached;
  `exact-design` names the stock-Material Android look and checks for `app.contract` when a mobile UI request names
  no framework; `exact-overview` does the same. Before/after trigger results are in EVALS.md.
- Plugin and marketplace version 0.1.1.

## 0.1.0 (2026-12-05)

First release: one plugin, `exact`, with seven skills: `exact-overview`, `exact-design`, `exact-motion`,
`exact-polish-review`, `exact-device-loop`, `exact-perf`, `exact-packages`. Every Contract and forma snippet was
compiled against Exact main f5cd33079. The motion example's tests pass on the web target.
