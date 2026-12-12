# Phase 9.3 hybrid Tutor

## Answer selection

Only the production hostname can offer hybrid assistance. Students receive reference answers by default. The checkbox in response settings opts into Workers AI selection. No evaluator invitation is needed in hybrid mode. A missing binding, identity key or activation setting disables inference. The existing invitation rules still apply to restricted modes.

For a supported request the Worker resolves the topic, lesson or selected component and checks the approved passages against the evidence lock. The provider receives only canonical intent, language, style, follow-up flag, course evidence and a short list of approved answer candidates. It selects one numeric ID. The server reconstructs the sentences, verifies the wording and per-claim source, and assigns citation numbers. No student text, raw history, IP, session or beta credential goes into this prompt. The selection is constrained. It cannot author new facts or provide an independent check of the course content.

Calculations, readings, practice, assessment gates and single-option explanations do not need inference. Weak evidence, invalid picks, quota refusal and outages cannot promote an unchecked answer. A failed connection to the Worker still requires a retry. Filipino and Taglish cover the operating principle of all 40 lessons, plus selected components and relationships. Other questions can still use original English excerpts. Use the language selector. This is not automatic translation of arbitrary questions.

## Evaluation on December 12, 2026

The corpus check covered 40 lessons, five categories, 159 documents and 782 passages. The offline matrix exercised all 120 lesson-language combinations with opt-in, opt-out, simulated outage and named subjects. Tests compare citation IDs, excerpts and source metadata, reject invalid selections and check priority over stale context. These checks do not establish an overall accuracy rate. Independent language and engineering review remains open.

The local Worker used a private loopback test harness and a real Workers AI binding for two passes of the same five questions. In the initial per-sentence format one selection passed and four fell back safely. With the final single-choice format all five selections passed. The citation excerpts matched the corpus and the direct answers agreed with the indicated relationships.

| Topic | Language | Direct answer checked | Final round trip |
| --- | --- | --- | ---: |
| Selected DC motor commutator | Filipino | Connections swap every half-turn | 1,955 ms |
| Transmission loss | Taglish | Resistive heating scales with current squared at fixed resistance | 1,091 ms |
| Fuse | Filipino | Sufficient overcurrent can melt the element | 1,871 ms |
| Oscilloscope | Filipino | Period is the time for a full cycle | 1,385 ms |
| Wind energy | Taglish | Cube law under fixed density, area and efficiency | 1,234 ms |

Median final latency was 1,385 ms. Cloudflare account telemetry increased by ten calls, 3,728 input tokens, 1,231 output tokens and 101.3544 Neurons across both passes. The owner confirmed Workers Free. The OAuth grant did not allow subscription inspection. No billing or plan changes were made.

## Operations

- Keep Workers Free. The account-wide [free allocation](https://developers.cloudflare.com/workers-ai/platform/pricing/) is shared. Limits below count attempts, not Neurons. Other account activity can reduce availability.
- Use the AI binding and SQLite TutorQuota migration in wrangler.jsonc. Set AI_TUTOR_IDENTITY_KEY once as a randomly generated 32-byte or stronger Worker secret, encoded as hex. Never put it in source control. No admin or evaluator credential is needed. The usage endpoint stays closed without an independent admin secret.
- The singleton reserves before calling the provider. Limits are 5 per session, 10 per daily network identity, 25 daily globally and 500 monthly globally, with a four-second cooldown. Each request is bounded to 6,800 prompt bytes and 384 output tokens with a 12-second timeout. Shared networks may reach the cap together. No paid fallback or automatic provider retry.
- Verify production settings show hybrid with generation enabled. Verify reference mode on preview and loopback, a 401 on usage and a 404 on documents. Check a cited opt-in response and an opt-out answer. Monitor account usage in Cloudflare.
- To pause inference set AI_TUTOR_MODE to reference in production, preserve the SQLite class, migration and secret, and confirm generation is false. Apply the same configuration in Git before the next build. Do not roll back through the quota migration or delete the ledger.
