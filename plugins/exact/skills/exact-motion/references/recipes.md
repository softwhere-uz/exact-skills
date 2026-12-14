# Motion recipes in Contract

All of these compile together in `examples/motion-recipes/app.contract`. The press, spring, layout, exit and rolling-digit basics are in `examples/motion/` with tests that pass on the web target.

Contents: route parts · shared element · zoom · sheet that follows a finger · swipe to reply · drag-driven visuals · scroll-driven header · rows entering the viewport · symbol effects · shimmer · rolling digits · toast · checking.

## Route parts (a fullscreen experience only)

```contract
keyframes fade-in
  from opacity=0
keyframes fade-out
  to opacity=0
style Fades
  ::view-transition-new
    animation="fade-in 180ms ease-out both"
  ::view-transition-old
    animation="fade-out 150ms ease-in both"
...
column navigationKey=`${e.id}` navigationPresentation="fullscreen" class=Fades
```

One declaration per part, the `animation` shorthand, moving opacity/translate/scale/rotate, or `none` for a cut. No `infinite`, no longhands. Refused on sheets and zoom routes. Ordinary pushes keep the platform's motion, which is the premium choice.

## Shared element (in a page)

```contract
style Fly
  -exact-layout-transition="-exact-spring(240, 26, 1)"
...
if viewing != id
  box press=view(id) sharedElement=`photo-${id}` class=Fly
if viewing != ""
  box press=close height=240 sharedElement=`photo-${viewing}` class=Fly
```

When a commit removes the node holding a name and creates another holding it, the new one flies from the old rect. Both ends need a layout transition. Flights are interruptible, images animate `cover` → `contain`, and a box's surface flies while its children keep their places. Not on Linux/Windows. Across routes it works except into sheets, and not on macOS. `portal="<box id>"` moves one live element (a playing video) between boxes.

## Zoom into a pushed route

```contract
box id="zoom-a" press=open("a") ...                       // the source, visible on the screen beneath
column navigationKey=`${e.id}` navigationSource=`zoom-${e.params.id}` ...   // the pushed route
```

iOS 18 zoom transition; Android Material container transform. Back shrinks into the source. If the source isn't visible, push falls back to shared axis and fullscreen cuts.

## Sheet that follows the finger and snaps by velocity

```contract
action snap(height: number, velocity: number)
  if velocity >= 250
    px = height < 320 ? 320 : 480
  else if velocity <= -250
    px = height > 320 ? 320 : 160
  else
    px = height < 240 ? 160 : height < 400 ? 320 : 480
...
column id="sheet" height=px min-height=160 max-height="calc(100% - var(--exact-safe-area-inset-top) - 12px)"
  box-sizing="border-box" transition=(still ? "none" : "height -exact-spring(300, 30, 1)")
  list heightDragFor="sheet" heightrelease=snap keyboardDismissMode="on-drag" flex=1 min-height=0
```

**A blurred sheet that still drags on iOS.** A blur `backgroundMaterial` (anything but `glass`/`glass-clear`) on a box that also clips (`overflow="hidden"` or `clip` on both axes) moves the box's children into the material's `UIVisualEffectView`, which takes no input, and Exact's swipe/drag eligibility walks up through it and refuses (`SwipeInput.allows`; seen in a real app, still so at `7702c0266`). Clip with the sheet, blur with a sibling layer under the content:

```contract
column id="sheet" ... height=px box-sizing="border-box" border-radius="20px 20px 0px 0px" overflow="hidden"
  box position="absolute" inset=0 backgroundMaterial="regular" pointer-events="none" aria-hidden=true
  scroll heightDragFor="sheet" heightrelease=snap flex=1 min-height=0
    ...
```

Where the drag may start (iOS): a `list`/`scroll` handle takes a drag that starts on a pressable row (since expo/exact#3926, 2026-12-12); any other handle refuses a drag that starts on a `press`, a field or a sideways scroller inside it. Android's painted host already passes presses for list handles. On Android a sheet drag still paints only every second or third touch sample until expo/exact#3907 lands (open at `7702c0266`): it reads less smooth than iOS, and that is Exact's to fix (`exact-perf`).

Velocity ≥ 250 pt/s goes to the next stop in its direction, otherwise the nearest (measured against UIKit). A contact expands the sheet, then scrolls the list. Use this for a map's peek/half/full results sheet that must leave the map interactive. A modal route covers the map's input.

**The keyboard.** The host shrinks the route above the software keyboard, so a sheet with a fixed height (or a fixed `max-height` such as 480) that holds a search field slides its top off the screen when the iOS keyboard opens. Cap it relative to the route instead: `max-height="calc(100% - var(--exact-safe-area-inset-top) - 12px)"` (compiles as written), and keep the snap stops as they are; the cap wins while the keyboard is up. Put `keyboardDismissMode="on-drag"` on the sheet's `list`/`scroll` so dragging the results puts the keyboard away (`"interactive"` lets a drag that reaches the keyboard pull it down; Android 10 just dismisses). Without it a drag leaves the keyboard up, as a hand-built UIKit list does. A Done button that calls `blur()` covers the rest (`contract vocab keyboard-and-focus`).

**No keyboard spacer at the end of an in-page sheet (iOS and Android).** The host already ends the page at the top of the keys: on iOS the default `interactive-widget` is `resizes-content`, so an ordinary page's layout block stops at the keyboard (inside a native tab container the screen keeps its height and the scroller gets the keys as a bottom inset instead); on Android "the software keyboard ends the page at its top" (Exact's Android README). `exactViewport().keyboardHeight` is the overlap *before* that avoidance, so a spacer built from it (with or without the tab bar's height taken off) is space the host has already removed: it shows as a dead band above the keys (a 218 pt gap on an iPhone 12 Pro with a `keyboardHeight - tabBar` spacer). 0.1.2 recommended that spacer; it was wrong. Let the sheet's `list`/`scroll` run to its end; the focused field is scrolled into view above the keys by the host. Use `keyboardHeight` only to change what shows while the keys are up (hide an app-drawn bar, see `exact-design` layouts "A floating bar of your own and the keyboard"; `when viewport.keyboardHeight >= 120` for rows that suit only a software keyboard).

## Swipe to reply

```contract
box position="relative" swipe=reply("1") swipe-follow="right" touch-action="pan-y"
  transition="translate -exact-spring(300, 30, 1)"
  image "symbol:reply" swipeIndicator=true position="absolute" left=-32 top=8 opacity=0 scale=0.5
    transition="opacity -exact-spring(300, 30, 1), scale -exact-spring(300, 30, 1)" aria-hidden=true
  text "Lunch tomorrow?" padding="8px 12px" border-radius=18 background-color="-exact-fill"
```

Follows 64 pt, then resistance; the action runs at or past 64 pt. iOS plays a selection haptic at the threshold, so add none. Row Delete is `delete=remove(id)` on a list row (UIKit swipe action).

## Pan, throw, drag-driven visuals

- `transformDragFor="<target id>"` on a handle with `transformrelease=act(x, y, scale, vx, vy, vscale)` and `touch-action="none"`. The target is a plain `column`/`box` with `width="100%" height="100%" box-sizing="border-box"`, no padding/border/margin, its parent `overflow="hidden"`. One owner at a time.
- Seed a translate spring from a release: ``-exact-translate-velocity=(released ? `${vx} ${vy}` : none)``.
- `-exact-drag-timeline="--fling x"` on the dragged box exposes its presented translate as a timeline, so other nodes can tilt, fade or scale with the drag (`animation-timeline="--fling" animation-range="-300px 300px"`). See `apps/interaction-gallery` in the Exact checkout.

## Scroll-driven header (never a `scroll=` action)

```contract
column timeline-scope="--page"
  box height=96 animation="collapse 1s linear both" animation-timeline="--page" animation-range="0px 96px"
  scroll flex=1 min-height=0 scroll-timeline="--page y"
```

Under a timeline only opacity, transforms, colours and `box-shadow` animate, and every host moves them in the scroll's own frame. The attribute form compiles. The CSS colon form `animation-timeline: scroll()` is refused.

## Rows entering the viewport

```contract
view height=56 animation="fade-in 1s linear both" animation-timeline="view()" animation-range="entry"
```

In virtualized lists, `-exact-animation-trigger="view"` (the default) holds a row's keyframe entrance until it scrolls into view.

## Symbol effects

```contract
image "symbol:bookmark-fill" -exact-symbol-effect="bounce" symbolEffectValue=`${saves}`
```

Once per value change with `symbolEffectValue`, continuous without it. `bounce`, `pulse`, `wiggle`, `breathe`, `rotate`, `variable-color`, `scale`, `replace`. Android, web, Linux and Windows stand in for bounce, pulse and scale only.

## Shimmer skeleton

```contract
keyframes sweep
  from translate="-100% 0px"
  to translate="100% 0px"
box height=16 border-radius=8 overflow="hidden" background-color="-exact-secondary-fill"
  box width=24 height=16 background-image="linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)"
    animation=(still ? "none" : "sweep 1200ms linear infinite")
```

Keep shimmer low-contrast and stop it as soon as data lands (the `if pending(…)` arm unmounts it).

## Rolling digits and tickers

`-exact-content-transition="numeric"` with `font-variant-numeric="tabular-nums"` on a `text` (`"numeric-countdown"` always rolls down). Reserve width for the longest value so neighbours don't jump at 99 → 100.

## Toast

Root child after the page; enter with a keyframe (`translate 0px 12px` + opacity, 220 ms ease-out), `-exact-exit-animation` 160 ms, `pointer-events="none"`, `aria-live="polite"`, auto-hide with `task … after(2000, hide)`.

- **Android (and Linux, Windows) refuse the exit animation.** The painted hosts log `-exact-exit-animation: refused on <host>` and the removed node leaves at once. For an exit that plays everywhere, keep the toast mounted and fade it on a leaving state (`opacity=(leaving ? 0 : 1)` with a `transition`), then remove it with a second `after`.
- **Not over a sheet.** Root children paint over the routes and the native bars, not over a native sheet: on iOS a `navigationPresentation="modal"` route is UIKit's sheet, presented above the whole page, so a root toast shows under it. Confirm an action taken in a sheet inside the sheet: swap the button's label or glyph for a tick for ~1.5 s (`symbol:checkmark`, with `haptic("success")`), or a status line under the button.

## Checking

- `clock settle` in tests; `prefer prefers-reduced-motion reduce` for the reduced path.
- Film: `"screenshot .exact/m.png over 600 every 50"` (web, iOS). Android: `--live` drives plus `adb shell screenrecord /sdcard/m.mp4`.
- iOS UIKit motion (push, sheets) needs a display recording. The agent clock is frozen by default (`--timing platform` for real timing).
