# Phase 7.5 mobile 3D performance

Phase 7.4.1 reported 58.22 MB across 43 GLBs, zero idle draws, and a median route-to-viewer time of 2.157 s across five phone-width examples in its sequential comparison. The regression report also showed higher draw counts than Phase 7.4. This phase targets network transfer, offscreen updates, and work during animation. [Phase 7.4.1 measurements](../phase-7-4-1/performance.json)

## Model delivery

The build gzip-compresses the GLBs into content-hashed paths. The browser decompresses the selected lesson's file while it arrives. Every decompressed file matched its source byte for byte, so the meshes, materials, textures, node IDs, and clips retain their full detail. The original GLB URLs still serve the original files and provide fallback if the compressed file fails or browser decompression is unavailable. Compressed files add 18.12 MB to the deployment while reducing the total transfer for the 43 models from 58.22 MB to 18.12 MB, a 68.9% reduction before HTTP overhead.

Bench loading starts its renderer module and layout request in parallel. The renderer starts downloading geometry before building studio reflections. A paused viewer still draws on demand. During playback, the bench applies the latest sample once per rendered frame, reuses waveform shapes and model node references, and updates callout positions when the selection or camera changes. The lesson clock and numerical calculations provide the same samples. On lower-power equipment viewers, motion shadows refresh approximately every 460 ms instead of every 230 ms. Settled views keep their original shadow resolution and refresh the shadow after movement.

## Regression coverage

- Verified all 43 compressed copies against the original GLBs. Exercised the normal transfer, missing and corrupt compressed files, browser compatibility fallback, and WebGL-disabled previews.
- Exercised all 14 benches at 390, 768, and 1440 px with zero draws in all 42 settled samples. Touch emulation covered pinch, orbit, reset, and playback.
- Checked transformer poses, selection, camera controls, labels, and animation, plus waveform, energy balance, and measurement behavior on desktop and phone widths.
- Passed lint, type checks, the production build, Wrangler dry run, corpus validation, and all 31 Tutor tests. The local Worker returned `{"mode":"reference","generation":false}` and component inspection returned the expected citation at 390 and 1440 px.
