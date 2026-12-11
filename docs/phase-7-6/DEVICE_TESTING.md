# Physical-device validation

Use the Phase 7.6 preview and record the build SHA, device, GPU if exposed, OS and browser versions, screen orientation, zoom, network, graphics preset and outcome. Test portrait and landscape on phones and tablets. Use a new browser profile for cold-load samples and repeat at least three times on Wi-Fi and on a capped or unstable connection.

| Device | Browser | Main checks |
| --- | --- | --- |
| Budget and midrange Android phones | Chrome | Start in Auto, select Low, rotate and pinch the DC motor, interrupt and retry a GLB request, and reopen the lesson with the browser backgrounded |
| High-end Android phone | Chrome | Compare Medium and High, check sustained frame timing and fullscreen gestures |
| iPhone | Safari | Exercise the system keyboard, safe areas, Sources navigation, the composer and expanded model fallback |
| Android tablet | Chrome and Firefox | Test rotation, touch targets, tablet reflow, station picking and report downloads |
| iPad | Safari | Test portrait, landscape, Split View, keyboard, camera controls and CSV/PDF export |
| Integrated-GPU laptop | Chrome and Firefox | Test keyboard-only use, captions and sources, WebGL recovery, touchpad zoom and pans |
| Desktop | Chrome and Firefox, plus Safari on macOS when available | Test docked Tutor resizing, zoom to 200%, hover and focus visibility, and stable animation playback |

For each session, check that a numerical change remains consistent across the readout, diagram, equipment and Tutor context. Compare bookmarks and lab progress before and after refresh. Complete one quiz and download the transformer lab CSV. Open the PDF, verify page layout and inspect the reported values. Test the lightweight diagram and study features when WebGL is disabled.

Record network transfer bytes, time until controls respond, frame intervals and observed layout shifts. Mark OS temperature or battery readings as unavailable when the device does not expose them. Keyboard emulation, browser developer tools, and software WebGL results belong in the laboratory record. Use actual device sessions for iOS keyboard behavior, mobile-browser GPU stability, battery and thermal results.
