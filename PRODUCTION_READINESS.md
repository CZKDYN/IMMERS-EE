# Tutor production readiness

Assessment of the ImmersEE Tutor after the stabilization pass. The production configuration stays in `reference` mode: it needs no Cloudflare account credentials, AI binding, provider key or paid subscription, and makes zero inference calls.

## Status

| Area | State |
| --- | --- |
| Reference answers | Ready. Reviewed lesson text, answer first, citations, practice and formula cards. |
| AI-assisted answers | Optional and off by default. Every gate is listed in [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md#workers-ai-activation-requirements). |
| Inference fallback | Ready. Any missing gate, outage, timeout, quota limit or rejected draft returns a reference answer with a reason. |
| Lesson, component, simulation and formula context | Ready. Committed at submission and echoed back in the answer context. |
| Embedded panel, readability, keyboard and mobile layout | Implemented and browser-checked before this pass; see the limits below. |
| Cost | Zero without inference. Inference is capped per session, identity, day and month on a separate evaluator Worker. |

## What this pass verified

Commands run from the repository root on Node 24:

| Check | Result |
| --- | --- |
| `npm ci` | 0 |
| `npm run typecheck` | 0 |
| `npm run lint` | 0 |
| `npm run build` | 0 |
| `npm run ai:corpus:check` | 0 — 40 lessons, 743 passages, 320,380 bytes |
| `npm run test:ai` | 25 tests, 24 pass, 0 fail, 1 skipped (PDF page metadata needs Poppler) |

Reference-mode smoke test against `wrangler dev --local` with the checked-in `wrangler.jsonc` (no `AI` binding, no quota binding, no secrets):

| Request | Observed |
| --- | --- |
| `GET /api/ai/settings` | `{"mode":"reference","generation":false}` |
| Component question with `three-phase-transformer` + `magnetic_core` | `kind:"reference"`, `reason:"reference-only"`, answer first, citation `asset:transformer:magnetic_core` |
| Simulation question with `state:[3]` | `context.reading` = `Resistive loss = 0.0667 pu`; the answer leads with that reading |
| Formula request `transformer-ratio` `[1.25, 2]` | `kind:"calculation"`, `2.5 pu`, substitution `1.25 pu × 2` |
| Off-topic question | `kind:"insufficient"` with no citations instead of a guess |
| `GET /api/ai/usage` | 401 |

## Reference mode guarantees

- No AI binding, quota Durable Object, account secret, provider key or paid plan is required or contacted.
- Answers are composed from the reviewed corpus; the first sentence answers, the rest explains, and source cards keep the exact reviewed text.
- Questions the module cannot support return “Not covered by this module” rather than an invented answer.
- Formula answers reuse the same functions and bounds as the Formula Explorer.
- The interface labels every answer as reference or AI-assisted and shows why a reference fallback happened.

## Inference requests are minimized

- Inference runs only when the mode is `local`, `beta` or `public`, every gate is configured, consent is given, the retrieved passages are strong, and at least one answer-eligible passage exists.
- Math, practice mode, reference mode, missing consent, beta rejection, weak matches and insufficient evidence return before the quota reservation and provider call.
- The client keeps one request in flight, disables Send while pending, gives up after 30 seconds, and preserves the question and submitted snapshot for a retry.
- Retrying resends the same snapshot; submitting the same question again is a deliberate student action, not an automatic retry.
- The server stops inference at 12 seconds, caps the prompt envelope and validates the draft before it is displayed.

## Context correctness

The client sends the lesson ID, asset, component ID, pose, numeric simulation state, laboratory ID and step, and formula values. The Worker re-validates them against the public corpus: component IDs must belong to the lesson and asset, control values must be in range, lab steps must exist, and derived readings come from the shared curriculum formulas. Submitted context is stored with the answer and shown separately from the current selection, so reopening a module never mixes lesson contexts.

## Accessibility and readability

- The panel is labelled, focus moves into the composer when it opens and returns to the opener when it closes; Escape closes both the modal drawer and the docked panel.
- The composer is a labelled, linked textarea with Ctrl/Cmd+Enter, an expanding height, a character counter and a disabled Send button while pending or too short.
- Pending, cancellation, errors and new answers are announced through status and alert regions; arriving answers no longer take focus from a student who is typing.
- Answers wrap long words and URLs, render paragraphs and lists, and scroll to the start of a new answer only when the reader was near the bottom.
- Layouts: docked 420/560 px at 1200 px and wider, bottom sheet up to 460 px from 601 px, full-screen below 600 px, with `dvh` and safe-area padding and reduced-motion support.

## Remaining risks and unverified items

- The answer-first prompt and validator are covered by fixture providers only. They have not been exercised against live Workers AI in this environment; the recorded live beta used the earlier selection contract.
- Browser/DOM suites (`tests/embedded-tutor-flow.mjs`, `tests/ai-browser-flow.mjs`, `tests/tutor-context-flow.mjs`) could not run here: no Chromium binary or system graphics libraries and no root to install them. Visual layout and keyboard behavior in a real browser should be re-checked on a workstation.
- No automated accessibility audit or screen-reader walkthrough was run.
- Default inference caps are evaluation-sized (5 per session, 10 per identity, 25 per UTC day, 500 per month) and identity is derived from `CF-Connecting-IP`. A class behind one campus NAT shares a bucket. Raise the caps deliberately, with the owner's allowance in mind, before any classroom pilot.
- Conversations live in browser storage per origin and per module; they do not sync across devices.
- Quota reservations are consumed even when inference fails, by design, so a repeated failure cannot mint free calls; the student still receives a reference answer.

## Deployment checklist

Pre-deploy:

1. `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run ai:corpus:check`, `npm run test:ai` — all clean.
2. Confirm `wrangler.jsonc` keeps `AI_TUTOR_MODE: "reference"` in both `vars` and `previews.vars`, with no `ai`, `durable_objects` or `migrations` entries.
3. Confirm no `.dev.vars`, evaluator config or secret file is staged. Only the approved source and documentation changes belong in the release commit.
4. `npx wrangler@4 deploy --dry-run` packages the Worker and assets without publishing.

Deploy (owner-authorized only):

1. `npx wrangler@4 deploy` from the reviewed commit, or merge to the connected branch.
2. Keep inference disabled. Do not add an `AI` binding to the production Worker.

Post-deploy verification:

1. `GET /api/ai/settings` → `{"mode":"reference","generation":false}`.
2. `GET /api/ai/usage` → 401; `GET /api/ai/documents` → 404.
3. Open `/ai-tutor`, a 3D lesson and a guided laboratory deep link, then reload each route.
4. Select a component, ask **Ask ImmersEE about this component**, expand a source card and follow its citation.
5. In `/learn/electrical-transmission` set the sending voltage to 3 pu and ask about the settings; confirm `Resistive loss = 0.0667 pu`.
6. Open the formula explorer, calculate the transformer ratio at the same values and confirm the Tutor card matches.
7. At phone width, open the drawer, scroll a long conversation, close it and confirm the lesson keeps its position and settings; reopen and confirm the conversation is still there.
8. Keyboard pass: Tab to **Ask ImmersEE**, Enter to open, type, Ctrl/Cmd+Enter to send, Escape to close, and confirm focus returns to the opener.

Rollback: redeploy the previous reviewed commit. Reference mode stores no server-side state, so no data migration or cleanup is required.

## Optional: enabling AI-assisted answers

Follow [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md#workers-ai-activation-requirements) on a **separate evaluator Worker**. The production Worker stays in `reference` mode. Requirements: the `AI` binding, the `AI_TUTOR_QUOTA` SQLite Durable Object with its migration, three distinct 32-character secrets (`AI_TUTOR_IDENTITY_KEY`, `AI_TUTOR_ADMIN_TOKEN`, `AI_TUTOR_BETA_TOKEN`), a mode, an invitation roster for `beta` (or the explicit activation var for `public`), and per-question consent. Until every gate passes, `/api/ai/settings` reports `generation:false` and no request can spend allowance.

Workers AI currently includes a free daily allowance; beyond it, calls are billed per Neuron on Workers Paid. ImmersEE never requires that plan, never uses a provider API key, and keeps reference mode fully functional if the allowance runs out.
