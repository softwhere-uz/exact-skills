# Evaluation results (v0.1.3, 2026-12-06)

Measured with Claude Code 2.1.337 on Windows (default model), with this plugin installed at user scope next to many unrelated plugins (a large ECC skill set and Software Mansion's `react-native-best-practices`, which competes for "Expo"/"animation" prompts).

## 1. Snippet correctness

### 0.1.7

`scripts/verify-examples.sh` with the `contract` CLI at Exact 2 `7702c0266` (an ancestor of `exact2-final`):
4 apps, 0 errors, `forma check` passes. Examples are unchanged; the release adds the Exact 2/3 version gate (text
only, no trigger evals run).

### 0.1.6

`scripts/verify-examples.sh` (now giving each example an iOS/Android/web `app.json`) with the `contract` CLI at Exact
`main` 7702c0266: 4 apps, 0 errors (motion-recipes' 2 `lower-list-beside-fixed` as before), `forma check` passes.
A throwaway check showed the manifest matters: a filled box in a route `header` is `lower-header-item` with it and
nothing without it. New fragments compiled with 0 errors and 0 warnings in one app with that manifest: the sheet
with its material on a `pointer-events="none"` sibling layer and a `scroll heightDragFor` handle, `font-size="min(-exact-body, 24px)"`
on a symbol and `min(-exact-headline, 28px)` on a heading, `mask-image` on a `scroll`. `forma check` refuses
`blur.menu: backdrop-filter = blur(24px)` (`forma-syntax`). The `references/testing.md` recipes parse with
`contract test --app` against an app declaring the `stationList` source (`hold source` with a resource name instead
fails `test-source-fault`). The iOS material and press-boundary rules, the Android props decode, the painted
`record_pan_sample` hold refusal (#3907) and Android reduced motion were read in host sources at 7702c0266. Not run on
a device for this release; the pymobiledevice3 and emulator notes come from a real app's sessions (2026-12-04 to 12).

### 0.1.5

`scripts/verify-examples.sh` with the `contract` CLI built from Exact `main` at 7702c0266 (2026-12-13): before the
changes the map example failed (`lower-unknown-attr`: `-exact-safe-area` retired); after them 4 apps compile with 0
errors (map 0 warnings, motion-recipes' 2 `lower-list-beside-fixed` as before) and `forma check` passes. The new
FAB (`bottom=16` in a route), root-captured `--foot` toast and floating bar, and the nested owner fallback compiled
in a throwaway app with an iOS/Android/web `app.json`: no errors, no warnings. The compiler trap table was re-run
(`xs[i]`, `-exact-red`, `max-lines`, `symbol:car`, 3D `transform`: refused; `padding-inline`: now admitted;
`margin-block`: refused; `visibility` transition: admitted). Not run on a device for this release: the
captured-inset layout on Android/iOS, `verify android`'s new probes, Android `rotate`/`background`.

### 0.1.3

`scripts/verify-examples.sh` with the `contract` CLI built from Exact `main` at 48b1b10db (2026-12-05): 4 apps compiled with 0 errors, `forma check` passed. Exact main's new `lower-value-moves-reader` lint flagged the map example's safe-area offsets; with `var(--exact-owner-safe-area-inset-*)` it has 0 warnings (the 2 `lower-list-beside-fixed` in `examples/motion-recipes` remain, as at 0.1.0). The fragments added in 0.1.3 (the tick on a sheet's button with `haptic("success")` and a `task … after(1500, …)`, the floating bar hidden on `exactViewport().keyboardHeight > 0`, `navigationDetent="fit-content large"` and `"medium fit-content"` on a sheet with a scroller, a toast faded on a leaving state) compiled together in one throwaway app (iOS + Android `app.json`) with no errors and no warnings. The keyboard, exit-animation and toast-under-sheet facts were read from Exact's host sources and docs at that commit (see CHANGELOG); the emulator GPU facts come from a test session on 2026-12-06 (a full app's `verify android` 51 passed / 0 failed on `swiftshader_indirect`). The iPhone runner's drag note is an unreproduced observation and says so.

### 0.1.2

Every complete example under `plugins/exact/skills/*/references/examples/` was compiled by `scripts/verify-examples.sh` with the `contract` CLI built from Exact `main` at f66615646 (2026-12-05): 4 apps compiled with 0 errors, and `forma check` passed on the design tokens. The 4 warnings (2 `lower-value-moves-reader` in `examples/map`, 2 `lower-list-beside-fixed` in `examples/motion-recipes`) are the same as at 0.1.0.

The fragments added in 0.1.2 were compiled in throwaway apps with the same CLI (an `app.json` shipping iOS and Android, the design example's `app.forma`):
- Pinned footer: a filled box or a caption under the list draws `lower-list-beside-fixed`; an unfilled box of controls and a `toolbarPlacement="bottom"` toolbar draw nothing.
- `lower-header-item` is an error for a filled box and for a rotated symbol in a header button; `lower-collection-template` is an error for two keyed `for`s in a virtualized list.
- The range input with a `number` action, the menu-only button with `symbol:chooser`, the disabled filled footer button and the keyboard spacer (`exactViewport()`'s `keyboardHeight`) compile with no error. The disabled filled button over the example's `AccentColor` adds one `forma-unreachable` warning (iOS draws a disabled prominent button grey).
- The `stored onboarded true` test snippet ran with `bun exact.mjs test web`: the seeded test and the welcome's own test passed, and the same test without `stored` failed at its first step, as the skill says.

The `files` exclusion in `exact-packages` was checked with `npm pack --dry-run` (npm 11.19): the negated entries dropped `tests.rs`, `*_tests.rs` and `rust/tests/`, which the plain glob shipped. The Android-from-WSL route in `exact-device-loop` is the one proven on 2026-12-05 (the exact-emoji example's tests passed 3 runs in a row; a full app's `verify android` ran with 0 adb drops); it was not re-run for this release. `examples/motion/app.test.contract` passed both tests on the web target at 0.1.0 and is unchanged. Inline fragments in the SKILL.md files are taken from those apps.

## 2. Task evals (with skill vs. no skill)

Not re-run for 0.1.1, 0.1.2 or 0.1.3. Results below are from 0.1.0. The `windows-emulator-from-wsl` case's graders changed in 0.1.2 (the Windows adb server route) and have not been run.

Each skill has 3 eval cases in `plugins/exact/skills/<skill>/evals/` (21 in all, in the layout `claude plugin eval` reads). For 0.1.0 one case per skill was run (7 cases × 2 configurations, 1 run each) and graded against its assertions. The baseline could read the Exact docs.

| Case | Skill | With skill | Without | Notes |
|---|---|---|---|---|
| rn-advice-rejected | exact-overview | 3/3 | 3/3 | Both rejected React Native libraries |
| redesign-flat-row | exact-design | 5/5 | 4/5 | Baseline: no `AccentColor`, plus 4 compile errors (`max-lines`, logical padding); with skill: 0 real errors |
| list-remove-animation | exact-motion | 4/4 | 4/4 | With skill: 2 compile errors in run 1 (`xs[i]`, `-exact-red`) and 1 after adding a compiler-trap table (an invented `symbol:car`); baseline compiled clean |
| review-sheet-android | exact-polish-review | 4/4 | 1/4 | Baseline: prose findings, fixes in React Native syntax, no scores or verdict |
| android-tap-and-shoot | exact-device-loop | 4/4 | 1/4 | Baseline used `bun exact.mjs agent android` (valid); three assertions are specific to the skill's adb route |
| blurred-pills-map | exact-perf | 4/4 | 3/4 | Baseline found the right fix without naming the 2^n−1 rebuild |
| scaffold-rating-view | exact-packages | 4/4 | 4/4 | Both followed Exact's swatch fixture |
| **Total** | | **28/28 (100%)** | **20/28 (72%)** | |

Mean time 94 s vs 122 s, and mean tokens 71k vs 77k, with vs without the skill. These are single runs, so treat the deltas as indicative: the motion and packages skills added little over a baseline that reads the docs carefully, while the polish review, device loop and design skills changed the outcome.

## 3. Trigger eval (20 queries, `evals/trigger-queries.json`)

`node evals/run-trigger.mjs --runs 3` runs `claude -p` in an empty folder and checks the first six tool calls for a Skill call to an exact-* skill. A positive passes when it loads the expected skill or `exact-overview` (the router).

### 0.1.3

0.1.3 changes no skill's `name` or `description` either (bodies and references only). One run of 3 × 20 on 2026-12-06 with 0.1.3 freshly installed (each `claude -p` is a new process, so it loads 0.1.3, not a cached older version):

| | 0.1.2 (run 2) | 0.1.3 |
|---|---|---|
| All runs pass | 57/60 (95%) | 57/60 (95%) |
| Should trigger: any exact-* skill (12 × 3) | 33/36 (92%) | 33/36 (92%) |
| Should trigger: the expected skill itself | 28/36 (78%) | 31/36 (86%) |
| Should not trigger (8 near-misses × 3) | 24/24 (100%) | 24/24 (100%) |

No near-miss regressed (24/24 loaded no exact-* skill). The 3 failures are again the flat-sheet query that names no framework (0/3 in an empty folder, as in every release). The dark-mode palette query loaded the router `exact-overview` in 2 of 3 runs (passes).

### 0.1.2

0.1.2 changes no skill's `name` or `description` (the frontmatter is byte-identical to 0.1.1), only bodies and references, which load after triggering. All three runs below were on 2026-12-06, on the same machine, back to back: 0.1.1 installed, then 0.1.2 twice.

| | 0.1.1 | 0.1.2 (run 1) | 0.1.2 (run 2) |
|---|---|---|---|
| All runs pass | 57/60 (95%) | 55/60 (92%) | 57/60 (95%) |
| Should trigger: any exact-* skill (12 × 3) | 33/36 (92%) | 31/36 (86%) | 33/36 (92%) |
| Should trigger: the expected skill itself | 33/36 (92%) | 25/36 (69%) | 28/36 (78%) |
| Should not trigger (8 near-misses × 3) | 24/24 (100%) | 24/24 (100%) | 24/24 (100%) |

No near-miss regressed: all 72 near-miss runs loaded no exact-* skill. The only failing positive in the 0.1.1 run and in 0.1.2 run 2 is the flat-sheet query that names no framework (0/3 in an empty folder, as in every earlier release; see below). In 0.1.2 run 1 the "stock Material" query also loaded nothing twice. The drop in "expected skill itself" is runs that loaded the router `exact-overview` instead (the map-pin spring query 3/3 and the dark-mode palette query 2/3 in both 0.1.2 runs, plus one list-delete run in run 1; those runs still pass). With identical descriptions this is run-to-run variance in routing, not a change in the skills, and it is the same scale as the 48/60 vs 55/60 spread seen at 0.1.0.

### 0.1.1

Both columns below were run the same day, on the same machine, back to back: 0.1.0 installed, then 0.1.1.

| | 0.1.0 | 0.1.1 |
|---|---|---|
| All runs pass | 55/60 (92%) | **57/60 (95%)** |
| Should trigger: any exact-* skill (12 × 3) | 31/36 (86%) | **33/36 (92%)** |
| Should trigger: the expected skill itself | 25/36 (69%) | **28/36 (78%)** |
| Should not trigger (8 near-misses × 3) | 24/24 (100%) | 24/24 (100%) |

Per query (the four that missed at the 0.1.0 release, where the first published run scored 48/60):

| Query | 0.1.0 | 0.1.1 |
|---|---|---|
| "here are 6 screenshots of our exact app … what is wrong" (no images in the folder) | 1/3 | **3/3** polish-review |
| "is the new filters sheet good enough to ship? I attached … screenshots" (no images, no framework named) | 3/3 | 3/3 polish-review |
| "android version of our exact app looks like a stock material sample with lavender pills" | 3/3 overview, 0/3 design | 3/3 (**2 design**, 1 overview) |
| "the station sheet in apps/mobile looks super flat …" (no framework named) | 0/3 | 0/3 in the empty folder; **3/3** (overview) in a folder holding `apps/mobile/app.contract` |

The flat-sheet query names no framework, so in an empty folder the model now searches for `apps/mobile` and `app.contract`, finds neither, and correctly loads nothing; with an `app.contract` present it loads `exact-overview` every time. All 24 near-miss runs (React Native + Reanimated, Next.js/Tailwind, SwiftUI, Flutter, an Expo module, backend and logic-only prompts) loaded no exact-* skill in either version. Run-to-run variance is real: the 0.1.0 release run scored 48/60 on the same set.
