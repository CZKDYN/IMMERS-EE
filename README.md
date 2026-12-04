# ImmersEE

**Experience Electrical Engineering.**

ImmersEE is a free learning platform for electrical engineering students. Explore engineering topics, inspect a working 3D model, practice with calculators, and check your understanding without creating an account. The induction motor module is available now and the library marks future modules as upcoming.

## What’s inside

| Page | What you can do |
| --- | --- |
| `/` | Browse platform features, featured learning content, and links to core tools. |
| `/explore` | Search and filter 12 electrical engineering categories. |
| `/modules` | Find available and upcoming learning modules. |
| `/learn/induction-motor` | Rotate, zoom, and pan around a procedural motor. Inspect individual parts, compare views, and explore the operating principle. |
| `/activities/circuit` | Change voltage and resistance in a conceptual DC circuit and see how the current responds. |
| `/calculators` | Work through 12 educational calculators with units, formulas, and intermediate steps. |
| `/quiz` | Check your understanding of the induction motor and read explanations for each answer. |
| `/my-learning` | Review progress, bookmarks, and the latest quiz result saved in this browser. |
| `/about`, `/support`, `/feedback` | Learn about the project and its potential support options, or record voluntary feedback. |

The module, simulation, and calculators are teaching tools. Use qualified engineering guidance for real equipment, installation, or design decisions.

## Local development

Use Node.js 24 and npm. The Node major version is recorded in `.node-version` for development, CI, and Cloudflare Workers Builds.

```sh
git clone https://github.com/CZKDYN/IMMERS-EE.git
cd IMMERS-EE
```

If you’re reviewing the initial MVP and the default branch contains only the repository baseline, run `git switch develop/immersee-mvp` once that branch is available in your checkout.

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

To smoke-test the built site, open a topic from the library, select a part in the motor workspace, and complete the assessment. Reload **My Learning** to verify that the quiz result persists. In the calculators, an Ohm’s law example of 12 V and 6 Ω should give 2 A. In the DC circuit activity, opening the switch should reduce the current to 0 A.

## Project layout

- `src/` contains the React pages, TypeScript learning content, calculator logic, shared styles, and browser-storage helpers.
- `src/catalog.ts` defines the category library.
- `src/Lesson.tsx`, `src/MotorViewer.tsx`, and `src/motorModel.ts` define the induction motor lesson, its Three.js viewer, and the model geometry.
- `public/images/` contains optimized WebP illustrations for the library and homepage.
- `.github/workflows/validate.yml` defines repository checks.

The site uses React, React Router, TypeScript, Vite, Three.js, and Lucide icons. The interactive motor is original procedural geometry. The product-style thumbnails are AI-generated illustrations. The site bundles Inter and Space Grotesk through Fontsource. See [third-party licenses](public/third-party-notices.txt) for the copyright and license notices.

Learning progress, theme settings, and feedback use browser storage. This MVP has no server, database, account system, or runtime environment variables. Feedback remains on the device until the student chooses to share it.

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

Open a pull request on GitHub and review the **Validate** checks before merging. The first MVP review can use `develop/immersee-mvp` as the source and `main` as the target once both branches exist on GitHub. Use a GitHub account with access to the existing repository and keep credentials in your Git credential manager. [ImmersEE on GitHub](https://github.com/CZKDYN/IMMERS-EE)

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
npx wrangler@4 dev
```

Open the address Wrangler prints. Navigate directly to a lesson or calculator URL and reload it to confirm routing. To deploy manually, authenticate with `npx wrangler@4 login` and run `npx wrangler@4 deploy` after building. After deployment, repeat the route checks at the Worker's URL.

## Troubleshooting

- If installation or startup reports an unsupported Node version, run `node --version`, switch to Node.js 24, and retry `npm ci`.
- If the 3D viewer can’t start, the lesson still provides a static explanation and component information. Confirm WebGL 2 is available to use the interactive model.
- If direct routes return 404 on a different static host, configure it to serve `index.html` for client-side routes and serve assets from the unchanged `dist/` structure.
- If progress disappears, check whether the browser cleared its site data or switched profiles. Data saved on one origin stays with that origin.
