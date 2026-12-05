# ImmersEE

**Experience Electrical Engineering.**

ImmersEE is a free learning platform for electrical engineering students. Explore 95 lessons across 12 categories with 42 interactive 3D activities and 53 interactive visual simulations. Practice with 24 academic calculators and five-question lesson assessments. The interactive DC circuit is an additional practice activity.

## What’s inside

| Page | What you can do |
| --- | --- |
| `/` | Browse platform features, featured learning content, and links to core tools. |
| `/explore` | Browse 12 electrical engineering categories. |
| `/modules` | Find all 95 interactive lessons. |
| `/learn/induction-motor` | Rotate, zoom, and pan around a procedural motor. Inspect individual parts, compare views, and explore the operating principle. |
| `/learn/:id` and `/learn/:id/quiz` | Open a lesson simulation and its assessment. The induction motor has a dedicated assessment at `/quiz`. |
| `/activities/circuit` | Change voltage and resistance in a conceptual DC circuit and see how the current responds. |
| `/calculators` | Work through 24 educational calculators with units, formulas, and intermediate steps. |
| `/quiz` | Check your understanding of the induction motor and read explanations for each answer. |
| `/my-learning` | Review category progress, bookmarks and quiz history. Export, import or reset local progress. |
| `/about`, `/support`, `/feedback` | Learn about the project and its potential support options, or record voluntary feedback. |

Lessons and calculators use idealized academic models. Lesson content is pending expert review.

## Local development

Use Node.js 24 and npm. The Node major version is recorded in `.node-version` for development, CI, and Cloudflare Workers Builds.

```sh
git clone https://github.com/CZKDYN/IMMERS-EE.git
cd IMMERS-EE
```

For the curriculum release review, check out `feature/immersee-complete-platform`.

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
node tests/course-flow.mjs ohms-law pid-controller-fundamentals
node tests/machine-flow.mjs induction-motor
node tests/equipment-flow.mjs diodes
node tests/calculator-flow.mjs
node tests/progress-flow.mjs
```

The course, machine and equipment scripts accept lesson IDs. See [development status](DEVELOPMENT_STATUS.md) for the full curriculum inventory and [release notes](RELEASE_NOTES.md) for the release checks.

## Project layout

- `src/` contains the React pages, TypeScript learning content, calculator logic, shared styles, and browser-storage helpers.
- `src/catalog.ts` defines the categories. `src/courses/` contains the lesson registry, assessment content and shared visual components.
- `src/Lesson.tsx`, `src/MotorViewer.tsx`, and `src/motorModel.ts` define the induction motor lesson, its Three.js viewer, and the model geometry.
- `public/images/` contains optimized WebP illustrations for the library and homepage.
- `.github/workflows/validate.yml` defines repository checks.

The site uses React, React Router, TypeScript, Vite, Three.js, and Lucide icons. The 3D models use original procedural geometry. The product-style thumbnails are AI-generated illustrations. The site bundles Inter and Space Grotesk through Fontsource. See [third-party licenses](public/third-party-notices.txt) for the copyright and license notices.

Learning progress, theme preferences and feedback use browser storage. Progress exports contain local bookmarks, completion and quiz history. Import replaces the current browser’s progress after confirmation. Feedback can be saved, downloaded or cleared locally.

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

Open a pull request on GitHub and review the **Validate** checks before merging. The curriculum release uses `feature/immersee-complete-platform` as the source and `main` as the target. Use a GitHub account with access to the existing repository and keep credentials in your Git credential manager. [ImmersEE on GitHub](https://github.com/CZKDYN/IMMERS-EE)

## Cloudflare Workers deployment

In the Cloudflare dashboard, connect the existing **immers-ee** Worker to the `CZKDYN/IMMERS-EE` GitHub repository through Workers Builds. Use these build settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npx wrangler@4 deploy` |

The root `wrangler.jsonc` sets the Worker name to `immers-ee` and serves the Vite output from `./dist/`. Workers serves `index.html` for unmatched browser navigations, so React Router can render direct visits and refreshes on routes such as `/learn/induction-motor` and `/calculators`. The app requires no runtime secrets. [Cloudflare Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)

To test the production build with the Workers runtime locally, run these commands from the repository root.

```sh
npm ci
npm run build
npx wrangler@4 deploy --dry-run
npx wrangler@4 dev --local
```

Open the address Wrangler prints. Navigate directly to a lesson or calculator URL and reload it to confirm routing. For an owner-approved release, authenticate with `npx wrangler@4 login` and run `npx wrangler@4 deploy` after building. After deployment, repeat the route checks at the Worker's URL.

## Troubleshooting

- If installation or startup reports an unsupported Node version, run `node --version`, switch to Node.js 24, and retry `npm ci`.
- If the 3D viewer can’t start, the lesson provides a labeled diagram and component descriptions. Confirm WebGL 2 is available to use the interactive model.
- If direct routes return 404 on a different static host, configure it to serve `index.html` for client-side routes and serve assets from the unchanged `dist/` structure.
- If progress disappears, check whether the browser cleared its site data or switched profiles. Use My Learning’s export and import to transfer progress between browser profiles or site origins.
