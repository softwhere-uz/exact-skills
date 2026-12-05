# Implementation skeletons (after Exact's `packages/fixtures/swatch`)

Compare with the fixture in your Exact checkout before relying on a signature; the seam evolves.

## android/exact.json + Kotlin

```json
{
  "kind": "implementation",
  "implements": "my-package@^0.1",
  "platform": "android",
  "targets": ["android"],
  "shapes": {}, "options": {}, "names": [],
  "views": ["my-view"],
  "hatches": [],
  "sources": { "kotlin": ["."] },
  "artifacts": [],
  "class": "my.pkg.MyModule"
}
```

```kotlin
package my.pkg

import android.content.Context
import android.view.View
import dev.exact.canvas.Cause
import dev.exact.canvas.ExactExtension
import dev.exact.canvas.ExtensionContext
import org.json.JSONObject

class MyModule(context: ExtensionContext) : ExactExtension(context) {
    override fun later(name: String, args: JSONObject, reply: (JSONObject) -> Unit) {
        if (name != "myReports") return reply(JSONObject().put("error", "NotSupportedError"))
        reply(JSONObject().put("text", "").put("count", 0))
    }

    override fun view(tag: String, session: String, id: String, context: Context, props: JSONObject, emit: (String, String) -> Unit): View {
        require(tag == "my-view") { "no view $tag" }
        val v = View(context)
        v.setOnClickListener { emit("message", "tap") }
        update(v, props)
        return v
    }

    override fun update(view: View, props: JSONObject) { /* apply props.optString("tint") … */ }

    override fun displayed(session: String, id: String, shown: Boolean, cause: Cause) {}
    override fun bound(session: String, id: String, prop: String, cause: Cause) {}
}
```

Config: `context.config.optString("apiKey")`. Storage: `context.data`, `context.cache`, `context.temporary`. Live refresh: `context.changed("my-package.myReports")`.

## apple/exact.json + Swift

```json
{
  "kind": "implementation",
  "implements": "my-package@^0.1",
  "platform": "apple",
  "targets": ["ios", "macos"],
  "shapes": {}, "options": {}, "names": [],
  "views": ["my-view"],
  "hatches": [],
  "sources": { "swift": ["MyModule.swift"] },
  "artifacts": [],
  "class": "MyModule"
}
```

```swift
import ExactPackage
import Foundation
#if os(macOS)
import AppKit
#else
import UIKit
#endif

public final class MyModule: ExactPackage {
    private let context: ExactPackageContext
    public init(context: ExactPackageContext) { self.context = context }

    public func later(_ name: String, _ args: [String: Any], preferred: Any?, reply: @escaping ([String: Any]) -> Void) {
        guard name == "myReports" else { return reply(["error": "NotSupportedError"]) }
        reply(["text": "", "count": 0])
    }

    public func view(_ tag: String, id: String, props: [String: String], events: ExactPackageEvents) throws -> ExactPackageView {
        guard tag == "my-view" else { throw ExactPackageRefusal("no view \(tag)") }
        // Return a type conforming to ExactPackageView (see the swatch fixture's SwatchBox).
        fatalError("implement")
    }

    public func displayed(_ id: String, _ shown: Bool, origin: String) {}
    public func bound(_ id: String, _ prop: String, origin: String) {}
}
```

Config: `context.config["apiKey"] as? String`. Swift Package dependencies and binary SDKs: see Exact's `docs/contract-for-agents.md` "A package's native module, library and web assets".

## web/exact.json + JS

```json
{
  "kind": "implementation",
  "implements": "my-package@^0.1",
  "platform": "web",
  "targets": ["web"],
  "shapes": {}, "options": {}, "names": [],
  "views": ["my-view"],
  "hatches": [],
  "sources": { "javascript": ["index.js"] },
  "artifacts": []
}
```

```js
class MyView {
  constructor({ implementation, element, props, events, view }) {
    this.el = element.ownerDocument.createElement('div');
    this.el.style.cssText = 'width:100%;height:100%';
    this.el.addEventListener('click', () => events.message('tap'));
    element.append(this.el);
    this.setProps(props);
  }
  setProps(props) { this.el.style.background = props.tint ?? ''; }
  destroy() { this.el.remove(); }
}

export const roster = { 'my-view': { view: MyView } };

export function implementation({ changed, config = {}, development }) {
  return { myReports: () => ({ text: '', count: 0 }) };
}
```

## Using it from an app

```contract
use myReports, Reports from "my-package"

component App
  state last = ""
  resource reports = myReports() as shape Reports else empty()
  action tapped(at: string)
    last = at
  view
    my-view tint="#36c" message=tapped width=160 height=90 testId="box"
```

```json
// app.json
"packages": { "my-package": { "android": { "apiKey": { "env": "MY_PACKAGE_KEY" } }, "ios": { "apiKey": { "env": "MY_PACKAGE_KEY" } } } }
```
