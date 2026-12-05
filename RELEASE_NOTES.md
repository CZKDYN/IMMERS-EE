# ImmersEE curriculum release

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
