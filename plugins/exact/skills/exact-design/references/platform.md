# What each host draws, and how to keep one design across iOS and Android

Check against your Exact checkout with `contract vocab <tag>`. Hosts move fast.

## Controls

| You write | iOS | Android (painted Material 3) |
|---|---|---|
| `button` (no style) | `UIButton(.system)`, tinted text | `OutlinedButton` |
| `buttonStyle="filled"` / `"bordered-prominent"` | filled UIButton | filled `Button` (40-dp pill) |
| `buttonStyle="tinted"` | tinted | `FilledTonalButton` |
| `buttonStyle="plain"` / `"borderless"` | plain | `TextButton` |
| `buttonStyle="glass"` / `"prominent-glass"` | iOS 26 Liquid Glass | tint + blur approximation |
| icon-only `button` | system size | 40-dp `IconButton` (48-dp target) |
| route `header` with one heading | `UINavigationBar` (large title at `aria-level=1`) | M3 small `TopAppBar`, 64 dp; the header's `background-color` and `color` apply, the title is fixed at title-large (22 sp regular) whatever font or weight the heading writes |
| `row role="tablist"` / `routes … tab` | `UITabBar` (floating glass on 26) | M3 `NavigationBar`, 80 dp, pill indicator |
| `list appearance="auto" listStyle="inset-grouped"` | collection-view list (Settings look) | M3 list items, no card grounds |
| `input type="checkbox" switch` | `UISwitch` | M3 switch |
| `input type="search"` in a header | `UISearchController` | a field under the bar |
| `select` | pop-up menu button | exposed dropdown |
| `row role="radiogroup"` of `button role="radio"` | segmented control | M3 segmented buttons |
| `navigationPresentation="modal"` | UIKit sheet with detents, grabber | M3 `ModalBottomSheet` (28-dp corners, 32% scrim) |
| `dialog role="alertdialog"` | `UIAlertController` | M3 alert |
| `popover="auto" role="menu"` | `UIMenu` | M3 dropdown menu |

Unstyled pressables get the real Material ripple on Android (450 ms spread, 375 ms fade). Writing your own press look (`:active`, `-exact-press-*`) replaces it on that node.

A `button` whose only job is to open a `role="menu"` popover (`popovertarget`) is covered on iOS by UIKit's own pull-down button, which takes the touch: its `:active` look never shows. The menu opening from it is the feedback; give the row a static affordance (its value in `text.secondary` and `image "symbol:chooser"`) rather than a press state.

An `input type="range"` is the platform slider (`UISlider` on iOS); its `input`/`change` action receives the new value as a **number** (`action setPct(v: number)`).

## Android, to avoid the "stock sample" look

- `AccentColor` in app.forma seeds the whole Material scheme (tonal spot). Without it, the device wallpaper decides.
- An inset-grouped list on Android has no card grounds, only gaps. Either accept a flat M3 list or draw sections as explicit cards.
- A `select`, a search field and a 5+ option segmented control look like an unstyled Material sample next to a brand. Prefer a row with the value in `text.secondary` and a chevron that pushes a picker route, a capsule search row of your own, and chips for 4+ options.
- Material motion is the host's: push/pop shared X axis (300 ms), tab fade-through, container transform for `navigationSource`, predictive Back, sheets 350 ms up / 200 ms down.
- Glass on Android = tint + backdrop blur, with no refraction. Android < 12 draws the tint only, so every glass surface must read with tint alone.
- A `role="menu"` popover with `backdrop-filter` blurs what is behind its window (expo/exact#4162, 2026-12-13); a modal `dialog`'s `::backdrop` takes `backdrop-filter` to blur the window beneath it (every host).

Not built on Android (as of late 2026; check `host/android/README.md`): collapsing large top app bar, animated bar colour on scroll, centred title, overflow menu for too many bar buttons, segmented-button motion, navigation rail, continuous sheet→list scroll hand-off.

## iOS specifics

- iOS 26 bars, tab bars, sheets and menus are already Liquid Glass. Leave them unsaid.
- Your own glass: `backgroundMaterial="glass" | "glass-clear"` (iOS 26), UIKit materials `"ultra-thin" … "chrome"`, plain blurs `"dark" | "light" | "regular" | "prominent"`. `backdrop-filter` on iOS draws UIKit's system blur, `.light` or `.dark` by the appearance (since 2026-12-09; before that always `.light`, which greyed dark content); write `backgroundMaterial` for iPhone when you want a specific material (it wins when both are written).
- No intensity knob: darken by a child filling the box with a translucent colour.
- `glassGroup=<points>` merges and morphs glass inside it; `-exact-glass-tint` tints it.
- More than about three header buttons overflow; put the rest in one menu button.
- `tip=` (TipKit) and `sf/<name>` symbols are Apple-only. Meaning never depends on them.

## Symbols

`image "symbol:<role>"` draws SF Symbols on Apple and matching outlines elsewhere (`contract vocab symbol` lists roles: search, location, layers, filter, star, heart, share, close, checkmark, forward-chevron, alert, info, speed, finish, timer, …). Brand icons: app.forma `icons` with `sf` + `svg`. Leave the colour unsaid (tint) unless it carries status. Size with `font="-exact-title2"` so it follows text size. One stroke family per surface; filled for the active state. Never emoji or characters.

## Typography per host

Text styles map to SF Pro on Apple and Roboto on Android at the platform's sizes, so headings differ slightly (iOS title1 28 pt, Android 28 sp at level 1 but 24/22/16 below). The weight tokens give both the same hierarchy. A shared brand face (Inter, for example) closes the gap, at the cost of shipping the font.
