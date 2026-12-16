# exact (plugin)

Skills for apps built with Expo Exact 2, whose views are written in the Contract language. The plugin bundles seven
skills that Claude loads on its own when you work on `.contract` / `.forma` files or ask about UI, motion, devices,
performance or native packages:

Each skill checks the Exact version first; in an Exact 3 app (the `exact` CLI, `component X:` blocks) it says its guidance is Exact 2-only and points to the official Exact 3 docs.

- `exact-overview`: the entry point and non-negotiables, and why React Native advice does not apply.
- `exact-design`: premium native UI with `app.forma` tokens, hierarchy, states, map and sheet layouts, accessibility.
- `exact-motion`: springs, transitions, exits, shared elements, timelines, press feedback, haptics, reduced motion.
- `exact-polish-review`: a strict P0–P3 review of real screenshots with a Block / Needs changes / Approve verdict.
- `exact-device-loop`: build, drive and screenshot on Android and iPhone (including iPhone from Linux/WSL).
- `exact-perf`: frame budget, blur cost, gfxinfo, Perfetto and the iOS feel probe.
- `exact-packages`: writing native packages (interface `exact.json`, Kotlin/Swift/web implementations).

Install with `/plugin marketplace add softwhere-uz/exact-skills`, then `/plugin install exact@exact-skills`.
See the repository README for setup, the optional prompt hook, verification and credits.
