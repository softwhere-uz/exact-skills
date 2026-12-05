# Android: emulator or phone

## Build and install

```sh
bun exact.mjs android                         # development build, installs on ANDROID_SERIAL
bun exact.mjs android --run --url http://127.0.0.1:8765/   # follow `bun exact.mjs web`'s live loop (no APK rebuild per edit)
EXACT_UPDATE_TRUST=production bun exact.mjs android --release --no-install --json   # release APK (prints its path)
bun exact.mjs verify android                  # builds, tests, checks, relaunches: read the whole report
```

`test android` and `agent android` drive the APK that `bun exact.mjs android` built and installed. They do not build, so rebuild after a Contract edit. Android drives refuse film (`screenshot … over … every …`); use `--live` and `adb shell screenrecord`.

Launch without the agent: `adb shell monkey -p <package> -c android.intent.category.LAUNCHER 1`. Package and activity: `adb shell dumpsys window | grep mCurrentFocus`.

## Drive by the accessibility tree

`scripts/android-ui.mjs` (bun or node) wraps `uiautomator dump`, `input tap` and `screencap`:

```sh
node android-ui.mjs nodes                 # every node with text / desc / id, bounds and centre
node android-ui.mjs nodes Filter          # only matches
node android-ui.mjs tap "Map legend"      # by aria-label (content-desc) or visible text
node android-ui.mjs tap id:filters-show   # by testId when the build reports view ids
node android-ui.mjs wait "Filters" 8000
node android-ui.mjs swipe 540 1500 540 600 250
node android-ui.mjs shot out.png
node android-ui.mjs back
```

What Exact puts in the tree: visible text as `text`, `aria-label` as `content-desc`, `testId` as `resource-id` `<package>:id/<testId>` for clients that request view ids, and real Material widgets (Button, RadioButton, Switch) for native controls. Painted-only content (a map's markers inside a native map view) is not in the tree, so tap it by coordinates from a screenshot.

Coordinates are device pixels. Convert from dp with `adb shell wm density` (px = dp × density / 160).

## Screenshots and recordings

```sh
adb exec-out screencap -p > shot.png
adb shell screenrecord --time-limit 8 /sdcard/m.mp4 && adb pull /sdcard/m.mp4
adb shell cmd uimode night yes        # dark; `no` for light
adb shell settings put system font_scale 1.3    # large text; restore with 1.0
adb shell pm clear <package>          # fresh state (Exact restores the last screen and open sheets otherwise)
```

## Windows-native emulator with code in WSL

The emulator runs best natively on Windows (WHPX, `-gpu host`). Keep the source and builds in WSL:

1. Build the APK in WSL: `bun exact.mjs android --release --no-install --json` (or a development build with `ANDROID_SERIAL` pointing nowhere, so it doesn't try to install).
2. Copy it to a Windows drive: `cp target/android/app/outputs/apk/…/app-*.apk /mnt/d/apk/`.
3. Install and drive with Windows adb from WSL: `ADB=/mnt/d/Android/Sdk/platform-tools/adb.exe "$ADB" -s emulator-5580 install -r 'D:\apk\app.apk'`. Windows programs take Windows paths. `android-ui.mjs` works unchanged with `ADB` set, because it reads everything through `exec-out`.

Known gaps (last observed 2026-12-05 on Exact main, **unverified since**): Exact's `test android` / `agent android` running in WSL against the Windows-native emulator do not work end to end: the screenshot pull fails and `test android` reports the app exiting. Workaround: run Exact's Android tests where the emulator and adb live on the same side (a Linux/WSL emulator, or Windows), or skip `test android` from WSL and drive the installed APK with Windows `adb.exe` + `android-ui.mjs` (taps by label, `shot`). Re-check with a one-test `bun exact.mjs test android` before relying on either answer. If adb loses an emulator, run `adb -s emulator-NNNN reconnect`, not `adb connect 127.0.0.1:NNNN+1` (that makes a duplicate transport that hangs).

## Physical phone

USB debugging on; `adb devices` lists it. Wireless: `adb pair` / `adb connect`. For a dev-client style build that loads JS from a computer, `adb reverse tcp:<port> tcp:<port>`, choosing a port the phone isn't already using.
