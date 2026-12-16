# exact-skills

Agent skills for apps built with [Expo Exact](https://github.com/expo/exact) **2** (frozen on `exact2-release` / `exact2-final` since 2026-12-15), the framework whose views are written in the **Contract** language and drawn natively by UIKit on iOS, Material on Android, and painted hosts on macOS, Windows, Linux and the web.

> **Exact 3 apps:** since 2026-12-15 expo/exact `main` is Exact 3, a rewrite with a new dialect and a native `exact` CLI. Every skill checks the version first (`exact.mjs` / `bun exact.mjs` = Exact 2; the `exact` CLI, `component X:` blocks, `module.contract` = Exact 3) and, in an Exact 3 app, says its guidance is Exact 2-only and sends the agent to the official Exact 3 docs (docs MCP, `https://exact.expo.dev/llms.txt`). There it also runs `exact feedback never` first.

General design and motion skills target CSS, React Native or SwiftUI, and they push Exact apps toward the wrong APIs. These skills speak Contract and `app.forma`, know what each Exact host draws, and close the loop on real devices.

| Skill | What it does |
|---|---|
| `exact-overview` | Entry point: tells an Exact app from React Native, routes to the right skill, states the non-negotiables (look names up with `contract vocab`, no hex in rows, routes not state-swapped screens, host-side gestures, verify on device). |
| `exact-design` | Premium native UI: direction from the subject, an `app.forma` token system (type ladder with real contrast, 4-pt spacing, concentric radii, light/dark colour, elevation), hierarchy and content shaping, designed states, map + bottom-sheet layouts, "same design, native mechanics" on iOS and Android, accessibility. |
| `exact-motion` | Frequency gate, duration/easing/spring tables in Exact syntax (`-exact-spring(stiffness, damping, mass)`), transitions, keyframes, exits, layout transitions, shared elements, zoom, route parts, scroll/drag timelines, rolling digits, press feedback, haptics per moment, reduced motion, per-platform limits. |
| `exact-polish-review` | Strict review of real screenshots: P0–P3 findings with measured evidence and Contract fixes, per-dimension scores, and a Block / Needs changes / Approve verdict. |
| `exact-device-loop` | Build, install, drive and screenshot on Android (adb + uiautomator, tap by label, Windows-native emulator from WSL) and iPhone (Mac `agent ios`, or Linux/WSL with xtool + rcodesign + pymobiledevice3), then iterate on the shots. |
| `exact-perf` | Frame budget, what runs per frame, the Android stacked-backdrop blur trap, measuring with `dumpsys gfxinfo`, Perfetto and Exact's iOS feel probe, common fixes. |
| `exact-packages` | Writing native packages like exact-glass: interface `exact.json`, Kotlin/Swift/web implementations, a Contract library on top, config keys, verification and publishing. |

Every Contract and forma snippet was compiled with `contract build` / `contract forma check` from Exact `main` (48b1b10db, 2026-12-05). The motion example's tests passed on the web target (checked at f5cd33079; the example is unchanged since). See [Verification](#verification).

## Install

### Claude Code (plugin marketplace)

```
/plugin marketplace add softwhere-uz/exact-skills
/plugin install exact@exact-skills
```

From a terminal: `claude plugin marketplace add softwhere-uz/exact-skills && claude plugin install exact@exact-skills`.

**Restart Claude Code (or run `/reload-plugins`) after installing or updating.** A session that was already running when the plugin was installed does not list the new skills in its Skill tool, and a session running when it was *updated* keeps serving the version it loaded: Claude Code keeps each old version's folder (`~/.claude/plugins/cache/exact-skills/exact/<version>/`, marked `.orphaned_at`, with a `.in_use/<pid>` file per session still using it) and removes it about 14 days later, so a long-lived session can load 0.1.0 while 0.1.2 is installed. Subagents inherit their session's copy.

**Check which version a session actually loads.** `claude plugin list --json` and `/plugin` show the *installed* version, not the loaded one. Invoke a skill (`/exact:exact-overview`): the first line it prints is `Base directory for this skill: …/cache/exact-skills/exact/<version>/skills/exact-overview`, and that `<version>` is what the session serves. If it is old, run `/reload-plugins` (`/reload-plugins --force` if it says "installed but not applied") or restart `claude`. Old version folders can be deleted by hand once no session lists them in `.in_use`; a session still pointing at a deleted folder fails to load the skill until it reloads, instead of serving stale text.

Skills are namespaced `/exact:exact-design`, `/exact:exact-motion`, and so on. Claude also loads them on its own: each skill's description names its triggers, and `paths:` globs activate the design and motion skills when `.contract`/`.forma` files are touched.

### Other agents (skills CLI)

```
npx skills add softwhere-uz/exact-skills
```

This installs the same `SKILL.md` folders into Claude Code, Codex, Cursor and other agents that read Agent Skills.

## Make them automatic in your project

Descriptions alone under-trigger. For a project that is an Exact app, add a short rule to its `CLAUDE.md` (or `AGENTS.md`):

```markdown
## UI work in this Exact app
Any UI, UX, design, motion or screen change must load the `exact-design` and `exact-motion` skills,
and finish with `exact-polish-review` on real device screenshots taken with `exact-device-loop`.
This is an Exact (Contract) app, not React Native: react-native-best-practices and Reanimated advice do not apply.
```

Optionally add a `UserPromptSubmit` hook that reminds the model when a prompt mentions UI, design, a screen or animation (see `examples/hooks/`).

## Verification

`scripts/verify-examples.sh` compiles every example app under `plugins/exact/skills/*/references/examples/` with an Exact checkout's `contract` binary and runs `forma check` on each `app.forma`:

```sh
EXACT=~/src/exact scripts/verify-examples.sh
```

Examples without their own `app.json` get one naming iOS, Android and the web (`EXACT_TARGETS="ios android"` narrows
it), because the compiler checks an app only for the targets its manifest ships: without one, iOS-only refusals such
as `lower-header-item` never fire.

Evals live beside each skill (`plugins/exact/skills/<skill>/evals/<case>/`, the layout `claude plugin eval` reads), and the trigger set is `evals/trigger-queries.json`. Results for the current release are in [EVALS.md](EVALS.md).

## Credits

These skills are our own text, written for Exact, with ideas and rules adapted from:

- [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT): frequency gate, easing and duration tables, press scale, spring intuition.
- [expo/skills](https://github.com/expo/skills) `expo-animation`, `expo-native-ui` (MIT): ordered build sequence, haptics-per-moment table, "never ship" lists, platform-idiom rules.
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0): P0–P3 audit and scored critique, anti-pattern catalogue.
- [jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) (MIT): concentric radii, tabular numbers, hit areas, capped findings with a Block / Needs changes / Approve verdict.
- [anthropics/skills](https://github.com/anthropics/skills) `frontend-design` and `skill-creator` (Apache-2.0): subject-first direction, token plan before building, AI-tell list, eval and description tuning workflow.
- [Expo Exact](https://github.com/expo/exact) docs and recipes: every Exact fact here is checked against them.

See [NOTICE](NOTICE). Not affiliated with Expo.

## Contributing

Issues and PRs are welcome. A change to a Contract snippet must keep `scripts/verify-examples.sh` green against current Exact `main`. Note the Exact commit you checked in the PR.

## License

MIT © softwhere.uz
