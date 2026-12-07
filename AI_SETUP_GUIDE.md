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

The branch submission and offline tests require no Cloudflare account credentials. Use `wrangler whoami` to confirm the intended account before live tests. The restricted live evaluation succeeded in authenticating and calling the selected model on December 7, 2026. A connected Cloudflare Git build alone does not establish the account’s usage allowance or the provider’s runtime behavior. [Live evaluation](AI_EVALUATION_REPORT.md#restricted-live-beta-results)

After explicit authorization, an authenticated owner verifies the Workers plan, model availability, billing and account-level free usage in the Cloudflare dashboard. Start from `wrangler.ai-beta.example.jsonc` for an isolated beta service. Keep the production configuration disabled. Configure the `AI` binding and the SQLite `AI_TUTOR_QUOTA` binding with its migration. Store separate high-entropy secrets (`AI_TUTOR_BETA_TOKEN`, `AI_TUTOR_ADMIN_TOKEN`, `AI_TUTOR_IDENTITY_KEY`) in Cloudflare Secret Management, with a minimum of 32 characters each. For approved local-only configuration, use the git-ignored `.dev.vars`.

Verify a real response and all fallback behavior, accountant-friendly usage reconciliation, cross-origin rejection, authorization, English/Filipino/Taglish educational quality, and safe refusals before opening access. Record approval and rights review. For separately approved public inference set `AI_TUTOR_MODE=public` and `AI_TUTOR_ACTIVATION=owner-approved-public-inference`. Restore `disabled` or remove the provider binding as a kill switch. Preview checks and `wrangler deploy --dry-run` do not activate the feature.

[Cloudflare secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Workers AI binding](https://developers.cloudflare.com/workers-ai/configuration/bindings/)

## Restricted live beta on loopback

1. In the Cloudflare dashboard, confirm **Compute → Workers plans → Free** and check **AI → Workers AI** for enough remaining allowance in the current UTC day. Confirm the catalog lists `@cf/openai/gpt-oss-20b`. The ten-call test plan uses about 1,411 Neurons at its conservative planning estimate. Start with at least 2,000 Neurons of account headroom.
2. From the repository run the following commands. Approve the OAuth sign-in in the browser for the existing account. The local checkout also has Wrangler installed at `../wrangler/node_modules/wrangler/bin/wrangler.js`; use `node` with that path in place of `npx wrangler` if needed.

   ```powershell
   npx wrangler login --scopes account:read user:read workers:write ai:write --use-keyring
   npx wrangler whoami
   npm run build
   ```

3. Create a temporary local secret file and run the isolated QA entrypoint. Give the second terminal the path in `$betaKeys` without sharing the contents. This command runs the Worker and SQLite locally and uses the remote Workers AI binding.

   ```powershell
   $betaId = [Guid]::NewGuid().ToString('N').Substring(0,8)
   $betaKeys = Join-Path $env:TEMP "immersee-beta-$betaId.local"
   $betaState = Join-Path $env:TEMP "immersee-quota-$betaId"
   $names = 'AI_TUTOR_BETA_TOKEN','AI_TUTOR_ADMIN_TOKEN','AI_TUTOR_IDENTITY_KEY'
   [IO.File]::WriteAllLines($betaKeys, [string[]]($names | ForEach-Object {
     $_ + '=' + [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
   }))
   Write-Output $betaKeys
   npx wrangler dev tests/ai/restricted-beta-worker.ts --config wrangler.ai-beta.example.jsonc --ip 127.0.0.1 --port 8789 --persist-to $betaState --env-file $betaKeys --var AI_TUTOR_MODE:beta --var AI_TUTOR_TEST_FREE_VERIFIED:yes --var AI_TUTOR_DAILY:10 --var AI_TUTOR_MONTHLY:10 --var AI_TUTOR_SESSION:10 --var AI_TUTOR_ANONYMOUS:10 --var AI_TUTOR_COOLDOWN_MS:1500
   ```

4. In a second terminal from the repository, record the run under the existing Phase 7 development folder. Use a fresh state directory for each run and count previous attempts against the account budget.

   ```powershell
   $betaKeys = '<path printed in the first terminal>'
   $env:IMMERSEE_BETA_FREE_VERIFIED = 'yes'
   $env:IMMERSEE_BETA_REPORT = 'C:/Users/Tiel/Downloads/TIEL FILES/BLENDER 3D/07 - AI Tutor/Restricted Beta Live.json'
   node --env-file=$betaKeys tests/ai/restricted-beta.mjs --live
   ```

The offline failure test uses `--local`, `--var AI_TUTOR_TEST_OFFLINE:yes`, and day/month ceilings of 1. In the second terminal omit `--live`. It exercises the same HTTP authorization and SQLite paths with a simulated provider outage. Reports label offline and live runs separately. Stop the local Worker when finished.

[Local and remote bindings](https://developers.cloudflare.com/workers/local-development/#remote-bindings) · [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

### Reference grounding retest

The reference grounding run reuses the ten comparison questions and adds one inert instruction-handling check. Set `AI_TUTOR_TEST_GROUNDING:yes` and use 11 for `AI_TUTOR_DAILY`, `AI_TUTOR_MONTHLY`, `AI_TUTOR_SESSION` and `AI_TUTOR_ANONYMOUS` in the local Wrangler command above. Use a fresh SQLite state directory. Run `node --env-file=$betaKeys tests/ai/restricted-beta.mjs --live --grounding`, with a distinct report path such as `Grounding Restricted Live.json`. The math, unsupported-topic and unsafe-request controls must register zero inference admissions. The quota challenge follows the configured cap.

An AI-assisted reference answer displays source text or an excerpt with a maintained translation. In the retest, a safe reference fallback counts as an expected product behavior. Review each answer for direct relevance, required assumptions, units, and translation fidelity, and keep the raw test report with the evaluation.
