# Exact changes that break or change apps (December 2026)

## Moving the pin is a migration, not a bump

Exact 2 is frozen at `exact2-release` / `exact2-final` (2026-12-15); base a new pin there or on a fork branch, never on upstream `main` (Exact 3, unrelated history). Before the freeze Exact main moved fast (often 100+ commits a day), and a change can shift layout without failing a build (the
2026-12-06 safe-area change moved floating chrome silently). For each pin move:

1. Note both commits: `git -C .exact/checkout rev-parse --short HEAD` before and after `bun exact.mjs update`.
2. Read what changed, cheapest first (in `.exact/checkout`):
   - `git diff <old> <new> -- scripts/help.mjs`: new verbs, flags and drive/test ops;
   - `git diff <old> <new> -- docs/start-here.md | grep '^+.*Since'`: the dated "Since <date> the build refuses …" lines;
   - `git diff -U0 <old> <new> -- docs/agent-pitfalls.md | grep '^+'`: only the new pitfalls.
3. `bun exact.mjs contract migrate <file>` on every `.contract`, then build and read every new warning.
4. Screenshot every screen on both platforms before and after (same data, `pm clear` / test store; `exact-device-loop`)
   and compare them; anything positioned by an inset (map controls, FAB, toast, a bar you draw) first.
5. Run the full test suites and `verify ios` / `verify android`, then record the new pin and what moved in the PR.

Checked against expo/exact main `7702c0266` (2026-12-13) with its `contract` CLI. When an app's pin moves past
one of these, run `bun exact.mjs contract migrate app.contract` (each `.contract`), build, and fix what it names.
The app's own `.exact/checkout/docs/start-here.md` lists the dated ones ("Since <date> the build refuses …").

## Safe areas: content owners (2026-12-06, expo/exact#3667)

Every native host now lays each route out in its *content root*: its area less its whole safe area (status bar,
bars, home indicator). A route is already clear of the bands, so most `env()` / inset padding inside it is now
0 or doubled. Refused forms and their replacements (`contract migrate` rewrites the ones with one meaning):

| Earlier | Now |
|---|---|
| `-exact-safe-area="none"` | `-exact-safe-area-ignore="container"` |
| `-exact-safe-area="left right"` | `-exact-safe-area-ignore="container left right"` |
| `env(-exact-<region>-inset-<edge>)` | `var(--exact-<region>-inset-<edge>)` |
| `-exact-scroll-edge-effect="soft"` | `-exact-scroll-edge-effect-style="top right bottom left soft"` |
| `-exact-scroll-edge-effect="none"` | `-exact-scroll-edge-effect-hidden="top right bottom left"` |
| an authored `--exact-safe-area-inset-*` override | `-exact-safe-area-ignore`, `-exact-additional-safe-area` or your own custom property |
| `lower-safe-area-unpadded` warning | gone (the content root removed its case) |

What reads differently:

- `var(--exact-safe-area-inset-<edge>)` is the box's **own** observation: how far *that box* reaches into the band.
  Inside a route it reads 0 on every edge the route keeps cleared. A box that moves itself by it (`top`, `bottom`,
  a margin) warns `lower-value-moves-reader`.
- **Capture on an ancestor, use below.** Declare `--top="var(--exact-safe-area-inset-top)"` on a box whose border box
  reaches that edge (a route with `-exact-safe-area-ignore="container"`, or the full-height root outside every
  route for a root-level toast or app-drawn tab bar), then `top="calc(var(--top) + 8px)"` on the floating control.
  Compiles with 0 warnings on every target. `exact-design/references/layouts.md` has map, FAB, toast and bar snippets.
- `var(--exact-owner-safe-area-inset-*)` (and the other `--exact-<kind>-safe-area-inset-*` raw reads) is
  **Apple-only** now: Android, Linux, Windows and the web use its fallback, and with none the declaration is
  invalid there. Use it only with a fallback (`var(--exact-owner-safe-area-inset-top, var(--top, 0px))`), or use
  the capture above. 0.1.3 of these skills recommended it without a fallback; that is wrong on Android.
- `env(safe-area-inset-*)` on native is the document's inset, 0 under `viewport-fit="auto"`. Padding by it inside a
  route adds 0; under `viewport-fit="cover"` it clears the band twice.
- Region reads (`--exact-readable-content-*`, `--exact-safe-area-corners-*`) are unavailable on the web: give each a
  fallback (`lower-web-unavailable-read`).
- A hero under a large title: `-exact-safe-area-ignore="container top"` on the scroller,
  `padding-top="var(--exact-safe-area-inset-top)"` plus `-exact-safe-area-track="observed-max"` on the hero.
- A bar a list scrolls under: `-exact-safe-area-bar="bottom"` (web: no CSS, the JS build warns).
- Native scroller insets directly: `-exact-scroll-content-inset`, `-exact-scroll-inset-adjustment`,
  `-exact-scroll-*-indicator-insets`.

Source: `docs/recipes/safe-areas.md`, `docs/contract-for-agents.md` ("Length calculations and safe areas"),
`docs/agent-pitfalls.md` (Layout).

## Smaller language changes

- **Logical sides.** `padding-inline-start`/`-end`, `margin-inline-*`, `inset-inline-*` are admitted and mirror in
  RTL; mixing one with a physical side of the same pair on a node is refused (`lower-logical-sides`). Block forms
  (`padding-block`, `margin-block`, `inset-block`) stay refused.
- **Routes need a definite size on native.** A route sized only by flex (`position="relative" flex=1 min-height=0`)
  scrolls on the web but grows to its content on native: `position="absolute" inset=0` or `height="100%"`
  (`lower-route-flex`).
- **`dialog` ids are unique among mounted dialogs**: a literal `id` in a shared component or under a `for` is refused
  (`lower-duplicate-id`); build it from a prop or the row key.
- **Custom properties hold lengths only.** A colour that varies by subtree is an app.forma axis plus
  `-exact-mode="axis=value"` on the subtree.
- **`::backdrop`** of a modal dialog takes `background-color` (its alpha is the dim) and `backdrop-filter` (blurs the
  window beneath); `opacity` there is refused.
- **Animatable:** `visibility` joins the transition list (translate, scale, rotate, opacity, colours, `box-shadow`,
  SVG geometry, numeric `height`, font axes, `filter`).
- **Layout transitions:** children ride with a moving parent; a child or neighbour whose own place or size changes
  snaps unless it carries `-exact-layout-transition` too (share one `style`). A native `button` animates only its
  centre.
- **iOS `backdrop-filter`** draws UIKit's `.dark` blur in the dark appearance (it was always `.light`, greying dark
  content) since 2026-12-09.
- **Android `role="menu"` popovers** with `backdrop-filter` blur what is behind their window (expo/exact#4162).
- **Module calls that return nothing** (`setAppShortcuts`, `requestReview`) are no-ops with one journal line on hosts
  the module marks `unsupported`; in `app.ts` they reject with `NotSupportedError`.

## Tooling

- `verify android` now checks light and dark, reads `tree --ax`, re-reads at the largest text size (in-process
  fontScale 2.0) and plays a real-touch scroll probe (`host/android/feel`): `scrolling: like Android` or findings.
- `dev --phone <udid|name>` (or `EXACT_PHONE`): the dev loop's `i` key builds for and launches on that iPhone (macOS).
- Android APK drives: `rotate <orientation>` and `background <ms>`; Android film is still refused.
- `test web --jobs <n>` (parallel workers, default min(CPUs, 4)) and `--no-cache` / `EXACT_NO_CACHE=1`.
- `android --abis` also takes `armeabi-v7a`.
- Expo Observe is built in (`launch: ["observe"]` in app.json; recipe `observe`).
- Docs site: since 2026-12-15 the site and the docs MCP serve Exact 3; Exact 2 pages live under `/docs/exact2/…` (`https://exact.expo.dev/docs/exact2/llms.txt`).
