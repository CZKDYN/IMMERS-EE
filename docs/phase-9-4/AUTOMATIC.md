# Phase 9.4 · Automatic hybrid assistance

## Student experience

A student can open the Tutor and ask a question immediately. In production the Tutor uses Workers AI to select among supported explanations when there is a genuine choice and capacity is available. The displayed answer identifies AI-assisted selection. Reference answers, numerical calculations and examples remain usable without inference. To stay with references, choose **Use reference answers only** in settings. This preference persists in browser storage. The separate recent-question control can disable follow-up context.

For example, start with “How does an ammeter work?”, then ask “Could you give me an example?” and “In simpler terms, please.” Try “How about a voltmeter?” to change the topic. Filipino and Taglish equivalents include “Bakit ganoon?”, “Halimbawa naman?” and “Paki-simple naman.” The language selector sets the response language. The Tutor still uses original English passages when localized material is unavailable.

## Context and citations

- The hybrid client recognizes complete follow-up prompts. It sends the relevant earlier subject and at most one intervening question to the Worker. Both are limited to 300 characters. Unrelated questions start fresh. A changed workspace snapshot, another thread, an unsupported answer, a safety response or a practice turn stops the automatic lookup.
- The Worker resolves the subject before selecting a lesson or calculator. An explicit new lesson takes priority over an older selection. Ambiguous follow-ups can ask for clarification. The browser retains ten turns per conversation. A subject outside that window must be stated again.
- Each lesson has a conceptual example in English, Filipino and Taglish. Examples are tied to the specific operating-principle passage and use the existing SHA-256 evidence lock. They are illustrative, separate from captured readings. Formula cards use the deterministic calculator.
- Only approved source material, candidate text and bounded attributes go to Workers AI. Raw questions, conversation text, identifiers and student-provided state do not enter the hybrid provider prompt. The Worker accepts one valid candidate number and rechecks the selected claims against the source rules. An invalid pick, timeout or refused quota reservation returns a reference response.

## Deployment and limits

Only the existing production hostname in hybrid mode accepts an omitted consent field for automatic selection. Explicit false requests a reference answer. Restricted modes still require explicit permission and their existing credentials. Previews and local sessions stay in Reference Mode.

No billing, binding, migration or limit changes. The existing SQLite ledger reserves each attempt before inference. Limits remain 5 per session, 10 per daily network identity, 25 globally per day and 500 per month. Cooldown is four seconds, prompts are limited to 6,800 bytes, output to 384 tokens and inference to 12 seconds. Shared networks can run out sooner. No paid provider or automatic retry is configured. Keep the account on Workers Free and monitor account-wide usage.

Check /api/ai/settings for hybrid mode and generation enabled on production. In a new browser session verify an eligible answer before changing settings, open a citation, ask for an example, and test the reference-only control. A quota refusal is expected when a budget is exhausted. For rollback, set AI_TUTOR_MODE to reference while retaining the SQLite migration, binding and identity secret, or revert the Phase 9.4 code to the Phase 9.3 opt-in flow.

## Validation

The 63 Tutor tests include four follow-up prompts for each of 40 lessons in three languages, automatic selection, invalid provider output, opt-out, calculation context, quotas and assessment protection. The 480 follow-ups use a controlled provider fixture. Browser checks use Chromium at desktop and emulated mobile widths. The automatic Tutor browser suite routes requests to the actual Worker handler with a simulated provider to avoid spending the shared production allowance. The remaining suites exercise restricted AI, component context, the embedded Tutor, labs and study activities.

These tests verify behavior, citation mapping and configured limits. The examples still need independent educational and language review. No physical phone performance or overall answer-accuracy rate is inferred from these tests.
