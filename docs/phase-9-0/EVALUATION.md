# Phase 9.0 evaluation

**Decision.** Review the restricted implementation. Keep production reference-only. No live inference, independent subject-matter validation or model approval occurred.

## Paired comparison

The baseline is the deployed Phase 7.6 tree at `656666b`. The same synthetic requests went through both Worker handlers via Vite SSR. The experimental provider is a deterministic test double that assembles the final permitted wording option in each primary slot. The fixture quota accepts every reservation for this test. Real SQLite quotas are exercised separately. No API key, live model or learner data was used.

| Measure | Baseline Reference | Experimental with mock |
| --- | ---: | ---: |
| Expected lesson first, 50 queries without context | 46 | 49 |
| Expected lesson among first four | 50 | 50 |
| Same 113 questions with available context | 113 | 113 |
| Validated synthetic compositions | 0 | 73 |
| Deterministic reference responses | 104 | 31 |
| Deterministic calculations | 0 | 2 |
| Insufficient evidence or clarification | 9 | 6 |
| Safety response | 0 | 1 |
| Answers citing multiple passages | 6 | 49 |
| Citation records checked against corpus | 115 | 160 |
| Local median / p95, milliseconds | 0.513 / 1.414 | 1.046 / 2.582 |

The 113 requests comprise 50 existing course questions, 40 lesson-principle prompts, five topics in three languages and eight targeted cases. Of the 73 compositions, 40 came from the standard lesson prompt, 15 from the language set, 16 from the original 50, and two from the component and follow-up cases. The experiment includes known questions used in development. These results measure integration coverage, not generalization, model speed or factual accuracy in unseen prose. The timing includes in-process validation on one workstation. Cloudflare latency, model compliance and actual token costs are unknown.

The original 69-case Phase 7.3 workspace evaluation produced identical answer strings before and after in Reference Mode. Both returned 60 reference answers, seven insufficient responses, a calculation and a safety response. Twelve answers cited multiple passages and 65 cited the expected lesson. The Phase 7.4 laboratory suite covers 14 bench inventories, controls, station context and waveform readings.

## What changed for learners

- The alternator question previously cited the terminal box. The experimental path explains the phase displacement through the winding axes and cites the operating principle.
- The motor slip definition links a normalized speed difference to induced current. Detailed mode adds the fixed-frequency relationship to rotor speed. The alternative path can instead explain the relationship from the formula source. Only the evidence used is numbered.
- A typed request for rotor speed at 60 Hz and 4% slip now uses the four-pole model to compute 1,800 rpm synchronous speed and 1,728 rpm rotor speed. A period request at 2 Hz returns 0.5 s. The tests reject missing frequency units, unsupported kHz input and contradictory ranges. All nine formula IDs are tested.
- English, Filipino and Taglish cases covered slip, resistive loss, the fusible element, period and wind power. Automated checks compare source identity and distinct wording. A mixed-language follow-up retains the slip relationship. Fluency, dialect appropriateness and equivalence require bilingual instructor review.

## Guardrails and gaps

Exact passage IDs, excerpts, document records, section labels and inline indexes were checked. Additional tests reject swapped sources, invented IDs, changed signs or relationships, arbitrary text, injected numbers, missing sentences and unexpected fields. Outages, abstention and an unresponsive provider returned references with no automatic retry. Tests check hosted invite expiry, separation from loopback credentials, zero and invalid limits, opt-in, input validation, restricted routes and unsafe requests.

An inverter question still ranks the dedicated inverter lesson before the photovoltaic lesson. The model returns limited evidence for a single-phase motor start, meter input resistance, an ohmmeter source and the penstock. Existing reference text can describe a related item without fully answering a causal question. The grammar constrains wording and rejects valid but unrecognized paraphrases. A matching digest detects source drift, not a mistake made while authoring a claim. No unrestricted model prose reaches students. Human review is needed before widening scope.

## Reproduce

Use Node from the repository’s supported range, install locked dependencies, and make Poppler’s pdfinfo and pdftotext available. Supply a separate baseline checkout with dependencies whose Git tree equals `51ccf796412740dd61ff33635a3dfd13c7a24137`. Store outputs outside public assets.

```sh
npm run ai:corpus:check
npm run test:ai
node tests/ai/workspace-evaluation.mjs BASELINE_DIR workspace.json
node tests/ai/rag-evaluation.mjs BASELINE_DIR paired.json
npm run typecheck
npm run lint
npm run build
```

With the local release Worker at port 4890, set BASE_URL to its loopback URL and CHROMIUM_PATH to Chrome, then run `node tests/rag-browser-flow.mjs`. This suite routes only the local Tutor requests to the real handler with an injected fixture. The other browser suites use the reference Worker. The AI browser suite also needs a disabled local Worker at DISABLED_URL. Use a separate Wrangler persistence directory per server.

## Independent review still required

Use unseen paraphrases and blinded answer pairs. Have electrical engineering educators mark each direct answer, assumption, variable, unit, causal statement, source relationship and refusal as correct, partially supported or incorrect. Have a Filipino-speaking reviewer check language equivalence. Record disagreements and corrections without student identifiers. Keep dangerous advice, unsupported technical claims and numerical errors as release blockers. A separately authorized sandbox trial should measure validation rejection rate, fallback rate, p50/p95 end-to-end latency, actual reported token counts and aggregate account usage before any production decision.
