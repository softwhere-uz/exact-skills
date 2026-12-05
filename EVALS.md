# Evaluation results (v0.1.1, 2026-12-05)

Measured with Claude Code 2.1.337 on Windows (default model), with this plugin installed at user scope next to many unrelated plugins (a large ECC skill set and Software Mansion's `react-native-best-practices`, which competes for "Expo"/"animation" prompts).

## 1. Snippet correctness

Every complete example under `plugins/exact/skills/*/references/examples/` was compiled by `scripts/verify-examples.sh` with the `contract` CLI built from Exact `main` at 4197d3286 (2026-12-05): 4 apps compiled with 0 errors, and `forma check` passed on the design tokens. The 4 warnings (2 `lower-value-moves-reader` in `examples/map`, 2 `lower-list-beside-fixed` in `examples/motion-recipes`) are the same as at 0.1.0; the code added in 0.1.1 (the sheet card header and virtualized list in `examples/map`, the keyboard-safe drag sheet in `examples/motion-recipes`) adds none. A virtualized list with two keyed `for`s was checked to fail with `lower-collection-template`, as `exact-design` now says. `examples/motion/app.test.contract` passed both tests on the web target at 0.1.0 (Exact f5cd33079); that example is unchanged in 0.1.1 and was not re-run. Inline fragments in the SKILL.md files are taken from those apps.

## 2. Task evals (with skill vs. no skill)

Not re-run for 0.1.1. Results below are from 0.1.0.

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

`node evals/run-trigger.mjs --runs 3` runs `claude -p` in an empty folder and checks the first six tool calls for a Skill call to an exact-* skill. A positive passes when it loads the expected skill or `exact-overview` (the router). Both columns below were run the same day, on the same machine, back to back: 0.1.0 installed, then 0.1.1.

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
