# Tutor setup and activation

## Local reference search

Use Node 24 and the existing dependencies. Run:

```sh
npm ci
npm run build
npx wrangler dev --local --var AI_TUTOR_MODE:local
```

Open `http://127.0.0.1:8787/ai-tutor`. The tutor works with the built-in reference corpus, formative practice and deterministic formulas. To test the disabled configuration separately, override the mode:

```sh
npx wrangler dev --local --port 8788 --var AI_TUTOR_MODE:disabled
```

Vite serves the React application. Use Wrangler for tutor API calls. `npm run ai:corpus:check` detects curriculum-index drift, and `npm run ai:corpus` rebuilds it. `npm run test:ai` runs the API, retrieval and local ingestion tests. Install Poppler `pdfinfo` and `pdftotext` on PATH for PDF cases. `tests/ai-browser-flow.mjs` accepts `BASE_URL`, `DISABLED_URL`, `CHROMIUM_PATH` and an optional screenshot output directory in `IMMERSEE_AI_SCREENSHOTS`.

## Availability modes

| Mode | Behavior |
| --- | --- |
| `reference` | Production. Uses approved reference passages, lesson context, citations, formative practice and deterministic formulas. Model inference and the administrator usage route are off. |
| `disabled` | Tutor landing page explains availability and links to existing learning resources. Question requests return 503. |
| `local` | Enables local reference search on loopback by default. |
| `beta` | Enables reference search and can admit consented inference when an active evaluator invite, provider binding, privacy key, administrator secret and quota store are configured. |

## Workers AI activation requirements

Reference mode is the default and needs **none** of the items below: no Cloudflare account credentials, no AI binding, no provider key and no paid subscription. The checked-in `wrangler.jsonc` therefore serves the reviewed lesson text, citations and deterministic formulas with zero inference calls.

`GET /api/ai/settings` reports whether the Worker configuration can support inference. A `generation:true` response does not authorize any individual question. The Worker still checks consent, evaluator access, evidence and quota on each request.

| Gate | Configuration | Notes |
| --- | --- | --- |
| Mode | `AI_TUTOR_MODE` = `local`, `beta` or `public` | `reference` and `disabled` never generate. `local` applies to loopback hostnames only. |
| Workers AI binding | `"ai": { "binding": "AI" }` | `env.AI` must exist. The model is `@cf/openai/gpt-oss-20b` and needs no provider API key. |
| Quota store | `AI_TUTOR_QUOTA` Durable Object binding, class `TutorQuota`, migration `new_sqlite_classes` | Admission is atomic. A missing store disables generation instead of failing requests. |
| Identity key | secret `AI_TUTOR_IDENTITY_KEY`, at least 32 characters | HMACs the IP and session for anonymous limits. It is never sent to the model. |
| Admin token | secret `AI_TUTOR_ADMIN_TOKEN`, at least 32 characters | Only unlocks `GET /api/ai/usage`. Must differ from the other secrets. |
| Beta token | secret `AI_TUTOR_BETA_TOKEN`, at least 32 characters | A shared test code for loopback `beta` only. Hosted beta uses individual invitations, and `local` mode does not require a beta code. |
| Public activation | var `AI_TUTOR_ACTIVATION` = `owner-approved-public-inference` | Required for `public`, so inference cannot switch on by accident. |
| Invitations | secret `AI_TUTOR_BETA_INVITES` JSON `{ "<sha256 hex>": <expiry ms> }` | Required for hosted `beta`; up to 50 entries, windows of at most 72 hours. |
| Per-request consent | `consent: true` in the POST body | The Tutor sends it only after the student ticks the Workers AI checkbox. |
| Browser origin | `Origin` equal to the deployment origin | Cross-origin submissions are rejected with 403 before any work. |
| Client identity | `CF-Connecting-IP` header | Hosted inference requires the Cloudflare client IP. Loopback uses a local identity when that header is absent. |

Verify activation without spending inference:

```sh
curl -s https://<worker-origin>/api/ai/settings
# {"mode":"reference","generation":false}              production reference mode
# {"mode":"beta","generation":true,"model":"@cf/openai/gpt-oss-20b"}
```

Provisioning steps, dry runs and evaluator invitations are in the sections below. Keep the production Worker (`immers-ee`) in `reference` mode and run inference only on a separate evaluator Worker.

## Runtime fallback to reference mode

When the Worker receives a valid Tutor question, it can return a reference answer or an evidence limitation instead of calling the provider or accepting a rejected selection. A network failure or the browser's 30-second deadline can prevent the Worker response from reaching the client. The client then shows a retry control and keeps the submitted question and context. Disabled mode and invalid requests return HTTP errors.

| Condition | `reason` | Result |
| --- | --- | --- |
| Mode `reference` | `reference-only` | Reviewed lesson text with source cards. |
| Consent checkbox not ticked | `consent` | The same reference answer. |
| Beta code missing, expired or revoked | `beta` | The same reference answer; no quota consumed. |
| Question only weakly matches the module | `weak-match` | “Not covered by this module” with the closest reviewed passage as a source. |
| The provider abstains | `insufficient-evidence` | Reference answer limited to the evidence the Worker can support. |
| Session, identity, cooldown, daily or monthly limit reached | `quota` | Reference answer; the allowance is explained to the student. |
| Inference configuration or client identity missing, quota storage fails, or the provider errors or exceeds its 12-second response window | `unavailable` | Reference answer if the client can receive the response. |
| Provider output contains free text, fails the structured contract, or selects citations outside the server's answer plan | `evidence` | Reference answer. |

Reference mode serves deterministic readings and formulas, formative practice and source-based explanations. `GET /api/ai/usage` returns 401 in reference mode and requires separate administrator authorization in evaluator mode.

## Restricted beta requirements

The branch submission and offline tests require no Cloudflare account credentials. Use `wrangler whoami` to confirm the intended account before live tests. The restricted live evaluation succeeded in authenticating and calling the selected model on December 7, 2026. A connected Cloudflare Git build alone does not establish the account’s usage allowance or the provider’s runtime behavior. [Live evaluation](AI_EVALUATION_REPORT.md#restricted-live-beta-results)

After explicit authorization, an authenticated owner verifies the Workers plan, model availability, and account-level free usage in the Cloudflare dashboard. Keep production in `reference` mode. Restricted hosted inference uses a separate evaluator Worker with the `AI` and SQLite `AI_TUTOR_QUOTA` bindings. Loopback QA can use the existing local test token in the git-ignored `.dev.vars`.

Verify a real response, quota reconciliation, origin rejection, evaluator authorization, source fidelity, and safe refusals before distributing invites. Record owner approval and rights review. Switching the evaluator Worker to `reference` or removing the invite secret stops hosted inference. Preview checks and Wrangler dry runs can verify packaging before activation.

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

## Activate restricted inference for authorized evaluators

1. After the owner authorizes actual evaluator access, verify Workers Free and the remaining account-level daily allowance. Sign in to the existing account with Wrangler and run `npm run build`. Copy `wrangler.ai-beta.example.jsonc` to the git-ignored `wrangler.evaluators.local.jsonc`. Give the Worker its own service name, such as `immers-ee-tutor-evaluators`, and keep its separate workers.dev address. Preserve the `AI` binding, SQLite quota binding and migration. Set the mode and an initial small budget in that file:

   ```json
   {
     "AI_TUTOR_MODE": "beta",
     "AI_TUTOR_DAILY": "10",
     "AI_TUTOR_MONTHLY": "100",
     "AI_TUTOR_SESSION": "5",
     "AI_TUTOR_ANONYMOUS": "10",
     "AI_TUTOR_COOLDOWN_MS": "4000"
   }
   ```

2. Dry-run and deploy the **separate evaluator** Worker using `npx wrangler deploy --dry-run --config wrangler.evaluators.local.jsonc` and then `npx wrangler deploy --config wrangler.evaluators.local.jsonc`. Before setting secrets, confirm the evaluator URL reports `{"mode":"beta","generation":false}` from `/api/ai/settings`.
3. Generate a distinct 32-byte random code per authorized evaluator. Keep only its SHA-256 digest and expiry timestamp in the operator roster. The following PowerShell example makes one code for a 24-hour window. Use an access-controlled local file for the roster and add an entry for each evaluator. The server accepts up to 50 entries and expiration windows of up to 72 hours.

   ```powershell
   $code = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLowerInvariant()
   $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($code))).ToLowerInvariant()
   $roster = @{ $hash = [DateTimeOffset]::UtcNow.AddHours(24).ToUnixTimeMilliseconds() } | ConvertTo-Json -Compress
   $roster | npx wrangler secret put AI_TUTOR_BETA_INVITES --config wrangler.evaluators.local.jsonc
   ```

   Distribute the raw `$code` privately to that evaluator for entry in the password field on `/ai-tutor`. Keep it out of URLs, Git, and shared reports. Set independently generated `AI_TUTOR_ADMIN_TOKEN` and `AI_TUTOR_IDENTITY_KEY` with `npx wrangler secret put <name> --config wrangler.evaluators.local.jsonc`. A loopback-only shared test token cannot authorize hosted inference.
4. Verify `/api/ai/settings` on the evaluator URL reports beta mode, generation enabled, and the expected model. Verify an omitted code, expired code or revoked code returns reference search and consumes no quota. Use a valid code and explicit consent to check one recognized question and reconcile the authorized `/api/ai/usage` counters. Use a temporary ceiling of one admission to check fallback at the limit before opening a larger evaluator window.
5. Remove an evaluator’s hash from the roster and upload the replacement secret to revoke access. To close the whole beta, switch the evaluator Worker to `reference` mode and verify the settings report generation off. Keep the production Worker in `reference` mode throughout.

## Verify the production configuration

The approved Cloudflare configuration for `immers-ee` is root `wrangler.jsonc` with `AI_TUTOR_MODE=reference`, the static assets binding, and no inference or quota binding. Set the same reference mode explicitly in `previews.vars` because previews have separate runtime settings. Check the actual deployment in Cloudflare **Workers & Pages → immers-ee → Deployments** against the approved GitHub merge. On the production URL, `GET /api/ai/settings` should return reference mode with `generation:false`, `GET /api/ai/usage` should return 401, and `GET /api/ai/documents` should return 404. Open `/ai-tutor` and exercise a lesson launch, its source cards, and a formula calculation. Verify evaluator secrets and test codes exist only on the separate evaluator Worker. [Cloudflare Preview configuration](https://developers.cloudflare.com/workers/previews/configuration/)

### Reference grounding retest

The reference grounding run reuses the ten comparison questions and adds one inert instruction-handling check. Set `AI_TUTOR_TEST_GROUNDING:yes` and use 11 for `AI_TUTOR_DAILY`, `AI_TUTOR_MONTHLY`, `AI_TUTOR_SESSION` and `AI_TUTOR_ANONYMOUS` in the local Wrangler command above. Use a fresh SQLite state directory. Run `node --env-file=$betaKeys tests/ai/restricted-beta.mjs --live --grounding`, with a distinct report path such as `Grounding Restricted Live.json`. The math, unsupported-topic and unsafe-request controls must register zero inference admissions. The quota challenge follows the configured cap.

An AI-assisted reference answer displays source text or an excerpt with a maintained translation. In the retest, a safe reference fallback counts as an expected product behavior; the fallback reasons are listed under [Runtime fallback to reference mode](#runtime-fallback-to-reference-mode). Review each answer for direct relevance, required assumptions, units, and translation fidelity, and keep the raw test report with the evaluation.

## Embedded Tutor

Open any active lesson or guided laboratory on the same Worker origin. At widths of 1200 px and above, the Tutor docks beside the learning content. Below that width, the **Ask ImmersEE** button opens a modal drawer. Equipment, simulation, formula and lab actions prepare questions in the composer for students to review and submit.

The sidebar uses the same `/api/ai/settings` and `/api/ai/ask` endpoints as `/ai-tutor`. Use the production-style `reference` configuration for a local walkthrough. On a separately configured evaluator Worker, open **Conversation and response settings** in either Tutor interface to opt into Workers AI processing and enter the assigned invitation. The code and consent stay in page memory. Reference mode has no inference allowance to consume.

Run `CHROMIUM_PATH=/usr/bin/chromium node tests/embedded-tutor-flow.mjs` against the built app served by Wrangler. Override `BASE_URL` and set `IMMERSEE_AI_SCREENSHOTS` to capture demonstration images. This suite checks reference mode. The independent `npm run test:ai` suite exercises evaluator admission, quota, evidence verification and provider-failure fallback using test providers.

## Phase 7.3 workspace

Use Chat for questions and Sources for the evidence from a specific answer. The settings icon opens Simple, Standard or Detailed explanations and the existing language, formula and practice options. Conversation history and New conversation are separate actions. Follow-up context is opt-in and limited to previous questions from the same workspace snapshot.

The root Worker remains in Reference Mode. The existing isolated evaluator still requires its own bindings, expiring hashed invitations and explicit consent. Phase 7.3 did not activate a provider or change the bindings.
