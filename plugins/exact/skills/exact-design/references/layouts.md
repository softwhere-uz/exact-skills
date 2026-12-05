# Layouts: map + sheet, rows, metric strips, floating chrome

Every snippet here comes from `examples/` (complete apps that compile with `contract build`).

## Map home (Apple Maps / Google Maps pattern)

```contract
column navigationKey=`${e.id}` position="absolute" inset=0 -exact-safe-area="none"
  box position="absolute" inset=0 testId="map"          // the map view (a package's native view)
  // Top: one search capsule. Solid when Reduce Transparency is on.
  row position="absolute" left="calc(var(--exact-safe-area-inset-left) + 12px)"
    right="calc(var(--exact-safe-area-inset-right) + 12px)" top="calc(var(--exact-safe-area-inset-top) + 8px)"
    height=48 border-radius=24 padding="0px 16px" gap=8 align-items="center"
    backgroundMaterial=(solid ? "none" : "thick") background-color=(solid ? "-exact-secondary-background" : "transparent")
    press=open("s1") -exact-press-scale=0.98 testId="search"
    image "symbol:search" aria-hidden=true color="-exact-secondary-label"
    text "Search chargers or places" color="-exact-secondary-label"
  // Right edge: one control capsule, 44-pt buttons, a hairline between.
  column position="absolute" right="calc(var(--exact-safe-area-inset-right) + 12px)"
    top="calc(var(--exact-safe-area-inset-top) + 72px)" border-radius=22 overflow="hidden"
    background-color="-exact-secondary-background" box-shadow="0 4px 16px rgba(0,0,0,0.12)"
    button press=locate aria-label="Show my location" width=44 height=44 appearance="none"
      -exact-press-haptic="impact-light" testId="locate"
      image "symbol:location"
    box height=1 background-color="-exact-separator"
    button aria-label="Map layers" width=44 height=44 appearance="none" testId="layers"
      image "symbol:layers"
```

Rules:
- `-exact-safe-area="none"` lets the map reach every edge. Pad every control with `var(--exact-safe-area-inset-*)` (the build warns `lower-safe-area-unpadded` otherwise).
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

- Detents: `"medium large"`, `fit-content`, `"45%"`, or point heights ascending; `navigationInitialDetent` picks the first. Peek-height carousels need a custom drag sheet (`heightDragFor`, see `exact-motion`), because a modal route covers the map's input.
- `border-radius=` on a sheet route sets UIKit's corner radius (and runs a large iOS 26 sheet to the bottom edge).
- Android draws an M3 bottom sheet (28-dp corners, 32% scrim). Don't paint a second header band of another tint, since header and body share one ground.
- Header: title left; on iOS a Done/Close at the trailing end; on Android a close icon or the handle alone. Don't put both "Done" and "Show N results" in one sheet.
- Sticky action: a `row` after the scroller inside the route.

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
button press=add buttonStyle="filled" position="absolute" right=16
  bottom="calc(16px + var(--exact-safe-area-inset-bottom))" testId="add"
  text "Add"
```

## Toast (no host has one)

A root child after the page: `backgroundMaterial="thin"`, a soft shadow, `pointer-events="none"`, `aria-live="polite"`, cleared by a `task` with `after(2000, hide)`. In a tab app, offset by `calc(6rem + env(safe-area-inset-bottom))`.

## Edges

Inside a route, measure nothing: the host clears bars, home indicator and keyboard. Put the `header` first, then the scroller (`list`, or `scroll flex=1 min-height=0`), padding inside the scroller, and pinned rows after it. `contract vocab edges` has the rest.
