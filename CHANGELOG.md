# Changelog

## v3.26.0 — 2026-12-13

- Add Chiptune Tracker Studio: five NES-style voices, 16/32/64-row patterns, order editing, keyboard note entry, two instruments per voice with envelope, duty, sweep, vibrato, arpeggio, noise mode and synthetic DMC presets.
- Song/pattern preview, loop, mute, deterministic PCM rendering, undo/redo, standalone .vgatracker JSON, original Aurora Circuit demo, RU/EN.
- Approximate MIDI/APU tonal import and MIDI export/transfer; WAV, C/C++ PCM header and short SFX import. Main workspace schema unchanged. NES-style synthesis, not cycle-accurate; hardware playback not validated.
- Add dedicated core and Chromium regression tests.

## v3.25.0 — 2026-12-13

- APU Channel Studio Pro: source timeline and synchronized channel zoom/pan, drag-to-select crop, seek/playhead, loop preview and approximate tonal notes from the register trace.
- Lossless standalone .vgaapu recording projects store PCM, five DAC lanes, bounded trace (when available), mute/solo/gain, crop, fades, master, loop and viewport. Main VGA project schema unchanged; SFX assets remain persistent.
- Export signed 16-bit mono PCM as a C/C++ header with sample rate and count for an external DAC/I2S player. Add project roundtrip, validation, timeline and export regressions. NTSC 2A03 only; no hardware validation.

## v3.24.0 — 2026-12-13

- Add APU Channel Studio, a five-channel mixer for actual pre-mix APU taps from both NES Capture and NSF/NSFe playback.
- Per-channel activity, mute/solo/gain, range trim, fades and master gain, current/solo WAV and six-WAV ZIP with settings, persistent SFX sample import. Preserve untouched original PCM; nonlinear remix means solo channels are not additive stems.
- Original executable five-channel demo including synthetic DMC loop, RU/EN, core and Chromium regression; project format unchanged.

## v3.23.0 — 2026-12-13

- Add NES Music Studio: NSF1/NSFe parser, track labels and metadata, playlist, custom NTSC timing, flat/banked memory, isolated JSNES 6502/APU execution with progress/cancel and bounded render.
- Waveform, play/stop, volume, 16-bit WAV, APU trace JSON, editable MIDI tonal approximation and SFX PCM import. Original two-track music code demo; Russian/English; core and Chromium regression. No project format changes.
- NTSC 2A03 only; no NSF2, expansion chips or PAL-only playback. NSF source/render are transient and track fade metadata is informational.

## v3.22.0 — 2026-12-13

- Add Scroll Map Capture to NES Capture: pre-render PPU scroll, horizontal/vertical unwrapping across nametable boundaries, manual tile placement, crop and configurable auto sampling.
- Stitch background tiles without sprites, deduplicate exact variants, highlight conflicts, keep first/latest, undo, show holes and size/variant limits.
- Export map PNG/Tiled ZIP or import editable Tile Map and source tiles. Original scrolling homebrew demo, RU/EN, core and real Chromium tests. Split/raster effects and hidden game maps are not fully recoverable; project format unchanged.

## v3.21.0 — 2026-12-13

- Add MetaSprite Studio to NES Capture: screen/slot selection, spatial auto-grouping, anchor selection, transparent compositing and live component preview.
- Record aligned animation at sampled NTSC cadence; exact deduplication and repeated-frame duration merging. Paused timeline, sheet ZIP and editable sprite/animation group import with stable pivot.
- Original animated homebrew fixture; core and Chromium regression covering grouping, geometry, timings, project recovery and EN localization. No changes to project format.

## v3.20.0 — 2026-12-13

- Add NES Emulator Capture: locally bundled JSNES 2.0.0 in a dedicated Worker, paused/run/step/reset, keyboard controller and optional live sound.
- Capture live PPU and OAM, both active pattern tables, transparent 8×8/8×16 sprites with flips, screen PNG, PPU/OAM BIN and editable sprite/Tile Map workflows.
- Record emulator PCM WAV and bounded APU traces; transfer recordings to NES Audio/SFX/MIDI. Include an original executable 6502 demo and additional core/browser tests. NTSC and supported mappers only; NSF/NSFe not yet supported.
- Preserve project format; ROMs and captures are transient, imported assets persist. Include Apache-2.0 JSNES license and bundler notices.

## v3.19.0 — 2026-12-13

- Add NES Asset Studio: parse bounded iNES/NES 2.0, inspect mapper/CHR/PRG, decode CHR tiles and edit palette groups; export raw CHR and PNG, append editable 8×8 frames.
- Import full PPU snapshots, separate CHR, nametable and palette dumps; preserve per-quadrant background attributes, deduplicate colored tiles, export Tiled ZIP and import editable Tile Map.
- Import APU register-write traces with approximate PCM playback/WAV, extract tonal notes into MIDI Studio, decode explicitly selected DPCM ranges in PRG and import short audio clips into SFX Studio.
- Source ROMs and captures are transient; imported resources persist in project files. No bundled ROMs, mapper emulation or automatic game-specific PRG music/map extraction.
- Add original synthetic NES demo, RU/EN interface, validation and browser tests.

## v3.18.0 — 2026-12-13

- Add MIDI Studio Pro: bounded SMF 0/1 import/export, tempo map and UART conversion, Piano Roll, track editing, initial channel/GM controls, browser playback, 16-channel monitor, undo/redo, original demo.
- Save editable songs in project/recovery and register music resources in Asset Manager. Include independent MIDI_Player headers in Build Studio ZIP exports.
- Export `MidiEvent` absolute ms and `MidiDeltaEvent` relative µs, plus standalone Arduino IDE test ZIP for the installed MIDI_Player v1.4.0 library.
- Add synthetic MIDI reader, timing, C++ event ABI and Chromium editor regression tests. No hardware validation claimed.

## v3.17.0 — 2026-12-13

- Introduce Scene Studio Pro: shared level hierarchy, free pixel-positioned decorations and grid-based game objects, inspector, scaling, mirroring, visibility, layer and Z order, motion path, time scrubbing and camera preview.
- Persist optional decorations in project files, undo/redo, map resizing and layer operations; render in Tile Map camera and Game Preview.
- Export optional 48-byte DECO records, standalone map metadata and the updated C/C++ renderer. Older packs remain supported.
- Add isolated original scene demo, Russian/English labels, editor regressions and native playback parity tests.

## v3.16.0 — 2026-12-13

- Expand Animated Tiles with direct animation-group creation, preview strip, playback/pause/restart/scrub, independent rate and phase per rule and deterministic per-cell staggering.
- Render the same settings in Tile Map, its 320 × 240 camera preview, Game Preview and the generated C/C++ runtime.
- Preserve the existing project and pack schemas, using reserved TANI bytes; add timing arrays to standalone map headers.
- Add an isolated original animated courtyard demo with four kinds of background animation.
- Add bilingual UI, validation, browser regression and a compiled native RGB565 parity test.

## v3.15.0 — 2026-12-13

- Add sized square/round tile brushes, lines, outlined rectangles, rectangular selection, stable clipboard, overlap-safe movement and grouped undo/redo.
- Add a navigable minimap, 320 × 240 parallax preview, layer duplication and parallax presets.
- Add a visual 16-mask Auto Tile selector, layer retile and collision generation from occupied cells with existing collision types.
- Add bounded orthogonal Tiled JSON import and ZIP export with converted PNG atlas and collision tileset; unsupported data is rejected before import.
- Retain project and runtime formats; add RU/EN controls, unit checks and dedicated browser regression.

## v3.14.0 — 2026-12-13

- Expand Palette Studio with inclusive color ranges, gradient endpoints, exact replacement, reverse, clipboard and bounded LUT undo/redo.
- Add range lock/unlock, used-color and pixel usage indicators, direct range-to-cycle setup, named bank renaming and side-by-side indexed preview against a bank or original quantization.
- Add independent group playback with per-step timing, loop modes and mirroring; phase scrub and LUT edits during cycling.
- Add GPL export and bounded GPL/HEX range import; import working-only palette JSON as a bank.
- Preserve exact indexed snapshot, existing project schema and Arduino exports; add RU/EN and dedicated browser regression.

## v3.13.0 — 2026-12-13

- Add Animation Pro timeline inside the frame editor, with paginated frame thumbnails and clickable per-frame layer rows.
- Create transparent frames and independent layered duplicates; create named groups, append frame references, repeat/reorder/remove occurrences without deleting sprite assets.
- Automatically apply drafts when switching timeline frames; per-step timing/events/flips and group FPS/playback modes use existing metadata.
- Add independent RGBA playback and pivot-aligned, mirrored previous/next Onion Skin with adjustable opacity, never included in exports.
- Preserve stable frame references, existing project/resource formats and 256-sprite limit; RU/EN and real-browser regression.

## v3.12.0 — 2026-12-13

- Add per-frame editable layers: create, duplicate, rename, reorder, hide, lock, opacity, merge down, flatten.
- Composite previews, color picker, Auto Trim and PNG export; active-layer drawing and selection.
- Keep source images and legacy flattened records; optional validated layer data in project files and recovery. Existing ESP32 binary exports still contain only composited sprites.
- Layer-aware undo, separate memory totals, RU/EN controls and real-browser regression.

## v3.11.0 — 2026-12-13

- Add blank image creation with transparent/solid backgrounds and common ESP32 screen and sprite sizes.
- Add Pixel Editor Pro raster shapes, X/Y symmetry, selection/move, internal clipboard, color replacement, flips, outline, Pixel Perfect and round brushes.
- Add hardware color snapping, memory estimate, RGBA PNG download, keyboard shortcuts and selection-aware undo/redo.
- Preserve original images, frame IDs, pivot/hitbox, project and resource pack formats. Bilingual interface, regression and real-browser drawing tests.

## v3.10.0 — 2026-12-13

- Add bilingual Asset Manager with eight categories, image/frame previews, map overviews, palette swatches, search, size/name/type sorting and grid/list modes.
- Add project-scoped virtual folders, catalog aliases and tags, non-destructive folder removal, direct navigation to existing editors, and append import.
- Show uncompressed sprite, tile map, PCM and named palette bank estimates. For exact pack sizes, use Build Studio.
- Preserve stable resource IDs, exported pixel data and project/pack schema version 1; optional catalog metadata is backward compatible (older versions ignore it).
- Add catalog validation, round-trip and browser regression tests.

## v3.9.0 — 2026-12-13

- Add instant Russian/English interface selection and local language preference.
- Translate menus, dialogs, editor labels, dynamic status messages and tooltips across the workspace. Retain technical terms and protect user resource names.
- Bundle the dictionary in the standalone HTML for offline operation; keep the readable translation source and embedding utility in the repository.
- Preserve project format 1, pixel data, resource IDs and generated firmware assets.
- Add localization tests for language switching, project integrity and reload persistence. Complex editor states may still contain isolated untranslated phrases; translation feedback is welcome.

## v3.8.3 — 2026-12-13

- Add complete File, Image and View menus, with explicit new/append/replace operations.
- Add local IndexedDB project checkpoints, startup recovery and concurrent-tab conflict protection. Manual .vgaproject saving remains supported.
- Open Game Preview demonstrations in separate browser tabs, isolated from the active project and recovery slot.
- Add a mask-color/transparency preview switch for RGB332, RGB565 and Indexed8; fix opaque color-key collision warnings, including composed pixel edits.
- Synchronize editor version labels and retain project / asset pack format version 1.
- Add a regression suite and Chromium browser smoke test. Hardware timing remains a separate on-device check.

## v3.8.2 — 2026-12-12

Initial documented public milestone.

- Published VGA Studio as a standalone browser application on GitHub Pages.
- Added a public online entry point and project documentation.
- Existing tools include image conversion, sprite and palette editing, animation, tile maps, effects, audio, logic, and asset export.

This entry describes the public milestone, not a complete list of changes from earlier versions.
