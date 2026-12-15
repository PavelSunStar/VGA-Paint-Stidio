# Графические инструменты / Graphics manual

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



### Scene Studio Pro (v3.17.0)

Open **Scene Studio** from the main toolbar or Tile Map. Select a level; add a decoration and assign any existing sprite or animation group. Decorations live at pixel coordinates, independently of tile cells. The hierarchy, inspector, layer selection, Z order, scaling, mirroring, opacity, optional grid snapping, motion path, timeline and 320 × 240 camera preview share the project's maps and undo/redo history.

- Up to 128 decorations per map, 48 bytes each in the optional `DECO` binary pack section (plus names in the string table). Draw order: map layer, then the layer's tiles, then decorations in ascending Z and ID order. Existing foreground split applies in Game Preview. Parallax follows the host layer.
- A motion path is a linear start/end segment (once, loop or ping-pong), 100–60,000 ms per leg. Animation speed/phase are independent of path timing. The editor camera is a temporary preview, not a scripted camera trajectory.
- Game objects and collision cells remain in Tile Map's grid; decorations are visual only. Project files retain scene instances and stable sprite/group references. Deleting a layer deletes its decorations (undoable); duplicating a layer copies tiles only. Resizing clamps decoration and path coordinates.
- Build Studio exports the updated C/C++ runtime and optional `DECO` metadata; old packs without it render as before. Use the newly exported runtime on ESP32. Native intermediate opacity uses ordered coverage instead of alpha blending. Standalone map JSON and C headers include decoration metadata; Tiled export omits decorations after a warning.
- [Isolated scene demo](https://pavelsunstar.github.io/VGA-Paint-Stidio/VGA_Studio.html?demo=scene): animated courtyard with free-positioned trees, banners, moving spectators and torches. It never restores or replaces your main project.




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

1. [Open VGA Studio online](https://pavelsunstar.github.io/VGA-Paint-Stidio/), or download [VGA_Studio.html](../VGA_Studio.html) and open it locally.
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
- Target library: [VGA_esp32](https://github.com/PavelSunStar/VGA_esp32s3)

These are practical starting points rather than limits imposed by VGA Studio.

## Resource export and embedded integration

VGA Studio includes asset-building and optimization workflows intended for C/C++ projects. Depending on the selected tools and export mode, these can include sprite data, palettes, animation metadata, maps, and generated source/header resources.

Generated assets must be used with a matching decoder/runtime on the microcontroller. **VGA Studio is an asset-authoring tool, not a replacement for a VGA output driver.** VGA timing, framebuffer allocation, and display output remain responsibilities of the target graphics library and firmware.

For the ESP32-S3 VGA implementation, see **[VGA_esp32](https://github.com/PavelSunStar/VGA_esp32s3)**.


