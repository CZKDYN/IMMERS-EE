# Accessibility review

The review covers selected WCAG 2.2 AA criteria on 40 lesson routes and representative public pages. It includes keyboard and touch checks, reflow, software WebGL fallback, and automated inspection. [WCAG 2.2 criteria](https://www.w3.org/TR/WCAG22/)

| Criteria | What was exercised |
| --- | --- |
| 1.4.10 Reflow and 1.3.4 Orientation | Phone widths from 320 to 480 px, tablet and desktop widths to 1920 px, and an 844 × 390 landscape case. Corrected the native progress-file input that overflowed at 320, 360 and 375 px |
| 2.1.1 Keyboard and 2.4.7 Focus Visible | Skip link, navigation, component and station selection, camera alternatives, mobile Tutor tabs and Escape focus restoration |
| 2.5.1 Pointer Gestures and 2.5.7 Dragging Movements | Camera buttons and keyboard actions provide alternatives to pans, zooms and rotations. Selectors provide an alternative to mesh taps. A separate toggle restores page scrolling over the viewer |
| 2.5.8 Target Size | Increased touch targets for the 3D toolbar, station controls, simulation ranges and playback. The final size also depends on browser-native form widgets |
| 3.3.2 Labels or Instructions and 4.1.2 Name, Role, Value | Named controls, labeled graphics presets, progress semantics, focusable camera controls, simulation units and output alternatives |

Axe-core sampled the home page, transmission lesson, DC motor Tutor drawer, calculator page, progress page, a quiz, and a report route in both themes. The automated scan reported no violations in these samples. It flagged manual review of contrast on complex backgrounds and ARIA on two pages. Canvas contents, physical screen-reader announcements, and full conformance across all learner flows require further evaluation.

Mobile keyboard coverage uses an emulated VisualViewport resize to 300 px, with a working Send button, citation and focus restoration. See the [physical-device checklist](DEVICE_TESTING.md) for native keyboard, magnification and assistive-technology testing.
