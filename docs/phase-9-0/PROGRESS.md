# Phase 9.0 development record

Branch `feature/phase-09-0-generative-ai-tutor` starts from release `656666b`. Production and PR preview settings remain reference-only. No provider provisioning, student accounts or public uploads.

## Batch 0

The existing evaluator only confirms planned evidence IDs. The Worker already validates context, calculates from the formula catalog and uses an atomic quota ledger. Local intake is separate from the compiled curriculum. The previous 31 tests passed, including PDF extraction. The published index has 782 passages from 132 indexed sources plus 27 bibliography records. The previous 69-question workspace run returned 60 reference answers, seven insufficient, one calculation and one safeguard response. Twelve answers cited multiple passages. The lesson-match metric alone misses weak answers such as the alternator question returning a terminal box.

## Batch 1

Added experimental and generative configuration, per-evaluator access, explicit activation for generative mode and a bounded deadline. Reused the server-only provider interface and quota ledger. All 31 prior tests passed. No binding was provisioned.

## Batch 2

Private PDF, text and Markdown intake now records optional publisher and license metadata, detects numbered headings, respects sentence boundaries and checks extraction integrity. Existing versions keep their passage IDs. Four intake tests passed. No private reference was added to the public index.

## Batch 3

On the 50 existing no-context questions, the lexical baseline returned the expected lesson first 46 times. The concept and lexical ranking experiment reached 49, with both returning 50 in the top four. This tests lesson routing only. The inverter question still ranks inverter theory above the photovoltaic module. Keep the deterministic retrieval path for Reference Mode.

## Batch 4

Implemented restricted, sentence-level generation with evidence locks, an independently checked claim grammar and source bindings. The provider receives the resolved intent, language, style and approved context. Added a paired evaluator and a credential-free provider fixture. The first 113-case trial exposed two unsupported conversational calculations, to be addressed in batch 5.

## Batches 5 and 6

All nine formula tools now accept complete dimensioned conversational examples and reject ambiguous inputs. Eight targeted suites passed, including controlled contradictions, incorrect evidence and quantities, provider outage and timeout, role gates and equivalent source checks for five topics in English, Filipino and Taglish. Translation and teaching quality still need independent review.

## Batch 7

All 40 lesson principles have authored synthesis constraints. The docked and standalone Tutor now render comparison tables and numbered calculation steps and distinguish generation from evidence selection. The restricted fixture passed through the real Worker handler and browser at 390 and 1440 px. The mobile drawer test now measures the position after the inline trigger becomes visible.

## Batch 8

All 43 Node tests, type checking, linting, corpus validation, the production build and Wrangler dry run passed. The production dependency audit reported zero vulnerabilities. The dry run exposed only the static assets binding and the reference-mode setting. Worker upload was 94.36 KiB compressed. No model, Worker deployment configuration, dependency or curriculum asset changed.

All seven Chromium Playwright suites passed locally. These were rag-browser-flow, ai-browser-flow, embedded-tutor-flow, tutor-workspace-flow, tutor-context-flow, equipment-inspection-flow and mobile-accessibility-interactions. The disabled and reference Workers used separate local persistence directories for the final pass. The 40-lesson sweep included the 10 labs and nine formula explorers. Mobile coverage is emulated.

[Paired evaluation](EVALUATION.md) · [Provider decision and controls](PROVIDERS.md) · [Architecture](../../AI_TUTOR_ARCHITECTURE.md)

Resume with code review and independent educator testing. Any live trial requires separate authorization and an account budget check. No production activation is part of this branch.
