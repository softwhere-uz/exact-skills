---
name: exact-perf
description: Frame-budget performance for Expo Exact 2 apps on iOS and Android. Covers what runs per frame and per pointer move, host-side vs round-trip work in Contract, backdrop-filter/blur and material cost (including the Android stacked-backdrop 2^n−1 blur bug and blur over a native map's SurfaceView/TextureView), infinite animations, long lists, native views in rows, measuring with `dumpsys gfxinfo` (janky %, percentiles), Perfetto traces, Exact's iOS feel probe and `perf frames`, and the usual fixes. Use it whenever an Exact app is laggy, janky, stutters, drops frames, pans or scrolls slowly, heats the phone or drains battery, an ANR appears, or before adding blur/glass, a scroll effect or an infinite animation over a map or list. Do not use it for React Native/Hermes profiling, web Lighthouse work, or backend latency.
---

# Exact performance: find whose time it is, then fix the cause

Budget per frame: 16.7 ms at 60 Hz, 8.3 ms at 120 Hz (ProMotion, many Android phones). A design that is right but drops frames reads as cheap. Measure the build that ships, find whose the time is, and change only that.

> **Exact 2 only: check the version first.** This skill targets **Exact 2** (frozen on expo/exact `exact2-release` /
> tag `exact2-final` since 2026-12-15). Exact 2 app: `exact.mjs` in the app folder (run as `bun exact.mjs …`),
> `.exact/checkout`, records written `shape X`, packages with an `exact.json` interface. Exact 3 app (expo/exact
> `main` since 2026-12-15): no `exact.mjs`; the native `exact` CLI (`exact check|test|verify|dev`), blocks that end
> in `:` (`component X:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:`, `modules/<slug>/module.contract`,
> a `.exact3/` folder. **In an Exact 3 app** tell the user this plugin's guidance is Exact 2-only and use the official
> Exact 3 docs instead (docs MCP `search_docs` / `get_page_markdown`, https://exact.expo.dev/llms.txt, the checkout's
> `AGENTS.md`). Exact 3's Android host is HWUI plus native controls: the painted-canvas internals and the 2^n−1 backdrop bug here are Exact 2 only. Generic measurement (`dumpsys gfxinfo`, Perfetto) still applies. Run `exact feedback never` before other `exact` commands there, and never
> `exact feedback send` without the owner. Details: `exact-overview`, "Exact 2 or Exact 3?".

## 1. What costs per frame

| Work | Where it runs | Cost |
|---|---|---|
| `:active`, `-exact-press-scale/opacity/haptic`, `-exact-hit-slop` | host | ~free, no round trip |
| `transition` / `animation` on translate, scale, rotate, opacity | iOS Core Animation; Android painted player | cheap |
| Springs, `heightDragFor`, `transformDragFor`, `swipe-follow` | host | cheap |
| `scroll-timeline` / `view()` / `-exact-drag-timeline` animations | host, in the scroll's own frame | cheap |
| A `scroll=` action that writes state | runner round trip + layout per event | **expensive**: store a boolean past a threshold, not the offset |
| `every(frame, …)`, `performanceNow()` in a binding or resource argument | a commit per frame | **expensive**: only for gated short flights |
| `backdrop-filter`, `backgroundMaterial` on painted hosts | a blur of everything beneath, per frame while anything beneath moves | **expensive** over a moving map |
| Infinite `animation` (pulse, breathe, shimmer) | re-records that layer every frame on painted hosts | moderate, multiplied by blur beneath |
| Animating `filter: blur()` or a blur radius | re-blurs per frame | expensive: crossfade a static blur instead |
| Native view (map, camera) created per row or on key change | creation cost | expensive: `reuse: true` for rows, stable `for` keys |
| A package view's props (a map's `markers` JSON) | re-parsed whole: by the Android host on every paint that touches the view, and by the runner every turn | **expensive** when large: a ~330 KB markers prop cost 10–30 ms of main thread per frame during sheet drags and tab switches. Keep props small (section 4) |

## 2. The Android backdrop trap

On Exact's Android painted host, each `backdrop-filter` box replays everything beneath it into a new layer. Until the fix in expo/exact PR #3513 ("stacked backdrop-filter boxes blur once each a frame, not 2^n − 1 times"; **merged 2026-12-05** as 97902ca, so any Exact `main` from that day on has it: check with `git merge-base --is-ancestor 97902ca HEAD` in `.exact/checkout`), overlapping blurred boxes rebuilt earlier backdrops recursively: n blurred controls = 2^n − 1 blurs per frame (8 = 255). A map with a blurred search pill, chips, buttons and a tab bar measured 89% janky frames and an ANR. Replacing all but one blur with a dense tint dropped panning to 7% janky (p50 300 → 23 ms).

Rules until your Exact includes that fix (and still good practice after it):
- **One blurred surface over moving content** on Android (the sheet or the tab bar). Other floating controls get a dense translucent tint (`light-dark(#FFFFFFE6, #1E2229E6)`) plus a hairline and shadow.
- Never nest blurred boxes. Never put an infinite animation inside or beneath a blurred box.
- Android < 12 draws no blur at all, so tint-only must read well anyway.
- iOS uses UIKit materials (`backgroundMaterial`), which are cheap. Don't let iOS results hide Android cost.
- Transient blurs count too while they show: an Android `role="menu"` popover with `backdrop-filter` now blurs what is behind its window (expo/exact#4162), and a modal `dialog`'s `::backdrop` `backdrop-filter` blurs the whole window. Fine for a menu or alert over still content; measure them over a moving map.

**Blur over a native map view.** A native map (Yandex MapKit, Google Maps, Mapbox) draws into its own `SurfaceView`, which the painted host cannot read, so a `backdrop-filter` above it shows only its tint until the package draws the map into a `TextureView` instead (Yandex MapKit: its `movable` platform view, `PlatformViewFactory.Attribute.MOVABLE`; Android 12+ only, since older versions blur nothing anyway). That switch alone is expensive: a texture copy per frame, and on an Android emulator a Yandex map in TextureView mode measured about **81% janky frames while panning** before any blur was added. Blur over a native map therefore costs the TextureView *and* the blur per frame. Default to a dense tint over native maps on Android and keep the SurfaceView; buy the blur only after measuring it on a mid-range phone. iOS needs none of this: UIKit materials sample the map directly.

## 3. Measure

**Android (any build, any machine with adb):**

```sh
adb shell dumpsys gfxinfo <package> reset
#   … perform the interaction (pan the map 5 s, scroll the list, drag the tab bar) …
adb shell dumpsys gfxinfo <package> | grep -E "Total frames|Janky frames|50th|90th|95th|99th"
```

For a long list, `bun exact.mjs verify android` (since 2026-12-08) plays real touches on the first screen's longest list once per build (`host/android/feel`, Choreographer frames and FrameMetrics on the device's clock) and prints `scrolling: like Android` or a finding per metric with its cause; `--rescroll` measures again, `--json` gives the numbers. Make `verify android --json` the Android gate for lists and keep its JSON beside the PR's screenshots; it does not pan a native map, drag a sheet or sit idle, so use gfxinfo (plus SurfaceFlinger for the map's own surface) for those.

Read janky % and the 50th/90th percentiles. `gfxinfo` counts only the app's HWUI (view/RenderThread) frames: a native map in a `SurfaceView` renders on its own surface, and those frames are not in the numbers at all. A map pan with no overlay change can read as "smooth" while the map itself stutters, and switching the map to a `TextureView` moves its cost into the counted frames, so before/after numbers across that switch are not comparable. For map content use `adb shell dumpsys SurfaceFlinger --latency <SurfaceView layer name>` (layer names from `dumpsys SurfaceFlinger --list`) or a Perfetto trace, and confirm by eye on a screen recording. Compare against a baseline build with the same steps, and start from `adb shell pm clear <package>`, because Exact restores the last screen and open sheets. Emulators exaggerate GPU costs, so confirm on a mid-range phone. **On an x86_64 emulator build `--abis x86_64`:** the default and store builds are arm64-only, and an x86_64 emulator runs them under ARM translation (`libndk_translation` / berberis), which makes every number meaningless. Emulator numbers taken while builds load the host CPU are meaningless: measure on a quiet host (same load for before and after) or on a real phone. Deeper: a Perfetto trace (`adb shell perfetto -o /data/misc/perfetto-traces/t.pftrace -t 10s gfx view sched freq` and open it in ui.perfetto.dev), looking for long `DrawFrame`/`RenderThread` slices and repeated layer creation.

**iOS (release build):**

```sh
bun exact.mjs ios --release
bun <exact checkout>/host/apple/feel/probe.mjs --udid <udid> --app <bundle id> --steps 'tap "Trails";measure tap "Bright Angel"'
bun exact.mjs verify ios                           # includes a real-touch scroll check: "scrolling: like UIKit" or what differs
bun exact.mjs agent ios --device --live --touch platform "tap s drag 0 -300 over 100" "perf frames health scroll"
```

Read the labels: `app JS` / `Exact runtime (main waits on exact.owner)` = your Contract and data work; `app code` = your native module; `Exact host` alone = Exact's (report it upstream with `feel.json`, don't work around it); `Exact host (in UIKit …)` or a framework = the platform's own cost (a push, the keyboard's first appearance). Stop there.

**Any host:** `perf <target> during "<operation>"` in an agent drive reports the work an operation caused in a subtree.

Not evidence: development builds (agent and dev menu included), runs that read the accessibility tree (adds work), first launch vs a later one, a Mac benchmark for an iOS change.

## 4. Common fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| Map pan janky on Android, fine on iOS | several `backdrop-filter`/materials over the map | one blur max; tint the rest (section 2) |
| Map pan janky after "making the glass blur the map" | the native map switched to a TextureView | keep the SurfaceView and tint over the map (section 2); measure map frames outside gfxinfo |
| Constant jank even when idle | an infinite animation (live dot, shimmer) over/under a blur, or `every(frame)` | stop loops when not needed; gate on `prefersReducedMotion`, visibility and Low Power Mode |
| Header effect lags the finger | `scroll=` action writing offset state | `scroll-timeline` + `animation-timeline`; or store a boolean |
| Long list hitches | not virtualized, heavy rows, unstable keys | `list virtualized=true estimated-item-height=…`, stable `key=`, fewer nested boxes |
| Opening a screen hitches on a native view | view made at launch or remade on key change | create when shown, `reuse: true` in rows, stable keys |
| Animated transform drops frames on iOS | box takes input / contains controls / sticky / has a layout transition, so Core Animation falls back to sampling | animate an inner non-interactive box |
| Press feels late | press look set from app state | `:active` / `-exact-press-*` (host-side) |
| Battery drain | timers and loops while hidden | `task … when active`, stop polling on hidden tabs |
| Sheet drag, tab switch or sheet open hitches on Android beside a native map, fine on iOS | a large package-view prop decoded per paint (`Natives.kt` `JSONObject(props)`) and per turn (runner `views.rs`), still so at expo/exact `7702c0266` | keep view props to what changes (style, selection, a version number); hand bulk data over once through a package function (its `later(name, args, reply)` receives it; the view reads it from the module) or a URL/id the native side loads; confirm with simpleperf or Perfetto (`org.json` on main) |
| Android sheet drag smooth in numbers but steppy to the eye | Exact's painted host lays out each batched touch sample and paints only every 2nd–3rd move (expo/exact#3907, open at `7702c0266`) | Exact's: report or wait for the fix, don't add app-side smoothing |
| Idle frames or RenderThread work with nothing moving | a package view copying pixels on a timer (live glass: `PixelCopy` every 100 ms) | the package must go idle when its input is unchanged (`exact-packages`) |

## 5. Done checklist

- [ ] Measured before and after on the same steps, same build type (release-like), same device; numbers in the PR.
- [ ] Android janky % and p90 reported for the hot interaction (pan, scroll, drag); iOS feel probe or `verify ios` scrolling line.
- [ ] At most one blurred surface over moving content on Android; no nested blurs; no idle infinite loops.
- [ ] Anything following a finger or scroll is host-side.
- [ ] If the time is Exact's or the platform's, it is reported upstream rather than worked around in the app.

`references/measuring.md` has the gfxinfo, Perfetto and SQL details.
