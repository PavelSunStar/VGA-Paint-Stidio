# Regression tests

The runtime regression additionally compiles the generated C/C++ source using GCC and G++ (C11/C++11). These tests use only synthetic sprites and the original built-in editor demos. No user project is downloaded or committed.

```sh
npm install --no-save @napi-rs/canvas@0.1.100 jszip@3.10.1 playwright@1.62.1
node tests/test_release.cjs
node tests/test_runtime.cjs
npx playwright install chromium
node tests/browser_smoke.cjs
node tests/language_smoke.cjs
node tests/asset_manager_smoke.cjs
node tests/pixel_editor_smoke.cjs
node tests/layer_studio_smoke.cjs
node tests/animation_pro_smoke.cjs
node tests/palette_pro_smoke.cjs
node tests/tile_pro_smoke.cjs
node tests/animated_tiles_smoke.cjs
node tests/scene_studio_smoke.cjs
node tests/midi_studio_smoke.cjs
node tests/nes_studio_smoke.cjs
node tests/capture_core.cjs
node tests/meta_core.cjs
node tests/scroll_core.cjs
node tests/capture_smoke.cjs
node tests/meta_smoke.cjs
node tests/scroll_smoke.cjs
node tests/nsf_core.cjs
node tests/nsf_smoke.cjs
node tests/apu_core.cjs
node tests/apu_smoke.cjs
```

- `test_release.cjs`: workspace lifecycle, mocked IndexedDB recovery transactions (including conflict and quota failure), menu actions, mask previews and unchanged binary data, demo URL isolation, and empty workspace.
- `test_runtime.cjs`: original game demo, resource pack integrity, native pose data, deduplication, three color formats, and Arduino IDE ZIP export.
- `browser_smoke.cjs`: real Chromium + HTTP origin; IndexedDB recovery after reload, actual menus, file import, mask rendering, isolated demo tab, download, and new project.

- `language_smoke.cjs`: instant RU/EN switching, dynamic interface text, source name preservation, unchanged project document, recovery and language persistence.

- `asset_manager_smoke.cjs`: real-browser catalog previews, sorting/view controls, folder creation/rename/removal, tags, aliases, search, stable pixel data and IDs, persisted organization, bilingual interface, append import and resource navigation.

- `pixel_editor_smoke.cjs`: blank canvas creation, exact pixels for shapes and symmetry, selection/move, copy/cut/paste, outline, hardware color quantization, PNG download, recovery, bilingual controls and catalog integration.

- `layer_studio_smoke.cjs`: layer creation, editing, opacity, visibility, locking, order, duplication/deletion, flattened RGB565 export, merge/flatten, undo, recovery and bilingual controls.

- `animation_pro_smoke.cjs`: frame editor timeline, group creation, independent layered duplicates, blank layers, automatic apply/navigation, mirrored Onion Skin isolation, per-step timing/events/flips, repeated references, playback and project recovery.

- `palette_pro_smoke.cjs`: indexed range selection, RGB565 gradient, unchanged index bytes, A/B comparison, bank rename, HEX import, phase scrubbing and live edits, quantization locks, GPL download, recovery and bilingual UI.

- `tile_pro_smoke.cjs`: tile painting, selection/clipboard and movement, undo/redo, collision generation, layer duplication, Auto Tile, minimap/camera, Tiled ZIP/JSON round trip, recovery and RU/EN.

- `animated_tiles_smoke.cjs`: direct group creation, independent speed/phase/stagger, exact per-cell colors, camera preview, pause/resume/restart/scrub, recovery, bilingual controls and isolated demo.
- `native_animated_tile.cpp`: compiled by `test_runtime.cjs` against the generated runtime; compares RGB565 output at six time points with JavaScript, including legacy bindings.

Optional: `VGA_TEST_PROJECT=/path/to/reference.vgaproject node tests/test_release.cjs` tests legacy compatibility with the author's local 21-frame, 8-group reference project. That private fixture is not included in the repository.

The browser test does not require a physical ESP32. Hardware rendering and timing still need separate on-device validation.

- `scene_studio_smoke.cjs`: scene editor hierarchy, properties, path sampling, undo/redo, project recovery, English UI and isolated demo. `test_runtime.cjs` also compiles `native_scene_decor.cpp` and compares exported DECO rendering against JS motion, rate/phase, Z and visibility.

- `midi_fixture.cjs`: original synthetic SMF 1 sequence with a tempo change, running status and SysEx. `test_release.cjs` verifies exact event timing, round trip, validation, edits and project persistence; `test_runtime.cjs` compiles both exported headers against the public event layouts. `midi_studio_smoke.cjs` tests import, piano-roll pointer editing, Undo/Redo, channel controls, downloads, Web Audio, recovery, bilingual interface and isolated demo.

- `capture_core.cjs`: executes the original homebrew ROM in the bundled emulator; asserts screen pixels, CHR-RAM, live OAM, flip handling, mapper validation, PCM and APU trace. `capture_smoke.cjs`: real Worker, ROM file chooser, step/run/pause, OAM and screenshot exports, editable sprite import, recording/WAV/trace, NES Audio and map transfer, English UI and isolated demo.

- `meta_core.cjs`: live original homebrew OAM composite, alpha, anchor-relative geometry, overlapping components, spatial group and frame dedup, timing and atlas bounds. `meta_smoke.cjs`: real Web Worker, manual/auto selection, stepping, animation recording, ZIP manifest and PNG, editable group, recovery and bilingual demo.

- `scroll_core.cjs`: original scrolling ROM, actual PPU registers, wrap and two-axis nametable seams, cropped viewport, consistency of overlaps, conflicts, undo, holes and atomic bounds. `scroll_smoke.cjs`: real worker, manual/auto capture, undo, ZIP contents, editable map import, persistence, EN and isolated scrolling demo.

- `nsf_core.cjs`: synthetic NSF1/NSFe parser, two original distinct tracks, APU output, bank remap, malformed input and bounded execution.
- `nsf_smoke.cjs`: Chromium worker render, track selection, PCM/trace downloads, playback, MIDI/SFX project transfer, recovery, EN UI and isolated demo.

- `apu_core.cjs`: five actual DAC streams including synthetic DMC, original PCM equality, mute/gain/solo, fade and crop, malformed settings and live ROM capture.
- `apu_smoke.cjs`: five visible mixer lanes, NSF worker stream, solo/mute/gain/trim, preview, WAV/ZIP downloads, SFX import/recovery, ROM capture and isolated bilingual demo.

V3.25.0 APU Pro regression extends apu_core.cjs with portable recording roundtrip, corrupt payload rejection, viewport and note lookup, and C header samples; apu_smoke.cjs covers drag crop, zoom/pan, loop, .vgaapu download/import and direct header export.

V3.26.0: tracker_core.cjs verifies the five voices, deterministic PCM, pattern timing, score validation, portable JSON, MIDI/APU import and PCM header; tracker_smoke.cjs verifies note/keyboard and instrument editing, undo/redo, order, portable save/load, playback/loop, exports, SFX/MIDI transfer and isolated demo.
