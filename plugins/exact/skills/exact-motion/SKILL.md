---
name: exact-motion
description: Motion and feel for Expo Exact 2 apps in Contract syntax. Covers when to animate (frequency gate), duration, easing and spring tables as `-exact-spring(stiffness, damping, mass)`, `transition`, `keyframes`/`animation`, `-exact-exit-animation`, `-exact-layout-transition`, `sharedElement`, `navigationSource` zoom, `::view-transition-*` route parts, scroll/view/drag timelines, rolling digits, press feedback (`-exact-press-scale`, `:active`), haptics per moment, reduced motion, per-platform limits and frame cost. Use it whenever you add or change anything that moves, appears, disappears, is pressed or gives feedback in an Exact app (.contract files), including "feels static / janky / cheap / no feedback", springs, sheets snapping, list inserts, skeleton shimmer, pin selection, number tickers or haptics. Do not use it for Reanimated, Framer Motion, CSS-on-the-web or SwiftUI animation code.
paths: "**/*.contract"
---

# Motion that feels native in Exact

Motion is for orientation and feedback. An animation that doesn't guide attention, show a state change or keep spatial continuity gets cut. Responsiveness beats smoothness: a press shows at touch-down, and nothing waits for an animation to finish before taking input.

> **Exact 2 only: check the version first.** This skill targets **Exact 2** (frozen on expo/exact `exact2-release` /
> tag `exact2-final` since 2026-12-15). Exact 2 app: `exact.mjs` in the app folder (run as `bun exact.mjs …`),
> `.exact/checkout`, records written `shape X`, packages with an `exact.json` interface. Exact 3 app (expo/exact
> `main` since 2026-12-15): no `exact.mjs`; the native `exact` CLI (`exact check|test|verify|dev`), blocks that end
> in `:` (`component X:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:`, `modules/<slug>/module.contract`,
> a `.exact3/` folder. **In an Exact 3 app** tell the user this plugin's guidance is Exact 2-only and use the official
> Exact 3 docs instead (docs MCP `search_docs` / `get_page_markdown`, https://exact.expo.dev/llms.txt, the checkout's
> `AGENTS.md`). Only the framework-neutral timing ideas here (frequency gate, durations, spring feel, reduced motion) still apply; its Contract properties, snippets and commands do not. Run `exact feedback never` before other `exact` commands there, and never
> `exact feedback send` without the owner. Details: `exact-overview`, "Exact 2 or Exact 3?".

## 1. Gate first

| How often the person sees it | Motion |
|---|---|
| 100+ times a day (typing, tab switches, keyboard actions, list scroll) | none, or the platform's own |
| Tens of times (row press, toggle, chip select) | 100–200 ms feedback, no flourish |
| Occasional (sheet open, filter applied, item added or removed) | standard enter/exit, 200–350 ms |
| Rare (first launch, trip planned, goal reached) | one orchestrated moment, delight allowed |

Name the purpose in one word (*feedback*, *orientation*, *state*, *continuity*). If you can't, don't build it.

## 2. Build sequence

1. Gate and purpose (above).
2. Pick the cheapest tool: platform default (push, sheet, tab, ripple) → `transition` on a state change → `keyframes` + `animation` → layout/exit/shared element → timelines for scroll or drag.
3. Animate only `translate`, `scale`, `rotate`, `opacity`, `visibility`, colours, `box-shadow` and `filter`. Size changes go through `-exact-layout-transition`, never `width`.
4. Choose timing from the tables (springs for anything a finger moves or that can be interrupted).
5. Press feedback at touch-down; commit on release.
6. Haptic only where the table says.
7. Gate on reduced motion (`still`).
8. Check it: `clock settle`, a film strip, then on a real device (section 8).

## 3. Timing tables

**Durations**

| Moment | Duration |
|---|---|
| Press in / out | 90–120 ms in, 120–160 ms out |
| Toggle, chip, colour change | 150–200 ms |
| Small enter (row, badge, toast) | 200–300 ms |
| Exit | about 20–30% shorter than the enter, 150–200 ms |
| Disclosure / layout change | 250–320 ms |
| Sheet / large surface (custom) | 300–400 ms, or a spring |
| Stagger between rows | 30–60 ms each, max 6–8 rows, then all at once |

UI motion stays under 400 ms. Exits are quieter than enters.

**Easing** (never `ease-in` for an enter; `ease-in` is only for leaving)

| Use | Curve |
|---|---|
| Enter / settle | `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out) |
| Move on screen | `cubic-bezier(0.77, 0, 0.175, 1)` (ease-in-out) |
| Exit | `ease-in`, or `cubic-bezier(0.3, 0, 1, 1)` |
| Material emphasized (Android-flavoured custom surfaces) | `cubic-bezier(0.05, 0.7, 0.1, 1)` |
| Constant (spinners, shimmer) | `linear` |

**Springs.** `-exact-spring(stiffness, damping, mass)` is a `transition` timing function with no duration, and it is not allowed in `animation`. Transform springs keep their velocity when interrupted.

| Feel | Spring | ≈ response / damping ratio | Use |
|---|---|---|---|
| Snappy | `-exact-spring(439, 34, 1)` | 0.30 s / 0.8 | pin or chip select pop, small toggles |
| Smooth | `-exact-spring(300, 30, 1)` | 0.36 s / 0.87 | sheet snap, drag release, segment thumb, tab pill |
| Settle (no overshoot) | `-exact-spring(247, 31, 1)` | 0.40 s / 1.0 | content moving to a new place |
| Flight | `-exact-spring(240, 26, 1)` | 0.41 s / 0.84 | shared-element flights |
| Bouncy (rare) | `-exact-spring(158, 18, 1)` | 0.50 s / 0.7 | a celebration, never routine UI |

From Apple-style `response` (s) and `dampingRatio`: `stiffness = (2π / response)² × mass`, `damping = 4π × dampingRatio × mass / response`. Put the ones you use in app.forma (`easing.snappy = -exact-spring(439, 34, 1)`) and write `transition="scale easing.snappy"`.

**Press**

| Element | Feedback |
|---|---|
| Button / card / row you designed | `-exact-press-scale=0.97` (never below 0.95) with `transition="scale 120ms ease-out"`, or `:active` background change for list rows |
| Native control (`buttonStyle`), unstyled row | nothing: the platform's highlight / Material ripple |
| Icon button | `-exact-press-opacity=0.7` or scale 0.92 on the glyph box |
| Button that only opens a menu (`popovertarget` → `role="menu"`) | none you can draw on iOS: UIKit's pull-down button covers it and takes the touch, so `:active` never fires. The menu springing open from it is the feedback; give the row a static chooser glyph |
| Slider (`input type="range"`) | the platform's; its `input` action gets a **number** (`action setPct(v: number)`), so follow it with a `tabular-nums` readout, not a separate animation |

Never enter from `scale=0`. Start at 0.95 with opacity 0.

**Haptics** (fire with the visual, once per semantic event, never on scroll, never the only feedback)

| Moment | Exact |
|---|---|
| Selection change, detent, tick | `-exact-press-haptic="selection"` or `haptic("selection")` |
| Commit, snap, pin select, primary CTA | `-exact-press-haptic="impact-light"` |
| Heavy or destructive confirm | `haptic("impact-medium")` |
| Outcome (saved, trip planned, failed) | `haptic("success" \| "warning" \| "error")` from the action |

Native buttons with a `buttonStyle` already play their haptic, so don't add a second. iOS uses the feedback generators, Android the platform haptics, the web vibrates where it can, and Linux does nothing.

## 4. Exact syntax (all verified to compile; whole app in `references/examples/motion/`)

```contract
keyframes rise
  from opacity=0 translate="0px 8px"
keyframes leave
  to opacity=0 scale=0.96 animation-timing-function="ease-in"

shape Media
  prefersReducedMotion: bool

component App
  resource media = exactViewport() as shape Media
  derive still = media.prefersReducedMotion
  ...
      // press: host-side, no round trip
      row press=toggle -exact-press-scale=(still ? 1 : 0.97) -exact-press-haptic="impact-light"
        transition=(still ? "none" : "scale 120ms ease-out") -exact-hit-slop="4px 0px"
      // colour press for list rows
      row press=save
        :active
          background-color="-exact-tertiary-fill"
      // a spring on a state change
      box scale=(selected == id ? 1.15 : 1)
        transition=(still ? "none" : "scale -exact-spring(439, 34, 1), background-color 160ms ease-out")
      // disclosure: size by layout transition, content by opacity
      column height=(open ? "auto" : "0px") overflow="hidden" inert=(not open)
        -exact-layout-transition=(still ? "none" : "320ms ease")
      // list rows: staggered enter, exit, siblings slide
      for name, i in items key=name
        row animation=(still ? "none" : `rise 300ms ${i * 50}ms both`)
          -exact-layout-transition=(still ? "none" : "320ms ease")
          -exact-exit-animation=(still ? "none" : "leave 200ms ease-in both")
      // rolling digits for a value that changes in place
      text `${count}` font-variant-numeric="tabular-nums" -exact-content-transition="numeric"
```

More forms (shared elements, zoom, route parts, timelines, drag-driven, symbol effects, shimmer, sheets that follow a finger) are in `references/recipes.md`. A custom drag sheet that holds a field must cap its height relative to the route (`max-height="calc(100% - var(--exact-safe-area-inset-top) - 12px)"`) or the iOS keyboard pushes its top off screen; see the recipe.

## 5. Reduced motion

`derive still = media.prefersReducedMotion` and gate every `animation`, `transition`, layout transition, exit and press scale on it. Under reduce: keep opacity and colour changes (≤ 200 ms), drop translate, scale, overshoot and loops (cap an infinite loop at none). Hosts already cut route transitions and land flights. Test with `prefer prefers-reduced-motion reduce`. Also gate decorative loops on Low Power Mode (`@exact/device` `powerState()`).

## 6. Platform limits (design around them)

- `width` and other layout properties don't interpolate. Use `-exact-layout-transition` or transforms. Exact lays out once at the final geometry and moves each box that carries the layout transition from its old frame; children ride with a moving parent, but a child or neighbour whose own place or size changes snaps unless it carries the transition too, so share one `style` across the resizing box, its shifting children and its neighbours (`overflow="hidden"` on a collapsing box clips fading labels). A native `button` animates only its centre. Text takes its final line breaks in the first frame. Numeric `height` does transition; `auto` needs `interpolate-size="allow-keywords"` plus border-box.
  A chip whose width changes on select (a tick appears) shows its children jumping unscaled on Android while the box eases: keep the width constant instead (reserve the glyph slot: a dot unselected, a tick selected).
- Native `button`s animate only opacity and transforms.
- **iOS drags that never start** (sheets, swipes; checked at expo/exact `7702c0266`). (a) A `heightDragFor` / `transformDragFor` drag that begins on a `press` node, a text field or a nested scroller is refused (rule 3 of the press boundary). Since 2026-12-12 (expo/exact#3926) a `list`/`scroll` that is itself the handle passes presses on its rows; a header handle full of buttons and a search field still moves only from its bare parts, so give it a grabber strip or summary line to start from. (b) A blur `backgroundMaterial` (any but `glass`/`glass-clear`) on a box with `overflow="hidden"` hosts the box's children in a non-interactive `UIVisualEffectView`, which refuses every drag and swipe inside it (taps still work). Put the material on its own layer instead (`references/recipes.md`, the sheet recipe).
- **Android reduced motion** follows the animator duration scale: at 0 (Developer options, some phones' power modes) `prefersReducedMotion` is true and springs land without moving. Check `adb shell settings get global animator_duration_scale` before calling a missing spring a bug.
- `-exact-exit-animation` is refused on route elements. Give exits an end (`both`). **Android, Linux and Windows refuse it at run time** (the painted hosts read the live tree, so a removed node leaves at once and the log says `-exact-exit-animation: refused on <host>`); iOS and the web play it. Where the exit matters on Android, keep the node mounted and fade it on a leaving state, then remove it. The motion recipe asks for literal exit and layout bindings on the web JS target. A computed one still removes the row there, so check that the animation actually plays on the web.
- `::view-transition-new/old` route parts are refused on modal sheets and on routes with a literal `navigationSource`. Tab switches keep the platform's motion. Leave most routes on the platform push/pop.
- `sharedElement` flies within a page with `-exact-layout-transition` at both ends (not on Linux/Windows), and across routes except sheets (not on macOS).
- `navigationSource` gives the iOS 18 zoom and the Android container transform only when the source is visible beneath. Otherwise push uses shared axis and fullscreen cuts.
- `-exact-symbol-effect`: Apple plays all effects. The web, Android, Linux and Windows stand in for `bounce`, `pulse` and `scale` only, so never carry meaning in them.
- Rolling digits roll on iOS, tvOS, Android, Linux and Windows, and change in place on macOS and the web.
- Glass morphing in a `glassGroup` happens on iOS/tvOS only, and only for glass that input adds or removes.
- iOS plays eligible translate/scale/rotate/opacity in Core Animation (off the engine thread). A transform falls back to per-frame sampling when the box takes input, contains an interactive view, has a non-central origin, is sticky or has a layout transition, so animate an inner non-interactive box.

## 7. Cost (pair with exact-perf)

- Free-ish: `:active`, `-exact-press-*`, transitions and keyframes on transforms and opacity, scroll/view/drag timelines, springs. All host-side.
- Per-frame round trip (avoid): a `scroll=` action that writes state every frame, `every(frame, …)`, `performanceNow()` in a binding or resource.
- Expensive: animating `filter: blur()` or a backdrop; stacked `backdrop-filter`s on Android; infinite loops that re-record a layer every frame (a "breathing" dot over a map). Crossfade a static blur instead of animating its radius.

## 8. Checking motion

- Tests: `clock settle` ends transitions; `expect` the end state. Also run the test under `prefer prefers-reduced-motion reduce`.
- Film strip: `bun exact.mjs agent web "tap x" "screenshot .exact/m.png over 600 every 50"` (iOS too). Android drives refuse film, so use `--live` and `adb shell screenrecord`.
- Press look: `"tap row down" "screenshot p.png" "tap up"`.
- Feel is judged on a real device in a release build, the slowest one you support. Slow it down in your head: if a 3× slower version would look wrong, it is wrong.

Before you call an edit done, compile it (`bun exact.mjs contract build app.contract --json --errors-only`). The usual refusals: `xs[i]` → `xs.at(i)`; colour roles are `-exact-system-red` and friends, not `-exact-red`; no `padding-block`/`margin-block` (inline logical sides are fine); `line-clamp` not `max-lines`; the first component in a file is the root and takes no props; symbol roles are a fixed list (`contract vocab symbol`), so `symbol:car` fails. The full table is in `exact-overview`.

## 9. Never ship

Animating `width`/`top`/margins · `transition="all …"` · `ease-in` enters · enters from `scale=0` · bounce on routine UI · stagger over 8 rows · an animation that blocks input · motion with no reduced-motion gate · haptics on scroll or on every row · a second haptic on a native button · infinite pulses on unimportant elements · animated blur radius · custom route transitions on ordinary pushes.

Credits: rules adapted from Emil Kowalski's skills (MIT), expo/skills expo-animation (MIT) and make-interfaces-feel-better (MIT), restated for Exact.
