# Tutor setup and activation

## Local reference search

Use Node 24 and the existing dependencies. Run:

```sh
npm ci
npm run build
npx wrangler dev --local --var AI_TUTOR_MODE:local
```

Open `http://127.0.0.1:8787/ai-tutor`. The tutor works with the built-in reference corpus, formative practice and deterministic formulas. To verify the disabled configuration, start Wrangler with the checked-in configuration and a different port:

```sh
npx wrangler dev --local --port 8788
```

Vite serves the React application. Use Wrangler for tutor API calls. `npm run ai:corpus:check` detects curriculum-index drift, and `npm run ai:corpus` rebuilds it. `npm run test:ai` runs the API, retrieval and local ingestion tests. Install Poppler `pdfinfo` and `pdftotext` on PATH for PDF cases. `tests/ai-browser-flow.mjs` accepts `BASE_URL`, `DISABLED_URL`, `CHROMIUM_PATH` and an optional screenshot output directory in `IMMERSEE_AI_SCREENSHOTS`.

## Availability modes

| Mode | Behavior |
| --- | --- |
| `disabled` | Default. Tutor landing page explains availability and links to existing learning resources. Question requests return 503. |
| `local` | Enables local reference search on loopback; defaults to zero inference. |
| `beta` | Enables reference search and optionally generation. Generation requires a valid beta code, explicit user consent, a provider binding, privacy key, administrator secret and quota store. |
| `public` | Public inference separately requires a deployment activation value plus the same provider, administrator, privacy and quota protections. The deployment owner controls access. |

## Restricted beta requirements

The branch submission and local tests require no Cloudflare account credentials. `wrangler whoami` reports unauthenticated in the current local environment. A connected Cloudflare Git build does not establish the account’s usage allowance or the provider’s runtime behavior.

After explicit authorization, an authenticated owner verifies the Workers plan, model availability, billing and account-level free usage in the Cloudflare dashboard. Start from `wrangler.ai-beta.example.jsonc` for an isolated beta service. Keep the production configuration disabled. Configure the `AI` binding and the SQLite `AI_TUTOR_QUOTA` binding with its migration. Store separate high-entropy secrets (`AI_TUTOR_BETA_TOKEN`, `AI_TUTOR_ADMIN_TOKEN`, `AI_TUTOR_IDENTITY_KEY`) in Cloudflare Secret Management, with a minimum of 32 characters each. For approved local-only configuration, use the git-ignored `.dev.vars`.

Verify a real response and all fallback behavior, accountant-friendly usage reconciliation, cross-origin rejection, authorization, English/Filipino/Taglish educational quality, and safe refusals before opening access. Record approval and rights review. For separately approved public inference set `AI_TUTOR_MODE=public` and `AI_TUTOR_ACTIVATION=owner-approved-public-inference`. Restore `disabled` or remove the provider binding as a kill switch. Preview checks and `wrangler deploy --dry-run` do not activate the feature.

[Cloudflare secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Workers AI binding](https://developers.cloudflare.com/workers-ai/configuration/bindings/)
