# ImmersEE Blender workflow

Phase 1 uses `feature/blender-phase-01` and the existing lesson registry. Finish and verify one equipment model before starting the next. The completed three-phase transformer is the visual and interaction baseline.

## Local storage

Save source assets under `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\01 - Electrical Machines\<Equipment>`. Use a descriptive lowercase slug for the BLEND, GLB and component JSON. Keep `assembled.png`, `exploded.png`, `cutaway.png`, `asset-report.md` and a `Backups` folder alongside the equipment files. Save a new numbered revision when returning to a completed master.

Store the running progress log and asset inventory in `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\00 - Development Logs`. Record milestone timestamps, actual files, verification results, source references, lesson paths, commit IDs and blockers. Keep `DEVELOPMENT_STATUS.md` synchronized with completed website work.

## Checkpoint procedure

1. Consult the inventory and inspect the live Blender scene over MCP. Confirm the previous master is saved. Preserve unsaved work before activating a fresh equipment scene.
2. Save a numbered scene backup immediately, after each significant milestone, and approximately every five minutes during active modeling. Track exterior, internals, materials, organization, motion, refinement and export verification.
3. Build original equipment geometry from credible references. Keep proportions and animations conceptual. Name the stationary, rotating and structural components separately, assign stable IDs and give moving parts useful origin axes.
4. Inspect the assembled, exploded and cutaway scenes from multiple angles. Use neutral lighting, preserve contact shadows and reserve space for labels. Make a separate GLB with its component IDs, poses and clips intact, and re-import it into an isolated test scene.
5. Mount the shared GLB viewer on the existing route. Reuse the current lesson parameters and keep lesson text, assessments and progress intact. Publish only the GLB, metadata and lightweight fallback imagery needed by the site.
6. Run lint, type checking, production build, focused desktop and mobile browser coverage, assessment and progress checks, and the Wrangler deployment dry run. Record what ran and any remaining limits.
7. Commit and push the completed equipment changes. Update the inventory and continue from the first unfinished item. Open a PR targeting `main` once all eight items are complete. Production rollout requires owner approval.
