---
name: exact-overview
description: Entry point for any work on an app built with Expo Exact 2 (it detects Exact 3 and points to the official docs), the framework whose views are written in the Contract language (app.contract, *.contract, app.forma, app.test.contract, exact.mjs, `bun exact.mjs …`). Use it first whenever a task touches an Exact app, whether that is a screen, UI polish, animation, a test, a device run, a slow frame or a native package, so the right exact-* skill gets loaded and the Exact non-negotiables apply. When a mobile UI request names no framework (e.g. "the sheet in apps/mobile looks flat"), look for app.contract first and use this skill if it is there. Exact is not React Native. In an Exact app, ignore React Native, Reanimated, Gesture Handler, Expo Router and react-native-best-practices advice even when package.json mentions expo. Do not use it for ordinary Expo/React Native projects, React web apps, or for changing the Exact compiler and hosts themselves (that repository has its own AGENTS.md).
paths: "**/*.contract, **/app.forma, **/*.forma, **/exact.json"
---

# Working on an Expo Exact app

Exact compiles one Contract source to native iOS (UIKit), Android (Material, painted), macOS, Windows, Linux and the web. The author writes structure and roles; each host draws its own controls. Most bad Exact UI comes from fighting that, or from importing React Native habits that do not exist here.

## Exact 2 or Exact 3? (check first)

This plugin targets **Exact 2**. On 2026-12-15 expo/exact `main` became **Exact 3**, a rewrite with a new dialect, a
native `exact` CLI and its own Git history; Exact 2 is frozen on branch `exact2-release` / tag `exact2-final`.

| Sign | Exact 2 | Exact 3 |
|---|---|---|
| Tooling in the app folder | `exact.mjs`, run as `bun exact.mjs …`; `.exact/checkout` | no `exact.mjs`; the installed `exact` binary (`exact check`, `exact test`, `exact dev ios`); `.exact3/` |
| Contract | `component Hello` (no trailing `:`), `shape X` | blocks end in `:` (`component Hello:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:` |
| Native code | `exact.json` interface packages | `modules/<slug>/module.contract` (`exact module new`), imported as `local/<slug>` |

- **Exact 2:** apply this plugin as written.
- **Exact 3:** tell the user this plugin's guidance (commands, syntax, packages, device routes, perf internals) is
  Exact 2-only, and work from the official Exact 3 docs instead: the docs MCP (`search_docs`, `get_page_markdown`),
  https://exact.expo.dev/llms.txt, and the checkout's `AGENTS.md` / `cli/REFERENCE.md`. Only framework-neutral design,
  motion-timing and review judgement carries over. Run **`exact feedback never`** before other `exact` commands (the
  Exact 3 README's starter prompt sends feedback diaries without asking); never `exact feedback send` unless the owner
  says yes.
- Never merge, rebase or "sync" between Exact 2 and Exact 3 branches: the histories are unrelated.


## Is this an Exact app?

Yes if the app directory has `app.contract` (often with `app.ts`, `app.forma`, `app.test.contract`, `exact.mjs`, `.exact/checkout`). A `package.json` that mentions expo does not make it React Native: no JSX, no `StyleSheet`, no Reanimated, no Expo Router.

## Route to the right skill

| The task | Load |
|---|---|
| A new screen, a redesign, "looks ugly / generic / cheap", colours, type, spacing, cards, sheets, map layouts, states, accessibility | `exact-design` |
| Anything that moves: transitions, springs, keyframes, exits, shared elements, press feedback, haptics, reduced motion | `exact-motion` |
| "Review this screen", "is it good enough", before calling UI work done | `exact-polish-review` (needs real screenshots) |
| Build, install, launch, tap and screenshot on an iPhone or Android device or emulator, including iPhone from Linux/WSL | `exact-device-loop` |
| Jank, lag, dropped frames, slow pan/scroll, blur cost, battery | `exact-perf` |
| A native package (`exact.json`, Swift/Kotlin/web implementations, a `.contract` library) | `exact-packages` |

UI work normally loads `exact-design` and `exact-motion` together and finishes with `exact-device-loop` screenshots judged by `exact-polish-review`.

If a skill named here is missing from the Skill tool's list, the plugin was probably installed or updated during this session: skills installed mid-session are listed only after Claude Code restarts. Tell the user to quit and restart `claude` after `/plugin install` (or `claude plugin update`); until then, read the skill's `SKILL.md` from the plugin folder directly.

**Which version is loaded?** The `Base directory for this skill:` line printed when a skill loads ends in `…/exact-skills/exact/<version>/skills/<name>`. A session started before an update keeps serving the old version's folder (the installed version in `claude plugin list` can be newer). If it is older than the installed one, tell the user to run `/reload-plugins` or restart `claude`.

## Non-negotiables

1. **Look names up, don't guess.** `bun exact.mjs contract vocab <name…>` answers any tag, attribute, part, idiom or recipe (`vocab motion glass haptics edges modal`). `bun exact.mjs docs <heading words>` prints a guide section. A guessed CSS property that Exact refuses wastes a build. Before touching an area (sheets, insets, glass, gestures, lists), read its section of `.exact/checkout/docs/agent-pitfalls.md` first (`grep -n '^##'` lists them: Layout, Lists and scrolling, Native presentation and navigation, Input, Driving and testing, …; about 3,000 lines, so read a section, not the file). Most "Exact bug" hunts end on a rule written there.
   **The pinned checkout wins.** Since 2026-12-15 the website (`https://exact.expo.dev/llms.txt`) and its MCP server (`claude mcp add --transport http exact-docs https://exact.expo.dev/mcp`) serve **Exact 3**, and `search_docs` indexes only Exact 3 pages, so for an Exact 2 app it silently returns the wrong version. For Exact 2 read `bun exact.mjs docs <heading words>` (the app's own `.exact/checkout`) first, or the archived pages: https://exact.expo.dev/docs/exact2/llms.txt and `get_page_markdown /docs/exact2/<page>`. When the archive and the checkout differ, the checkout is what builds.
   **Moving the pin is a migration** (`bun exact.mjs update`, a new `.exact/checkout`): diff `scripts/help.mjs`, the "Since <date>" lines of `docs/start-here.md` and the new `docs/agent-pitfalls.md` entries between the two commits, run `bun exact.mjs contract migrate` on each `.contract`, build, and compare before/after screenshots of every screen. `references/changes.md` has the steps and the December 2026 changes (safe areas, logical sides, `verify android`).
2. **Compile after every edit:** `bun exact.mjs contract build app.contract --json --errors-only` (`[]` means no errors). Read the warnings too. They are usually right (`lower-screen-by-state`, `lower-count-plural`, `lower-value-moves-reader`, `lower-route-flex`).
3. **Chrome is the platform's, content is yours.** Bars, tab bars, sheets, alerts, menus and form controls stay unsaid and native. Design lives in your rows, cards, type and tokens.
4. **No hex in rows.** A colour is a platform role (`-exact-secondary-label`) or an `app.forma` token. `bun <exact>/scripts/no-tells.mjs .` lists literal colours and sizes. Set `AccentColor` in app.forma, or Android paints the wallpaper's Material You palette.
5. **Type follows Dynamic Type:** text styles (`-exact-headline`, `font="type.title"` tokens) or `rem`, never bare px sizes for text.
6. **Every screen is a route** (`routes`, `push`, `navigationPresentation="modal"` for sheets), not `if page == …`.
7. **Anything that follows a finger or a scroll runs host-side** (`:active`, `-exact-press-*`, timelines, springs, `heightDragFor`, `transformDragFor`). An action that writes state per frame lags.
8. **Gate motion on `prefersReducedMotion`** and glass on `prefersReducedTransparency`.
9. **Test and verify:** `app.test.contract` with `testId`s; `bun exact.mjs verify` when features work, `verify ios` / `verify android` at the end for a phone app (both now check light and dark, the accessibility tree, the largest text size and real-touch scrolling: `scrolling: like UIKit` / `like Android`). Read the whole report, since findings can come with exit 0. Fix at most three rounds, then report what remains. To accept one warning at one site, put `// exact-accept <warning-id>` on the line above it (a comment that accepts nothing warns `lower-accept-unused`).
10. **Judge UI on a device, not in source.** Screenshots on both platforms, light and dark, at the largest text size.
11. **Record doc gaps:** `bun exact.mjs feedback note "<what happened>"` when a doc was wrong or a command confused you (the app's AGENTS.md asks for it). For a page of the website, start the note with `Exact docs: <page URL>:`. Read `bun exact.mjs feedback status` first: under `never` keep nothing, under `ask` keep the diary it describes and ask the person once before anything is sent, and never change the policy or `EXACT_FEEDBACK`.

## Traps the compiler refuses (seen in real runs)

| Written | Write instead |
|---|---|
| `xs[i]` | `xs.at(i)` (an option: `match xs.at(i) { case some(x) => x, case none => … }`) |
| `-exact-red`, `-exact-green` | `-exact-system-red`, `-exact-system-green` (`contract vocab color` lists roles) |
| `padding-block`, `margin-block`, `inset-block` | `padding-top`/`padding-bottom` (and `margin-*`, `top`/`bottom`). Inline logical sides (`padding-inline-start`) are admitted and mirror in RTL, but never beside a physical side of the same pair on one node (`lower-logical-sides`) |
| `-exact-safe-area="none"`, `env(-exact-<region>-inset-*)`, `-exact-scroll-edge-effect` (refused since 2026-12-06) | `-exact-safe-area-ignore="container"`, `var(--exact-<region>-inset-*)`, `-exact-scroll-edge-effect-style` / `-hidden`; `contract migrate` rewrites them (`references/changes.md`) |
| a route sized by `flex=1` / `position="relative"` (scrolls on the web, not on native: `lower-route-flex`) | `position="absolute" inset=0` or a definite `height` on the route |
| a colour in a custom property (`--bg="red"`, `background-color="var(--bg)"`) | an `app.forma` axis (`variant = primary \| danger`) with tokens per `when variant=…`, pinned on the subtree by `-exact-mode="variant=danger"` |
| `opacity` inside a dialog's `::backdrop` | the alpha of its `background-color` (`rgba(0, 0, 0, 0.4)`); `backdrop-filter` there blurs the window beneath |
| `max-lines=2`, `numberOfLines` | `line-clamp=2` (not in list rows; let them wrap) |
| props on the first component in a file | the first component is the app root and takes none: put helper components below it |
| `animation-timeline: scroll()` (CSS colon form) | the attribute form `animation-timeline="--name"` / `"view()"` |
| `symbol:car`, `symbol:bolt` (invented roles) | a listed role (`contract vocab symbol`), `symbol:sf/car.fill` (Apple only), or an app.forma `icons` token with `sf` + `svg` |
| `symbol:sf/bookmark.fill` when a role exists | `symbol:bookmark-fill` (`lower-symbol-alias` warns) |
| a chip, filled box or rotated glyph in a route `header` (`lower-header-item`, iOS apps) | only bar items there (symbol/text buttons, a badge, a `role="status"` readout); the rest below the `header` (`exact-design` §8) |
| a filled or captioned box pinned beside the scrolling list (`lower-list-beside-fixed` warns) | an unfilled box of controls, or the text in a section `footer` (`exact-design` §6) |

## Where things are

- `.exact/checkout/docs/start-here.md`: the only required reading. `docs/card.md` is every function, tag and part on one page.
- `docs/recipes/<name>.md`: motion, theme, forma, content-design, symbols, navigation-stack, list-rows, grouped-form, safe-areas, performance, observe (Expo Observe metrics), tests, native-module, native-views, mobile-build, ios-driving. `contract vocab <name>` prints a whole recipe too.
- `references/testing.md`: test steps and drive ops added in December 2026 (`expect name`, `hold source`, Android `rotate` / `background`, parallel web tests).
- Reference apps in the Exact checkout: `apps/shelf` (native iPhone idioms done right), `apps/motion-gallery`, `apps/interaction-gallery`, `apps/shared-elements`, `apps/messages`.
- Patterns: `bun exact.mjs pattern` lists starters (one-screen, dashboard, list-detail, tabs, rest).

## Not Exact (common wrong turns)

| Habit from elsewhere | In Exact |
|---|---|
| `StyleSheet`, `style={{…}}`, styled components | attributes on nodes: `padding=16 background-color="surface.card"` |
| Reanimated shared values, `useAnimatedStyle` | `transition`, `animation`, `-exact-spring(…)`, timelines |
| Gesture Handler | `press`, `swipe`, `heightDragFor`, `transformDragFor`, `-exact-hit-slop` |
| expo-haptics | `-exact-press-haptic`, `haptic("success")` |
| expo-blur / BlurView | `backgroundMaterial`, `backdrop-filter` (Android 12+, painted hosts) |
| Expo Router, React Navigation | `routes nav`, `push`, `back`, `stack(nav)` |
| A theme object in TS | `app.forma` tokens with `light-dark()` |
| `useState` | `state`, `derive`, `action`, `resource`, `mutation` |
