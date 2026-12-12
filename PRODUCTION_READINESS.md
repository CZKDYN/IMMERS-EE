# Tutor production readiness

[Phase 9.4 automatic hybrid Tutor](docs/phase-9-4/AUTOMATIC.md) enables bounded selection by default on the production hostname. Test a fresh session without opening settings and verify that choosing reference-only answers prevents selection. Previews and local sessions default to reference answers. Check the operating limits and rollback procedure before release.

## Answer verification

The Worker chooses evidence from the published course corpus and composes answers from complete approved sentences. For recognized intents, the answer leads with the relevant explanation. For example, slip questions lead with induced rotor current and torque, and lamination questions lead with reduced eddy-current losses. Source cards retain the full approved excerpts. Lexical retrieval may return insufficient evidence for unfamiliar wording or out-of-scope questions.

Explicit simulation readings are matched to supported quantities and use validated settings and shared curriculum functions. At 3 pu sending voltage, the idealized transmission example gives 0.3333 pu line current, 0.0667 pu resistive loss and 0.9333 pu received power. A generic settings question shows the activity's summary reading. A request for an unmapped or ambiguous quantity receives a limitation. Formula cards use the Formula Explorer's functions and bounds and disclose the model's assumptions.

In the separate evaluator path the provider can confirm the server's planned evidence IDs or abstain. The server rejects free text, contradictory drafts and any proposed citation outside that plan, including a valid ID attached to the wrong answer. The Worker renders the approved explanation itself and uses maintained translations where available. IDs and numerical overlap do not establish that model-written wording is accurate.

## Provider fallback and connection failure

- A provider outage, 12-second provider response timeout, expired evaluator invite, quota limit or rejected evidence selection can produce an HTTP 200 reference response while the connection is open. Mode, consent, identity, evidence and quota determine whether a question can reach the provider. Formula requests and supported numerical readings use deterministic calculation.
- The browser allows one submitted question at a time. If a connection fails or the client reaches its 30-second deadline, the interface displays a retry control and retains the submitted question and context. It does not automatically resend the request. Invalid requests and disabled mode can return HTTP errors. A stalled settings request also has a client deadline.
- Once admitted, an optional provider attempt consumes its quota reservation even if it fails or times out. Hosting and evaluator allowances are distinct from application admission counters. [Usage and cost](AI_USAGE_AND_COST.md)

## Evaluator authorization

Hosted beta uses a separate Worker, its AI and SQLite quota bindings, two independent secrets for administration and anonymous identity, and an expiring digest roster in `AI_TUTOR_BETA_INVITES`. Each approved evaluator supplies a personal invite and explicitly consents for the request. Their raw code remains out of browser storage and model prompts.

`AI_TUTOR_BETA_TOKEN` is a distinct shared test code for loopback `beta` only. A loopback `local` Worker does not require a beta token. Neither setting replaces hosted invitations. `GET /api/ai/settings` reports configuration capability. Per-question access, consent and remaining quota are checked separately. [Evaluator configuration](AI_SETUP_GUIDE.md#workers-ai-activation-requirements)

## Browser behavior

The desktop dock and phone drawer keep the original lesson and model mounted. Opening the phone drawer focuses the composer when it becomes available. Escape closes the innermost confirmation first and returns focus to its opener. A second Escape closes the Tutor and returns focus to the lesson launcher. Formula tools scroll within the embedded panel, leaving the composer reachable on short screens. New responses can scroll into view after the ten-turn retention limit is reached. Saved history and retries retain the submitted lesson, part, display mode, simulation inputs and lab step.

## Pre-release verification

- Run lint, frontend and Worker type-checking, the production build, corpus validation and the AI test suite with Poppler available.
- Start a loopback Worker with the root Wrangler configuration and a second loopback Worker in disabled mode. Run `tests/ai-browser-flow.mjs`, `tests/embedded-tutor-flow.mjs` and `tests/tutor-context-flow.mjs` against the built files. Set `BASE_URL`, `DISABLED_URL` and `CHROMIUM_PATH` for the chosen endpoints and browser.
- Verify representative equipment interactions, guided labs, learning progress, A4 report output and observation CSV export.
- Run the production dependency audit and Wrangler deploy dry run. Verify the AI and SQLite quota bindings and the identity secret. Check hybrid mode with generation enabled in production, reference mode with generation off in previews, a 401 for usage administration and a 404 for private reference routes.

An owner-authorized deployment should repeat the same-origin checks and representative lesson, lab and Tutor deep links on the hosted URL. The previous production commit remains the rollback target. Conversations, assessment progress and lab drafts stay in browser-local storage by origin.

## Repair verification record

The repaired local build passed lint, frontend and Worker type-checking, corpus parity (743 passages), the production build, all 28 AI tests with Poppler, and the Wrangler dry run. Both npm dependency audit scopes reported zero known advisories. The standalone, embedded and equipment Chromium suites passed, including the client deadline and exact retry, 30 equipment-view combinations, nested Escape dismissal, focus restoration, a 12-turn conversation, and formula mode at 320 × 568. Curriculum, desktop and mobile simulation, guided lab, progress, formula explorer, CSV and A4 PDF checks also passed.

## Remaining limitations

The evaluator flow is verified with fixture providers for this repair. Live evaluator behavior and account allowance require a separate authorized evaluation. Independent educational review, broader translation coverage, physical-device browser and virtual-keyboard behavior, Safari and screen-reader checks remain open. Automated viewport and software WebGL checks cover known interaction regressions without measuring physical GPU performance. Shared campus IPs can hit the same evaluator identity limit. Version 1.0 remains under feature freeze and Phases 8–10 are deferred.
