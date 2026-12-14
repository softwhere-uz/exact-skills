# Android: emulator or phone

## Build and install

```sh
bun exact.mjs android                         # development build, installs on ANDROID_SERIAL
bun exact.mjs dev --android                   # agent's fast loop: launches once, reloads each Contract/app.ts save in place, keeps state
bun exact.mjs android --run --url http://127.0.0.1:8765/   # for a person following `bun exact.mjs web`'s live loop
EXACT_UPDATE_TRUST=production bun exact.mjs android --release --no-install --json   # release APK (prints its path)
bun exact.mjs verify android                  # builds, tests, checks light/dark, tree --ax, largest text, scroll probe, relaunches
bun exact.mjs android --abis arm64-v8a,x86_64 # ABIs: arm64-v8a (default), x86_64, armeabi-v7a
```

`verify android` (since 2026-12-08) reads each screen's accessibility tree, re-reads at the largest text size (in-process fontScale 2.0, 32 dp body) and plays real touches on the first screen's long list once per build: `scrolling: like Android`, or a finding per metric with the cause (`--rescroll` measures again, `--json` for tools). A busy emulator gets physics only.

`test android` and `agent android` drive the APK that `bun exact.mjs android` built and installed. They do not build, so rebuild after a Contract edit. The APK runs at the device's size and skips tests that set `size`. `rotate <orientation>` and `background <ms>` work in tests and drives. Android drives refuse film (`screenshot … over … every …`); use `adb shell screenrecord`.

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
adb shell settings put system font_scale 2.0    # largest text (verify android uses 2.0); restore with 1.0
adb shell pm clear <package>          # fresh state (Exact restores the last screen and open sheets otherwise)
```

## Windows-native emulator with code in WSL

The emulator runs best natively on Windows (WHPX; `-gpu swiftshader_indirect` for test runs, see "GPU host degrades" below). Keep the source and builds in WSL. Exact's own `bun exact.mjs android`, `test android`, `verify android` and `agent android` then work from WSL unchanged (verified 2026-12-05 on WSL 2 with `networkingMode=mirrored`: the exact-emoji example 8 passed in 3 runs in a row, a full app's `verify android` with 0 adb drops) when **the adb server runs on Windows and WSL's own Linux adb is only its client**:

```powershell
# Windows: an adb server of its own (5038 here, so the default 5037 is left alone), then the emulator registered with it
$env:ADB_LOCAL_TRANSPORT_MAX_PORT='5555'          # don't grab emulators already on other servers
& D:\Android\Sdk\platform-tools\adb.exe -P 5038 start-server
$env:ANDROID_HOME='D:\Android\Sdk'; $env:ANDROID_AVD_HOME='D:\Android\avd'; $env:ANDROID_ADB_SERVER_PORT='5038'
Start-Process D:\Android\Sdk\emulator\emulator.exe -ArgumentList '-avd','test35','-port','5610','-gpu','swiftshader_indirect','-no-snapshot','-no-boot-anim','-no-audio'
```
```sh
# WSL: Linux adb (Exact picks it from ANDROID_HOME) talking to the Windows server
export ANDROID_HOME=~/Android/Sdk ANDROID_SERIAL=emulator-5610 ADB_SERVER_SOCKET=tcp:127.0.0.1:5038
bun exact.mjs android && bun exact.mjs test android      # verify android builds by itself
```

- **Why the server must be on Windows.** An adb server started in WSL (any WSL `adb` call starts one on 5037 if none answers) reaches the Windows emulator's adbd across the WSL/Windows bridge, and that link drops (`connection terminated: read failed` in `/tmp/adb.<uid>.log`). Each drop closes Exact's relay socket, which it reports as **"the app exited (exit code 1)"**. With the server on Windows only short client calls, `adb forward` and `adb reverse` cross the bridge, and those hold. To make one Windows server the default instead, at a quiet moment (it disconnects every adb user): WSL `adb kill-server`, then Windows `adb.exe start-server` before any WSL adb call; `ss -ltnp | grep 5037` in WSL must then show nothing.
- **Give Exact WSL's Linux adb, never `adb.exe`.** Exact hands adb Linux paths for `push`/`pull`/`install`, which a Windows program cannot open ("screenshots don't copy back"). Set `ANDROID_HOME` to the WSL SDK, not `/mnt/d/Android/Sdk`, and don't set `ADB` to `adb.exe` for Exact. Use the same adb version on both sides.
- **RAM.** Give the AVD about 6 GB (`hw.ramSize=6144`). On 2 GB the guest's `system_server` died late in `verify android` (`DeadSystemException`, `Can't find service: package`).
- **One serial.** An emulator registered with two adb servers, or also reached with `adb connect 127.0.0.1:<port+1>`, shows up twice; the `connect` transport hangs. Always name it by its `emulator-NNNN` serial (`ANDROID_SERIAL`), and if adb loses it run `adb -s emulator-NNNN reconnect`.
- **Emulator start.** With only `ANDROID_SDK_ROOT` set the Windows emulator fails `Broken AVD system path`: set `ANDROID_HOME` (and `ANDROID_AVD_HOME`). After `emu kill`, wait for the old qemu to exit before starting the same AVD again.
- **GPU host degrades.** A Windows emulator started with `-gpu host` slows down after a while (seen after ~1 h of tests on one AVD and ~25 h on another): frames take seconds, every app ANRs, the launcher hangs too, and adb calls time out (`ETIMEDOUT`). It looks like an app bug and is not. Diagnose with `adb shell dumpsys gfxinfo <package>` (90th-percentile GPU time in seconds, ~4950 ms seen, instead of milliseconds) and the guest's `adb shell top -n 1` (`composer3`, the graphics allocator and `surfaceflinger` pinned near 100 % system time). For test and verify runs start the AVD with `-gpu swiftshader_indirect -no-snapshot` (software rendering; a full app's `verify android` passed 51/0 that way in ~27 min). If an AVD has degraded, restart it (`adb -s emulator-NNNN emu kill`, then start it again) before reading any failure. Keep `-gpu host` for short interactive looks, and take no frame-time numbers from a software-rendered emulator (measure on a phone, `exact-perf`).
- **Windows reserves port ranges.** Hyper-V/WSL exclude ranges that change on each reboot and can cover adb's 5037 or the emulator's console port (the server or emulator then fails to bind). Run `netsh interface ipv4 show excludedportrange protocol=tcp` first and pick an adb `-P` and emulator `-ports <console>,<adb>` outside them.
- **Emulator ANRs that are not the app's.** Besides the GPU host, the emulator's GNSS HAL can deadlock `system_server` (`IGnssMeasurementInterface::close`) on a foreground/background switch while a map's user-location layer reads raw GNSS: every app then shows "isn't responding". Read the ANR's main thread (`adb shell dumpsys activity anr`, or `/data/anr`) before blaming the app; restart the AVD.
- **ABIs.** The default build is arm64-v8a only. An x86_64 emulator runs it under ARM translation: fine for looks, wrong for timing. Build `--abis x86_64` (or `arm64-v8a,x86_64`) for anything you measure.
- **A loaded host stalls the emulator.** While builds load the host CPU, an emulator can hang on relaunch and tests time out. Quiet the host, or reboot the guest (`adb -s emulator-NNNN reboot`), before reading a failure as the app's.

Without Exact's drives, install and drive with Windows adb: build the APK in WSL (`bun exact.mjs android --release --no-install --json`), copy it to a Windows drive, and `adb.exe -s emulator-5580 install -r 'D:\apk\app.apk'` (Windows programs take Windows paths). `android-ui.mjs` works with either adb, because it reads everything through `exec-out`: from WSL `ADB=adb` with `ADB_SERVER_SOCKET` set as above, or `ADB=/mnt/d/Android/Sdk/platform-tools/adb.exe`; from Windows node (Git Bash, PowerShell) `ADB='D:\Android\Sdk\platform-tools\adb.exe'`, a Windows path (`/d/Android/...` is a Git Bash path that Windows node cannot start).

## Physical phone

USB debugging on; `adb devices` lists it. Wireless: `adb pair` / `adb connect`. For a dev-client style build that loads JS from a computer, `adb reverse tcp:<port> tcp:<port>`, choosing a port the phone isn't already using.
