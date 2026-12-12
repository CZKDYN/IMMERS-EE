# ImmersEE Phase 10 · Interface modernization

- [10.1](https://github.com/CZKDYN/IMMERS-EE/pull/29) refined navigation, discovery, the homepage and on-demand motor preview.
- [10.2](https://github.com/CZKDYN/IMMERS-EE/pull/30) added lesson focus and section navigation, refined equipment framing and lab reporting, and improved the embedded and standalone Tutor interface.
- 10.3 improves dashboard navigation, topic filtering for calculators, pathway progress, glossary entries, educational scope, feedback and route recovery.

The [release report](docs/phase-10-3/REPORT.md) includes comparisons and validation limits. Core access, saved records, the educational models and hybrid Tutor configuration remain compatible.

# ImmersEE Phase 7.4 · Interactive simulation benches

Development branch for review. The 14 scientific simulations now feature selectable Blender equipment and teaching paths synchronized with scenario choices and readings. Students can use the scientific diagram, live values and lightweight studio view on devices with limited graphics support. The Tutor can explain a selected station from the captured lesson state in Reference Mode. [Comparison images, checks and limitations](docs/phase-7-4/DELIVERY.md)

# ImmersEE Phase 7.3.1 · Docked Tutor

Development preview. The desktop Tutor fills the right side of the application directly below the global navigation. Lessons and Tutor content scroll independently while the composer stays visible. The resize handle remembers the preferred width on this browser. Reading mode and collapse preserve the open lesson and Tutor state.

Phones and tablets use the existing full-height drawer. Desktop and mobile preserve Chat, Sources, the three answer styles and reference-based responses. The release adds no assets or inference services.

# ImmersEE Phase 7.3 · Academic Tutor workspace

Development preview. The Tutor adds a resizable workspace, Chat and Sources tabs, compact settings and history, and keyboard citation navigation. Reference answers can pair an approved answer with cited theory. Simple, Standard and Detailed modes preserve the learner's preference. The existing lessons, simulations, labs, model assets and browser-local progress remain part of the Version 1.0 experience. Production inference stays disabled.



The matched 69-question evaluation records the supported answers, evidence coverage, cost and timing results. Browser checks cover Chat and Sources at seven widths, mobile composer focus, ten-turn scrolling, captured context and source navigation. [Evaluation report](AI_EVALUATION_REPORT.md#phase-73-workspace-evaluation)

# ImmersEE Phase 7.2 · Tutor refinement

Pending release approval. The embedded Tutor leads with a concise answer when the approved material supports one. Inline citations open the matching source cards. The existing detailed response style shows fuller excerpts. Public production and preview configurations remain reference-only.

Each submitted question retains its lesson, selected part and display mode, including distinct sectioned variants. The same context is used for retries. Supported simulation and lab answers start with an idealized reading from the captured settings, and formula answers show the calculated result first.

The desktop sidebar and touch drawer retain a pinned question input and an independently scrolling conversation. The Version 1.0 feature freeze continues. [Tutor architecture](AI_TUTOR_ARCHITECTURE.md)

# ImmersEE Version 1.0

Released December 7, 2026. [PR #14](https://github.com/CZKDYN/IMMERS-EE/pull/14) merged as [`5b82c6e`](https://github.com/CZKDYN/IMMERS-EE/commit/5b82c6ebe19ee7ed38afc9bb2ee8f0dd76209514). GitHub Validate and Cloudflare Workers Builds passed for the production revision. [Production build](https://dash.cloudflare.com/805ba3a879020cd3283c1c5fbe7314fc/workers/services/view/immers-ee/production/builds/3b0fd4f5-c03e-4517-887b-18f53a958414)

- Five active categories, 40 interactive lessons, 26 equipment lessons and assessments, 29 Blender GLBs, 14 scientific simulations, nine formula explorers, 24 calculators and ten guided laboratories.
- The embedded Tutor supports equipment, simulation, formula and lab context in the desktop sidebar and tablet or phone drawer. The existing standalone Tutor, reference citations, browser-local conversations, progress and A4 or CSV lab reports are available.
- Public production uses reference search and deterministic calculations. The separate restricted evaluator architecture and its consent, authorization, quota and fallback controls are preserved. No live inference requests were made for this release.

The Version 1.0 feature freeze is in effect. Phases 8–10 are deferred indefinitely pending explicit owner approval.

The cloud proxy blocked HTTPS CONNECT to the production `workers.dev` hostname with 403 before requests reached the Worker. Production build status was verified through the Cloudflare Git integration. Browser verification used a local Worker with the identical release tree. [Verification checklist](README.md#version-10-deployment-verification)

## ImmersEE Phase 7 controlled release

- The tutor adds browser-local conversations, source cards, related learning resources and contextual entry points on active lessons. Selected 3D components and supported simulation values can accompany a question.
- The curriculum index covers all 40 active lessons. Deterministic calculations reuse the nine formula explorers, and a local tool supports authorized PDF, TXT and Markdown intake and review.
- The production release enables reference search and deterministic formulas. The optional Workers AI adapter can run on an independently configured evaluator Worker with expiring invites, consent and server-side quotas. Independent educational validation and broader language coverage remain pending.

## ImmersEE Phase 6

- Ten guided laboratories now guide learners through concept review, prediction, equipment exploration, trial capture, analysis, explanation and assessment. The resulting work can be compared across attempts, printed on A4 or exported as observation CSV.
- Twenty-six component assessments use stable equipment metadata. Nine formula explorers share lesson calculations and provide substitution and inspectable plots. All 40 lessons have structured references, and 30 glossary terms link to related lessons and components.
- My Learning shows experiment recommendations, pathway progress, combined activity and laboratory reports. It continues to read the browser-local version 2 progress format and its earlier migrations.
- The oscilloscope includes a touch and keyboard waveform probe. The existing registry, 29 Blender assets, 14 standalone simulations, 24 calculators and Cloudflare routing are preserved.
- The instructor package and voluntary evaluation guide are ready for review. Physical-device trials, Safari testing, participant evaluation, and independent instructor validation remain pending. Offline route caching is deferred.

## ImmersEE Phase 5

- The homepage uses a static Blender studio preview and loads the interactive motor on request.
- Ten guided experiments add predictions, recorded synthetic comparisons, reflections and saved results across the five active categories.
- Thirteen component assessments use stable equipment IDs and offer a render-free list and preview.
- Five suggested learning pathways and the dashboard connect lesson, laboratory and assessment progress, including downloadable learning summaries.
- Existing browser-local exports retain backward compatibility. Current exports include laboratory drafts and component assessment scores.
- The oscilloscope marks one period on the shared chart. Transmission, wind and measurement labs use the same calculation functions as their lessons.

The platform uses conceptual equipment models and idealized inputs. Physical-device and independent educational review remain pending. [Evaluation guide](PRELIMINARY_EVALUATION_GUIDE.md)

## ImmersEE Phase 4

- All 40 lessons share a centered, responsive interface with consistent navigation, objectives, progress, bookmarks and assessment entry.
- The induction lesson loads its own stylesheet on direct navigation. Subheadings, controls and the wide equipment viewer now use the shared layout.
- Equipment framing uses the active pose bounds and existing camera presets. Component callouts stay nearer the equipment, keep instrument screens clear and can show only the selected part.
- The generator shares its rotor state between the 3D model, operating metrics and synchronized graphs. The open-circuit case shows zero delivered power.
- Scientific charts add grids, distinct line patterns and keyboard or pointer inspection. Revised category dashboards make energy, measurement and protection states easier to compare.
- Active laboratory implementations load by lesson group. The camera toolbar reserves space during loading. Timed activities suspend offscreen and offer three playback rates.

The MVP contains five active categories, 26 equipment lessons, 14 scientific lessons and 24 academic calculators. Seven categories remain Coming Soon. [Curriculum inventory](CURRICULUM_INVENTORY.md)

The main minified JavaScript chunk decreased from 586.9 kB to 551.2 kB. Under local software WebGL, the induction motor's longest visible callout decreased from 507 px to 34 px and sampled idle draw calls remained at zero. The generator and oscilloscope took longer to reach their first visible callout in the same cold-load benchmark. Full route metrics, screenshots and test results are recorded in the Phase 4 development logs.

## ImmersEE Phase 3

Phase 3 covers Renewable Energy and Electrical Instrumentation. It adds 11 original Blender models and upgrades five lessons built around scientific diagrams and graphs.

- Renewable Energy includes a photovoltaic panel and cell cross-section, geared wind turbine, fictional hydroelectric teaching skid and battery storage cabinet.
- Electrical Instrumentation includes separate voltage, current and resistance meters, a handheld multimeter with a moving mode selector, a live oscilloscope and a wattmeter that compares watts with volt-amperes.
- The existing viewer provides selectable parts, studio and dark themes, animated assembled and exploded modes, cutaways and fallback previews. On instrument routes, callouts leave the projected reading area clear.
- The five science lessons show geothermal heat transfer, proportional conversion balances, ideal inverter waveforms, unit-aware sample comparisons and an interactive spread and uncertainty study.

The five active categories contain 40 lessons. This phase brings the MVP to 26 Blender equipment routes, 14 reviewed scientific simulations and three additional equipment studies in the substation lesson. Seven categories remain Coming Soon. [Curriculum inventory](CURRICULUM_INVENTORY.md)

Blender re-imports, desktop and mobile Chromium, all 40 lesson assessments, browser-local progress, ESLint, TypeScript, the production build and a Wrangler dry run passed. Direct navigation and refresh passed on a local Worker. The production release awaits owner approval.

## ImmersEE Phase 2

Phase 2 covers all 16 Power Systems and Electrical Protection lessons. Six existing equipment lessons received original Blender assets. Three additional equipment studies share the substation route and assessment. The existing distribution transformer completes coverage of the seven equipment lesson routes in these categories.

- Electrical Protection adds the molded-case breaker, ceramic cartridge fuse, panel-mounted protective relay and polymer-housed surge arrester.
- Power Systems adds the fictional substation, suspension tower, current transformer, voltage transformer and disconnect switch.
- All nine exports provide named selectable components, assembled, exploded and cutaway modes, educational motion and rendered WebGL fallbacks.
- Nine interactive science lessons add responsive readouts, proportional balances and scenario comparisons. Existing lesson assessments and browser-local progress remain available.

The active curriculum still contains 40 lessons across five categories, with 26 equipment activities and 14 scientific simulations. It now has 15 verified Blender lesson routes and three additional equipment studies within the substation lesson. Seven categories remain Coming Soon. [Curriculum inventory](CURRICULUM_INVENTORY.md)

Phase 2 was merged in [PR #8](https://github.com/CZKDYN/IMMERS-EE/pull/8) before Phase 3 began. Chromium coverage used software WebGL and emulated touch. Physical-device performance and independent instructional review remain open.

## ImmersEE Phase 1

- Eight new Blender models cover the induction motors, DC and synchronous motors, rotating-loop generator, alternator, dry-type single-phase transformer and oil-filled distribution transformer. The previously integrated three-phase transformer remains available.
- Machine lesson controls drive rotor motion, rotating fields, signed flux, collector current and the distribution transformer’s energy marker. The GLB viewer provides selectable parts, camera controls, callouts, studio and dark backgrounds, and rendered fallbacks.
- The MVP lists five active categories and seven Coming Soon categories. Archived lessons and user progress are retained. Older lesson or assessment URLs open the relevant category’s Coming Soon page. [Active curriculum and simulation inventory](CURRICULUM_INVENTORY.md)
- Verified the Blender exports by re-importing them, ran focused desktop and mobile Chromium tests with WebGL and fallback paths, checked assessments and saved progress, and ran ESLint, TypeScript, the production build and the Wrangler dry run.

Browser verification used Chromium with software WebGL and emulated touch. Expert review of the instructional content and physical-device performance testing remain open. Phase 2 work is recorded in the curriculum inventory.

## Previous curriculum release

- 95 free interactive lessons across 12 categories, with 42 3D activities and 53 visual simulations. The DC circuit practice remains available as a separate activity.
- Five-question lesson assessments with explanations, bookmarks, category progress, recent lessons and local quiz history.
- 24 academic calculators with formulas and worked examples. Progress can be exported, imported with confirmation, or reset. Feedback can be saved, downloaded and cleared in the browser.

## Verification

| Check | Result |
| --- | --- |
| Repository lint, TypeScript and Vite production build | Passed |
| Curriculum inventory, category links and search | All 95 documented routes matched; keyboard search and mobile navigation checks passed |
| Lesson activities and assessments | All 95 exercised in Chromium, including user input, reset, quiz feedback and saved progress |
| 3D models | All 42 initialized with software WebGL and responded to camera controls, selection and activity changes; mobile visual fallbacks exercised with WebGL disabled |
| Calculators and progress | 24 tools, validation cases, quiz history, legacy migration, import/export, reset and local feedback passed |
| Cloudflare Workers | Wrangler 4.171.0 dry-run accepted 72 files from `dist/`. A local Worker served the production app, including direct and refreshed lesson and quiz routes. |

## Review and release

Lesson content is pending expert review. The browser audit used Chromium with software WebGL and a mobile viewport. Physical GPUs, physical touch devices and other browsers were outside the test coverage.

The development branch is `feature/immersee-complete-platform` and the release target is `main`. The existing `immers-ee` Worker configuration serves `./dist/` with the single-page-application fallback. The environment’s proxy blocked the live `workers.dev` endpoint with HTTP 403 before reaching Cloudflare. The deployed endpoint and account-level `workers.dev` setting still need verification during the owner-approved release.

[Development status](DEVELOPMENT_STATUS.md) · [Deployment guide](README.md#cloudflare-workers-deployment)

## Phase 7.1 · Embedded AI Tutor

The ImmersEE Tutor is available alongside all 40 active lessons and ten guided labs. It also follows the current settings in 14 simulations and nine formula explorers. The desktop panel can collapse and widen. Tablet and phone layouts open a modal drawer. Component and activity shortcuts prepare a question for review before sending. Reference cards, calculated examples and separate browser-local module histories use the existing Tutor service.

The production and preview configurations remain in reference mode. The standalone Tutor and separate evaluator configuration are still available. No GLBs, curriculum categories, laboratory reports, assessments or progress records were replaced. [Tutor workflow and configuration](AI_SETUP_GUIDE.md#embedded-tutor)
