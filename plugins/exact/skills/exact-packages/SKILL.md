---
name: exact-packages
description: Writing, testing and publishing native packages for Expo Exact, the way exact-glass is built. Covers the interface `exact.json` (views with props and events, sources under `names`, shapes, config), per-target implementations (Kotlin `ExactExtension`, Swift `ExactPackage`, web `roster` and `implementation({config})`), a Contract component library shipped beside it, app.json package config and env keys, native touch and accessibility rules, the example app and per-platform verification, and npm packaging. Use it whenever someone creates or edits an Exact package or library (an `exact.json` with `"kind": "interface"` or `"implementation"`, `android/*.kt`, `apple/*.swift`, `web/index.js`), wraps a native SDK (maps, payments, blur, camera, charts) for Exact, or asks how to publish one. Do not use it for an app's single in-app native module (see Exact's `docs/recipes/native-module.md`), for Expo modules (`expo-module.config.json`) or React Native libraries.
paths: "**/exact.json"
---

# Exact native packages

A package gives Exact apps something the platform has and Exact doesn't draw: a native view (`glass-view`, a map), a source of data (`swatchReports()`), or both. The interface is declared once. Each platform implements it. A Contract library on top gives app authors a component that picks the right path per host. The source of truth for the shape is Exact's own fixture: `packages/fixtures/swatch` in the Exact checkout (a view, a live source, config, tests, a phone checklist).

## Layout

```
my-package/
├── exact.json              # interface: views, names (sources), shapes, config
├── my.contract             # optional Contract library: components apps `use`
├── android/exact.json      # implementation: platform android, class, kotlin sources
├── android/MyModule.kt
├── apple/exact.json        # implementation: platform apple, targets ios/macos, swift sources
├── apple/MyModule.swift
├── web/exact.json          # implementation: platform web, javascript sources
├── web/index.js
├── example/                # a real Exact app using the package via a packed tarball
├── test/                   # host-free tests (bun for web, kotlinc/swiftc for pure logic) + checklist.md
├── package.json            # name, version, exports, files
├── README.md  CHANGELOG.md  LICENSE
```

## The interface (exact.json)

```json
{
  "kind": "interface",
  "name": "my-package",
  "version": "0.1.0",
  "substitute": "implementation",
  "shapes": { "Reports": { "text": "string", "count": "number" } },
  "config": {
    "android": { "apiKey": { "type": "env", "required": "release", "missing": "my-package-key-missing" } },
    "ios": { "apiKey": { "type": "env", "required": "release", "missing": "my-package-key-missing" } }
  },
  "views": {
    "my-view": {
      "props": { "tint": { "type": "string", "binds": true }, "caption": "option<string>" },
      "events": ["message"],
      "displayed": true
    }
  },
  "names": [
    { "source": "myReports", "live": true, "answers": "Reports",
      "substitute": { "default": { "text": "", "count": 0 } } }
  ]
}
```

- View props must be declared. Undeclared attributes fail with `lower-native-attr`. A prop named like a layout attribute (`width`, `padding`, `flex`) is refused (`bake-view-prop-layout`), so pick another name (exact-glass uses `blurRadius`, because `blur` clashes with the blur event).
- `"displayed": true` makes the host call `displayed(id, shown, origin)`; `"binds": true` on a prop calls `bound(id, prop, origin)`.
- A source with no implementation on a host answers its `substitute.default`. List `"web"` in `substitute.unsupported` to fail with `NotSupportedError` instead.
- Config: the app supplies values in `app.json` `packages.<name>.<target>`, with secrets as `{ "env": "VAR" }`. Every value ships inside the binary, so restrict vendor keys by package/bundle id.

## Implementations

Each `<platform>/exact.json` is `"kind": "implementation"`, `"implements": "my-package@^0.1"`, with `platform`, `targets`, the `views` it serves, `sources` (`{"kotlin": ["."]}`, `{"swift": ["MyModule.swift"]}`, `{"javascript": ["index.js"]}`) and, for native, `class`. `references/skeletons.md` has all three, mirrored from the swatch fixture.

- **Android:** `class MyModule(context: ExtensionContext) : ExactExtension(context)`; `view(tag, session, id, context, props, emit)` returns a `View`; `update(view, props)`; `later(name, args, reply)` answers sources; `context.changed("<pkg>.<source>")` refreshes live sources; `context.config.optString("apiKey")`.
- **Apple:** `public final class MyModule: ExactPackage` with `init(context: ExactPackageContext)`; `view(_:id:props:events:)` returns an `ExactPackageView` (a view controller's view may return its controller, which the host contains); `later(_:_:preferred:reply:)`.
- **Web:** `export const roster = { 'my-view': { view: MyView } }` and `export function implementation({ changed, config, development })` returning the source functions.

**Touch on Android:** a hosted `View` gets `dispatchTouchEvent`. A drag past slop on an enclosing scroller's axis cancels it. Call `parent.requestDisallowInterceptTouchEvent(true)` on down to own a pan (maps do), or override `dragAxes(view)` to claim one axis.
**Accessibility:** a native view is one element under its box's `aria-label` with its `role`'s traits, unless it exposes its own `accessibilityElements`.
**Apple host limits:** Info.plist keys, entitlements and app-delegate calls come only from Exact's closed allow-lists (`plistKeys`); ask upstream for a new entry.

## A Contract library on top

Ship a `.contract` exporting components that hide host differences, e.g. exact-glass's `Glass` draws the package's `glass-view` on iOS and web and Exact's own `backdrop-filter` on Android/Linux/Windows:

```contract
shape GlassPage
  platform: string

component Glass
  props
    blur: number
    tint: string
  resource page = exactPage() as shape GlassPage
  derive packaged = page.platform == "ios" or page.platform == "web"
  view
    if packaged
      glass-view position="absolute" inset=0 z-index=-1 blurRadius=blur tint=tint aria-hidden=true
    else
      box position="absolute" inset=0 z-index=-1 background-color=tint backdrop-filter=`blur(${blur}px) saturate(1.8)` aria-hidden=true
```

Export it in `package.json` (`"./glass": "./glass.contract"`); apps write `use Glass from "my-package/glass"`.

## Verify every platform you claim

1. `example/` is a real app (`bun <exact>/scripts/exact.mjs new example`) depending on a **packed** tarball (`"my-package": "file:vendor/my-package-0.1.0.tgz"` from `npm pack`), so you test what npm will ship.
2. Host-free tests: web implementation under bun, pure Kotlin/Swift logic with kotlinc/swiftc.
3. Per platform: build the example, drive it (`exact-device-loop`), screenshot it into `docs/`, and tick a dated `test/checklist.md` entry (device, OS, what was seen).
4. The README states which platforms were verified on which devices and which were not. Never claim a platform you only compiled.

## Publish

- `package.json`: `name`, `version`, `license`, `repository`, `exports` (`.` → `exact.json`, `./android|apple|web` → their exact.json, `./<lib>` → the .contract), and `files` listing only what ships.
- Tag `v<version>` on the release commit; CHANGELOG entry; screenshots in README.
- `npm publish --access public` (web auth or passkey; don't use 2FA-bypass tokens). Check with `npm view <name> version`.
- Bump the interface `version` and the implementations' `implements` range together.

## Done checklist

- [ ] Interface declares every prop, event, source, shape and config key; no layout-named props.
- [ ] Each implementation's `implements` range matches the interface version.
- [ ] Example app builds from the packed tarball on each claimed platform; screenshots in `docs/`.
- [ ] `test/checklist.md` has dated device results; README lists verified vs unverified platforms.
- [ ] No secrets in the repo; config keys via `env`.
