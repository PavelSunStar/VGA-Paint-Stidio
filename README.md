# VGA Studio

**A browser-based graphics workbench and game asset toolkit for ESP32 microcontrollers.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![ESP32](https://img.shields.io/badge/Target-ESP32--S3-00979D.svg)](https://www.espressif.com/en/products/socs/esp32-s3)
[![Web App](https://img.shields.io/badge/App-HTML%20%2B%20JavaScript-orange.svg)](VGA_Studio.html)

VGA Studio is a visual environment for preparing 2D graphics and game resources for memory-constrained embedded systems. It began as an image-to-VGA asset converter and grew into a workbench for sprites, palettes, animations, tile maps, visual effects, audio, game logic, and C/C++ resource export.

The primary target is the **ESP32-S3** and the companion [VGA_esp32](https://github.com/PavelSunStar/VGA_esp32) graphics library. The tool is also useful for experimenting with other embedded graphics projects where predictable pixel formats and memory use matter.

> **Project status:** Active development. Features and generated formats may evolve. Review generated C/C++ output and test resource loading on your target firmware before relying on it in a finished game.

## Launch VGA Studio

[![Launch VGA Studio](https://img.shields.io/badge/LAUNCH-VGA%20STUDIO-18A6A8?style=for-the-badge)](https://pavelsunstar.github.io/VGA_Studio/)

**[Open the online editor](https://pavelsunstar.github.io/VGA_Studio/)** — no installation required. You can also download the standalone HTML file for local use.

## Interface languages / Язык интерфейса

Use the **RU / EN** selector in the top bar to switch between Russian and English without reloading or changing the open project. The preference is saved locally in the browser. Resource names, pixel values, IDs, and generated C/C++ stay unchanged. The standalone HTML includes its dictionary and works offline.

Переключатель **RU / EN** в верхней панели меняет язык интерфейса без перезагрузки и изменения проекта. Выбор сохраняется в браузере. Имена ресурсов, форматы и экспорт остаются прежними.

Contributors can edit `locales/ru-en.json`, then run `python tools/embed_locales.py` to update the embedded dictionary. Report missed or awkward translations in Issues.

## Asset Manager / Менеджер ресурсов

Open **▣ Asset Manager** from the main toolbar. Browse source images, sprite frames, animation groups, tile maps, palette banks, rigs, effects and sounds. Filter by category or virtual folder, search names/tags/IDs, and switch between thumbnail and list views. The inspector shows resource details and opens the relevant editor.

Organize assets with folders, tags and catalog-only aliases. These optional fields are saved in `.vgaproject` and autosave, without changing the names, IDs, order or contents of exports. Deleting a folder returns its resources to Unfiled; it does not delete assets. Import from the catalog appends images to the existing project.

Memory figures are uncompressed payload estimates (sprite pixels, map cells and collision, PCM at the Build Studio bit depth, named RGB565 palette banks). They exclude headers, deduplication and compression; use **Build Studio** for pack and RAM/PSRAM analysis. Map thumbnails are lightweight layer overviews; sprite thumbnails represent source artwork or edited pixels rather than the final conversion.

Менеджер ресурсов объединяет все восемь типов ресурсов проекта. Папки, метки и псевдонимы сохраняются в проекте, но не изменяют экспорт. По двойному нажатию открывается соответствующий редактор.

## Pixel Editor Pro / Редактор пикселей

Create blank transparent or solid-color images up to 2048 × 2048 (File → New image), or open an existing frame in the frame editor.

- Pencil, eraser, fill, eyedropper, line, rectangle and ellipse; precise pixel geometry, filled/outlined shapes, round brush and one-pixel Pixel Perfect corners.
- X/Y symmetry, exact RGBA color replacement, region selection and movement, editor-local copy/cut/paste, flips, and one-pixel outlines with optional diagonals.
- RGB332/RGB565 color snapping, draft pixel-memory estimate and RGBA PNG export.
- Keyboard shortcuts, independent undo/redo, and preservation of the original source image; Apply commits the edited frame to the project.

Новый холст, инструменты рисования, симметрия, выделение, перенос, обводка, привязка к RGB332/RGB565 и PNG-экспорт доступны на русском и английском. Indexed8 назначает индексы при конвертации, не при рисовании. Буфер обмена внутренний, а трансформации пикселей не изменяют pivot и hitbox автоматически.

## Layer Studio / Слои

The frame editor now supports up to 16 full-size RGBA layers per frame. Add, duplicate, rename, reorder, hide, lock, set opacity, merge down or flatten visible layers. Drawing, selection, outline and clipboard target the active layer; the eyedropper, preview, Auto Trim and PNG export use the composite. Undo/redo includes layers and their properties.

Слои сохраняются вместе с проектом, исходное изображение не меняется. При экспорте в RGB332, RGB565 или Indexed8 используется сведённый кадр: отдельные слои не нужны микроконтроллеру. Старые однослойные проекты поддерживаются. Лимит правок 64 МиБ включает данные всех слоёв и сведённые кадры; редактор показывает этот объём отдельно от памяти экспортируемого спрайта.

Only normal source-over blending is supported in this release. Locked or hidden active layers cannot be painted; merge down is restricted to two visible/unlocked layers. Flattening removes hidden layers after confirmation. Layers are local to each frame, not yet synchronized across an animation timeline. The optional layer records accompany the existing flattened RGBA record; older versions can render that composite but do not preserve layer editability when resaving.

## Animated Tiles Pro / Живые тайлы

Open **Tile Map → Animated Tiles Pro**. Select a sprite in the tile library; choose an existing animation group or create a named group from ordered frame numbers (e.g. 1-4, 3, 2), FPS and playback mode. Bind or update the base tile, then paint it on any graphic layer. The entire cell is rendered from the current animation frame. Loop, ping-pong, once, per-step durations and mirroring use the existing animation group.

Adjust a binding independently using 25–400% speed, a phase shift in 100 ms increments (0–12,700 ms) and optional deterministic staggering by cell coordinate. The rule affects copies on all layers of the active map, without altering collisions or duplicating sprites. Live map/camera preview, frame strip, restart, pause/resume and time scrubbing (first 10 seconds) are available. Bindings support map undo/redo; creating an animation group creates a separate project asset. Click **Animated background demo** to open a separate editable original courtyard with swaying trees, waving banners, cheering spectators and torches, without modifying the current project/recovery.

The existing VGAP v1 `TANI` table retains its 12-byte stride. Bytes 6 and 7 store a rate code and phase/stagger flags (both zero for existing timing); the updated Arduino/native runtime uses the same integer timing as Game Preview. Earlier runtimes read the pack but ignore the new speed/phase settings. Standalone map headers include companion rate/phase/stagger arrays when needed; custom consumers must apply them. Use `.vgaproject` for all animation bindings; Tiled exchange remains static. Large animated scenery still uses one map cell per animated tile; independent multi-cell props and path motion are future work.

Выбери базовый тайл, создай группу или выбери существующую, назначь скорость и фазу, затем рисуй по карте. Разные копии одного дерева могут двигаться независимо без дублирования графики. Демо живого фона открывается в отдельной вкладке. Для новых параметров на ESP32 используй экспорт из текущего Build Studio.

## Tile Map Pro / Редактор уровней

Open **Tile Map**. The map editor supports square/round brushes (1–9 cells), lines, filled/outlined rectangles, fill, pick, and rectangular selection. Copy, cut, paste and move regions on the active layer or collision plane; clipboard tile references remain stable across maps. Paste can skip empty cells. Moves and pastes must fit within the map. Undo/redo groups each completed operation.

The minimap centers the scrollable workspace on click/drag. Enable the 320 × 240 camera preview to inspect layer parallax; duplicate a graphic layer or use its parallax presets. The existing 16-mask Auto Tile rule now has a visual N/E/S/W mask selector and a layer-wide retile action. Generate solid, one-way or hazard collisions from occupied cells in the selected region or whole active graphic layer; optionally clear empty cells. Existing ESP32 collision types and pack formats remain unchanged.

**Tiled exchange:** export a ZIP containing `map.tmj`, `tiles.png`, and `collision.png` (converted RGBA atlas and collision data). Extract the ZIP before opening the map in Tiled or importing its TMJ into VGA Studio. Import finite orthogonal JSON maps (at most 256 × 256 cells, eight graphic layers, uncompressed GID arrays, embedded single atlas and optional VGA collision tileset). Import and slice the source artwork first; VGA-exported maps use stable resource keys, while external maps require explicit GID-to-frame-order matching. Unsupported rotations/reflections, offsets, groups, external TSX and non-grid rectangular objects are rejected. The project's original sprites, autotile/animation rules and game logic remain in `.vgaproject`, not in the Tiled exchange file.

Новые кисти, линии, контуры, выделение, копирование, мини-карта, камера 320×240, визуальная настройка Auto Tile и автоколлизии доступны в Tile Map. JSON-обмен с Tiled ограничен конечными ортогональными картами; исходную графику нужно заранее добавить и нарезать. Для полного сохранения проекта используйте `.vgaproject`. Новые физические типы коллизий пока не добавлены.

## Palette Studio Pro / Палитры RGB565

Open **IDX · 8 → Palette Studio Pro**. Click a slot or Shift-click a second slot to select an inclusive color range; use the numeric endpoints or Frame range (an automatic allocation selects one contiguous free run). Select gradient endpoints A/B to interpolate in RGB565, replace exact A with B, reverse the editable slots, or copy/paste palette words starting at the selected range. Bulk edits skip the transparency index and optionally skip quantization locks. Undo/Redo (up to 32 changes per dialog session) affects working LUT edits, not renames, bank creation or requantization.

Save/name/rename up to 32 full 256-word bank variants, compare the working palette against the original quantization or a named bank using the same indexed frame, and select any existing animation group. Playback respects FPS, per-step durations, loop/once/ping-pong and X/Y mirroring. Palette Cycling supports stepping, smooth interpolation, selecting a range from the grid, manually scrubbing a phase and committing the phase to the LUT. Preview animation is local; it does not rewrite the pixels or the bank. To update a named bank, click Update selected.

Lock/Unlock reserves RGB565 words during automatic quantization; changing a lock **can recalculate index bytes**. LUT edits, bank switching and cycling do not remap them. Only the working LUT and actual project data persist; selection, comparison, phase, clipboard and undo are temporary.

Import an RGB565 512-byte little-endian .bin bank or VGA Studio JSON banks; a JSON document with only a working LUT imports that LUT as a named bank. Import GIMP .gpl or RGB888 .hex (one 6-digit color per line) into the working palette beginning at the selected start index. Range imports preserve transparency and optional locks without shifting slots; overflow is rejected. Export full working LUT as .gpl, .bin, .h or JSON. Existing .vgaproject schema and runtime/ESP32 exports are unchanged.

## Animation Pro / Временная шкала

Open **Frame editor → Timeline**. A timeline under the drawing canvas shows frame thumbnails and the layer stack of each frame. Select a named animation group or browse all project frames. Create a group from the current frame, append existing references, create a transparent frame, duplicate a frame with independent pixel/layer data, repeat a step without duplicating an asset, reorder by arrows or drag-and-drop, and remove a step without deleting its sprite. When switching frames with the timeline open, the editor applies the current draft automatically; failed Apply prevents the switch.

- Per-occurrence timing (0 = group FPS), events, X/Y flips, group FPS and loop/once/ping-pong.
- Separate live RGBA preview at a consistent pivot-aligned scale, while the drawing canvas stays on the current frame.
- Onion Skin uses tinted previous/next silhouettes, adjustable opacity, pivot alignment, and relative step mirroring. Overlay pixels are never included in the saved sprite or PNG.
- New frames append independent PNG sources and stable sprite IDs. Blank frames inherit dimensions, palette range, pivot and layer properties but not pixels/hitboxes/trim. Duplicates preserve pixels, layers, pivot, hitboxes, trim and palette range. A new occurrence uses the group's default duration and no event.
- Layer cells are indexed by position in each independent frame, not linked cels. The timeline is paginated (16 steps/page) for larger projects; the existing 256-sprite and 1024-occurrence limits remain. Removing a step leaves its sprite in the project.

Все группы, порядок, длительности, события, новые кадры и редактируемые слои сохраняются в существующем формате .vgaproject. Встроенное окно воспроизводит RGBA-черновик, а прежний проигрыватель показывает результат аппаратной конвертации и поддерживает звук.

## Why this project?

Creating graphics for an embedded system is different from drawing for a desktop computer. A small display, limited SRAM/PSRAM, flash storage, and a real-time rendering loop all impose constraints.

VGA Studio aims to bring the workflow into one place:

1. Import an image or sprite sheet.
2. Resize, crop, and convert the artwork to a suitable pixel format.
3. Edit sprites, transparency, and color palettes.
4. Organize animation frames and design tile-based levels.
5. Preview results and estimate resource sizes.
6. Export resources for use in Arduino / ESP32 C and C++ projects.

The goal is to **prepare assets on the PC so that the microcontroller can spend its time drawing rather than converting them at runtime**.

## Main features

| Area | What it is for |
| --- | --- |
| **Image converter** | Import images, scale or crop them, and prepare pixel data for embedded displays. |
| **Pixel formats** | Work with RGB332, RGB565, and indexed 8-bit graphics. |
| **Image processing** | Dithering and color reduction, including ordered Bayer and Floyd–Steinberg methods. |
| **Sprite tools** | Mark and edit regions of sprite sheets, define individual frames, and prepare sprite assets. |
| **Pixel / frame editing** | Adjust artwork at pixel level and refine animation frames. |
| **Palette Studio Pro** | RGB565 range edits, named bank comparisons, exact indexed preview, locks, palette cycling and import/export. |
| **Animation tools** | Define frame sequences, playback timing, and animation groups. |
| **Tile Map editor** | Build tile-based maps with layers and collision information. |
| **Rig and animation tools** | Experiment with joint-based character animation and related 2D/2.5D workflows. |
| **Particles and effects** | Design visual effects and reusable effect resources. |
| **Audio / SFX tools** | Prepare audio-related game resources. |
| **Logic tools** | Organize visual game logic and states. |
| **Preview** | Inspect graphics, animations, and game-oriented scenes before export. |
| **Build and optimization** | Generate C/C++-oriented asset packs and inspect size or compression opportunities. |

Some advanced modules are experimental; the precise output supported by a module is determined by the current application version.

## Color formats

- **RGB332 (8-bit):** Compact direct-color representation with 3 red bits, 3 green bits, and 2 blue bits.
- **RGB565 (16-bit):** Higher color precision with 5 red bits, 6 green bits, and 5 blue bits.
- **Indexed8 (8-bit):** Each pixel stores a palette index, allowing flexible palettes and palette-animation effects.

For example, a **320 × 240** uncompressed image requires:

| Format | Pixel memory |
| --- | ---: |
| RGB332 | 76,800 bytes (75 KiB) |
| RGB565 | 153,600 bytes (150 KiB) |
| Indexed8 | 76,800 bytes (75 KiB), plus a palette (typically 512 bytes for 256 RGB565 entries) |

These are raw pixel storage figures, not complete application memory requirements.

## Getting started

VGA Studio is supplied as a standalone HTML application.

1. [Open VGA Studio online](https://pavelsunstar.github.io/VGA_Studio/), or download [VGA_Studio.html](VGA_Studio.html) and open it locally.
2. Import artwork and choose a target resolution and color format.
3. Use the editing, palette, animation, or tile-map tools as needed.
4. Export the resulting data and integrate it into your firmware.

No Arduino toolchain is required to **edit assets**. Arduino IDE or another ESP32 development environment is needed when building the firmware that consumes them.

### Workspace and recovery (3.8.3)

- **File** contains New, Open, Save, Add Images, Replace Images and Restore Recovery.
- A browser-local IndexedDB checkpoint is updated after edits and restored on the next launch. It is not cloud storage; keep an explicit `.vgaproject` backup, particularly if using private browsing or clearing site data. If another tab updates the checkpoint, automatic writes stop rather than overwrite it.
- Apply pending Pixel Editor changes before leaving the editor. Only applied project content can be recovered.
- Game Preview demos open in separate tabs and never overwrite the regular workspace or its recovery slot.
- The mask preview button switches between key color and transparency without changing exported data.

### Suggested starting configuration for ESP32-S3 VGA

- Resolution: **320 × 240**
- Preferred compact graphics format: **8-bit / Indexed8**
- Alternative for higher color fidelity: **RGB565**
- Target library: [VGA_esp32](https://github.com/PavelSunStar/VGA_esp32)

These are practical starting points rather than limits imposed by VGA Studio.

## Resource export and embedded integration

VGA Studio includes asset-building and optimization workflows intended for C/C++ projects. Depending on the selected tools and export mode, these can include sprite data, palettes, animation metadata, maps, and generated source/header resources.

Generated assets must be used with a matching decoder/runtime on the microcontroller. **VGA Studio is an asset-authoring tool, not a replacement for a VGA output driver.** VGA timing, framebuffer allocation, and display output remain responsibilities of the target graphics library and firmware.

For the ESP32-S3 VGA implementation, see **[VGA_esp32](https://github.com/PavelSunStar/VGA_esp32)**.

## Project structure

```text
VGA_Studio/
├── index.html        # GitHub Pages entry point
├── VGA_Studio.html   # Browser application
├── tests/            # Workspace and resource-pack regression tests
├── .github/workflows/ # Automated checks
├── CHANGELOG.md      # Version history
├── README.md         # Project documentation
└── LICENSE           # MIT license
```

## Version history

See [CHANGELOG.md](CHANGELOG.md) for documented milestones.

## Planned direction

- Add English/Russian interface localization.
- Improve compatibility between exported resources and the VGA_esp32 sprite API.
- Continue optimizing asset storage and runtime decoding.
- Add more examples for real ESP32-S3 hardware.
- Improve project import/export workflows and documentation.
- Expand tests for exporters and generated resource packs.

## Contributing

Issues, bug reports, ideas, and pull requests are welcome. When reporting an export problem, please include the selected pixel format, relevant editor/export settings, and details of the target firmware.

## License

VGA Studio is distributed under the [MIT License](LICENSE).

**Author:** [PavelSunStar](https://github.com/PavelSunStar)


### NES Asset Studio (v3.20.0) / Импорт ресурсов NES

Open **NES Studio** to inspect your own homebrew ROMs and other resources you have permission to edit. Nothing is uploaded; the original ROM remains unchanged. The tool imports assets rather than recreating or running any existing game.

- **CHR graphics:** iNES and NES 2.0 headers (including trainer, mapper/submapper, CHR/PRG size and CHR offset; max 32 MiB), raw CHR files (multiple of 16 bytes). Browse 4 KiB banks of up to 256 8×8 2bpp tiles, choose/edit a four-color group, optionally make index 0 transparent for sprites, export PNG/raw CHR or append editable frames to the project. The selected RGB palette is approximate; CHR data itself contains no colors.
- **Tile maps:** load a full linear 16 KiB PPU address-space dump ($0000–$3FFF), or separate 1 KiB nametable, 32-byte palette RAM and CHR. Select nametable and background CHR bank manually; the editor reconstructs a 32×30 map, decodes 16×16-pixel attribute quadrants, and deduplicates identical colored tile variants. PNG and Tiled ZIP exports include the map and tileset. Import into Tile Map requires enough of the existing 256 sprite slots; collision data is not available in a PPU snapshot. Use an empty project for a full bank.
- **APU audio:** input is a JSON trace of writes to the base APU registers, not arbitrary emulator logs. Download the built-in template for the exact format. Render a chosen excerpt as 22,050 Hz mono WAV, preview, or send up to 10 seconds to SFX Studio. Convert approximate tonal notes of both pulse channels and triangle to MIDI Studio. MIDI quantizes pitches to semitones and uses approximate instrument programs; it does not reproduce noise, DPCM or pitch/volume automation. APU rendering is simplified and not cycle-accurate; sweep, envelopes, length/linear counters, DMC and expansion audio are not emulated.
- **DPCM:** decode a manually identified PRG-relative byte offset, length (1–4081), clock, rate index (0–15) and initial DAC level (0–127). The offset is not a CPU address. Unmapped ROM scanning cannot identify sample boundaries reliably; listen and verify. Export WAV or add to SFX Studio.
- CHR-RAM requires a runtime dump. ROM-specific compressed level data and music drivers in PRG cannot be generically recovered without emulation or knowledge of the format. This release does not run ROMs, capture emulator state automatically, extract NSF music automatically or reconstruct OAM sprites. Snapshot mapping and audio captures must be supplied by the user.
- Original ROMs and raw dumps are transient (no project upload or storage); imported image frames/maps/music/sounds use the established project and recovery formats.

Example trace (absolute milliseconds, addresses and values decimal or prefixed hex; sorted writes, max 60 s and 50,000 writes):

```json
{"schema":"VGA-NES-APU-Trace","version":1,"clock":"NTSC","durationMs":500,"writes":[
  {"ms":0,"addr":"0x4015","value":1},
  {"ms":0,"addr":"0x4000","value":"0xBF"},
  {"ms":0,"addr":"0x4002","value":253},
  {"ms":0,"addr":"0x4003","value":0},
  {"ms":400,"addr":"0x4015","value":0}
]}
```

**По-русски:** загрузите NES ROM и выберите банк CHR. Для уровней используйте дамп PPU или набор CHR + Nametable + Palette. Для музыки и звуков используйте APU trace в указанном формате (из отладчика/эмулятора) либо известный диапазон DPCM в PRG. В проект добавляются редактируемые ресурсы; исходный ROM не сохраняется. Автоматический поиск форматов карт и музыки внутри произвольного PRG пока не реализован.

[Original isolated demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=nes) — generated CHR, PPU and APU fixture; no commercial ROM assets. Technical references: [NES 2.0](https://www.nesdev.org/wiki/NES_2.0), [pattern tables](https://www.nesdev.org/wiki/PPU_pattern_tables), [PPU memory map](https://www.nesdev.org/wiki/PPU_memory_map), [APU](https://www.nesdev.org/wiki/APU).

## MIDI Studio Pro (v3.18.0)

Open **MIDI Studio** on the toolbar or open a music resource from Asset Manager. Import Standard MIDI File type 0 or 1 (PPQN timing), create tracks and notes on the Piano Roll, move notes, edit tick/length/pitch/velocity, change the initial tempo, choose one of 128 General MIDI instruments, set initial channel volume/pan, preview and monitor all 16 channels. Song data and edits are saved in the project and recovery snapshot.

- Limits: 16 songs, 64 tracks per song, 50,000 events per project, 2 MiB per SMF import, 60 minutes per song. SMF 2 and SMPTE division are explicitly rejected; exported SMF 0 is flattened, while SMF 0/1 preserves tracks. The visual grid is fixed to four beats per bar; source time-signature/tempo metadata is retained. Changing BPM edits the initial tempo only. Original SysEx is preserved in SMF but is excluded from UART output (the supplied MIDI_Player does not support SysEx); pressure messages are flagged for hardware compatibility.
- Export the exact public ABI of **MIDI_Player v1.4.0**: `MidiEvent` (absolute ms) or `MidiDeltaEvent` (relative µs), with complete channel messages and tempo-map conversion, count constant and PROGMEM. Trailing silence is preserved using an all-notes-off event. The estimate assumes 8 bytes per event and reports UART backlog at 31250 baud (not a benchmark). Build Studio ZIP exports include separate delta headers in `MIDI/`; no automatic music playback or new dependency is added to the native game pack.
- Arduino Demo ZIP contains a standalone `VGA_MIDI_Test.ino` and `Music.h`, using the user's installed MIDI_Player library. Default TX/RST = 21/47, adjustable. VS1053B must be set to real-time MIDI mode; playback uses Serial1 and the library's background task. Verify GPIO and wiring on your board. No supplied library source is redistributed. Hardware testing is still required.
- Browser playback is approximate Web Audio (32 voices, simple waveforms, initial/program/volume/pan changes), not a VS1053B emulator. It does not reproduce sustain, pitch bend, all controller automation or exact percussion/instrument timbres. Export preserves channel messages regardless of preview limitations.
- [Isolated original MIDI demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=midi) does not overwrite the active project.

### Scene Studio Pro (v3.17.0)

Open **Scene Studio** from the main toolbar or Tile Map. Select a level; add a decoration and assign any existing sprite or animation group. Decorations live at pixel coordinates, independently of tile cells. The hierarchy, inspector, layer selection, Z order, scaling, mirroring, opacity, optional grid snapping, motion path, timeline and 320 × 240 camera preview share the project's maps and undo/redo history.

- Up to 128 decorations per map, 48 bytes each in the optional `DECO` binary pack section (plus names in the string table). Draw order: map layer, then the layer's tiles, then decorations in ascending Z and ID order. Existing foreground split applies in Game Preview. Parallax follows the host layer.
- A motion path is a linear start/end segment (once, loop or ping-pong), 100–60,000 ms per leg. Animation speed/phase are independent of path timing. The editor camera is a temporary preview, not a scripted camera trajectory.
- Game objects and collision cells remain in Tile Map's grid; decorations are visual only. Project files retain scene instances and stable sprite/group references. Deleting a layer deletes its decorations (undoable); duplicating a layer copies tiles only. Resizing clamps decoration and path coordinates.
- Build Studio exports the updated C/C++ runtime and optional `DECO` metadata; old packs without it render as before. Use the newly exported runtime on ESP32. Native intermediate opacity uses ordered coverage instead of alpha blending. Standalone map JSON and C headers include decoration metadata; Tiled export omits decorations after a warning.
- [Isolated scene demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=scene): animated courtyard with free-positioned trees, banners, moving spectators and torches. It never restores or replaces your main project.



## NES Emulator Capture (3.20.0)

- Open an authorized iNES/NES 2.0 ROM in the **NES Capture** tool or run the [isolated original demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=capture). JSNES v2.0.0 runs in a dedicated Web Worker; no CDN or uploaded ROM. Run, pause, advance by one frame and reset. Keyboard: arrows, Z=A, X=B, Enter=Start, Shift=Select.
- Capture the 256×240 screen, 16 KiB PPU snapshot, 256-byte OAM, active pattern tables and individual transparent 8×8/8×16 OAM sprites including flips. Append a sprite as an editable resource. Send the snapshot to NES Studio, which selects the active background bank/nametable for editable Tile Map import.
- Record up to 60 seconds of emulator audio as mono PCM 22,050 Hz and up to 50,000 APU writes with approximate timestamps. Download WAV and JSON; send PCM to NES Audio for SFX/MIDI workflows. SFX retains its existing 10-second sample limit. MIDI is approximate (tonal transcription), not a lossless soundtrack conversion. A truncated trace is not used for MIDI.
- Capture is NTSC, limited to ROMs up to 4 MiB and CHR up to 1 MiB, and the mapper set supported by JSNES. Static PPU snapshots do not reproduce mid-frame banking or scrolling effects and cannot recover full game levels from arbitrary PRG. See the later MetaSprite and NES Music Studio sections for those workflows. Only imported editable assets persist in project files.
- JSNES is distributed under Apache-2.0, separate from VGA Studio's MIT license; see [third-party notices](third_party/jsnes/README.md).


## NES Capture Pro / MetaSprite Studio (3.21.0)

- In NES Capture, open **MetaSprite Studio**. Select OAM entries directly on the live screen or by slot number, or use spatial auto-grouping with adjustable gap. Reconstruct a single transparent sprite with lower OAM-index priority and original horizontal/vertical flip handling. Sprite-to-background occlusion and the hardware per-scanline sprite limit are intentionally ignored when reconstructing asset pixels.
- Select an anchor OAM slot and record frames at a configurable interval. Exact pixel + anchor-relative geometry deduplication stores identical frames once; repeated consecutive samples become a timed animation step. The sheet is padded to common bounds with a stable pivot and deterministic sampled NTSC timing.
- Add a single sprite or the animation group directly to the edit project, or export a PNG / ZIP containing sheet.png and animation.json. Projects preserve imported resources and timings. Recording limits: 256 unique frames, 1024 samples, 60 emulated seconds and 4 Mi pixels; aligned atlas up to 2048×2048, within project limits.
- Auto-grouping is a spatial heuristic, and animation capture follows slot numbers, not semantic character identity. Stop/reselect if a game reassigns OAM slots. The original executable demo animates one component to demonstrate deduplication. See the Scroll Map Capture, NES Music Studio and APU Channel Studio sections. Use only assets you have permission to edit.


## Chiptune Tracker Studio (3.26.0)

- Open **♫ Chiptune Tracker** or the [original Aurora Circuit demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=tracker). Five editable voices: Pulse 1/2, Triangle, Noise and synthetic DMC percussion. Create 16/32/64-row patterns, duplicate and arrange order entries; use note, velocity, gate and instrument slot per cell, OFF to release a voice, or Delete to erase a cell. The grid also supports arrows and Z–M/S,D,G,H,J note entry.
- Each voice has two instruments. Pulse duty, envelope (attack/decay/sustain/release), sweep (cents per second), vibrato, arpeggio, long/short noise and two synthetic DMC presets. Song/pattern preview with loop, playhead and per-voice mute. Rendering is deterministic NES-style synthesis with nonlinear mixing and DC filtering, not register-accurate 2A03 emulation. DMC presets are generated percussion, not imported NES sample data.
- Open/Save Tracker uses a standalone bounded JSON **.vgatracker** score (no ROM or executable source; maximum 2 MiB import). 40–300 BPM, four rows per beat, up to 32 patterns and 64 order entries, maximum 60 seconds after pattern padding. Undo/redo for recent edits. Explicitly save changes; the main .vgaproject format and its recovery schema are unchanged.
- Import MIDI files, the active MIDI Studio song, or a complete APU register trace via approximate tonal transcription. Quantizes to the current Tracker BPM, assigns up to three monophonic tonal voices, maps MIDI percussion to Noise/DMC, limits note gates to 16 rows and reports skipped notes. Variable MIDI tempo is converted to real-time positions; timbres and automation are not copied.
- Export full-song mono 22,050 Hz signed 16-bit WAV or C/C++ PCM header (current mute settings); SMF MIDI exports the complete score's notes, not its synth timbres. Add a MIDI song to MIDI Studio or a rendered mix of up to 10 seconds to persistent SFX Studio assets. No hardware DAC/I2S validation and no tracker-specific runtime yet.
- Core and Chromium coverage includes each voice, deterministic rendering, score validation, file roundtrip, order and instrument edits, loop, MIDI/APU import and PCM/MIDI export.

## APU Channel Studio Pro (3.25.0)

- Render music in **NES Music Studio** or record a fragment in **NES Capture**, then click **APU Channels**. The same mixer is accessible from the main toolbar. Try [the original five-channel NSF demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=apu).
- An optional pre-mix JSNES APU observer captures actual digital outputs of Pulse 1, Pulse 2, Triangle, Noise and DMC simultaneously with the original PCM. It does not change emulator registers or timing. Five color-coded DAC activity lanes, independent gain, mute/solo, time crop, fade in/out, master gain, preview and peak/clipping metrics.
- Export each channel or the current mix as mono PCM WAV (22,050 Hz, 16-bit), or a ZIP containing five unity-gain solo WAVs, current mix and settings JSON. Shared crop, master and fades apply to every file. Add a mix/solo up to 10 seconds to SFX Studio as an editable persistent project asset for later C/C++ export.
- The untouched full mix preserves original emulator PCM. Modified mixes recalculate the nonlinear pulse/TND DAC groups with a DC filter. Solo WAVs are **not additive stems** and settings changes stop playback before refreshing preview. APU sources and mixer settings are transient in the main VGA workspace; explicitly save a standalone .vgaapu project to retain them. Imported SFX samples persist in the main project. NTSC 2A03 only; the new capture uses up to ~12.62 MiB of extra DAC sample data for 60 seconds. See [NES APU mixer](https://www.nesdev.org/wiki/APU_Mixer) for the nonlinear mixing behavior.

- **Pro timeline:** click the source waveform to seek, drag to crop, zoom 1–16× and pan the five synchronized channel lanes. Loop plays the selected range; the playhead tracks playback. The three tonal lanes show approximate note names from the available register trace, not exact audio transcription.
- **Portable recording project:** Save APU / Open APU uses a bounded binary .vgaapu file with original float32 PCM, five uint16 DAC values per sample, validated mixer settings and optional register trace. It does not store the ROM or NSF source and can be reopened independently. Maximum recording duration is still 60 seconds.
- **C/C++ PCM:** exports the current selection/mix as a signed 16-bit mono array with sample rate and sample count. Use your own ESP32 DAC/I2S player; hardware playback has not been validated.

## NES Music Studio (3.23.0)

- Open **♫ NES Music** or the [isolated original two-track demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=nsf). Load an authorized NSF1 or NSFe file, select a track and render 1–60 seconds of audio in a disposable worker. Track labels, playlist order, author, and timing metadata are read from NSFe; the selected start track and custom NTSC PLAY cadence are honored.
- JSNES CPU and APU execute the NSF INIT/PLAY routines with a dedicated flat/banked memory adapter. Preview the waveform, play/stop, control volume, download PCM WAV (22,050 Hz, mono, 16-bit) or bounded APU trace JSON.
- Send tonal notes to **MIDI Studio** for editing and MIDI_Player C/C++ export (approximate pitch reconstruction, not identical sound); send excerpts up to 10 seconds to **SFX Studio** for PCM export or open the recording in NES Studio. Imported editable MIDI/SFX persist in projects; the NSF itself and render are transient.
- Scope: classic NSF1/basic NSFe and the built-in 2A03 APU in NTSC only. PAL-only, expansion chips, NSF2/non-returning/IRQ-driven players are unsupported. NSFe fade timing is displayed but is not automatically applied. Arbitrary tunes have not been exhaustively tested. Use only original or authorized content.
- Format references: [NSF](https://www.nesdev.org/wiki/NSF) and [NSFe](https://www.nesdev.org/wiki/NSFe).

## Scroll Map Capture (3.22.0)

- Open NES Capture → **Scroll Map Capture** or the [isolated scrolling demo](https://pavelsunstar.github.io/VGA_Studio/VGA_Studio.html?demo=scroll). Capture full visible background tiles directly from a PPU snapshot, without sprite pixels. The emulator records a pre-render scroll position and flags observed mid-frame changes in scroll or background bank.
- Auto tracking unwraps continuous X/Y movement over the 512×480 logical nametable space. Sample each N emulated frames as the visible tile origin moves; manual placement uses world tile coordinates. Fully visible tiles only; crop edges to exclude HUD. Tracking is ambiguous after large jumps/teleports and may need a manual correction. Split-scroll detection is a hint, not a complete raster analysis.
- Preview overlap conflicts, preserve the first or latest snapshot variant, leave unobserved cells empty, undo the most recent 24 captures. Deduplicate exact colored tiles. Support 256×256 tiles and up to 4096 captured variants; direct project import is additionally limited by the 256-sprite budget and project map budget.
- Export map PNG or Tiled ZIP (map.tmj, tiles.png, map.png, capture.json with origin, gaps and conflicts), or import an editable Tile Map and its sprites. Collision and object layers are not inferred; PPU snapshots cannot reconstruct hidden areas, game-specific PRG maps or raster effects exactly. All ROMs and in-progress captures remain local and transient; imported assets persist. Use your own or authorized material.
