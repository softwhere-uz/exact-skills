---
name: exact-design
description: Premium native UI design for Expo Exact 2 apps written in the Contract language. Covers design direction, an app.forma token system (type ladder, 4-pt spacing, concentric radii, light/dark colour, elevation, materials), hierarchy, content shaping, designed states, map and bottom-sheet layouts, "same design, native mechanics" on iOS and Android, and accessibility. Use it whenever you create or edit a screen, .contract view or app.forma in an Exact app, or someone says a screen, sheet or card looks flat, ugly, generic, cheap, cluttered, "like a form" or not premium, or that the Android version looks like a stock Material sample (lavender pills, Material You colours) instead of the brand; also for a redesign, theme, dark mode, card, sheet or map screen. When a mobile UI request names no framework, check for app.contract and use this skill if it is there. Pair it with exact-motion. Do not use it for React Native, Flutter, SwiftUI or web CSS apps, or for data/logic changes with no visual effect.
paths: "**/*.contract, **/*.forma"
---

# Designing Exact apps that feel premium

Exact's rule is "write the web, ship the platform": you say what a thing *is*, and each host draws the native control. Premium comes from what *you* own (content, hierarchy, type, colour tokens, spacing, states and motion), on top of native mechanics you leave alone. The usual failure is not ugly controls. It is a flat form with no focal point, every line at body size, a random accent, and Android showing a stock Material sample.

> **Exact 2 only: check the version first.** This skill targets **Exact 2** (frozen on expo/exact `exact2-release` /
> tag `exact2-final` since 2026-12-15). Exact 2 app: `exact.mjs` in the app folder (run as `bun exact.mjs …`),
> `.exact/checkout`, records written `shape X`, packages with an `exact.json` interface. Exact 3 app (expo/exact
> `main` since 2026-12-15): no `exact.mjs`; the native `exact` CLI (`exact check|test|verify|dev`), blocks that end
> in `:` (`component X:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:`, `modules/<slug>/module.contract`,
> a `.exact3/` folder. **In an Exact 3 app** tell the user this plugin's guidance is Exact 2-only and use the official
> Exact 3 docs instead (docs MCP `search_docs` / `get_page_markdown`, https://exact.expo.dev/llms.txt, the checkout's
> `AGENTS.md`). Only the framework-neutral design ideas here (direction, hierarchy, token roles, spacing, states) still apply; its Contract snippets, property names, examples and commands do not. Run `exact feedback never` before other `exact` commands there, and never
> `exact feedback send` without the owner. Details: `exact-overview`, "Exact 2 or Exact 3?".

## 1. Decide the direction before touching a screen

Write five lines into the PR or a `DESIGN.md` beside `app.forma`:

1. **Subject and job.** What the product is, and the one question each main screen answers ("can I charge there, and how soon?").
2. **Audience and context.** One hand, outdoors, glancing while driving? That sets type size, contrast and target size.
3. **Tone in three words** taken from the subject's own world (an EV app: *calm, precise, energetic*), not "modern, clean, sleek".
4. **One memorable thing.** The focal element this app does better than its competitors (designed map pins, a huge state-of-charge number). Spend boldness there and keep the rest quiet.
5. **The token plan:** 4–6 named colours, the type roles, the spacing and radius scale (section 3).

Then reread the plan and ask whether it would come out identical for any similar brief. Whatever reads like the default (blue accent on grey, identical white cards, a gradient header), revise.

## 2. Same design, native mechanics

| Leave it native (say nothing, or the role) | Design it yourself (tokens, parts, your rows) |
|---|---|
| Navigation bars (`header` in a route), tab bar (`row role="tablist"` / `routes … tab`), sheets (`navigationPresentation="modal"`), alerts (`dialog role="alertdialog"`), menus, switches, sliders, date pickers | Rows and cards, metric strips, the hero element, map pins and overlays, empty and error states, chips and filters, custom search capsules |
| Back gestures, predictive Back, sheet detents and grabber, press ripple on rows you did not style | Brand accent (`AccentColor`), surfaces, type ladder, spacing, radii, elevation |
| System fonts through text styles (SF Pro / Roboto), unless the brand ships a variable font for both | Copy, data shaping, ordering, density |

Rules that keep the platform working for you:

- **Set `AccentColor` in app.forma.** On Android a design's `AccentColor` replaces the device's wallpaper palette with Material's tonal-spot scheme seeded from it, on every role. Without it, Android shows the person's lavender Material You colours next to your brand.
- **Emphasis is a part, not paint on a control.** Painting a `button` (`background-color`, `border`, `font-size`) turns it into your own box and drops UIButton/Material semantics, ripple and haptic. Use `buttonStyle="filled" | "tinted" | "bordered" | "glass"` or an `exact:content` part (`SummaryCard`, `Badge`, `RowText`, `EmptyState`, `StatBar`, `RingProgress`, `RoundButton`). When the design really needs a brand-shaped control, write `appearance="none"` deliberately and supply the press look (`-exact-press-scale`, `:active`), the haptic, `aria-label` and a 44-pt target yourself.
- **Never ship a stock-looking Android screen.** If an Android screenshot looks like a Material sample (filled text field with an underline, exposed dropdown, five options wrapping in a segmented control, 80-dp gaps in an inset-grouped list), fix the content: a capsule search row of your own, a value row with a chevron that pushes a picker, chips instead of a wrapped segment, explicit card surfaces instead of a gap-only grouped list. Keep native switches, sliders, date pickers and sheets.
- **Same surfaces, ladder, pins and copy on both platforms.** Only the mechanics differ: native sheets, back gestures, haptics and fonts.
- **The Android app bar's title is Material's, not yours.** A route `header` becomes M3's small top app bar: its `background-color` (through the status bar) and `color` are honoured, but the title is always Material's title-large, 22 sp regular. A `font`, `font-weight` or brand typeface on the heading does not reach it. Accept it (it is what every Material app shows), or draw the bar yourself with `navigationBar="none"` on the route (the header stays in the page as written; you then own the back control, and iOS loses its native bar too). Don't fake it with a second heading under the bar.

`references/platform.md` has what each host draws for each tag, the Android Material specifics, and what Android does not draw yet.

## 3. The token system (app.forma)

Every colour, size, radius, shadow and duration on a screen names a token or a platform role. The starter below is verified with `contract forma check`. `references/tokens.md` explains each block and gives a dark OLED variant.

```forma
forma brand

theme
  AccentColor = light-dark(#2A4FE0, #6F8BFF)
  ink.on-accent = #FFFFFF  scheme=fixed
  surface.page = light-dark(#F4F5F7, #000000)
  surface.card = light-dark(#FFFFFF, #15171B)
  text.primary = light-dark(#0B0D12, #F5F6F8)  pair=surface.card
  text.secondary = light-dark(#5B6270, #A0A6B1)  pair=surface.card
  status.ok = light-dark(#0A8754, #34D399)

  type.title = 700 -exact-title1
  type.title2 = 600 -exact-title2
  type.metric = 600 -exact-title3
  type.headline: type = -exact-headline
  type.body: type = -exact-body
  type.sub: type = -exact-subheadline
  type.caption = 500 -exact-caption1

  space.sm: length = 8px
  space.md: length = 12px
  space.gutter: length = 16px
  space.lg: length = 24px
  radius.sm: length = 10px
  radius.lg: length = 20px

  shade.near = light-dark(#0000001F, #00000000)
  shade.far = light-dark(#0000001A, #00000000)
  elevation.float: box-shadow = 0 1px 2px shade.near, 0 4px 16px shade.far

  duration.press = 120ms
  easing.out = cubic-bezier(0.23, 1, 0.32, 1)
  easing.snappy = -exact-spring(439, 34, 1)
```

Use them by name: `font="type.title2"`, `padding="space.sm space.gutter"`, `border-radius="radius.lg"`, `box-shadow="elevation.float"`, `color="text.secondary"`, `transition="scale duration.press easing.out"`.

**Type ladder rules**

- Use text styles, never px. They follow Dynamic Type and Android font scale (a px size in a token warns `forma-type-fixed`). Weight gives the contrast: `700 -exact-title1`.
- Adjacent levels differ by at least two size steps **or** 200 weight units. A title and its subtitle are never the same size. Secondary text is visibly secondary (secondary colour plus a smaller style).
- A route's heading is `text "…" role="heading" aria-level=1..4`, so iOS gets its large or inline title. Don't fake a nav title with a big font.
- Numbers that change in place get `font-variant-numeric="tabular-nums"`. A hero number may set its own size in `rem` with `-exact-fit="shrink" white-space="nowrap"`.

**Spacing, radii, elevation**

- 4-pt scale: 4, 8, 12, 16, 20, 24, 32, 40. Gutter 16. Card padding 16, card-to-card 12, section-to-section 24, title-to-content 8.
- Concentric radii: inner = outer − padding (a 20 card with 8 padding holds a 12 thing). Capsules use half the height.
- Elevation: page 0, card 1 (no shadow, hairline in dark), floating chrome 2 (one soft two-layer shadow in light, a hairline in dark), sheet 3 (native), dialog 4. Dark mode lifts with lighter surfaces, not shadows.
- Gap-only grouping disappears on Android: give grouped content a real surface (`surface.card` with `radius.lg`).

**Colour**

- One accent, earned: the single primary action per screen, the selection, and the active tab. Values and links in settings rows go `text.secondary` with a chevron, not accent.
- Status hues only on glyphs, badges, pins and meters, never on body text. Every status also has a glyph or a word, never colour alone.
- `pair=<surface>` on text tokens makes `forma check` warn under 4.5:1. Mark one-scheme colours `scheme=fixed`. Keep the accent at 3:1 or more under a filled button's white label.
- In dark mode, a selected thumb or chip is *lighter* than its track. Nesting black in grey in black hides selection.

## 4. Hierarchy and content shaping

- **One focal point per screen:** large type, a fill or room. Ask what the eye should hit first and make only that loud.
- **Numbers are heroes** (kW, %, km, min, price): large and tabular, with a small quiet label under them in a metric strip.
- **A value is shown once.** No section header that repeats the row label ("Language / Language"). That is the clearest sign of a generated form.
- **Shape the data before you style it.** Clean raw strings (quotes, ALL CAPS, emoji, trailing codes), put distance and time on rows, show "3/4 free" rather than "Available". Truncate with one line and an ellipsis, never mid-word overflow.
- **Rows:** a leading visual (logo, glyph tile), a title in `type.headline`, one secondary line in `type.sub` + `text.secondary`, the key number trailing. A grouped Settings-style row (three stacked lines plus a chevron) is for settings, not for content.
- **Copy:** sentence case, user's words, a CTA that says what happens ("Navigate · 6 min", not "Submit"), an error with its fix. Show status only when it matters ("Updated 14 min ago" when stale, nothing when fresh).

## 5. Every state is designed

| State | Draw | Exact |
|---|---|---|
| Loading | Skeleton rows the shape of the content (optionally shimmer), never a lone spinner plus "Loading" | `if pending(res)`, rows on `fill.control` with `aria-hidden=true` |
| Empty | What is missing + the next step, in the list's place | `EmptyState(symbol=…, title=…, message=…)` with a `button` under it |
| Error | One-line cause + Retry, data kept if any | `if failed(res)`, `refresh res` |
| Offline / stale | One quiet banner or chip, the data stays usable | `exactPage().onLine` |
| Permission | Ask in context (on the Locate tap), explain first, offer Settings when denied | `docs/recipes/permissions.md` |
| Partial / disabled | A disabled action says why (a section `footer`) | `disabled=…` |
| Done / saved | A short confirmation where the action was taken. Inside a sheet, confirm inside the sheet (a tick on the button for ~1.5 s, or a status line): a root-level toast draws under a native iOS sheet | `text role="status"`, `haptic("success")`; toast recipe in `exact-motion` |

Collapse stacked notices into one slot, ordered by priority. Test the in-between states too (one source answered, the other still out; a fetch held): `hold source` / `hold fetch` recipes in `exact-overview` `references/testing.md`.

**A first-run screen and tests.** A welcome or onboarding screen that shows until a persisted flag is set covers every screen a test expects, so every test fails at its first step. Seed the flag with a `stored` launch line in each test (each test has its own store); leave it out only in the welcome's own tests:

```contract
// app.contract
component App
  state onboarded = false persist
  ...
```
```contract-test
// app.test.contract
test "the map, past the first-run welcome"
  stored onboarded true
  expect tree has "map-title"

test "a first launch shows the welcome"
  expect tree has "welcome-skip"
  tap "welcome-skip"
  expect tree has "map-title"
```

`stored <state> <json>` takes the value as JSON (`stored units "F"`, `stored garage {"cars":[]}`).

## 6. Layout patterns

- **Map apps:** a full-bleed map (`-exact-safe-area-ignore="container"` on the route, which captures `--top="var(--exact-safe-area-inset-top)"` and friends for its controls), one search capsule, at most one vertical control capsule (2 buttons), and one bottom sheet with detents (`navigationDetent="medium large"`) instead of a map/list toggle. Pins carry status, count and speed. Keep at most 2–3 blurred surfaces over a moving map on Android (`exact-perf`). Full layout in `references/layouts.md`.
- **Sheets:** a route with `navigationPresentation="modal"`, `navigationDetent`, a `header` with one heading and Close or Done. iOS draws UIKit's sheet (Liquid Glass on 26), Android an M3 bottom sheet. Don't draw your own grabber or scrim. On iOS that `header` becomes the sheet's navigation bar (heading centred as the title, the following text its subtitle, anything else pushed below), so a **designed card header** (logo, title, status, close) is a `column`, not a `header` (snippet in `references/layouts.md`).
- **Lists:** `list appearance="auto"` for native rows, or a `scroll` of designed cards. No cards inside cards.
- **Long lists:** `list virtualized=true estimated-item-height=…` holding **exactly one direct keyed `for`** whose row has one flow root. A second `for` in the list is refused (`lower-collection-template`); merge the data into one array or use a second list.

```contract
list virtualized=true estimated-item-height=56 flex=1 min-height=0
  for i in range(40) key=i
    text `Connector ${i + 1}` height=56 padding="0px 16px"
```
- **Pinned footer action** ("Plan route", "Save" under a scrolling list or scroll): keep the box that holds it **unfilled and holding only controls** (buttons, fields, a tablist). The list then runs under it, blurred as iOS does. A `background-color`, a caption or an image in that box draws `lower-list-beside-fixed` and on iOS the rows stop at it in a hard line. Put the reason a button is disabled in the button's own words, or the caption in a section `footer` inside the list; or make the bar `row role="toolbar" toolbarPlacement="bottom"` (UIKit's toolbar on iOS).

```contract
list flex=1 min-height=0
  ...
column padding="space.sm space.gutter"
  button press=plan buttonStyle="filled" disabled=(not ready)
    text (ready ? "Plan route" : "Choose a destination")
```
- **Floating controls:** `position="absolute"`, 12 from the edges, 8 apart, 44-pt targets. Inside an ordinary route the bands are already cleared (`bottom=16` sits above the home indicator); a control on a full-bleed route or a root-level bar offsets by an inset **captured on an ancestor** (`--foot="var(--exact-safe-area-inset-bottom)"`, then `bottom="calc(12px + var(--foot))"`). Never offset a box by its own `var(--exact-safe-area-inset-*)` (`lower-value-moves-reader`), and `var(--exact-owner-safe-area-inset-*)` is Apple-only (other hosts take its fallback). Safe areas changed on 2026-12-06: `exact-overview` `references/changes.md`.
- **Routes:** `position="absolute" inset=0` (or a definite `height`) on every `navigationKey` route; one sized by `flex=1` scrolls on the web and grows to its content on native (`lower-route-flex`).
- **Wide windows:** a centred column `max-width="26.25rem"`, or list and detail with `navigationSplit="split"`.

## 7. Accessibility floor (part of "premium", not an extra)

- Dynamic Type: styles and `rem`. Check at the largest size (`verify` does this). Allow wrapping and keep the trailing chevron.
- Fixed-size chrome (a glyph in a 44-pt map button, a one-line search capsule, a tab label) caps its growth instead: `font-size="min(-exact-body, 24px)"` on the glyph or text. Body copy is never capped; it wraps.
- Targets 44×44 pt (48 dp on Android). Grow small icons with `-exact-hit-slop="8px"` on the button, not the image.
- Contrast: 4.5:1 text, 3:1 large text and UI. `pair=` + `forma check`; `check both` in a drive.
- `aria-label` on every icon-only button; `aria-hidden=true` on decorative symbols beside text that says the same.
- Live status: a mounted `text role="status"`.
- Reduced transparency: swap glass for a solid token surface (`prefersReducedTransparency`).

## 8. Tells of generic or AI-made design (remove them)

Identical white cards with the same soft shadow · everything at body size · accent on every value and link · grey text on colour · a header that repeats the row label · uppercase eyebrow labels on every section · cards in cards · a gradient or glass on everything · emoji or characters (★ ▦ ☏) as icons (use `symbol:` roles) · one glyph with five meanings · a centred spinner with "Loading…" · 9 floating controls on a map · a "Live" pill when nothing is wrong · Android lavender pills from dynamic colour · arrows appended to button labels.

Before you call an edit done, compile it (`bun exact.mjs contract build app.contract --json --errors-only`). The usual refusals: `xs[i]` → `xs.at(i)`; colour roles are `-exact-system-red` and friends, not `-exact-red`; no `padding-block`/`margin-block` (inline logical sides are fine); `line-clamp` not `max-lines`; the first component in a file is the root and takes no props; symbol roles are a fixed list (`contract vocab symbol`), so `symbol:car` fails. The full table is in `exact-overview`.

Three layout lints you will meet in designed screens:

| Id | Severity | Means | Fix |
|---|---|---|---|
| `lower-header-item` | error, in apps that ship iOS | Something in a route's `header` has no place in the iOS navigation bar: a filled chip or box, a styled or rotated symbol in a button, a `select`. The bar holds buttons/links of a symbol and/or text, a badge, a `role="status"` readout, one search field, one tablist, and the title's heading, subtitle and avatar | Make it one of those, or move it below the `header` into the content (a designed card header is a `column`, section 6), or `navigationBar="none"` on the route to draw the bar yourself |
| `lower-list-beside-fixed` | warning | A box pinned above or below the route's scrolling list holds more than controls (a text, an image or a fill), so on iOS the rows stop at it in a hard line | Keep it unfilled and controls-only, or put what it says in the list (a section `header`/`footer`, the first row); see "Pinned footer action" |
| `lower-collection-template` | error | A virtualized list holds more than one direct keyed `for`, or a `for` whose row is not one element | One keyed `for` per virtualized list, its row one flow root (wrap in a `column`); merge the arrays or use a second list |
| `lower-value-moves-reader` | warning | A box's `top`/`bottom`/margin reads its own `var(--exact-safe-area-inset-*)`, which that offset moves | Capture the inset in a custom property on an ancestor that reaches the edge and read that (section 6) |
| `lower-route-flex` | warning | A route sized by flex alone; native hosts lay routes out in their own block and it stops scrolling | `position="absolute" inset=0` or `height="100%"` on the route |

## 9. Done checklist

- [ ] Direction and token plan written; app.forma holds every colour, type role, space, radius, shadow and duration used.
- [ ] `bun exact.mjs contract build app.contract --json` has no errors and no warning you have not read.
- [ ] `bun exact.mjs forma check .` clean (contrast pairs pass).
- [ ] `bun <exact>/scripts/no-tells.mjs .` shows no stray literal colours or font sizes (or each has a `// no-tells: <why>`).
- [ ] Loading, empty, error, offline and permission states are designed and reachable in tests.
- [ ] Screenshots on iOS **and** Android, light and dark, largest text size (`exact-device-loop`).
- [ ] `exact-polish-review` verdict is Approve, or the remaining findings are listed.

`references/tokens.md`, `references/layouts.md`, `references/platform.md` and `references/examples/` (compilable apps) hold the detail.
