# Layouts: map + sheet, rows, metric strips, floating chrome

Every snippet here comes from `examples/` (complete apps that compile with `contract build`).

## Map home (Apple Maps / Google Maps pattern)

```contract
column navigationKey=`${e.id}` position="absolute" inset=0 -exact-safe-area-ignore="container"
  --top="var(--exact-safe-area-inset-top)" --left="var(--exact-safe-area-inset-left)"
  --right="var(--exact-safe-area-inset-right)"
  box position="absolute" inset=0 testId="map"          // the map view (a package's native view)
  // Top: one search capsule. Solid when Reduce Transparency is on.
  row position="absolute" left="calc(var(--left) + 12px)"
    right="calc(var(--right) + 12px)" top="calc(var(--top) + 8px)"
    height=48 border-radius=24 padding="0px 16px" gap=8 align-items="center"
    backgroundMaterial=(solid ? "none" : "thick") background-color=(solid ? "-exact-secondary-background" : "transparent")
    press=open("s1") -exact-press-scale=0.98 testId="search"
    image "symbol:search" aria-hidden=true color="-exact-secondary-label"
    text "Search chargers or places" color="-exact-secondary-label"
  // Right edge: one control capsule, 44-pt buttons, a hairline between.
  column position="absolute" right="calc(var(--right) + 12px)"
    top="calc(var(--top) + 72px)" border-radius=22 overflow="hidden"
    background-color="-exact-secondary-background" box-shadow="0 4px 16px rgba(0,0,0,0.12)"
    button press=locate aria-label="Show my location" width=44 height=44 appearance="none"
      -exact-press-haptic="impact-light" testId="locate"
      image "symbol:location"
    box height=1 background-color="-exact-separator"
    button aria-label="Map layers" width=44 height=44 appearance="none" testId="layers"
      image "symbol:layers"
```

Rules:
- `-exact-safe-area-ignore="container"` lets the map reach every edge (it replaced `-exact-safe-area="none"`, refused since 2026-12-06; `bun exact.mjs contract migrate` rewrites it). The route, whose box now reaches the bands, captures its insets as `--top`/`--left`/`--right`, and the controls read those. A box that offsets its own `top`/`left`/`right` by `var(--exact-safe-area-inset-*)` warns `lower-value-moves-reader` (it reads an observation its own edge moves), and `var(--exact-owner-safe-area-inset-*)` is Apple-only now (Android takes its fallback), so capture on the route as here. Compiles with 0 warnings at Exact `7702c0266`.
- Exact ships `@exact/maps` (`exact-map`: MapKit on Apple, the Maps SDK on Android, raster tiles on the web; `MapMarker` with a `badge` pill) when a vendor SDK package is not required.
- Chrome budget: search (with a filter button inside its end), one quick-filter chip row, one control capsule, the sheet. Anything else goes in the sheet.
- Leave the map vendor's logo its own clear corner.
- Open the camera on the person's location at street-level zoom, not on the whole country.
- Tile failure: a page-coloured ground with "Map couldn't load · Retry", never a grey debug grid.
- Pins: single station vs cluster must look different; status colour + glyph; a count or kW inside; cluster size by count tier; the selected pin scales about 1.15 with a spring and the others dim. Pins are bitmaps the map package draws, so cache by `status|tier|label|selected`.
- On Android, every overlapping `backdrop-filter`/material over a moving map costs a full blur per frame (and older Exact builds rebuilt them 2^n−1 times). Blur one surface at most (the sheet or the tab bar); others get a dense tint (`#FFFFFFE6`). See `exact-perf`.

## One sheet instead of a list mode

```contract
column navigationKey=`${e.id}` navigationPresentation="modal" navigationDetent="medium large"
  navigationGrabber="visible" position="absolute" inset=0
  header display="flex" align-items="center" justify-content="space-between" padding="8px 16px"
    text "Station" role="heading"
    button id="back" press=back aria-label="Close" testId="close"
      image "symbol:close"
```

- Detents: `"medium large"`, `fit-content`, `"45%"`, or point heights ascending; `navigationInitialDetent` picks the first.
- `fit-content` is the content's height, no taller than the screen allows. At the largest text sizes a sheet's content outgrows that, and whatever does not fit is cut off unless it is in a scroller. So put a fitted sheet's content in a `scroll`/`list` (`flex=1 min-height=0`), give it a taller stop to grow into (`"fit-content large"`, or `"medium fit-content"` to open at medium when the content is tall), and check it on a device at the largest accessibility text size. A plain `"medium large"` sheet needs the same scroller. Peek-height carousels need a custom drag sheet (`heightDragFor`, see `exact-motion`), because a modal route covers the map's input.
- `border-radius=` on a sheet route sets UIKit's corner radius (and runs a large iOS 26 sheet to the bottom edge).
- Android draws an M3 bottom sheet (28-dp corners, 32% scrim). Don't paint a second header band of another tint, since header and body share one ground.
- Header: title left; on iOS a Done/Close at the trailing end; on Android a close icon or the handle alone. Don't put both "Done" and "Show N results" in one sheet.
- Sticky action: a `row` after the scroller inside the route.
- The `header` above is right only for a plain bar (one heading, Close/Done). On iOS a route's first-child `header` holding a heading, text after it and buttons **becomes the sheet's navigation bar**: the heading is centred as the bar title (large at `aria-level=1`), the next text its subtitle, and anything the bar has no item for (a logo, a row of chips) is pushed below. For a designed card header (logo, title, status line, close), use a `column`, not a `header`.

### A sheet with a designed card header

```contract
column navigationKey=`${e.id}` navigationPresentation="modal" navigationDetent="medium large"
  navigationGrabber="visible" position="absolute" inset=0
  column gap=4 padding="16px 16px 8px"                 // a column, NOT a header
    row gap=12 align-items="center"
      box width=40 height=40 border-radius=10 background-color="-exact-secondary-fill" aria-hidden=true
      text "Tashkent City Mall" role="heading" aria-level=2 font="-exact-title3" flex=1 min-width=0
        white-space="nowrap" overflow="hidden" text-overflow="ellipsis"
      button press=back aria-label="Close" width=44 height=44 appearance="none" testId="card-close"
        image "symbol:close"
    text "2 of 4 free · 120 kW" font="-exact-subheadline" color="-exact-secondary-label"
  list virtualized=true estimated-item-height=56 flex=1 min-height=0 testId="connectors"
    for i in range(40) key=i
      text `Connector ${i + 1}` height=56 padding="0px 16px"
```

The title stays left beside its logo on both platforms, and the Close is a 44-pt target you own.

## Virtualized lists: exactly one keyed `for`

A `list virtualized=true` holds exactly **one direct keyed `for`**, and each row template has one root in normal flow. A second `for` beside it is refused: `lower-collection-template` "a virtualized list holds one direct `for`". Merge the data into one array first (a `derive` that concatenates sections, rows carrying a `kind` you `match` on), put the other `for` inside an element (all of its rows mount), or use a second list. A vertical `appearance="none"` list may hold fixed content before and after the `for`. The snippet above shows the shape.

## A content row

```contract
row press=pick(s.id) gap="space.md" align-items="center" padding="space.md"
  background-color="surface.card" border-radius="radius.lg"
  -exact-press-scale=(still ? 1 : 0.97) -exact-press-haptic="selection"
  transition=(still ? "none" : "scale duration.press easing.out") testId=`row-${s.id}`
  column flex=1 min-width=0 gap="space.xs"
    text s.name font="type.headline" white-space="nowrap" overflow="hidden" text-overflow="ellipsis"
    row gap="space.sm" align-items="center"
      Badge(label=`${s.free}/${s.total} free`, tint=some(s.free > 0 ? "status.ok" : "status.bad"))
      text `${s.kw} kW · ${s.operator}` font="type.sub" color="text.secondary"
  column align-items="flex-end" gap=2
    text `${s.km.toFixed(1)} km` font="type.headline" font-variant-numeric="tabular-nums"
    text "drive" font="type.caption" color="text.secondary"
```

`min-width=0` on the flexible column lets the title ellipsize. The trailing number is tabular.

## A metric strip

```contract
row background-color="surface.card" border-radius="radius.lg" padding="space.md 0px"
  column flex=1 align-items="center" gap=2
    text "120" font="type.metric" font-variant-numeric="tabular-nums"
    text "Max kW" font="type.caption" color="text.secondary"
  box width=1 align-self="stretch" background-color="line.hairline"
  column flex=1 align-items="center" gap=2
    text "32" font="type.metric" font-variant-numeric="tabular-nums"
    text "¢ per kWh" font="type.caption" color="text.secondary"
```

## Loading skeleton

```contract
if pending(stations)
  for i in range(4) key=i
    row height=72 border-radius="radius.lg" background-color="fill.control" aria-hidden=true
```

Add a shimmer sweep from `exact-motion` if loads take longer than about 400 ms.

## Floating button over a scroller

```contract
button press=add buttonStyle="filled" position="absolute" right=16 bottom=16 testId="add"
  text "Add"
```

Inside an ordinary route the host already lays content out clear of the home indicator and bars, so plain `bottom=16` is right; adding the inset there adds 0 (or warns `lower-value-moves-reader`).

A footer action that sits in the flow after its `scroll` (not floating) gets no visible iOS scroll-edge effect of its own. Fade the rows into it on the scroller instead: `mask-image="linear-gradient(to top, transparent 0px, #000 16px)"` on the `scroll` (compiles; seen working on an iPhone).

## Toast (no host has one)

A root child after the page: `backgroundMaterial="thin"`, a soft shadow, `pointer-events="none"`, `aria-live="polite"`, cleared by a `task` with `after(2000, hide)`. Offset it by the band captured on the full-height root that holds both the page and the toast: `--foot="var(--exact-safe-area-inset-bottom)"` there, `bottom="calc(6rem + var(--foot))"` on the toast in a tab app. (`env(safe-area-inset-bottom)` is the document's inset on native, 0 under the default `viewport-fit`.)

Root children paint over the routes and native bars, **not over a native sheet**: on iOS a modal route is UIKit's sheet, presented above the whole page, so a toast fired from an action in a sheet is hidden under it. Confirm sheet actions inside the sheet instead (the button's label or glyph turns into a tick for ~1.5 s, or a `text role="status"` line under it). Its exit animation plays on iOS and the web only; see `exact-motion` recipes "Toast".

## A floating bar of your own and the keyboard

The host ends the page at the top of the software keyboard (iOS `resizes-content`, Android always). A native tab bar is covered by the keys, but a bar you draw yourself (a floating capsule `position="absolute" bottom=…`, often the Android tab bar of a design) sits at the page's new bottom, so it **rides up on the keys and covers the form** being typed into. Hide it while the keys are up; `exactViewport().keyboardHeight` is above 0 exactly then:

```contract
shape Viewport
  keyboardHeight: number
...
  resource media = exactViewport() as shape Viewport
...
    column width="100%" height="100%" --foot="var(--exact-safe-area-inset-bottom)"   // the full-height root
      main …                                                                        // the routes
      row position="absolute" left=16 right=16 bottom="calc(12px + var(--foot))"
        display=(media.keyboardHeight > 0 ? "none" : "flex")
        ...
```

(The inset is captured on the root and read by the bar. A box that insets its own `bottom` by `var(--exact-safe-area-inset-bottom)` reads an observation its own edge moves (`lower-value-moves-reader`), and `var(--exact-owner-safe-area-inset-bottom)`, which 0.1.3 suggested, is Apple-only since 2026-12-06: Android takes its fallback.)

A tick on a sheet's button, named for VoiceOver on the button itself (a native button's children are presentational):

```contract
button press=save buttonStyle="filled" testId="save" aria-label=(saved ? "Saved" : "Save")
  if saved
    image "symbol:checkmark"
  else
    text "Save"
```
with `haptic("success")` in `save` and `task … when saved key=saved` + `after(1500, unsave)` to put the label back.

If the bar is the app's `row role="tablist"`, keep the tablist and hide it with `display="none"`, never remove it with `if` (without it the root has no tabs). Don't add a keyboard-height spacer anywhere for the same reason the bar rises: the page already ends at the keys (see `exact-motion` recipes "The keyboard").

## Edges

Inside a route, measure nothing: the host clears bars, home indicator and keyboard. Put the `header` first, then the scroller (`list`, or `scroll flex=1 min-height=0`), padding inside the scroller, and pinned rows after it. `contract vocab edges` has the rest.
