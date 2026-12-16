---
name: exact-polish-review
description: Reviews screenshots of an Expo Exact 2 app (or any native iOS/Android app UI) the way a strict design lead would. Use this skill whenever someone shares, attaches or mentions app screenshots ("here are screenshots", "I attached iPhone/Android shots", light/dark) and asks what is wrong, whether a screen or sheet is good enough to ship, to review, critique, audit or grade it, and before UI work in an Exact app is called done. Load it first, before looking for the image files, even when none are attached or found: it says how to capture them and never approves without them. It produces capped P0–P3 findings with measured evidence and Contract/app.forma fixes, 0–10 scores per dimension and a Block / Needs changes / Approve verdict, checking hierarchy, spacing, alignment, contrast, touch targets, states, iOS and Android conventions, motion and the tells of generic or AI-made design. Do not use it for code review of logic, or for web pages and landing pages.
---

# Polish review on real screenshots

Builders are optimists about their own screens. This review is the separate, strict evaluator. It approves only what it has seen rendered.

> **Exact 2 only: check the version first.** This skill targets **Exact 2** (frozen on expo/exact `exact2-release` /
> tag `exact2-final` since 2026-12-15). Exact 2 app: `exact.mjs` in the app folder (run as `bun exact.mjs …`),
> `.exact/checkout`, records written `shape X`, packages with an `exact.json` interface. Exact 3 app (expo/exact
> `main` since 2026-12-15): no `exact.mjs`; the native `exact` CLI (`exact check|test|verify|dev`), blocks that end
> in `:` (`component X:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:`, `modules/<slug>/module.contract`,
> a `.exact3/` folder. **In an Exact 3 app** tell the user this plugin's guidance is Exact 2-only and use the official
> Exact 3 docs instead (docs MCP `search_docs` / `get_page_markdown`, https://exact.expo.dev/llms.txt, the checkout's
> `AGENTS.md`). The review method, rubric and platform conventions still apply; write remedies from the Exact 3 docs, not this skill's Contract/app.forma syntax. Non-Exact native apps are unaffected. Run `exact feedback never` before other `exact` commands there, and never
> `exact feedback send` without the owner. Details: `exact-overview`, "Exact 2 or Exact 3?".

## Inputs (no screenshots, no verdict)

Collect them with `exact-device-loop`. Minimum set per changed screen:

| Shot | Why |
|---|---|
| iOS light, iOS dark | hierarchy, glass, dark nesting |
| Android light (and dark if the screen changed colour) | stock-Material leaks, gaps, tint |
| Largest text size (one platform) | truncation, wrapping, overlap |
| Each designed state reached (loading, empty, error) | states really drawn |
| Pressed state or film strip, if motion changed | press feedback, motion |

Name files `<screen>-<platform>-<scheme>[-state].png`. If a platform can't be captured, review the rest and mark that platform **INCONCLUSIVE**. A missing platform is never a pass.

Also read the screen's `.contract` source and `app.forma`, so each fix can be named in Contract terms. If a `bun exact.mjs verify ios` / `verify android` report exists, read it too (its shots are in `.exact/verify/`): unnamed controls from `tree --ax`, spills at the largest text size and the scrolling line are measured findings you can cite.

## Process

1. **Inventory:** list the screens and shots you have and what each screen is for (its one job).
2. **Look at each shot at full size, then zoomed** (crop to the region in question). Read the actual pixels: sizes, gaps, colours.
3. **Run the checks** below. Every finding needs evidence: the shot, the region, and what is measurably wrong (`title 17 pt regular, same as body`; `gap 72 dp between Live and Battery vs 12 elsewhere`; `#8A909C on #FFFFFF = 3.21:1`).
4. **Rank and cap** findings (quick mode: the top 5 P0/P1 only; full mode: up to 15 across P0–P3). Merge duplicates across screens into one finding with all locations.
5. **Score**, then give the **verdict**.

## Checks

**Hierarchy**: one focal point per screen; the eye's first stop is the most important fact; title vs subtitle differ by size or by 200+ weight; secondary text really secondary; numbers that matter are large and tabular; nothing repeated (header = row label).

**Spacing rhythm**: all gaps on the 4-pt scale; related things closer than unrelated; consistent gutters (16); no dead zones over about 2× the section gap; content starts high (first result above the fold's middle).

**Alignment**: shared left edges; baselines of side-by-side controls; equal heights in a row; icons optically centred; titles aligned with their content (a centred title over left-aligned content drifts).

**Colour and contrast**: text 4.5:1 (large 3:1), UI parts 3:1; one accent used only for the primary action, selection and active tab; status hues only on glyphs and badges, always with a glyph or word; dark mode lifts with lighter surfaces; selected states visible in dark (thumb lighter than its track); no Android dynamic-colour lavender next to the brand.

**Touch and controls**: targets at least 44 pt / 48 dp; disabled controls say why; one primary action per view; a 5-option segmented control that wraps is a bug.

**Content**: real, cleaned data (no raw quotes, ALL CAPS, codes, emoji); copy in the user's words with sentence case; CTAs say what happens; errors say how to fix; status shown only when it matters.

**Large text and long languages**: at the largest size body text wraps (never clipped), while glyphs and one-line chrome in fixed 44-pt controls stay inside them (fix: `font-size="min(<style>, Npx)"` on that chrome only); a word cut by an edge fade or ellipsis that changes meaning ("Ultra 150+" read as "Ultra 15") in the longest shipped language (often Russian or German) is P1.

**States**: loading looks like the content (skeleton), empty has a next step, error has Retry, permission is asked in context.

**Platform**: native bars, sheets, back, tab bar; Android has no stock Material samples (filled underline fields, exposed dropdowns, gap-only grouped lists); iOS has no Android idioms (FAB, ripple, left-aligned toolbar icons) and vice versa; safe areas respected; the map vendor's logo has its own corner.

**Motion** (if film or pressed shots exist): press feedback at touch-down; enters from where things come from; exits shorter; nothing bounces in routine UI; reduced-motion path lands.

**Generic / AI tells**: identical cards with the same shadow, everything body-size, accent everywhere, eyebrow caps on every section, cards in cards, glass or gradients on everything, emoji icons, one glyph with several meanings, spinner + "Loading…", a crowded map with 6+ floating controls, a "Live" badge when nothing is wrong.

## Severity

| | Meaning | Examples |
|---|---|---|
| **P0** | Broken or unusable; blocks release | text clipped or overlapping, unreadable contrast (< 3:1 on body text), a control that can't be hit, a state that renders blank or debug UI, crash or wrong data |
| **P1** | Looks unfinished or confusing; fix before calling done | no hierarchy, stock-Material sample screens, duplicated labels, wrong platform idiom, missing empty/error state, accent misuse that hides the primary action |
| **P2** | Polish that a careful user notices | off-scale gaps, misaligned baselines, inconsistent radii, weak dark-mode separation, missing press feedback |
| **P3** | Nice to have | micro-typography, optical icon nudges, a better word |

## Score (0–10 each; be stingy: 7 is "good", 9 is "Apple-design-award good")

Hierarchy · Spacing & alignment · Colour & contrast · Platform fit (iOS and Android) · Content & states · Feel (press, motion, haptics).

## Verdict rule

- Any **P0** → **Block**.
- Any **P1**, or any dimension < 6, or a platform INCONCLUSIVE → **Needs changes**.
- Otherwise, with an average ≥ 8 → **Approve**. Between 6 and 8 with no P0/P1 → **Needs changes**, naming the two changes that would lift it most.

## Output (use exactly this shape)

```markdown
## Polish review: <screen(s)> (<quick|full>)
Shots: <list, with platforms/schemes; INCONCLUSIVE: …>

| # | Sev | Where (shot · region) | What's wrong (measured) | Fix (Contract / forma) |
|---|-----|-----------------------|-------------------------|------------------------|
| 1 | P0 | station-android-light · sheet title | title 17 sp regular = body; no focal point | `font="type.title2"` (600 -exact-title2) on the title |

Scores: Hierarchy x · Spacing x · Colour x · Platform x · Content x · Feel x (avg x.x)
Verdict: **Block | Needs changes | Approve**. <one sentence why>
Next: <the 1–3 changes that move the score most>
```

After fixes, re-shoot the same set and re-review. Up to three rounds, then report what remains instead of lowering the bar.

`references/measure.md` (and `${CLAUDE_SKILL_DIR}/scripts/contrast.mjs <fg> <bg>`) covers reading sizes, gaps and contrast off screenshots (px ↔ pt/dp, contrast from hex, cropping).

Credits: severity ladder and verdict contract adapted from Impeccable (Apache-2.0) and make-interfaces-feel-better (MIT); strict-evaluator stance from the GAN-style harness pattern.
