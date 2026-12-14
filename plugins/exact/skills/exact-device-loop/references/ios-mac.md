# iOS from a Mac (simulator or paired iPhone)

`agent ios` is the app as a person sees it, with UIKit's bars, so no other simulator tool is needed.

```sh
bun exact.mjs ios --prebuild                 # first build in the background (10–15 min)
bun exact.mjs agent ios "clock data" "screenshot .exact/shots/1/home-ios-light.png" \
  "prefer prefers-color-scheme dark" "clock settle" "screenshot .exact/shots/1/home-ios-dark.png" \
  "tap add-item" "clock settle" "screenshot .exact/shots/1/add-ios-light.png window" back
bun exact.mjs agent ios --scale 3 "…"        # device-scale pixels
bun exact.mjs agent ios "check both"         # clipped text, small targets, contrast, light and dark
bun exact.mjs verify ios                     # tests, checks, relaunch, largest text, scrolling feel
```

- Drive by `testId` (`accessibilityIdentifier`). `tap` and `type` scroll their target into view.
- `screenshot <file> window` includes bars, and is the default while a sheet, alert or menu is up.
- `--touch platform` sends real UIKit touches (menus, context menus, native module controls); `--timing platform` uses UIKit's real transition timing (the default is frozen).
- Reference compare: `"screenshot .exact/x.png compare ref/x.png"` writes `x.diff.png` and a node-by-node text diff.
- Status bar for marketing-clean shots: `xcrun simctl status_bar <udid> override --time 9:41`.
- Fast loop: `bun exact.mjs dev --ios` reloads each Contract/`app.ts` save in place; `--phone <udid|name>` (or `EXACT_PHONE`) makes its `i` key build for and launch on a connected iPhone, which loads from `EXACT_PHONE_URL` (this loop's address on the phone's network).

## Paired iPhone

```sh
bun exact.mjs ios --device --run
bun exact.mjs agent ios --device --live --touch platform "tap s drag 0 -300 over 100" "perf frames health scroll"
bun exact.mjs share                          # an AppDrop link a person can install from
```

Unlock the phone, enable Developer Mode and Settings → Developer → UI Automation, and allow local network access when asked. The Mac needs an Apple Development identity and a profile covering the phone and `com.exact.touches.xctrunner` for `--touch platform`.
