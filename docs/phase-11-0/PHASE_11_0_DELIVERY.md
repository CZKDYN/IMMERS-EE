# Phase 11.0 · Tutor evaluation and delivery

18 December 2026 · review branch `feature/phase-11-0-generative-tutor` · main baseline `f61fa7c` (Phase 10.3, PR #31) · code under review `0d28171`

**Ready for code review. Hold public activation.** The [follow-up live evaluation](LIVE_EVALUATION.md) completed all 15 calls. Five drafts passed the verifier, ten used references and all 15 displayed answers cited the expected source. Educational review, natural-language review and real-device testing remain open. There was no production release, credential or plan change, Blender work, external ingestion or dependency addition.

## Subsequent offline refinement

[Acceptance refinement at 625bb30](OFFLINE_REFINEMENT.md) supersedes the prompt and verification details below for restricted composition. Four more historical drafts passed the revised verifier. The historical live and original offline results below are retained for comparison. No new live calls were made.

## Student experience and trust boundary

Previously, Hybrid selected a complete reviewed path. The older restricted flow could select authored phrases per slot. Both remain available. In the new restricted path the model receives the approved evidence and individual facts with intent, style and language. It writes short paragraphs, may combine clauses drawn from separate sources, use permitted paraphrases and select supporting detail. For example, the transformer test combines shared flux with the ideal voltage ratio. That complete sentence is absent from its prompt.

The Worker resolves an explicit subject before using an active lesson. An opted-in follow-up can use the subject and latest question from the same thread and workspace snapshot. A different selection, assessment, refused turn or missing subject breaks inheritance. No durable student memory was added. The model receives no raw question, user identifiers, prior messages or raw simulation state. On ambiguous or weak matches the Tutor asks for context and omits misleading citations.

The server orders checks for request validity, safety and assessment boundaries, language and intent, context and evidence, deterministic calculations, eligibility and quota, then draft verification and rendering. Numerical tools and live readings bypass generation. Locked outlines bind each permitted clause to a reviewed passage fingerprint. The verifier requires an opening claim, checks clause wording, polarity, conditions, units, order and citations, and rejects the whole response on failure. The Worker builds the final citation numbering. The UI renders React text, inline source buttons, comparison tables, calculation steps and expandable assumptions. A provider failure yields a reference answer where supported. A lost browser connection needs a student retry.

This is **controlled synthesis**. The accepted language is deliberately narrow. A supported sentence in novel wording may be rejected. A fingerprint verifies integrity, and the authored mappings still need a qualified human to confirm entailment and context. The system cannot detect every conflict across documents, interpret arbitrary diagrams or diagnose equipment. It uses structured selections and readings.

## Measured offline results

The 150 distinct request scenarios use 30 per category across 40 lessons. Each lesson has three language/context variants. Thirty further cases cover components, math, a hypothetical, comparisons, lab guidance, misleading premises, ambiguity and refusals. The final lesson in each category was reserved before development runs. Fifteen held cases tested transfer of the templates to other lessons. They did not test unseen language families. These are scripted checks, with correlated cases across languages.

| Condition | Final checks | Provider attempts | Accepted generated | Reference answers | Other |
| --- | ---: | ---: | ---: | ---: | ---: |
| Reference only | 148/150 | 0 | 0 | 130 | 20 |
| Cooperative mock | 148/150 | 125 | 123 | 7 | 20 |
| Contradictory mock | 148/150 | 125 | 0 | 130 | 20 |
| Mock outage | 148/150 | 125 | 0 | 130 | 20 |

- The 135 development cases passed after iteration. The held set scored 13/15. The overall automated score is **98.67%** per condition, including correct refusals. Among answers with technical sources, 135/137 passed. This uses expected routes, source identifiers, terms and numerical checks. Scientific accuracy has not been independently measured.
- The cooperative fixture used prompt facts to test the protocol. It had 123/125 accepted drafts (98.4%), 121/123 passing generated answers and 2/125 rejected drafts (1.6%, DC motor and alternator). Both rejections returned passing references. Five other references required no inference. All 125 corrupted drafts were rejected and all 125 outages recovered. In each stress run 123/125 recovered answers passed the content checks. No injected contradiction reached the student in these trials.
- Each path passed 42/42 history-bearing scenarios and 8/8 numerical checks, including one simulated reading. Seven were calculator outputs and thirteen further cases were refusals or requests for clarification. Field speed uses 120f/P. Slip uses the speed difference divided by synchronous speed, multiplied by 100. Calculation tolerance was 1e-8 in output units and the simulated speed tolerance was 0.0001 rpm. The explorer limits still reject wind speed above 1 pu. Invalid units, missing data, odd poles, zero denominators and invalid motoring inputs were also tested.
- All 137/137 technical answers per condition passed required-source, inline numbering, excerpt, title and link checks. Twenty-eight cooperative-run answers cited multiple passages. No automated percentage is asserted for semantic support of every displayed claim.
- English scored 63/63, Filipino 42/44 and Taglish 43/43 on content and routing. The separate coarse English versus Filipino-family wording check matched 148/150. Two safety replies stayed in English. This test cannot score fluency or reliably distinguish Filipino from Taglish. Held cases 46 and 70 (zero-based) missed the power-quality and protection-coordination keywords. The responses use “anyo ng alon” and “proteksiyon” and appear relevant. No post-hoc credit or held-set tuning was applied. The full evaluation command returns **exit 1** for these two flags.
- Initial development scoring exposed an invalid expected wind input of 1.2 pu. A separate rejection regression preserves that boundary and the scored example now uses 0.9³ = 0.729 pu. Development vocabulary checks gained missing Filipino equivalents. Weak citations and follow-up regressions were fixed in code. Earlier results are retained locally.
- Local Worker-function p50/p95 in milliseconds were 0.32/1.14 reference, 0.63/1.51 cooperative, 0.60/1.13 corrupted and 0.60/1.31 outage. These exclude networking, real quotas and inference. The separate live trial measured 1.109 seconds median end to end.

## Readability and examples

Direct leads, named quantities and unclipped workings were inspected separately from scoring. All 137 cited messages in each run were under 500 characters, excluding cards and citations. The cooperative fixture can produce mechanical transitions and awkward capitalization. Repeated short requests can still repeat material. The language control is available when automatic detection misses a switch. Readability and learning gains need students and instructors.

These are actual leads from the same offline, no-consent question probes before and after implementation. Older text is abbreviated.

| Question | Phase 10.3 | Phase 11.0 |
| --- | --- | --- |
| What is a transformer? | The conceptual Electrical substations activity compares… | Both windings link the changing flux in the core, which induces a voltage in each winding. [1] |
| Why doesn't it work with steady DC? | The conceptual Introduction to inverters activity compares… | Once the core flux is constant, the secondary voltage induced by that flux is zero. [1] |
| A four-pole induction motor operates at 60 Hz. What is its synchronous speed? | nₛ = 120f/p · nᵣ = nₛ(1 − s/100)… | With these inputs, the model gives 1,800 rpm. [1] |
| Paano gumagana ang transformer? | This module does not answer that directly… | Ang nagbabagong flux sa core ang nagdudulot ng boltahe sa dalawang winding. [1] |
| Explain it in Taglish. | This module does not cover that directly… | Parehong may induced voltage ang dalawang winding dahil sa shared alternating flux sa core. [1] |

The transformer examples use the single-phase principle with turns ratio or magnetic flux where needed. Speed cites the general relationship in the synchronous motor worked example, substituting the student's own values. Steady flux is the stated condition after a transient. The explanation gives no physical operating instructions.

## Reproduction and regressions

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm run ai:corpus:check`, `npm run test:ai`, `npm run build`, `npm audit --audit-level=high` and `wrangler deploy --dry-run`. All passed. Baseline had 63 tests. The branch passed 68, including the existing 40-lesson multilingual matrix, privacy, timeout, invitation, injection, quota, assessment and safety tests. The corpus has 159 documents and 782 passages. Audit found zero vulnerabilities. This is a scoped review, with no independent security certification.

Run `node tests/ai/phase11-evaluation.mjs` for development and append `--include-held` for all 150. Set `PHASE11_RESULTS` to a new local JSON path to capture per-case results. No credentials or external AI calls are required. Set `BASE_URL` to a local, reference-only Worker serving the build and run `node tests/phase11-tutor-flow.mjs` to check restricted behavior via intercepted requests. Use a second local disabled Worker as `DISABLED_URL` for the existing disabled-mode test. Keep any AI binding out of local browser testing.

All 29 browser scripts passed. Coverage included 40 active lessons, 29 equipment models, 14 benches at three widths with a separate WebGL fallback run, ten labs, nine formula explorers, 24 calculators, picking, camera, touch and keyboard interactions, conversation persistence, retry snapshots, component assessments, progress import/export, CSV and print-to-PDF. The responsive run included 320, 360, 390, 430, 768, 1024, 1440 and 1920 px. Cross-engine checks used Chromium, Firefox and WebKit at 390, 768 and 1440. These are automated desktop browser and emulation checks. They do not certify physical phones, thermal performance, Safari hardware or assistive technologies.

## Free-only restriction and rollback

[Cloudflare Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists a shared 10,000 Neurons per day free allowance. The [configured model](https://developers.cloudflare.com/workers-ai/models/gpt-oss-20b/) is listed. After the offline run, the dashboard confirmed Workers Free and 0/10,000 Neurons before the trial. The 15 live requests consumed 6,319 input and 2,449 output tokens, an estimated 181.68 Neurons. All authorized trial slots are used. Production remained Hybrid.

Keep production Hybrid and ordinary previews in Reference Mode. An isolated evaluator deployment requires the existing generative activation, a separate `AI_TUTOR_COMPOSITION=grounded-v1` flag, valid identity and admin secrets, evaluator authorization, consent, the AI binding and Durable Object quota. See [architecture](../../AI_TUTOR_ARCHITECTURE.md). Production remains at 25 daily, 500 monthly, 10 anonymous, 5 per session, a 4-second cooldown, 384 output tokens and a 12-second timeout. A future trial must first check the Free plan, current UTC-day shared consumption and capacity for other users. Respect all lower limits. Stop on quota denial or uncertainty. Do not rotate identifiers or retry automatically.

To roll back, leave this branch unmerged. In an isolated test environment remove the composition flag to restore the prior restricted grammar, or set the isolated mode to reference and remove its activation. Confirm settings show reference and generation false. Revoke temporary invitations. If a future approved release needs reversal, restore the last known-good Worker and matching assets and revert the release through review. Check settings and direct lesson routes before reopening evaluation. Preserve the production quota store.

## Changed files and review priorities

- Worker files in `worker/tutor/` include `api.ts`, `composition.ts`, `directAnswer.ts`, `formulas.ts`, `intent.ts`, `provider.ts`, `relationships.ts`, `search.ts`, `study.ts` and `synthesis.ts`.
- Tutor UI and contracts in `src/tutor/` include `CitedExplanation.tsx`, `Tutor.tsx`, `contracts.ts`, `conversation.ts` and `tutor.css`. Shared math uses `src/academicCalculators.ts` and `src/courses/learningMath.ts`.
- Tests include `tests/ai/composition.test.mjs`, `tests/ai/phase11-cases.mjs`, `tests/ai/phase11-evaluation.mjs` and `tests/phase11-tutor-flow.mjs`. Documentation includes this report, `DEVELOPMENT_STATUS.md` and `AI_TUTOR_ARCHITECTURE.md`.
- Instructor review should check claim-to-source mappings, model assumptions, terminology, multilingual equivalence and unsupported diagnostic questions. Coverage gaps include motor heating, unmodeled waveforms, unreviewed unit conversions and second examples without a matching calculator. No new references were ingested.
