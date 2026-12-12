# ImmersEE interface guide

Phase 10 preserves the lesson URLs and uses the existing React, CSS and Lucide components. The theme lives on the document element. Start with [the theme tokens](../../src/styles.css) and [shared interaction states](../../src/system.css). Keep exceptions such as chart colors and the simulator's independent lighting theme in their component styles.

## Color and type

| Role | Dark | Light | Intended use |
| --- | --- | --- | --- |
| `--bg` | #07111f | #f8fafc | Page and inset fields |
| `--panel` | #0e1c2e | #ffffff | Cards and drawers |
| `--surface` | #152840 | #edf3fb | Secondary surfaces |
| `--text` | #f8fafc | #0b1726 | Titles and body copy |
| `--muted` | #b0c1d7 | #475b72 | Descriptions, units and footnotes |
| `--accent` | #75afff | #1755bf | Links and selected controls |
| `--teal` | #55dbcb | #006e65 | Measurements and labels |
| `--control-edge` | #617c9d | #75879e | Interactive field edges |
| `--focus` | #94c6ff | #104bb8 | Keyboard focus |

Use the solid blue action with white text for primary decisions. Reserve the lighter tint for a current option, question or result. Pair any color indication with text, shape, icon or a pressed state. Space Grotesk sets titles and equations. Inter sets reading text and controls. Use tabular figures for quantities that change, keep units next to values and allow expressions to wrap. The responsive title scale runs from 2 to 3.25 rem. Use the smaller title treatment in docked learning workspaces.

## Components

- Space steps are 4, 8, 12, 16, 24 and 32 px. Inset content with `--pad`. Use 10 px radii for fields, 16 px for panels and the pill radius for short labels. Use the theme shadow sparingly on floating elements and raised surfaces.
- Center 20 px utility icons in 44 px targets. Keep an accessible button name even when a tooltip is present. Tooltips supplement visible text and accessible labels. A native title can help mouse users, but should never carry the only instruction. Keep model callouts interactive and retain the component selector as an alternative.
- Use semantic links for routes and buttons for in-place actions. Expose pressed, expanded and selected states to assistive technology. Use native summary controls for collapsible reading panels. Keep keyboard outlines visible over dark and light surfaces.
- Prefer native dialogs. Name each dialog, support Escape, and return focus to the initiating control. Respect safe-area insets and keep the Tutor composer available as the thread scrolls.
- Loading messages use status semantics. Keep feedback visible under reduced motion. Only animate the waiting indicator with no motion preference. Provide an actionable retry on connection failure.
- Use the shared lesson preview lookup and explicit image dimensions. Defer offscreen imagery. Keep the motor preview static until a student requests 3D. Retain a static preview when WebGL is unavailable.

## Responsive layout

Choose breakpoints by available content width. Use the shared header breakpoint in the main stylesheet, the compact navigation controls at 610 px and the desktop search hint from 1180 px. The module filter layout simplifies below 740 px. Calculators stack the tool list at 860 px and the workbench at 620 px. The laboratory step strip uses its own container at 1090 and 548 px, including when the Tutor occupies part of a wide screen. Keep the current step in text on small screens. Inspect the workspace with the Tutor expanded and collapsed before adjusting a viewport threshold.

## Page inventory

| Area | Primary interface changes |
| --- | --- |
| Home and navigation | Labeled motor illustration, on-demand inspection, grouped navigation, search hint, dynamic curriculum counts and featured learning routes |
| Explore and Modules | Separate upcoming categories, goal-based filtering, real lesson previews, saved bookmarks and quiz scores |
| Lessons | Compact breadcrumbs and assessment links, collapsible concepts, wider activity area, clearer readouts, larger tall-screen model stage and stronger selected leader |
| Virtual Laboratory | Lesson images, saved step position, responsive stepper, prediction controls, observation tables, graph contrast and report pagination |
| Tutor | Contextual prompts, source emphasis, equation layout, mobile question shortcut, keyboard and drawer affordances |
| My Learning | Resume preview, local progress bars, saved experiments, recent activity and history |
| Calculators | Filterable tool list, compact phone menu, unit emphasis and numeric worked solutions |

Evaluation details and reproducible checks are in [the validation report](VALIDATION.md).
