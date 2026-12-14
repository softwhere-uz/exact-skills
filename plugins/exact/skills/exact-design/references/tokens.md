# app.forma tokens: a full starter and the rules behind it

Contents: 1. Syntax you need · 2. Full starter · 3. Type ladder · 4. Colour rules · 5. Modes (Dim/Black) · 6. Checking

## 1. Syntax you need

- File: `app.forma` beside `app.contract`, starting `forma <name>`, then `theme` (and optionally `axes`, `dials`, `icons`).
- Colour: `name = light-dark(#light, #dark)`. One-scheme on purpose: `name = #FFFFFF  scheme=fixed` (unmarked warns `lower-colour-one-scheme`).
- Contrast pair: `text.secondary = light-dark(…)  pair=surface.card` makes `forma check` warn under 4.5:1.
- Typed tokens: `name: length = 16px`, `name: type = -exact-body`, `name: box-shadow = 0 1px 2px shade, 0 4px 16px shade2`, `name: number = 0.97`, `name: family = ui-monospace`.
- Type shorthand: `[weight] <size>[/<line-height>] [family]`, e.g. `700 -exact-title1`, `-exact-body/1.35 "InterVariable"`, `600 -exact-subheadline family.text`.
- Motion: dotted names only (`duration.fast`, `easing.out`), one value each (no `when`). Easings: keywords, `cubic-bezier(…)`, `steps(n, jump-end)`, `-exact-spring(stiffness, damping, mass)`.
- Lengths are px, `rem`, `em` or a named length; `calc()` takes px only for now.
- Mixing: `color-mix(in oklab, accent.fill 40%, surface.card)` folds at build.
- Icons: `icons` block, `icon.bolt = icon(sf "bolt.fill", svg "icons/bolt.svg")`, used as `image "symbol:icon.bolt"`. The web needs the SVG (`forma-icon-missing`).
- Platform roles stay available everywhere (`-exact-label`, `-exact-secondary-label`, `-exact-separator`, `-exact-secondary-background`, `-exact-secondary-grouped-background`, `-exact-secondary-fill`, `-exact-system-green` …; `contract vocab color` lists them). Prefer a role when the platform has one, a token when it is the brand.

## 2. Full starter (compiles; see examples/design/app.forma)

```forma
forma brand

theme
  AccentColor = light-dark(#2A4FE0, #6F8BFF)
  accent.fill = light-dark(#2A4FE0, #3D5CF0)
  ink.on-accent = #FFFFFF  scheme=fixed
  accent.wash = light-dark(#2A4FE014, #6F8BFF29)
  surface.page = light-dark(#F4F5F7, #000000)
  surface.card = light-dark(#FFFFFF, #15171B)
  surface.raised = light-dark(#FFFFFF, #1E2126)
  fill.control = light-dark(#E9EBEF, #2A2D33)
  line.hairline = light-dark(#0F172A14, #FFFFFF14)
  text.primary = light-dark(#0B0D12, #F5F6F8)  pair=surface.card
  text.secondary = light-dark(#5B6270, #A0A6B1)  pair=surface.card
  status.ok = light-dark(#0A8754, #34D399)
  status.warn = light-dark(#B86E00, #FFB547)
  status.bad = light-dark(#C2412D, #FF6B57)

  type.hero = 700 -exact-large-title
  type.title = 700 -exact-title1
  type.title2 = 600 -exact-title2
  type.metric = 600 -exact-title3
  type.headline: type = -exact-headline
  type.body: type = -exact-body
  type.sub: type = -exact-subheadline
  type.caption = 500 -exact-caption1

  space.xs: length = 4px
  space.sm: length = 8px
  space.md: length = 12px
  space.gutter: length = 16px
  space.lg: length = 24px
  space.xl: length = 32px
  radius.sm: length = 10px
  radius.md: length = 14px
  radius.lg: length = 20px
  radius.sheet: length = 28px

  shade.near = light-dark(#0000001F, #00000000)
  shade.far = light-dark(#0000001A, #00000000)
  elevation.float: box-shadow = 0 1px 2px shade.near, 0 4px 16px shade.far

  duration.press = 120ms
  duration.state = 180ms
  duration.enter = 260ms
  duration.exit = 180ms
  easing.out = cubic-bezier(0.23, 1, 0.32, 1)
  easing.move = cubic-bezier(0.77, 0, 0.175, 1)
  easing.snappy = -exact-spring(439, 34, 1)
  easing.smooth = -exact-spring(300, 30, 1)
```

Replace the hues with the brand's. Keep the structure: an accent, 2–3 surfaces, control fill, hairline, 2 text levels paired to their surface, status hues, then type, space, radius, elevation and motion.

## 3. Type ladder

The platform text styles give the sizes (iOS 34/28/22/20/17/17/16/15/13/12/11 pt for large-title…caption2; Android Material 28/24/22/16 sp for headings). Your tokens give weight and role:

| Token | Style | Weight | Use |
|---|---|---|---|
| `type.hero` | large-title (or a `rem` size on a readout) | 700 | The one number or title a screen is about |
| `type.title` | title1 | 700 | Detail screen title, full-height sheet title |
| `type.title2` | title2 | 600 | Sheet title at half detent, section heroes |
| `type.metric` | title3 | 600 | Metric values (tabular) |
| `type.headline` | headline | (600 built in) | Row titles, button labels |
| `type.body` | body | 400 | Body |
| `type.sub` | subheadline | 400 | A row's secondary line |
| `type.caption` | caption1 | 500 | Metric labels, badges |

Check: no two adjacent levels share both size and weight; secondary lines use `text.secondary`.

A brand face: `family.text = "InterVariable", system-ui` and `type.body = -exact-body/1.35 family.text`. The font file must ship with the app (`docs/recipes/app-json.md`, assets) on every platform. Otherwise leave the system faces, since SF Pro and Roboto at good weights already read as one product.

## 4. Colour rules

- `AccentColor` seeds Android's whole Material scheme (tonal spot) and tints iOS controls. Keep it at 3:1 or more under white (filled buttons keep white labels; `forma-contrast` warns).
- Light surfaces: page slightly grey (#F4F5F7), cards white. Dark: page black (OLED) or near-black, cards #15171B, cards inside sheets #1E2126. Elevation means lighter.
- Hairlines are translucent ink (8% light, 8% white dark) so they work on any surface.
- Status: 3–4 hues max, spread in lightness so they survive colour blindness, always with a glyph or word.
- Maps and photos that do not follow the scheme get `scheme=fixed` tokens, or `color-scheme="dark"` on the subtree.
- Glass and menus: forma has no `backdrop-filter` kind (`blur.menu: backdrop-filter = blur(24px)` fails `forma-syntax: backdrop-filter is not a kind`, checked at `7702c0266`). Keep the translucent ground as a colour token (`surface.menu = light-dark(#FFFFFFB3, #2C2F35C7)`) and write the blur literally (`backdrop-filter="blur(24px)"`) in one shared component.

## 5. Modes (Dim / Black)

```forma
axes
  dark-style = black | dim  under scheme=dark

theme
  surface.page = light-dark(#ffffff, #000000)
    when dark-style=dim: light-dark(#ffffff, #15202b)
```

`setMode("dark-style", "dim")` switches; `-exact-mode="dark-style=black"` pins a subtree; `setScheme("light"|"dark"|"system")` persists the scheme.

## 6. Checking

- `bun exact.mjs forma check .`: kinds, contrast `pair=`, fixed colours.
- `bun exact.mjs forma eval . --mode dark-style=dim`: resolved values.
- `bun exact.mjs forma tool .`: live token editor while the app runs (development).
- In a drive: `prefer prefers-color-scheme dark`, `check both`.
