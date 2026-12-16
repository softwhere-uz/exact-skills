---
name: exact-device-loop
description: Build, install, launch, drive and screenshot an Expo Exact 2 app on real devices and emulators, then iterate the design on real screenshots. Covers Android emulators and phones over adb (uiautomator tree, tap by label or testId frame, screencap, the Windows-native emulator from WSL), iPhone from macOS with `bun exact.mjs agent ios`, and iPhone from Linux/WSL with no Mac (xtool provisioning, rcodesign signing, pymobiledevice3 install/launch/screenshot). Use it whenever someone wants to see, run, test, screenshot or click through an Exact app on a phone, simulator or emulator, check a UI change on device, collect screenshots for a design review, or asks "how does it look on Android / iPhone". Do not use it for React Native/Expo Go apps, web-only checks (use `bun exact.mjs agent web`) or store release submission.
---

# The device loop: build → run → drive → screenshot → judge → fix

Design is judged on pixels from real devices. This skill gets those pixels on every platform you can reach, the same way each round, so `exact-polish-review` can compare rounds.

> **Exact 2 only: check the version first.** This skill targets **Exact 2** (frozen on expo/exact `exact2-release` /
> tag `exact2-final` since 2026-12-15). Exact 2 app: `exact.mjs` in the app folder (run as `bun exact.mjs …`),
> `.exact/checkout`, records written `shape X`, packages with an `exact.json` interface. Exact 3 app (expo/exact
> `main` since 2026-12-15): no `exact.mjs`; the native `exact` CLI (`exact check|test|verify|dev`), blocks that end
> in `:` (`component X:`, `view:`, `routes nav:`), `type X = {…}`, `source f() -> T:`, `modules/<slug>/module.contract`,
> a `.exact3/` folder. **In an Exact 3 app** tell the user this plugin's guidance is Exact 2-only and use the official
> Exact 3 docs instead (docs MCP `search_docs` / `get_page_markdown`, https://exact.expo.dev/llms.txt, the checkout's
> `AGENTS.md`). Exact 3 drives devices with its own CLI (`exact dev ios`, `exact build <host> --profile app-drop`, built-in `open`/`press`/`inspect`/`clock`); the `bun exact.mjs agent` / `verify` routes and the iPhone-from-Linux recipe here are Exact 2 only. Plain adb/pymobiledevice3 screenshots still work. Run `exact feedback never` before other `exact` commands there, and never
> `exact feedback send` without the owner. Details: `exact-overview`, "Exact 2 or Exact 3?".

## Pick the route

| You have | Build | Drive and screenshot | Reference |
|---|---|---|---|
| Any machine, quick look | `bun exact.mjs web` | `bun exact.mjs agent web "tap x" "screenshot .exact/a.png"` | Exact `docs/start-here.md` |
| Android emulator or phone (macOS/Linux/Windows) | `bun exact.mjs android` (installs to `ANDROID_SERIAL`) or the live loop | `bun exact.mjs agent android` (Exact's own driver: `tree`, `tap`, `type`, `state`, `check`, `screenshot`), or `scripts/android-ui.mjs` (adb + uiautomator) where bun or the APK's agent build is missing | `references/android.md` |
| Windows-native emulator, code in WSL | `bun exact.mjs android` in WSL, with the **adb server on Windows** and WSL's Linux adb as its client (`ADB_SERVER_SOCKET=tcp:127.0.0.1:<port>`, `ANDROID_SERIAL=emulator-NNNN`) | Exact's `test android` / `verify android` / `agent android` work this way (verified 2026-12-05); a WSL-side adb server drops the emulator ("the app exited"). Or `scripts/android-ui.mjs` | `references/android.md` |
| Mac + simulator or paired iPhone | `bun exact.mjs ios` / `ios --device`; fast loop `dev --ios` (`--phone <udid\|name>` for the iPhone) | `bun exact.mjs agent ios [--device --touch platform] "…"` | `references/ios-mac.md` |
| iPhone + Linux/WSL, no Mac | `bun exact.mjs ios --device --archive x.ipa --unsigned --development`, sign with rcodesign | `pymobiledevice3` install / launch / screenshot | `references/iphone-linux.md` |

Run long native builds in the background and wait for completion instead of polling. A first iOS build takes 10–20 minutes, later ones about 1–2.

## The screenshot set (same every round)

For each screen you changed, in this order:

1. Reach it from launch with recorded steps (taps by label or `testId`), so the next round lands on the same screen.
2. Shoot light, then dark (Android: `adb shell cmd uimode night yes|no`; iOS: Settings or `prefer prefers-color-scheme dark` in an agent drive).
3. Shoot every designed state you can reach (empty, error, loading via a slow or failed source in a test drive).
4. One shot at the largest text size (Android: `adb shell settings put system font_scale 2.0`, the largest Android 14 allows and what `verify android` uses, restore `1.0`; iOS: `verify ios` covers it, or Settings → Accessibility; an iPhone from Linux: `references/iphone-linux.md`).
5. If motion changed: a pressed shot (`tap x down` / `screenshot` / `tap up` in agent drives) or a screen recording (`adb shell screenrecord`).

Save as `.exact/shots/<round>/<screen>-<platform>-<scheme>[-state].png`. Exact ignores `.exact/`, so shots never make a build stale. Then hand the set to `exact-polish-review`.

## Android: Exact's driver first

`agent android` drives the APK `bun exact.mjs android` installed on `ANDROID_SERIAL` (it does not build: rebuild after a Contract edit). It taps by `testId`, exact text or label, reads app state (`state <name>`), and runs `check both` (light and dark findings) and `screenshot <png> compare <ref>`, the same ops as `agent web` and `agent ios`, so one recorded drive replays on every platform:

```sh
bun exact.mjs android                                   # build + install
bun exact.mjs agent android "tap Filters" "state filters" "check both" "screenshot .exact/shots/1/filters-android-light.png"
```

Android drives also take `rotate landscapeLeft` (restored when the drive ends) and `background 1000` (Home, wait, resume). They refuse film (`screenshot … over … every …`); record with `adb shell screenrecord`. When bun is not where the device is (a Windows shell without WSL), use the adb script below.

`bun exact.mjs verify android` is now as thorough as `verify ios`: light and dark checks, the accessibility tree (`tree --ax`), the largest text size (fontScale 2.0, restored after) and a real-touch scroll probe that says `scrolling: like Android` or what differs. Read its whole report. Use it as the Android gate before a PR: `verify android --json`, saved beside the round's screenshots (`.exact/shots/<round>/verify-android.json`). It does not pan a native map or drag a sheet; measure those with `exact-perf`.

## Android with adb only (fallback)

```sh
export ADB=adb                    # Windows node (Git Bash/PowerShell): ADB='D:\Android\Sdk\platform-tools\adb.exe', not /d/...
export ANDROID_SERIAL=emulator-5554
node ${CLAUDE_SKILL_DIR}/scripts/android-ui.mjs nodes                  # what is on screen: text, aria-label, bounds
node ${CLAUDE_SKILL_DIR}/scripts/android-ui.mjs tap "Filters"          # tap by label/text/testId, at the node's centre
node ${CLAUDE_SKILL_DIR}/scripts/android-ui.mjs shot .exact/shots/1/map-android-light.png
```

**Swipes:** start a horizontal swipe well inside the screen. One that starts near the left or right edge (within about 120 px on a 1080-px-wide emulator) is Android's back gesture and leaves the screen instead of moving your carousel or row.

Exact exposes `aria-label` as content-description and visible text as text, so taps by label work on every build. A `testId` shows up as resource-id `<package>:id/<testId>` only for clients that ask for view ids (UI Automator's `By.res`, Maestro). Plain `uiautomator dump` may not, so prefer labels in this script.

**Fast design iteration on Android:** `bun exact.mjs dev --android` launches the app once, then reloads each saved Contract or `app.ts` change in place and keeps its state. That is the loop for you, the agent; `bun exact.mjs web` + `android --run --url http://127.0.0.1:<port>/` is for a person following the web loop. Rebuild only for manifest, asset, package or native changes (`dev --ios` does the same on a Mac).

## iPhone from Linux/WSL (summary)

1. usbmux: on Windows keep the **Apple Devices** app running and `export USBMUXD_SOCKET_ADDRESS=127.0.0.1:27015` in WSL (mirrored networking). On Linux, run `usbmuxd`.
2. Provision once with `xtool` (a paid team creates App ID `XTL-<TEAM>.<bundle id>`); set `app.json` `id`/`app.id` to that App ID in a work copy.
3. `bun exact.mjs ios --device --archive out/app.ipa --unsigned --development`, then embed the profile and sign with `rcodesign sign --p12-file … --entitlements-xml-file … Payload/<App>.app`.
4. `pymobiledevice3 apps install out/app-signed.ipa` → `pymobiledevice3 mounter auto-mount` (after an iOS update) → `pymobiledevice3 developer core-device launch-application <bundle id>` → `pymobiledevice3 developer dvt screenshot shot.png`.

**Before the first screenshot, clear system alerts.** A freshly installed development build often launches *under* a SpringBoard alert ("Finish Setting Up iPhone", a software-update or Apple ID prompt, "Allow … to use your location"), so the first shot shows the alert, not your app. Check the shot; with the XCUITest runner below, ask it for the current `alert` and dismiss it (`accept`/`deny`, or tap its button) before shooting; without it, dismiss it on the phone by hand and relaunch.

Taps inside the app from Linux need an XCUITest runner on the phone. That is the advanced path in `references/iphone-linux.md` (taps, drags, typing, the app's tree, SpringBoard). Without it, drive iOS state through the app's own deep links or test builds, and still get screenshots. **The runner has no lock between agents:** before starting it, check that no `dvt xcuitest` you didn't start is running (`pgrep -af 'dvt xcuitest'`); if one is, another agent is driving the phone, so wait or ask, and never kill it.

## Rules

- **Same steps, same shots.** A comparison across rounds only means something if the screen and data are the same. Clear state first (`adb shell pm clear <pkg>`; Exact restores the last screen otherwise) or use a test store.
- **Never touch devices or emulators you didn't start** beyond reading, unless the user says so. Name the serial explicitly (`ANDROID_SERIAL`, `--udid`).
- **Release-like builds for feel and performance.** Development builds carry the agent and dev menu, which is fine for layout and wrong for frame timing (`exact-perf`).
- **Report what you could not run** ("iOS: not checked, no device") instead of implying coverage.
- Keep secrets (signing keys, API keys) in files outside the repo with 600 permissions. Never print them.

## Done checklist

- [ ] Every changed screen shot on Android and iOS (or marked untested with the reason), light and dark, one large-text shot.
- [ ] Shots saved under `.exact/shots/<round>/` with consistent names.
- [ ] `exact-polish-review` run on them; fixes made; the same set re-shot (max 3 rounds).
- [ ] `bun exact.mjs verify android` / `verify ios` (where available) read in full.
