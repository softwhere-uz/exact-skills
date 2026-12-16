# Changelog

## 0.1.7 (2026-12-16)

On 2026-12-15 expo/exact `main` became **Exact 3** (a Rust rewrite with a new Contract dialect, a native `exact` CLI
and its own Git history). Exact 2 is frozen on `exact2-release` / tag `exact2-final` (`6c5aa5ea7`). Exact 3 apps
also have `app.contract` / `app.forma`, so these Exact 2 skills could fire there with wrong advice.

- **Version gate in every skill:** each skill first tells Exact 2 (`exact.mjs`, `bun exact.mjs …`, `.exact/checkout`,
  `shape X`, `exact.json` packages) from Exact 3 (the `exact` CLI, blocks ending in `:`, `type X = {…}`,
  `source f() -> T:`, `modules/<slug>/module.contract`, `.exact3/`). In an Exact 3 app it says this plugin is
  Exact 2-only and sends the agent to the official Exact 3 docs (docs MCP, `llms.txt`, the checkout's `AGENTS.md`),
  keeping only framework-neutral judgement. `exact-overview` has the full table.
- **`exact feedback never`:** in an Exact 3 checkout or app run it before other `exact` commands (the Exact 3 README's
  starter prompt sends feedback diaries without asking); never `exact feedback send` without the owner.
- **Docs lookups:** the site and the docs MCP now serve Exact 3 and `search_docs` indexes only Exact 3, so Exact 2
  lookups go to `bun exact.mjs docs` or `/docs/exact2/…` (`https://exact.expo.dev/docs/exact2/llms.txt`). Fixed
  `exact-overview`'s docs line (it said the site serves Exact 2) and `references/changes.md` (new pins: base on
  `exact2-release`, never upstream `main`).
- **Descriptions** (skills, plugin, marketplace, READMEs) now say Expo Exact 2.
- `scripts/verify-examples.sh` on the unchanged examples: 4 apps, 0 errors, `forma check` passes (`contract` at
  `7702c0266`, an ancestor of `exact2-final`).

## 0.1.6 (2026-12-14)

Expo/exact `origin/main` was still `7702c0266` (no commits since 0.1.5's audit) and `rules/DEFERRED.md` is unchanged
since 2026-11-27, so this release re-checks 0.1.5 against host sources at that commit and adds pitfalls from a real
Exact app's December work, each confirmed still true at `7702c0266`. `scripts/verify-examples.sh` passes (4 apps,
0 errors; now with an iOS/Android/web `app.json`).

- **verify-examples.sh:** an example without an `app.json` gets one shipping iOS, Android and the web
  (`EXACT_TARGETS` narrows it). Without a manifest the compiler checks no target, so iOS-only refusals such as
  `lower-header-item` never fired in our checks.
- **exact-motion:** iOS drags that never start: a drag beginning on a `press`, a field or a nested scroller is
  refused, except on a `list`/`scroll` handle since expo/exact#3926 (2026-12-12); a blur `backgroundMaterial` on a
  clipping box (`overflow="hidden"`) hosts its children in a non-interactive `UIVisualEffectView` and refuses every
  drag and swipe inside (recipe: the material as its own `pointer-events="none"` layer). Android reduced motion
  follows the animator duration scale. Width-changing chips: keep the width constant instead of a layout transition.
- **exact-perf:** large package-view props are re-parsed per paint (Android) and per turn (runner): a ~330 KB markers
  prop cost 10–30 ms a frame. Android sheet drags paint every 2nd–3rd sample until expo/exact#3907 lands (open).
  Package views that copy pixels while idle. x86_64 emulators run arm64 builds under translation: build
  `--abis x86_64` before measuring. `verify android --json` as the list gate, kept with the PR's screenshots.
- **exact-packages:** cost of a native view (small props, shared bitmaps, idle at zero work, no recycling a bitmap a
  `PixelCopy` still writes); a done-checklist line.
- **exact-design:** cap fixed-size chrome at the largest text (`font-size="min(-exact-body, 24px)"`), never body text;
  an iOS footer in the flow fades rows with `mask-image`; forma has no `backdrop-filter` kind (blur stays literal);
  test the in-between data states.
- **exact-overview:** moving the pin is a migration: diff `scripts/help.mjs`, the "Since <date>" lines and new
  `agent-pitfalls.md` entries, `contract migrate`, before/after screenshots (`references/changes.md`).
  `references/testing.md` gains parsed test recipes: `hold source` (named by the source function), `hold fetch`,
  `background`, `keyboard height`, `expect name` for icon-only buttons.
- **exact-device-loop:** largest Android text is `font_scale 2.0` (was 1.3); `verify android --json` gate; Windows
  excluded port ranges, the emulator GNSS HAL deadlock, ARM translation on x86_64 emulators; iPhone from Linux:
  Dynamic Type and network conditions through `pymobiledevice3` (held only while stdin is open), kill the app before an
  install that hangs.
- **exact-polish-review:** a large-text and long-language check (capped chrome, meaning-changing truncation).

## 0.1.5 (2026-12-14)

Audit against Exact main `7702c0266` (2026-12-13), about 1,100 commits after 0.1.3's base `48b1b10db`: `docs/`,
`scripts/help.mjs` and host sources, with the `contract` CLI built at that commit. `scripts/verify-examples.sh`
passes (4 apps, 0 errors; the map example has 0 warnings again).

- **Safe areas (breaking upstream, 2026-12-06, expo/exact#3667).** Native hosts lay each route out clear of its
  bands, and the build refuses `-exact-safe-area`, `env(-exact-<region>-inset-*)` and `-exact-scroll-edge-effect`.
  The map example and layouts now use `-exact-safe-area-ignore="container"` with insets captured on the route
  (`--top="var(--exact-safe-area-inset-top)"`) and read by the controls. **Correction:** 0.1.3's
  `var(--exact-owner-safe-area-inset-*)` without a fallback is Apple-only now (Android, Linux, Windows and the web
  take its fallback); the FAB, toast and app-drawn bar snippets use plain offsets inside a route or a capture on the
  root instead. New `exact-overview/references/changes.md` lists the migration (`contract migrate`) and what reads
  differently.
- **exact-overview:** run `contract migrate` after moving the pin; trap table: block logical sides refused but
  inline ones admitted (`lower-logical-sides`), retired safe-area forms, `lower-route-flex`, colours in custom
  properties (use a forma axis and `-exact-mode`), `::backdrop` opacity; `// exact-accept` and `lower-accept-unused`;
  `verify android` now checks like `verify ios`; docs site versioned (`exact2`). New `references/testing.md`:
  `expect name`, `hold source` / `release source`, Android `rotate` / `background`, `test web --jobs`, `--no-cache`.
- **exact-design:** floating-control rule rewritten for content owners; routes need `position="absolute" inset=0`
  or a definite height; lints table gains `lower-value-moves-reader` and `lower-route-flex`; iOS `backdrop-filter`
  follows the appearance (`.dark` blur since 2026-12-09); Android menus and dialog `::backdrop` can blur;
  `@exact/maps` mentioned for map screens.
- **exact-motion:** `visibility` animates; layout transitions: children ride with a moving parent, shifting children
  and neighbours need the transition too (share one `style`), native buttons animate their centre only.
- **exact-device-loop:** `verify android` (tree, largest text, scroll probe), Android drive `rotate` and
  `background`, `dev --ios --phone`, `--abis armeabi-v7a`.
- **exact-perf:** Android scroll-feel probe in `verify android` (`scrolling: like Android`, `--rescroll`); transient
  blurs (Android menus, dialog backdrops) counted.
- **exact-packages:** void calls on `unsupported` hosts are journaled no-ops (`NotSupportedError` in `app.ts`).
- **exact-polish-review:** read the `verify` report as measured evidence.

## 0.1.4 (2026-12-14)

From Exact's agent resources page (https://exact.expo.dev/docs/agents) and `bun exact.mjs help agent` / `docs` at a
2026-12-11 Exact pin.

- **exact-overview:** look up an area's agent pitfalls before working in it. The website (`llms.txt`, `.md` pages)
  and its read-only MCP server (`https://exact.expo.dev/mcp`) follow Exact main: find with them, confirm with
  `bun exact.mjs docs` from the app's own checkout, which is what builds. Feedback notes follow
  `feedback status` (`never` / `ask` with a diary / send) and cite the docs page URL.
- **exact-device-loop:** `bun exact.mjs agent android` is the first Android driver (taps by testId/text/label,
  `state`, `check both`, `screenshot … compare`, the same ops as web and iOS); the adb script is the fallback.
  `dev --android` (reload in place, state kept) replaces `android --run --url` as the agent's fast loop; the latter
  is for a person following `web`.

## 0.1.3 (2026-12-06)

Gaps from a third milestone of a real Exact app redesign, each checked against Exact main 48b1b10db (2026-12-05):
host sources (`KeyboardAvoidanceIOS.swift`, `ExactViewIOS.swift`, `host/painted/src/presence.rs`, `touches.swift`),
the Android host README and `docs/contract-for-agents.md`. New and changed snippets were compiled with its `contract`
CLI; `scripts/verify-examples.sh` passes with 0 errors.

- **exact-motion, correction:** 0.1.2's iOS keyboard spacer (`keyboardHeight` minus the tab bar, at the end of an
  in-page sheet) was wrong and is removed. The host already ends the page at the keys (iOS `resizes-content`, the
  default; Android always), and `keyboardHeight` is the overlap before that, so the spacer was a dead band above the
  keys (218 pt seen). No spacer on either platform.
- **exact-motion / exact-design:** `-exact-exit-animation` is refused at run time on Android, Linux and Windows (the
  painted hosts remove the node at once and log it); keep the node mounted and fade it on a leaving state there.
  A root-level toast draws under a native iOS sheet: confirm an action in a sheet inside the sheet (a tick on the
  button, snippet). New "Done / saved" row in the states table.
- **exact-design:** an app-drawn floating bar (often the Android tab bar of a design) rides up on the keyboard and
  covers the form; hide it while `exactViewport().keyboardHeight > 0` (snippet; a tablist is hidden with
  `display="none"`, never removed). `fit-content` sheets: content outgrowing the screen at large text sizes is cut
  unless it is in a scroller; give the sheet a scroller and a taller stop (`"fit-content large"`,
  `"medium fit-content"`). Safe-area offsets now use `var(--exact-owner-safe-area-inset-*)`: the plain variable on a
  box's own `top`/`left`/`right`/`bottom` draws Exact main's new `lower-value-moves-reader` warning (the map example
  is clean again).
- **exact-device-loop:** Windows emulators on `-gpu host` degrade over time (seconds per frame, ANRs, launcher hangs,
  adb timeouts) and look like app bugs: how to tell (`dumpsys gfxinfo`, guest `top`), `-gpu swiftshader_indirect
  -no-snapshot` for test runs, restart a degraded AVD. The iPhone XCUITest runner's `drag` was seen not to move a
  `heightDragFor` sheet (lists scrolled); recorded as an observation with a workaround, cause not established.
- **README / exact-overview:** a running session keeps serving the plugin version it loaded (old version folders stay
  in the cache, marked `.orphaned_at`, while a session uses them). How to see the loaded version (the skill's
  `Base directory` line) and refresh it (`/reload-plugins` or a restart).
- Plugin and marketplace version 0.1.3.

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
