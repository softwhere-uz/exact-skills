# Evaluation results (v0.1.0, 2026-12-05)

Measured with Claude Code 2.1.337 on Windows (default model), with this plugin installed at user scope next to many unrelated plugins (a large ECC skill set and Software Mansion's `react-native-best-practices`, which competes for "Expo"/"animation" prompts).

## 1. Snippet correctness

Every complete example under `plugins/exact/skills/*/references/examples/` was compiled by `scripts/verify-examples.sh` with the `contract` CLI built from Exact `main` at f5cd33079 (2026-12-04): 4 apps compiled with 0 errors, and `forma check` passed on the design tokens. `examples/motion/app.test.contract` passes both tests on the web target (`bun exact.mjs test web`), including the reduced-motion path. Inline fragments in the SKILL.md files are taken from those apps.

## 2. Task evals (with skill vs. no skill)

Each skill has 3 eval cases in `plugins/exact/skills/<skill>/evals/` (21 in all, in the layout `claude plugin eval` reads). For this release one case per skill was run (7 cases × 2 configurations, 1 run each) and graded against its assertions. The baseline could read the Exact docs.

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

`node evals/run-trigger.mjs --runs 3` runs `claude -p` in an empty folder and checks the first six tool calls for a Skill call to an exact-* skill.

| | Result |
|---|---|
| All runs | 48/60 correct (80%) |
| Should trigger (12 queries × 3) | 24/36 loaded the expected skill (67%) |
| Should not trigger (8 near-misses × 3) | 24/24 loaded no exact-* skill (100%), including React Native, SwiftUI, Flutter, Expo-module and web-redesign prompts |

Four positive queries never triggered: two "I attached screenshots" review prompts, where the model first searched the empty folder for the images, found none and answered; one design prompt that names no framework ("the station sheet in apps/mobile…"); and "android version … looks like a stock material sample". Every query that names Exact or `.contract`/`.forma` triggered its skill 3/3. In a real Exact project, `paths:` globs and the project CLAUDE.md rule add triggers this empty-folder test does not exercise.
