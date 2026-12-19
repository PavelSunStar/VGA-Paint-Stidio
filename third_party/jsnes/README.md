# JSNES notices
VGA Studio embeds JSNES v2.0.0 (Copyright Ben Firshman and contributors), licensed under Apache License, Version 2.0. See LICENSE in this directory and the license reproduced in the standalone HTML.

Upstream pinned source: https://github.com/bfirsh/jsnes/tree/v2.0.0

VGA Studio transforms import/export syntax of the emulator core into a worker-local module registry, preserving module bodies. The integration provides wrapper functions for screen, PPU, OAM and audio capture. No game ROM, external CDN scripts, or proprietary assets are included. To regenerate the JSNES portion, obtain the upstream tag and run `python tools/bundle_jsnes.py /path/to/jsnes output.js`. Replace the existing bundled function and accompanying license block inside VGA_Studio.html with the output.
