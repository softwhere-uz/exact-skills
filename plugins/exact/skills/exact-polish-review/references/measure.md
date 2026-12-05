# Measuring screenshots

## Pixels to points

| Device class | Scale |
|---|---|
| iPhone (non-Max Pro, 12–16) | 3 px/pt (390×844 pt → 1170×2532 px) |
| iPhone SE / older | 2 px/pt |
| Exact `agent ios` default | 1 px/pt (`--scale 3` for device scale) |
| Android | px ÷ (dpi / 160). 1080-wide at 420 dpi ≈ 2.625 px/dp; at 440 dpi 2.75 |

Get Android density: `adb shell wm density`. iOS: from the device model.

## Reading sizes and gaps

- Crop the region and view it zoomed. On Windows, PowerShell `System.Drawing` can crop and scale; on Linux/macOS, `magick in.png -crop WxH+X+Y +repage -scale 300% out.png` (ImageMagick) or Python Pillow.
- A text's cap height is about 0.7 of its point size (SF Pro, Roboto). Measure cap height in px, divide by scale and by 0.7 for the size.
- Gaps: measure edge to edge between boxes, convert to pt/dp, compare with the 4-pt scale.

## Contrast

Sample the text colour (the darkest pixel of a glyph stem) and the background next to it, then compute:

```sh
node ${CLAUDE_SKILL_DIR}/scripts/contrast.mjs "#5B6270" "#FFFFFF"     # or bun
# 6.13:1  AA text: pass  AA large/UI: pass  AAA text: fail
```

Antialiasing lightens thin glyphs, so prefer the token values from `app.forma` when you know them, and use samples to catch where the token isn't what's drawn. `bun exact.mjs forma check .` checks declared `pair=`s. `check both` in an agent drive flags contrast in rendered screens (web and iOS).

## Exact's own checkers (run them, then look anyway)

- `bun exact.mjs verify` / `verify ios` / `verify android`: clipped text, squeezed scrollers, covers, tap areas under 44×44 pt, contrast, accessibility tree, largest text size.
- `bun exact.mjs agent ios "clock data" "check both"`: the same checks on one screen.
- `"screenshot .exact/x.png compare ref/x.png"`: node-by-node differences against a reference (a design export or the previous round).
