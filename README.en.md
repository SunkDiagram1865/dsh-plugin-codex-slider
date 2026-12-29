# Codex Reasoning Slider

[简体中文](README.md) · **English**

A model selector for the input box of DeepSeek Harness. The interface automatically follows Harness's light / dark theme. Double-click `preview.html` to try it in a browser (use the button at the top right to switch between light and dark previews). The GPT-6.3 Astra model and the other examples on the preview page are simulated data.

## Preview

The screenshots below come from `preview.html` (example model GPT-6.3 Astra, mock data) and cover every effort level × lightning on/off × dark / light theme. See [overview.png](assets/preview/overview.png) for the full matrix.

**Dark theme**

| Reasoning effort | Lightning off | Lightning on |
| :---: | :---: | :---: |
| **Light** | ![Dark · Lightning off · Light](assets/preview/dark-off-1-light.png) | ![Dark · Lightning on · Light](assets/preview/dark-on-1-light.png) |
| **Medium** | ![Dark · Lightning off · Medium](assets/preview/dark-off-2-medium.png) | ![Dark · Lightning on · Medium](assets/preview/dark-on-2-medium.png) |
| **High** | ![Dark · Lightning off · High](assets/preview/dark-off-3-high.png) | ![Dark · Lightning on · High](assets/preview/dark-on-3-high.png) |
| **Extra High** | ![Dark · Lightning off · Extra High](assets/preview/dark-off-4-extra-high.png) | ![Dark · Lightning on · Extra High](assets/preview/dark-on-4-extra-high.png) |
| **Max** | ![Dark · Lightning off · Max](assets/preview/dark-off-5-max.png) | ![Dark · Lightning on · Max](assets/preview/dark-on-5-max.png) |
| **Ultra** | ![Dark · Lightning off · Ultra](assets/preview/dark-off-6-ultra.png) | ![Dark · Lightning on · Ultra](assets/preview/dark-on-6-ultra.png) |
| **Persistent** | ![Dark · Lightning off · Persistent](assets/preview/dark-off-7-persistent.png) | ![Dark · Lightning on · Persistent](assets/preview/dark-on-7-persistent.png) |

**Light theme**

| Reasoning effort | Lightning off | Lightning on |
| :---: | :---: | :---: |
| **Light** | ![Light · Lightning off · Light](assets/preview/light-off-1-light.png) | ![Light · Lightning on · Light](assets/preview/light-on-1-light.png) |
| **Medium** | ![Light · Lightning off · Medium](assets/preview/light-off-2-medium.png) | ![Light · Lightning on · Medium](assets/preview/light-on-2-medium.png) |
| **High** | ![Light · Lightning off · High](assets/preview/light-off-3-high.png) | ![Light · Lightning on · High](assets/preview/light-on-3-high.png) |
| **Extra High** | ![Light · Lightning off · Extra High](assets/preview/light-off-4-extra-high.png) | ![Light · Lightning on · Extra High](assets/preview/light-on-4-extra-high.png) |
| **Max** | ![Light · Lightning off · Max](assets/preview/light-off-5-max.png) | ![Light · Lightning on · Max](assets/preview/light-on-5-max.png) |
| **Ultra** | ![Light · Lightning off · Ultra](assets/preview/light-off-6-ultra.png) | ![Light · Lightning on · Ultra](assets/preview/light-on-6-ultra.png) |
| **Persistent** | ![Light · Lightning off · Persistent](assets/preview/light-off-7-persistent.png) | ![Light · Lightning on · Persistent](assets/preview/light-on-7-persistent.png) |

## Download and install

### Download

- **Option 1 (recommended)**: Open the repository page, click the green **Code** button → **Download ZIP**, then extract it.
- **Option 2**: Go to [Releases](https://github.com/SunkDiagram1865/dsh-plugin-codex-slider/releases/latest) and download the latest archive (for example `dsh-plugin-codex-slider-1.2.16.tgz`), then extract it to get a `package` folder.

After extraction, the folder should directly contain `package.json`, `cordis.patch.yml`, `client.js`, and `index.js`. Keep it in a fixed location (do not move or delete it while the plugin is installed).

### Install into DeepSeek Harness

1. Open DeepSeek Harness and go to **Plugins** → **Add plugin** → **Install existing plugin** (「插件」→「添加插件」→「安装已有插件」 in the Chinese UI).
2. Paste the **absolute path** of the folder from the previous step (for example `D:\plugins\dsh-plugin-codex-slider-main`, or the `package` folder extracted from the `tgz`).
3. Confirm the installation and enable the plugin. If the UI asks you to restart, restart Harness as prompted.
4. Open a normal session and click the model name in the input box to see the slider. After dragging you can verify the model with `/model`, then reopen the slider to check the effort level.

This version is written against the interface of the Windows desktop app 0.3.0-rc.2. You can disable or uninstall it in plugin management. The plugin does not rewrite any existing plugin files. The plugin manager may link the local directory; keep the source folder in place while the plugin is installed.

## Usage

| Action | Result |
| --- | --- |
| Drag or click the slider | The white knob follows the pointer and keeps the grab offset from where you pressed. The title previews the nearest level in real time; releasing snaps to the notch and commits the selection to the current session. Arrow keys move one level at a time; Home / End jump to either end. |
| Click the model name above | Search by name, ID, or provider. Press Esc to go back, then Esc again to close. |
| Click the lightning bolt | Toggles the star animation and the ⚡ mark in the bottom label. The bolt is blue while lightning is on and gray while it is off; hovering only tints the button background and does not change the icon color. Its tooltip reads "1.5x speed / More usage" (two lines). It does not request any acceleration service or change request parameters. |
| Click ∞ | Enables Persistent at once and switches to the highest adjustable level immediately, with no merge/charge animation. With ∞ focused, Space or Enter act like a click. |
| Drag the white knob to ∞ and keep holding for about 1.3 s | Only a drag that starts on the slider/knob plays the animation: wait until the white ball merges and the track turns deep purple, then release to enable Persistent and switch to the highest adjustable level. Releasing early does not lock; Esc cancels while dragging. |
| Click an enabled ∞ | Unlocks Persistent while keeping the current level. Dragging to another level also unlocks. |
| Click the reset icon at the top right | Unlocks, turns off the star effect, and restores the model's default level. |

Hovering the bottom model label shows "Select effort" with a `Ctrl+Shift+M` keycap; hovering ∞ shows "Persistent" ("Unlock highest level" when already locked); the reset button shows no tooltip.

## Levels and behavior

- Real models and levels come from the current session's Harness directory; the selected values are submitted as-is. For example DeepSeek's `low / high / max` map to Light / Medium / High / Extra High / Max, `ultra` maps to Ultra, `minimal` maps to Minimal, and `off` maps to Off. All plugin interface text is in English. The official DeepSeek channel filters a non-default `off` following the built-in menu's rule.
- Entering Ultra: the track sweeps from blue to purple from right to left (about 0.3 s) while a ring of purple particles spreads around the white ball. During Ultra the title is followed by the model line and the persistent note "Uses quota faster" — a three-line layout.
- While dragging the white knob toward ∞ (only dragging plays the animation) in the "connecting" phase, the title stays Ultra and the note remains. When you keep holding into the Persistent transition, the title charges with a gradient and the subtitle becomes "Keep holding to enable", replacing the line below. When the merge completes, the title turns purple, the model name returns, and the deep-purple star track fades in. Before releasing, the bottom model label still shows Ultra.
- When a drag enters the hold phase, the ∞ icon dims to light gray and a deep-purple stroke is drawn over the ∞ glyph from left to right (in sync with the 1 s charge). After the merge completes / locks, the whole ∞ turns deep purple. A direct click on ∞ toggles Persistent instantly without this animation.
- After Persistent takes effect, "Uses quota faster" replaces the model name for about 2 seconds (still two lines tall), then collapses back to the model name. Switching models while locked makes the note briefly appear again.
- The deep-purple base, flowing highlight, and star density were calibrated frame by frame from a screen recording. In normal levels and Ultra, stars drift **only from right to left** (fading in at the right end, fading out at the left end, then looping). **In Persistent mode all stars switch to orbiting the track center clockwise on flat elliptical paths**, each with its own radius, phase, and twinkle rhythm. Lightning speeds the animations up noticeably: drift duration ×0.28 (about 3.6× faster than normal), orbit angular speed ×6 (about one turn in 2.7 s; normal is about 16 s). When the system enables "reduce motion", particle motion and spring transitions are turned off.
- If the model exposes only one level or no adjustable levels, a matching hint is shown. A model without a default effort initially shows "Default" and the knob after a level is selected.
- Theme: the plugin reads the current `colorScheme` from the Harness client theme service and listens to `theme/change`. The dark theme keeps the original dark look; in the light theme, the card, bubbles, model list, slider track, and text switch to a light palette (surfaces and text use theme tokens such as `--dsw-alias-bg-layer-*` / `--dsw-alias-label-*`), while the blue-purple gradient track, stars, and white-ball motion stay colorful.
- When the model is switched **through this slider within the same session** while Persistent is active, the new model keeps its highest adjustable level, which may increase usage. It unlocks automatically when switching to a model with no adjustable levels. It does not create background tasks, auto-resume, or bypass usage limits. Changing the effort level from other entry points may unlock it.
- Lightning and lock preferences are stored per session in local browser storage. The plugin loads and selects models only through Harness's model directory service and requires no extra keys.
- The plugin occupies `conversation.input.model` at priority -2, replacing the default selector and the legacy selector at priority -1 while enabled. Host-specific extras from the original menu (such as team toggles and badges) are not ported. Disabling the plugin restores the original entry; the selected model and level are kept by the session.
