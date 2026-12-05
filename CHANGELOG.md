# Changelog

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
