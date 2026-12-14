# Measuring frame time on Exact apps

## A repeatable Android scenario

```sh
PKG=com.example.app
adb shell pm clear $PKG                                   # Exact restores the last screen otherwise
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 8                                                   # let data land
adb shell dumpsys gfxinfo $PKG reset
for i in 1 2 3 4 5; do adb shell input swipe 300 1200 800 700 400; adb shell input swipe 800 700 300 1200 400; done
adb shell dumpsys gfxinfo $PKG > gfx.txt
grep -E "Total frames rendered|Janky frames|50th percentile|90th percentile|95th percentile|99th percentile|Number Slow" gfx.txt
```

Run each variant 3 times and report the median. Use the same device, the same data and the same steps. An idle measurement (no input for 5 s) catches loops that animate when nothing should.

From WSL against a Windows emulator, use the Windows `adb.exe` for every step, or WSL's adb as a client of an adb server on Windows (`exact-device-loop`, `references/android.md`).

**A quiet host, or the numbers mean nothing.** An emulator shares the host's CPU. While builds (cargo, Gradle, another agent's emulator) load it, frame times and janky % swing widely and say nothing about the app. Measure with the host idle (check the load first, e.g. `uptime` in WSL or Task Manager on Windows), keep before/after runs under the same load, or measure on a real phone.

## Exact's Android scroll probe

`bun exact.mjs verify android` includes a scroll-feel probe (the Android mirror of `host/apple/feel`): `adb shell input touchscreen` swipes on the first screen's largest scrollable list while the app records Choreographer frames, Window FrameMetrics and touches, plus Exact's own work between `perf` snapshots (plan sites created, scroll handlers dispatched and committed). A `scroll=` action that commits per frame shows up there as scroll commits. It runs once per build; `--rescroll` forces another run. A busy emulator gets physics only, so read frame numbers from a phone.

## Native map views (SurfaceView) are not in gfxinfo

`dumpsys gfxinfo` reports the app window's HWUI frames only. A native map (Yandex MapKit, Google Maps, Mapbox) in its default `SurfaceView` renders to a separate surface, so its frames never appear there: a pan can read "smooth" while the tiles stutter. Switching the map to a `TextureView` (needed for a `backdrop-filter` over it to blur the tiles) folds the map into the counted frames, so gfxinfo numbers before and after that switch measure different things. For the map itself:

```sh
adb shell dumpsys SurfaceFlinger --list | grep -i surfaceview     # find the map's layer name
adb shell dumpsys SurfaceFlinger --latency-clear
#   … pan the map …
adb shell dumpsys SurfaceFlinger --latency '<layer name>'         # one line per frame: desired / actual / ready (ns)
```

Gaps between successive actual-present times above the refresh period are dropped map frames. A Perfetto trace with `gfx` shows the same per layer. Confirm by eye on `adb shell screenrecord`.

## Perfetto

```sh
adb shell perfetto -o /data/misc/perfetto-traces/t.pftrace -t 10s sched freq gfx view
adb pull /data/misc/perfetto-traces/t.pftrace
```

Open in https://ui.perfetto.dev or query with `trace_processor`:

```sql
-- per-thread running time in the app
SELECT t.name AS thread, ROUND(SUM(s.dur) / 1e6) AS run_ms
FROM sched s JOIN thread t USING (utid) JOIN process p USING (upid)
WHERE p.name LIKE 'com.example%' GROUP BY t.name ORDER BY run_ms DESC LIMIT 12;

-- what each frame spends its time on (RenderThread)
SELECT d.name, COUNT(*) AS n, ROUND(SUM(d.dur) / 1e6) AS ms, ROUND(MAX(d.dur) / 1e6, 1) AS max_ms
FROM slice sl JOIN thread_track tt ON sl.track_id = tt.id JOIN thread t USING (utid) JOIN process p USING (upid),
  descendant_slice(sl.id) d
WHERE p.name LIKE 'com.example%' AND sl.name LIKE 'DrawFrames%'
GROUP BY d.name ORDER BY ms DESC LIMIT 25;

-- new GPU textures per frame (a backdrop rebuilding layers shows up here)
SELECT ROUND(AVG(n)) AS avg_per_frame, MAX(n) AS max_per_frame FROM (
  SELECT (SELECT COUNT(*) FROM descendant_slice(sl.id) d WHERE d.name LIKE 'glGenTextures%') AS n
  FROM slice sl JOIN thread_track tt ON sl.track_id = tt.id JOIN thread t USING (utid) JOIN process p USING (upid)
  WHERE p.name LIKE 'com.example%' AND sl.name LIKE 'DrawFrames%');
```

Look for: `DrawFrames` over the budget, textures or layers created every frame (a backdrop rebuilding layers), long `flush layers`, and main-thread `Choreographer#doFrame` time. These queries were used to find the 2^n−1 backdrop bug.

## iOS

- `bun exact.mjs verify ios`: plays real touches on a long list once per build and prints `scrolling: like UIKit` or what a person would notice, with UIKit's value and the cause.
- Feel probe on a release build: `bun <exact>/host/apple/feel/probe.mjs --udid <udid> --app <bundle id> --steps '<step>;measure <step>'` reports main-thread time, late frames and whose they were.
- `perf frames live <ms>` in a `--live` drive observes display-link callbacks without moving the clock.
- Instruments Time Profiler (on a Mac) reads the same way: under `ExactWindow.sendEvent`, check whether it is a push, the keyboard or your work.

## Reading results

| Janky % (Android, interaction) | Read as |
|---|---|
| < 5% | smooth |
| 5–15% | noticeable on a slow phone; look for one cause |
| > 25% | broken: usually blur stacking, a per-frame round trip or an idle loop |

Emulator numbers run high in absolute terms. Compare variants rather than trusting a single figure, and confirm on hardware.
