# iPhone from Linux or WSL (no Mac)

Proven end to end on WSL 2 Ubuntu 24.04 with an iPhone 12 Pro (iOS 26–27) plugged into Windows: provisioning, build, sign, install, launch and screenshot. In-app taps work through an XCUITest runner (advanced, below). Tools: Exact's iOS cross tools (see the Exact README, "Building for iOS on Linux and WSL"), `xtool`, `rcodesign`, `pymobiledevice3`, `openssl`.

## 0. Reach the phone

```sh
# WSL with networkingMode=mirrored, phone plugged into Windows, Apple Devices app OPEN (it serves usbmux on 27015):
export USBMUXD_SOCKET_ADDRESS=127.0.0.1:27015
# Native Linux: run usbmuxd instead.
pymobiledevice3 usbmux list         # the phone must be listed
xtool devices
```

If Windows sees the phone but usbmux lists nothing: restart Apple Devices; replug with a plain Lightning/USB-C cable (no adapters); as a last resort reset Location & Privacy on the phone and trust again. Developer Mode must be on.

## 1. Provision once (paid team)

`xtool install --udid <UDID> --usb probe.ipa` with any tiny app whose `CFBundleIdentifier` is your bundle id. xtool creates an Apple Development certificate (local key, stored in `~/.config/xtool/data/<TEAM>`, so run `chmod 600` on it), the App ID `XTL-<TEAM>.<bundle id>`, and a profile, and registers the device. On a paid team it revokes nothing.

Export for signing (keep these outside the repo, mode 600):
- Profile: `pymobiledevice3 provision dump <dir>`, pick the one whose `application-identifier` ends in your XTL App ID, save as `app.mobileprovision`, and write its `Entitlements` dict as `app.entitlements.plist`.
- p12 with legacy PBE, because rcodesign rejects OpenSSL 3's default PKCS#12:
  `openssl pkcs12 -export -inkey key.pem -in cert.pem -certpbe PBE-SHA1-3DES -keypbe PBE-SHA1-3DES -macalg sha1 -passout file:p12.pass -out dev.p12`

## 2. Build

In a work copy whose `app.json` `id` and `app.id` equal the XTL App ID (keep the repo's real id untouched):

```sh
bun exact.mjs ios --device --archive out/app.ipa --unsigned --development
```

`lld` warns "does not support linking for platform iOS"; that is harmless. Large SwiftPM binary targets can time out on slow links. Download them with `curl -C -` and serve them through a temporary SwiftPM mirror (`~/.swiftpm/configuration/mirrors.json`), then delete the mirror.

## 3. Sign, install, launch, screenshot

```sh
unzip -q out/app.ipa -d out/s && cp app.mobileprovision out/s/Payload/*.app/embedded.mobileprovision
rcodesign sign --p12-file dev.p12 --p12-password-file p12.pass \
  --entitlements-xml-file app.entitlements.plist out/s/Payload/*.app
(cd out/s && zip -qry ../app-signed.ipa Payload)
pymobiledevice3 apps install --udid <UDID> out/app-signed.ipa
pymobiledevice3 mounter auto-mount --udid <UDID>          # once after each iOS update (may hang after mounting: use a timeout)
pymobiledevice3 developer core-device launch-application --udid <UDID> <XTL App ID>
pymobiledevice3 developer dvt screenshot --udid <UDID> shot.png
```

- Apps with extensions need a profile per extension (`rcodesign -e <path>:<entitlements>`) or the extensions removed.
- `apps install` sometimes uploads and then goes quiet. `pymobiledevice3 apps query <bundle id>` shows the new `Path` once done. Launching earlier fails with code 10002.
- `launch-application --console` can fail with 10002. Launch without it.
- iOS 17+ developer services make their own no-root userspace tunnel: no tunneld or sudo needed.
- Dark mode / text size: set them on the phone (Settings), or tap Settings with the runner below.
- **SpringBoard alerts first.** A freshly installed build can launch under a system alert ("Finish Setting Up iPhone", Apple ID or update prompts, a permission request). Look at the first screenshot before trusting it; dismiss the alert with the runner's `alert` (prints title and buttons) then `accept`/`deny` or a tap on its button, or by hand on the phone, then relaunch and shoot again.

## 4. Taps inside the app (advanced)

Exact's `agent ios --device` expects a Mac. From Linux the working route is Exact's own touch runner (`host/apple/touches.swift`), built as an XCUITest bundle with the Linux Swift toolchain and started with:

```sh
pymobiledevice3 developer dvt xcuitest <runner bundle id> --env …
```

Requirements discovered the hard way:
- `XCTRunner.app` comes from the Xcode `.xip` (the slim SDK lacks it). Extract only that path.
- pymobiledevice3 requires the runner's `CFBundleExecutable` to end in `-Runner` and loads `PlugIns/<Name>.xctest`.
- Thin the runner to arm64 (the phone otherwise runs the arm64e slice, which can't load an arm64 test bundle).
- A phone runner only dials out upstream. Give it a listen mode on the phone's loopback and reach it through `pymobiledevice3 usbmux forward <local> <device>`, so no LAN or firewall rule is involved.
- The runner then answers `tree` (frames and labels of the app and SpringBoard), `tap x y` in portrait points, `alert` / `accept` for system prompts, and `screenshot`.

Until this lands upstream in Exact, treat it as optional. Screenshots alone (section 3) already support the design loop, and Android covers interactive checks.
