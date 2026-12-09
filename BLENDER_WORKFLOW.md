# ImmersEE Blender workflow

## Phase 7.4 simulation benches

Keep the native sources in `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\08 - Interactive Simulation Enhancement`. Each `Simulation_NN - <lesson>/rNN/` folder holds the editable master, GLB, `metadata.json`, `preview.png`, `implementation.md` and `validation.json`. The shared library supplies the 21 equipment roles used by the lessons. `Preview_Renders`, `Development_Checkpoints` and `Validation_Reports` keep comparison images, revision records and browser evidence.

When a native revision is necessary, use a new numbered folder. Save the master, re-import its GLB separately and verify teaching nodes, sampled paths and instrument-screen orientation. Compare the browser asset with the approved export by SHA-256. Publish the lesson GLB, layout JSON and lightweight WebP in `public/simulation-labs`. The viewer supplies lighting, camera, station selection, motion and live readings. [Accepted revisions and sizes](docs/phase-7-4/INVENTORY.md)


Phase 4 uses `feature/blender-phase-04` and starts from the merged Phase 3 registry. This phase refines the shared renderer and lesson interfaces using the verified assets. Finish and verify any future equipment revision before starting another.

## Local storage

Save Phase 3 source assets under `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\03 - Renewable Energy and Instruments\<Equipment>`. Use a descriptive lowercase slug for the BLEND, GLB and component JSON. Keep `assembled.png`, `exploded.png`, `cutaway.png`, `asset-report.md` and a `Backups` folder alongside the equipment files. Save a new numbered revision when returning to a completed master.

Store any Phase 4 asset revisions under `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\04 - Final MVP Refinement`. The current equipment refinements run in the viewer and use the original GLB, metadata and masters. Phase 4 browser screenshots, benchmark results and inventories are stored in the development logs directory.

Store any Phase 5 revisions in `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\05 - Learning Experience Enhancement`. Guided experiments and assessments reuse the published geometry, metadata and still previews. Accepted answers refer to manifest component IDs and explicitly list appropriate equivalent variants. [Laboratory inventory](LABORATORY_INVENTORY.md)

Store any Phase 6 revisions in `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\06 - Product Readiness`. Phase 6 reuses the 29 published Blender assets. The 26 equipment checks verify accepted IDs against the pose-specific manifest and studio fallbacks. No new asset revision was required.

Store the running progress log and asset inventory in `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\00 - Development Logs`. Record milestone timestamps, actual files, verification results, source references, lesson paths, commit IDs and blockers. Keep `DEVELOPMENT_STATUS.md` synchronized with completed website work.

## Checkpoint procedure

1. Consult the inventory and inspect the live Blender scene over MCP. Confirm the previous master is saved. Preserve unsaved work before activating a fresh equipment scene.
2. Save a numbered scene backup immediately, after each significant milestone, and approximately every five minutes during active modeling. Track exterior, internals, materials, organization, motion, refinement and export verification.
3. Build original equipment geometry from credible references. Keep proportions and animations conceptual. Name the stationary, rotating and structural components separately, assign stable IDs and give moving parts useful origin axes.
4. Inspect the assembled, exploded and cutaway scenes from multiple angles. Use neutral lighting, preserve contact shadows and reserve space for labels. Make a separate GLB with its component IDs, poses and clips intact, and re-import it into an isolated test scene.
5. Mount the shared GLB viewer on the existing route. Reuse the current lesson parameters and keep lesson text, assessments and progress intact. Publish only the GLB, metadata and lightweight fallback imagery needed by the site.
6. Run lint, type checking, production build, focused desktop and mobile browser coverage, assessment and progress checks, and the Wrangler deployment dry run. Record what ran and any remaining limits.
7. Commit and push the completed equipment change. Record its remote commit and continue from the first unfinished item in the inventory. Open or update the phase PR targeting `main` after the equipment and curriculum checks pass. Production rollout requires owner approval.

For the Phase 2 substation lesson, use the overview GLB for the three-stage transfer path. The current transformer, voltage transformer and disconnect switch share that lesson and assessment. They load individually when selected. Keep the existing distribution transformer lesson and its native asset as the detailed distribution study.

For instrument models, give the display its own component ID and origin on the viewing face. The shared GLB viewer can mount a canvas texture on that node, so a synthetic reading follows the display through camera movement and the three model poses. Its callout layout reserves the projected display area when the screen faces the camera. Keep an equivalent accessible reading alongside the viewer and preserve a representative reading in the offline studio previews. Verify that the web screen sits in front of the static lettering.

On resume, use the asset inventory and the remote branch tip to establish the last checkpoint. A saved export or a packaged runtime asset may still need browser validation and a commit. Re-import the existing export before considering any modeling changes. Preserve earlier geometry and renders in a numbered backup when a visual correction requires a revised export.

## Curriculum scope

Read the complete registry before each phase. Use [the curriculum and simulation inventory](CURRICULUM_INVENTORY.md) to decide which physical equipment needs a Blender asset and which abstract concepts should retain procedural diagrams. The category availability configuration controls access and discovery. Keep the full registry available to progress import, export and migration.

Phase 1 covers Electrical Machines and the distribution transformer. Phase 2 covers Power Systems and Electrical Protection. Phase 3 covers Renewable Energy and Electrical Instrumentation. Phase 4 covers simulation refinement, shared viewer optimization and final checks. Production release requires owner approval.
