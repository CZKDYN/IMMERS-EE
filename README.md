# ImmersEE

## Phase 10 · Learning interface

[Explore the library](https://immers-ee.erenreese1067.workers.dev/modules) or [open My Learning](https://immers-ee.erenreese1067.workers.dev/my-learning). Core lessons are free without registration. Lessons have a focus view, direct links to notes and assessments, and contextual Tutor help. The dashboard links to your saved work. Calculators filter by topic while retaining current inputs. Progress and saved feedback stay in the current browser unless you export them.

The production Tutor supports automatic hybrid assistance with a reference-only preference and cited fallback. Review the underlying sources with an instructor. Older phase notes describe their respective releases. See the [modernization report](docs/phase-10-3/REPORT.md), [design guide](docs/phase-10/DESIGN_SYSTEM.md), [lesson inventory](docs/phase-10-2/inventory.json) and [evaluation guide](PRELIMINARY_EVALUATION_GUIDE.md).

**Experience Electrical Engineering.**

ImmersEE Version 1.0 is the completed free learning MVP for electrical engineering students. Its five active categories cover Electrical Machines, Power Systems, Electrical Protection, Electrical Instrumentation and Renewable Energy. Explore the current lesson counts, models, simulations and assessments in the [curriculum inventory](CURRICULUM_INVENTORY.md).


## Simulation benches

The 14 scientific activities pair their existing live measurements and diagrams with selectable Blender equipment. Open **Electrical transmission**, change the sending voltage and inspect the transmission line to see how the line loss changes. The station selector also works with a keyboard. Choose **Use lightweight view** to study the same measurements without interactive 3D. [Simulation inventory](docs/phase-7-4/INVENTORY.md) · [Verification and comparison images](docs/phase-7-4/DELIVERY.md)

## Version 1.0 feature freeze

The Phase 7.1 release completed the Version 1.0 MVP. The freeze covers the active curriculum, embedded Tutor, guided laboratories, reports and browser-local learning data. Work during the freeze focuses on correcting verified defects, maintaining security and preserving compatibility. The owner subsequently authorized the Phase 9 Tutor and Phase 10 interface releases. [Version 1.0 release notes](RELEASE_NOTES.md#immersee-version-10)

## What’s inside

Phase 6 gives each guided experiment seven learning steps and a saved completion summary. Completed attempts can be compared and exported through an A4 print layout or as observation CSV. All 26 equipment lessons have component checks. Nine formula explorers, structured lesson references and a 30-term glossary connect the models to concepts and worked examples. The dashboard links directly to saved experiments and reports.

[Lab and assessment routes](LABORATORY_INVENTORY.md) · [Formula and reference inventory](EDUCATIONAL_REFERENCE_INVENTORY.md) · [Instructor review](INSTRUCTOR_REVIEW.md)

Phase 7 adds the ImmersEE reference tutor with approved reference search, lesson and component context, formula examples and formative practice. [Phase 9.4 automatic hybrid Tutor](docs/phase-9-4/AUTOMATIC.md) automatically selects among verified explanations when possible. Students can choose reference-only answers and turn off recent-question context in settings. [Tutor architecture](AI_TUTOR_ARCHITECTURE.md) · [Local setup and evaluator access](AI_SETUP_GUIDE.md) · [Production readiness](PRODUCTION_READINESS.md) · [Evaluation](AI_EVALUATION_REPORT.md)

| Page | What you can do |
| --- | --- |
| `/` | Browse platform features, featured learning content, and links to core tools. |
| `/explore` | Browse active and Coming Soon categories. |
| `/modules` | Find the active interactive lessons. |
| `/pathways` and `/pathways/:category` | Follow a suggested lesson sequence and see completed assessments by category. |
| `/laboratory` and `/laboratory/:id` | Work through ten guided activities with predictions, synthetic data, reflection and feedback. |
| `/laboratory/:id/report` | Review a completed attempt, print an A4 report, or export observation CSV. |
| `/laboratory/:id/assessment` and `/components/:id` | Identify equipment by selecting its mesh or using a component list. |
| `/glossary` | Search definitions, equipment components and related lessons. |
| `/ai-tutor` | Explore conceptual questions and source passages when enabled using the tutor configuration. |
| `/learn/induction-motor` | Inspect labeled Blender components, compare equipment states, and explore the rotating field and rotor slip. |
| `/learn/electrical-substations` | Trace three energy-transfer stages, inspect the conversion transformer, and open the current transformer, voltage transformer, or disconnect switch study. |
| `/learn/oscilloscope` | Compare synthetic amplitude and frequency on a modeled instrument screen and an accessible waveform graph. |
| `/learn/renewable-energy-conversion` | Compare fictional input, named output and other energy forms for photovoltaic, wind and geothermal examples. |
| `/learn/:id` and `/learn/:id/quiz` | Open an active lesson and its assessment. The induction motor has a dedicated assessment at `/quiz`. Older bookmarks to archived lessons open the category’s Coming Soon page. |
| `/calculators` | Work through 24 educational calculators with units, formulas, and intermediate steps. |
| `/quiz` | Check your understanding of the induction motor and read explanations for each answer. |
| `/my-learning` | Resume activities, review bookmarks, lab and assessment results, and download a local learning summary. |
| `/about`, `/support`, `/feedback` | Learn about the project and its potential support options, or record voluntary feedback. |

Lessons and calculators use idealized academic models. Lesson content is pending expert review.

### Tutor in the learning workspace

Each active lesson and guided laboratory has an embedded Tutor. Open it beside the lesson on desktop or from the **Ask ImmersEE** button on tablet and phone. Use the component, simulation or formula action to prepare a question with the current learning context. Conversations stay in this browser and are separate for each lesson or lab. The standalone Tutor remains available at `/ai-tutor`. [Tutor setup](AI_SETUP_GUIDE.md#embedded-tutor)


## Local development

Use Node.js 24 and npm. The Node major version is recorded in `.node-version` for development, CI, and Cloudflare Workers Builds.

```sh
git clone https://github.com/CZKDYN/IMMERS-EE.git
cd IMMERS-EE
```

Phase 6 development uses `feature/phase-06-product-readiness`. See the [Blender workflow](BLENDER_WORKFLOW.md) for checkpoints, the [laboratory inventory](LABORATORY_INVENTORY.md) for activities, and the [evaluation guide](PRELIMINARY_EVALUATION_GUIDE.md) for preliminary review.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Run these checks from the repository root.

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

`npm run build` type-checks the app and writes production files to `dist/`. The preview command serves that output for local verification. GitHub Actions runs linting and the production build on pull requests and pushes to `main`.

Browser checks use Playwright with Chromium. Start Vite in a separate terminal. Set `BASE_URL` for a different port or for the production preview, and set `CHROMIUM_PATH` if Chromium is installed somewhere other than `/usr/bin/chromium`.

```sh
node tests/curriculum-flow.mjs
node tests/course-flow.mjs synchronous-motor electrical-generator alternator
node tests/machine-flow.mjs induction-motor
node tests/equipment-asset-flow.mjs synchronous-motor
node tests/equipment-asset-flow.mjs current-transformer
node tests/system-simulation-flow.mjs
node tests/phase03-simulation-flow.mjs
node tests/lesson-layout-flow.mjs
node tests/generator-dashboard-flow.mjs
node tests/lesson-playback-flow.mjs
node tests/guided-lab-flow.mjs
node tests/laboratory-report-flow.mjs
node tests/component-assessment-flow.mjs
node tests/formula-explorer-flow.mjs
node tests/glossary-reference-flow.mjs
node tests/scope-probe-flow.mjs
node tests/pathway-dashboard-flow.mjs
node tests/calculator-flow.mjs
node tests/progress-flow.mjs
```

The course, machine and equipment scripts accept lesson IDs. The equipment test also accepts `current-transformer`, `voltage-transformer` and `disconnect-switch` for substation studies. The simulation suites cover all 14 science activities. Phase 4 adds regression checks for direct induction styling, six responsive widths, generator waveform and power relationships, and offscreen playback. See the [curriculum inventory](CURRICULUM_INVENTORY.md) for lesson-by-lesson coverage, [development status](DEVELOPMENT_STATUS.md) for checkpoints, and [release notes](RELEASE_NOTES.md) for the release checks.

For the representative engine matrix, install the Playwright browsers and run the cross-browser test against the same server. A Chromium executable set through `CHROMIUM_PATH` can replace the bundled Chromium. Playwright WebKit is an automated browser-engine test. Use the evaluation guide for Safari and physical-device review.

```sh
npx playwright-core install chromium firefox webkit
node tests/cross-browser-flow.mjs
```

## Project layout

- `src/` contains the React pages, TypeScript learning content, calculator logic, shared styles, and browser-storage helpers.
- `src/categoryAvailability.ts` controls public access. `src/catalog.ts` defines category details, and `src/courses/` holds the full lesson registry, assessment content and shared visual components.
- `src/Lesson.tsx`, `src/MotorViewer.tsx`, and `src/motorModel.ts` define the induction motor lesson, its Three.js viewer, and the model geometry.
- `public/images/` contains WebP category illustrations. `public/models/` contains the GLB assets, component metadata and fallback previews. Editable masters and versioned backups are tracked by the local asset inventory. [Blender workflow](BLENDER_WORKFLOW.md)
- `.github/workflows/validate.yml` defines repository checks.

The site uses React, React Router, TypeScript, Vite, Three.js, and Lucide icons. It uses original Blender equipment assets, procedural 3D activities and interactive scientific diagrams. The product-style thumbnails are AI-generated illustrations. The site bundles Inter and Space Grotesk through Fontsource. See [third-party licenses](public/third-party-notices.txt) for the copyright and license notices.

Learning progress, theme preferences and feedback use browser storage. Progress exports include archived lesson data, so reactivating a category restores its bookmarks, completion and quiz history. Import replaces the current browser’s progress after confirmation. Feedback can be saved, downloaded or cleared locally.

## Working with GitHub

Start substantial work on a development branch based on the current `main`.

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/lesson-topic
```

After the local checks pass, commit the completed changes and push your feature branch to the existing repository.

```sh
git push -u origin feature/lesson-topic
```

Open or update the pull request for the development branch targeting `main`. Check the repository validation and Workers preview before owner review. [ImmersEE on GitHub](https://github.com/CZKDYN/IMMERS-EE)

## Cloudflare Workers deployment

In the Cloudflare dashboard, connect the existing **immers-ee** Worker to the `CZKDYN/IMMERS-EE` GitHub repository through Workers Builds. Use these build settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npx wrangler@4 deploy` |

The root `wrangler.jsonc` sets the Worker name to `immers-ee` and serves the Vite output from `./dist/`. Workers serves `index.html` for unmatched browser navigations, so React Router can render direct visits and refreshes on routes such as `/learn/induction-motor` and `/calculators`. Production hybrid selection requires the private AI_TUTOR_IDENTITY_KEY Worker secret. Local reference answers require no secrets. [Cloudflare Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)

To test the production build with the Workers runtime locally, run these commands from the repository root.

```sh
npm ci
npm run build
npx wrangler@4 deploy --dry-run
npx wrangler@4 dev --local
```

Open the address Wrangler prints. Navigate directly to a lesson or calculator URL and reload it to confirm routing. For an owner-approved release, authenticate with `npx wrangler@4 login` and run `npx wrangler@4 deploy` after building. After deployment, repeat the route checks at the Worker's URL.

### Version 1.0 deployment verification

Use the existing [production website](https://immers-ee.erenreese1067.workers.dev/) from a network that can reach Cloudflare. The same checklist applies to a local production build started with Wrangler using the commands above.

1. Open `/api/ai/settings` and confirm it reports `"mode":"reference"` and `"generation":false`. Open and refresh `/ai-tutor`, a lesson and a laboratory deep link.
2. Open `/learn/three-phase-transformer` on desktop. Confirm the 3D model loads, switch to cutaway, select the magnetic core and use **Ask ImmersEE about this component**. Submit the prepared question, expand a supporting source and follow its citation. Resize or collapse the sidebar and confirm the selected component is retained.
3. Open the Tutor at tablet and phone widths. Scroll a long conversation and confirm the question input stays accessible. Close the drawer and confirm the lesson retains its position and simulation settings.
4. In `/learn/electrical-transmission`, use a normalized sending voltage of 3 pu. Ask about the current simulation settings and check the displayed resistive loss of approximately 0.0667 pu. Open the formula explorer and verify that the Tutor calculation agrees with the explorer at the same values.
5. In `/laboratory/induction-motor-speed`, progress to Collect, set slip to 8% at 50 Hz and request a Tutor hint. The synthetic rotor speed is 1,380 rpm. Reopen the transformer lesson and verify its separate Tutor conversation persists.
6. In the existing browser profile on the same site origin, verify saved bookmarks, assessments and laboratory progress in My Learning. Open a completed laboratory attempt and verify both the A4 print or PDF view and observation CSV export. Use a separate profile for new test entries when preserving existing learner records.

For automated checks against the local build, start Wrangler on port 8787 and run `node tests/embedded-tutor-flow.mjs`, `node tests/progress-flow.mjs`, and `node tests/laboratory-report-flow.mjs`. Set `BASE_URL` if you use another port and `CHROMIUM_PATH` to the Chromium executable when required.

## Troubleshooting

- If installation or startup reports an unsupported Node version, run `node --version`, switch to Node.js 24, and retry `npm ci`.
- If the 3D viewer can’t start, the lesson provides a labeled diagram and component descriptions. Confirm WebGL 2 is available to use the interactive model.
- If direct routes return 404 on a different static host, configure it to serve `index.html` for client-side routes and serve assets from the unchanged `dist/` structure.
- If progress disappears, check whether the browser cleared its site data or switched profiles. Use My Learning’s export and import to transfer progress between browser profiles or site origins.

## Academic Tutor workspace

The embedded Tutor provides Chat and Sources tabs, a resizable desktop panel and a mobile drawer. Choose Simple, Standard or Detailed in settings. Inline citations open the relevant source for that answer. Optional follow-ups reuse questions from the same captured learning context. Published course text supplies the explanations and shared formula functions supply the numeric results. The checked-in configuration remains reference-only. [Architecture](AI_TUTOR_ARCHITECTURE.md) · [Evaluation](AI_EVALUATION_REPORT.md)
